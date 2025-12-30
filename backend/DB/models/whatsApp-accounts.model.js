import { Schema, model } from "mongoose";


const whatsAppAccountSchema = new Schema({
 userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  phone_number_id: {
    type: String,
    required: true,
  },
  waba_id: {
    type: String, 
    required: true,
  },
  businessId:{
     type:String,
  },
  access_token: {
    type: String,
    required: true,
  }
},
{
  timestamps: true 
});

const WhatsAppAccount = model("WhatsAppAccount", whatsAppAccountSchema);

export default WhatsAppAccount;