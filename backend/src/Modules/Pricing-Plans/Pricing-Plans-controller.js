import PricingPlan from "../../../DB/models/pricingPlans.model.js";

import Subscription from "../../../DB/models/subscription.model.js";
import WhatsAppAccount from "../../../DB/models/whatsApp-accounts.model.js";



// ===============get All Plans are active==============

 export const getAllActivePricingPlans = async(_,res)=>{

    try {
     const activePlans= await PricingPlan.find({isActive:true})
    //  console.log({activePlans})
        if(activePlans.length==0) return res.status(400).json({success:false,message:"No Plans Available"})
      return res.status(200).json({success:true,message:"All Active Plans ",data:activePlans})      
    } catch (error) {
        console.log('Error While fetching Plans')
        return res.status(400).json({success:false,message:"Failed to fetch Plans"})
    }


}
// =================check plan subscription==================

export const checkUserSubscription = async (req, res) => {
  try {
     const userId = req.authUser._id;
       if (!userId)
      return res.status(401).json({ success: false, message: "Unauthorized, please login first" });

    const whatsappAccount = await WhatsAppAccount.findOne({ userId });
    if (!whatsappAccount) return res.status(404).json({ success: false, message: "Please connect WhatsApp Business Account first" });
    console.log('whatsapp account that send the message',whatsappAccount.waba_id)

    const subscription = await Subscription.findOne({
      businessId:whatsappAccount._id,
      status: "active",
      endDate: { $gt: new Date() },
    })
      .populate("pricingPlanId")
    

   
    if (!subscription) {
      const availablePlans = await PricingPlan.find({ isActive: true });
      return res.status(200).json({
        hasSubscription: false,
        plan:availablePlans
      });
    }

  
    return res.status(200).json({
      hasSubscription: true,
      subscription: {
        id: subscription._id,
        status: subscription.status,
        billingCycle: subscription.billingCycle,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        plan: {
          id: subscription.pricingPlanId._id,
          name: subscription.pricingPlanId.name,
          price: subscription.pricingPlanId.price,
          currency: subscription.pricingPlanId.currency,
          messageLimit: subscription.pricingPlanId.messageLimit,
        },
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch subscription" });
  }
};