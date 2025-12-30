import { model } from "mongoose";
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    /**
     * ===============================
     * User who made the payment
     * ===============================
     */
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
      whatsAppBusinessAccountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "WhatsAppAccount",
    required: true 
  },

    /**
     * ===============================
     * Plan user is subscribing to
     * ===============================
     */
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      default: "AED",
    },


    // Returned from HyperPay after create checkout
    checkoutId: {
      type: String,
      required: true,
      index: true,
    },

    // Returned after card authorization
    transactionId: {
      type: String,
      default: null,
    },

    // Used later for capture / refund
    referenceId: {
      type: String,
      default: null,
    },

    /**
     * ===============================
     * Payment status lifecycle
     * ===============================
     *
     * INITIATED  → checkout created
     * AUTHORIZED → money held (PA)
     * CAPTURED   → money transferred (CP)
     * FAILED     → payment failed
     * REFUNDED   → refunded
     */
    status: {
      type: String,
      enum: [
        "INITIATED",
        "AUTHORIZED",
        "CAPTURED",
        "FAILED",
        "REFUNDED",
      ],
      default: "INITIATED",
    },
    hyperpayResponse: {
      type: Object,
      default: null,
    },
      captureResponse: {
      type: Object,
      default: null,
    },
  },

  {
    timestamps: true,
  }
);
const Payment = model("Payment", paymentSchema);
export default Payment