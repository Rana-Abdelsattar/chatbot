import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, 
  whatsappAccountId: { type: mongoose.Schema.Types.ObjectId, ref: "WhatsAppAccount", required: true },
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: "Campaign", default: null },
  from: { type: String, required: true }, 
  to: { type: String }, 
  messageId: { type: String, required: true }, 
  text: { type: String },
  type: { type: String, enum: ["text","image","video","document"], default: "text" },
  direction: { type: String, enum: ["incoming","outgoing"], default: "incoming" }, 
  status: { type: String, enum: ["received","sent","delivered","read","failed"], default: "received" },
  webhook_timestamp: { type: Date },
  response: { type: Object } 
}, { timestamps: true });

export default mongoose.model("Message", messageSchema);