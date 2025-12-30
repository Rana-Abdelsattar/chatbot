import Campaign from '../../../DB/models/campiagn.model.js'
import WhatsAppAccount from '../../../DB/models/whatsApp-accounts.model.js';
import Message from '../../../DB/models/messages.model.js'


export const VerifyWebhook=async(req,res)=>{
try {
    
    let mode = req.query["hub.mode"];
    let token = req.query["hub.verify_token"];
    let challenge = req.query["hub.challenge"];
 
    if (
      mode &&
      token &&
      mode === "subscribe" &&
      token === process.env.VERIFY_TOKEN
    ) {
      return res.status(200).send(challenge);
    } else {
      return res.sendStatus(403);
    }
  } catch (error) {
    console.warn(`${error}`);
    return res.sendStatus(200);
  }
}

// ==============receive webhook
export const receiveWebhook=async(req,res)=>{
  
   try {
       
    // console.log(`\n✅ Webhook received at ${timestamp}`);
    console.log(JSON.stringify(req.body, null, 2));
    const entry = req.body.entry?.[0];
    const changes = entry?.changes?.[0];
    const statuses = changes?.value?.statuses;

    if (!statuses) return res.sendStatus(200);

    for (const statusObj of statuses) {
      const messageId = statusObj.id;
      const newStatus = statusObj.status;
      // const recipientPhone = statusObj.recipient_id;
      const timestamp = new Date(parseInt(statusObj.timestamp) * 1000);

      // Update the correct recipient inside campaign.recipients array
      await Campaign.updateOne(
        { "recipients.message_id": messageId },
        {
          $set: {
            "recipients.$.status": newStatus,
            "recipients.$.webhook_timestamp": timestamp
          }
        }
      );
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("Webhook Error:", error);
    res.sendStatus(500);
  }
}

// =========================


// export const receiveWebhook = async (req, res) => {
//   try {

//     console.log(`\n✅ Webhook received at ${timestamp}`);
//     console.log(JSON.stringify(req.body, null, 2));

//     const entry = req.body.entry?.[0];
//     const changes = entry?.changes?.[0];
//     const value = changes?.value;

//     // Find WhatsApp account received the webhook
//     const wabaId = value?.metadata?.phone_number_id;
//     const wabaAccount = await WhatsAppAccount.findOne({ phone_number_id: wabaId }).populate('userId');
//     if (!wabaAccount) return res.sendStatus(404);

//     const userId = wabaAccount.userId._id;

//     // Handle Status Updates
//     const statuses = value?.statuses;
//     if (statuses) {
//       for (const statusObj of statuses) {
//         const messageId = statusObj.id;
//         const newStatus = statusObj.status;
//         const timestamp = new Date(parseInt(statusObj.timestamp) * 1000);


//         // Update campaign recipients array
//         await Campaign.updateOne(
//         { "recipients.message_id": messageId },
//         {
//           $set: {
//             "recipients.$.status": newStatus,
//             "recipients.$.webhook_timestamp": timestamp
//           }
//         }
//       );
//         // Update the message status in Message collection
//         await Message.updateOne(
//           { messageId },
//           { $set: { status: newStatus, webhook_timestamp: timestamp } }
//         );
//       }
//     }

//     // Handle Incoming Messages
//     const messages = value?.messages;
//     if (messages) {
//       for (const message of messages) {
//         const from = message.from;
//         const to = wabaId; // WABA phone id
//         const text = message.text?.body || '';
//         const messageId = message.id;
//         const timestamp = new Date(parseInt(message.timestamp) * 1000);

//         //  check if message is part of a campaign
//         const campaign = await Campaign.findOne({ "recipients.phone_number": from, userId: userId });

//         await Message.create({
//           userId,
//           whatsappAccountId: wabaAccount._id,
//           campaignId: campaign?._id || null,
//           from,
//           to,
//           messageId,
//           text,
//           type: message.type || "text",
//           direction: "incoming",
//           status: "received",
//           webhook_timestamp: timestamp
//         });

//         // Optional: call chatbot intent and auto-reply
//         // const intent = matchIntent(text);
//         // await sendTemplateMessage(from, intent, wabaAccount.access_token);
//       }
//     }

//     res.sendStatus(200);

//   } catch (error) {
//     console.error("Webhook Error:", error);
//     res.sendStatus(500);
//   }
// };