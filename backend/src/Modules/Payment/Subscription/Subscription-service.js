// import Subscription from "../../../../DB/models/subscription.model.js";
import PricingPlan from "../../../../DB/models/pricingPlans.model.js";

export const activateSubscription = async (payment) => {
  const plan = await PricingPlan.findById(payment.planId);

  if (!plan) {
    return res.status(400).json({success:false,message:"Plan not found while activating subscription"})
  }

  const startDate = new Date();
  const endDate = new Date();
//هنا عايزه احسب ال endDate بس مش عارقه

//   وعايزه اكمل المفروض هعمل ايه تاني 

};
