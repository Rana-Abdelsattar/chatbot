import mongoose from 'mongoose'

const PricingPlanSchema=new mongoose.Schema({
name:{
    type:String,
    required:true,
    enum:['Pro','Basic'],
    trim:true
},
price:{
    type:Number,
    required:true,
    min:0
},
currency:{
    type:String,
    required:true,
    enum:['USD','AED'],
    uppercase: true
},
 billingCycle: {
      type: String,
      required: true,
      enum: ["monthly", "yearly"],
    },
  messageLimit: {
      type: Number,
      required: true,
      min: 0,
    },
    
    isActive: {
      type: Boolean,
      default: true,
    },
},
{
    timestamps:true
}

)

const PricingPlan=mongoose.model('PricingPlan',PricingPlanSchema)
export default PricingPlan