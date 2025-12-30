import axios from 'axios'
import PricingPlan from "../../../DB/models/pricingPlans.model.js";
import WhatsAppAccount from '../../../DB/models/whatsApp-accounts.model.js'
import Payment from '../../../DB/models/Payment.model.js'

import Subscription from '../../../DB/models/subscription.model.js'

 // =====================================================
 // POST /api/payments/checkout
 
 //This endpoint is called when user clicks "Subscribe"
 // It creates a checkout session in HyperPay
 // and returns checkoutId to frontend
 
export const checkout =async(req,res)=>{
   try {
       const userId = req.authUser._id;
       const {planId}=req.body
       

        if (!userId)
      return res.status(401).json({ success: false, message: "Unauthorized, please login first" });


    //get WhatsApp account for this user
     const whatsappAccount = await WhatsAppAccount.findOne({ userId });
    if (!whatsappAccount) {
      return res.status(404).json({success:false,message:"Please connect WhatsApp Business Account first"})
    }


        if (!planId) {
      return res.status(400).json({
        success: false,
        message: "planId is required",
      });
    }

    //check if plan found 
    const plan = await PricingPlan.findById(planId)
    if(!plan) return res.status(400).json({success:false, message:"Plan not found"})


     const hyperpayPayload = new URLSearchParams({
      entityId: process.env.HYPERPAY_ENTITY_ID,
      amount: plan.price.toFixed(2),
      currency: "AED",
      paymentType: "PA",
      createRegistration: "true",      
      recurringType: "REPEATED" 
    });
    //Call HyperPay Create Checkout API
      const hyperpayResponse = await axios.post(
      "https://test.oppwa.com/v1/checkouts",
      hyperpayPayload.toString(),
      {
        headers: {
          Authorization: `Bearer ${process.env.HYPERPAY_ACCESS_TOKEN}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    // get checkoutId from HyperPay response
     const checkoutId = hyperpayResponse.data.id;

    if (!checkoutId) return res.status(400).json({success:false,message:"Failed to generate checkoutId"})

        
    /**
     
      Save pending payment in DB (IMPORTANT)
      Status is INITIATED because:
      Card not entered yet
      No money captured
     */

      await Payment.create({
      userId,
      whatsAppBusinessAccountId:whatsappAccount._id,
      planId: plan._id,
      amount: plan.price,
      currency: plan.currency,
      checkoutId,
      status: "INITIATED",
    });
   

    //return checkoutId to frontend

      return res.status(200).json({
      success: true,
      checkoutId,
    });

   } catch (error) {
    console.error("Create checkout error:", error.response?.data || error);

    return res.status(500).json({
      success: false,
      message: "Failed to create checkout",
    });
   }
}


// =====================================complete payment, Authorizrd and captured ans activate subscription ========================
export const completePayment = async (req, res) => {
  try {

    console.log('debug from endpoint complete payment')
    /**
     
     * Hyperpay return resourcePath in query
     * /payment/complete?resourcePath=/v1/checkouts/{checkoutId}/payment
     */
    const { resourcePath } = req.query;

    if (!resourcePath) {
        console.log('Noooooooooooooooooo resources path')
      return res.status(400).json({
        success: false,
        message: "Missing resourcePath from HyperPay",
      });
    }

    
     // Verify payment (Server to Server)
     
    
    const verifyResponse = await axios.get(
      `https://test.oppwa.com${resourcePath}`,
      {
        params: {
          entityId: process.env.HYPERPAY_ENTITY_ID,
        },
        headers: {
          Authorization: `Bearer ${process.env.HYPERPAY_ACCESS_TOKEN}`,
        },
      }
    );

    const hyperpayResult = verifyResponse.data;

    console.log('verifyResponse from complete payment endpoint ',verifyResponse)
     // checkoutId
     
    const checkoutId = hyperpayResult.ndc || hyperpayResult.id;

    
     // Get payment record from DB
     
    const payment = await Payment.findOne({ checkoutId });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      });
    }

    
     //Save full HyperPay response (important for audit)
     
    payment.hyperpayResponse = hyperpayResult;

    console.log({hyperpayResult})

     // result.code determines success or failure
     
    const resultCode = hyperpayResult.result?.code;

    console.log("HyperPay result code:", resultCode);
    console.log("Full HyperPay response:", hyperpayResult);
    
     // PA →pre Authorization (money held)
     
    const isSuccess = resultCode?.startsWith("000.");

 if (!isSuccess) {
      payment.status = "FAILED";
      await payment.save();
      return res.json({ success: false, status: payment.status });
    }

    //  Authorized → proceed to Capture
    payment.status = "AUTHORIZED";
    payment.transactionId = hyperpayResult.id;
    payment.referenceId = hyperpayResult.id;
    await payment.save();

    //  Capture the payment
    try {
      const capturePayload = new URLSearchParams({
        entityId: process.env.HYPERPAY_ENTITY_ID,
        paymentType: "CP",
        amount: payment.amount.toFixed(2),
        currency: payment.currency,
      }).toString();

      const captureResponse = await axios.post(
        `https://test.oppwa.com/v1/payments/${payment.transactionId}`,
        capturePayload,
        {
          headers: {
            Authorization: `Bearer ${process.env.HYPERPAY_ACCESS_TOKEN}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );
      console.log({captureResponse})
      const captureCode = captureResponse.data?.result?.code;
      console.log({captureCode})
      if (!captureCode?.startsWith("000.")) {
        return res.status(400).json({success:false,message:`Capture Failed: ${captureCode}`})
      }

      // Update payment after capture
      payment.status = "CAPTURED";
      payment.captureResponse = captureResponse.data;
      await payment.save();

      // 5️⃣ Activate subscription after successful capture
  const cardToken = hyperpayResult?.registrationId;
  console.log({cardToken})
if(!cardToken) return res.status(400).json({success:false,message:"Could not get card Token"})
    const plan = await PricingPlan.findById(payment.planId);
  if (!plan) return res.status(400).json({success:false,message:"Pricing plan not found"})
let startDate = new Date();
let endDate = new Date(startDate);

if (plan.billingCycle === "monthly") {
  endDate.setMonth(endDate.getMonth() + 1);
}

if (plan.billingCycle === "yearly") {
  endDate.setFullYear(endDate.getFullYear() + 1);
}
//check if user already subscribed
const existingSubscription = await Subscription.findOne({
  businessId: payment.whatsAppBusinessAccountId,
  status: "active",
});

if (existingSubscription) {
  return res.status(400).json({
    success: false,
    message: "Active subscription already exists",
  });
}


//  create subscription
  const subscription=await Subscription.create({
    businessId: payment.whatsAppBusinessAccountId,
    pricingPlanId: payment.planId,
    cardToken,
    billingCycle: plan.billingCycle,
    startDate,
    endDate,
    status: "active",
    paymentReference: payment.transactionId,
  });

  if(!subscription) return res.status(400).json({message:"Error while subscription on plan"})

      return res.json({
        success: true,
        paymentStatus: payment.status,
        subscription,
        captureData: captureResponse.data,
      });

    } catch (captureError) {
      console.error("Capture Error:", captureError.message || captureError);
      return res.status(500).json({ success: false, message: "Capture failed" });
    }

  } catch (error) {
    console.error("HyperPay verify error:", error.response?.data || error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};


