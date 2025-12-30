import mongoose from "mongoose";


const campaignSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    message: { type: String, required: true },
    template_id: { type: mongoose.Schema.Types.ObjectId, ref: "Template", required: true },
    template_name: { type: String, required: true },
    variables: { type: Array, default: [] },
    recipients: [
      {
        phone_number: { type: String, required: true },
        name: { type: String },
        status: { type: String, enum: ["pending","sent","delivered","read","failed"], default: "pending" },
        message_id: { type: String },
        variables: { type: Object, default: {} },
        response: { type: Object } ,// full Mete API response
       webhook_timestamp: { type: Date } 
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("Campaign", campaignSchema);