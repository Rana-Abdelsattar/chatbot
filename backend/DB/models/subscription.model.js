import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WhatsAppAccount",
      required: true,
    },

    pricingPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PricingPlan",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "active", "expired", "cancelled"],
      default: "pending",
    },

    billingCycle: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true,
    },

    startDate: Date,
    endDate: Date,

    paymentReference: String,
     // ✅ HyperPay Token
  cardToken: {
    type: String,
    default: null,
  }
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Subscription", subscriptionSchema);