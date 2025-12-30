import axios from "axios";

import jwt from "jsonwebtoken";
import User from "../../../DB/models/user.model.js";
import WhatsAppAccount from "../../../DB/models/whatsApp-accounts.model.js";

// ===============get access token from embedded signup flow

export const getting_Access_Token = async (req, res, _) => {
  const { code } = req.body;
  console.log("Received code from frontend:", code);

  try {
    //  Exchange the code for access token

    const response = await axios.post(
      "https://graph.facebook.com/v22.0/oauth/access_token",
      JSON.stringify({
        client_id: process.env.APP_ID,
        client_secret: process.env.APP_SECRET,
        grant_type: "authorization_code",
        code,
      }),
      { headers: { "Content-Type": "application/json" } }
    );

    const data = response.data;
    console.log("Access Token Response:", data);

    // Send it back to frontend (for testing only)

    res.json(data);

    //
  } catch (error) {
    console.error(
      "Error exchanging code:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: error.response?.data || error.message });
  }
};

// =============================create WhatsApp business account

export const createWhatsAppAccout = async (req, res, next) => {
  const { access_token, phone_number_id, token, waba_id } = req.body;

  const user = jwt.verify(token, process.env.TOKEN_SIGNATURE);
  if (!user)
    return res
      .status(401)
      .json({ success: false, message: "Error while Token decoded" });
  console.log("user", user);

  // check if user exist
  const userExist = await User.findById(user.userId);
  if (!userExist)
    return res
      .status(401)
      .json({ success: false, message: "UnAuthorized User , plz logIn first" });

  const newAccount = await WhatsAppAccount.create({
    userId: user.userId,
    access_token,
    phone_number_id,
    waba_id,
  });

  if (!newAccount)
    return res.status(401).json({
      success: false,
      message: "Error while creating WhatsApp Business Account",
    });

  


// =================final response

  return res.status(200).json({
    success: true,
    message:
      "WhatsApp Business Account Created Successfully",
    newAccount,
  });
};
// =======================================================


// ===============subscribe app to your WABA

export const subscribeWABA = async (req, res) => {
  try {
    const { waba_id, token ,callback_url, verify_token} = req.body;
    
  const user = jwt.verify(token, process.env.TOKEN_SIGNATURE);
    
    if (!user)
      return res.status(401).json({ message: "Invalid user token" });

    // Find the WABA record from DB
    const waba = await WhatsAppAccount.findOne({ waba_id, userId: user.userId });
    if (!waba)
      return res.status(404).json({ message: "WABA not found for this user" });

    /*  Subscribe the WABA */
    const subscribeBody = {
      subscribed_fields: ["messages", "message_reactions", "message_templates"],
     
    };

    const subscribeResponse = await axios.post(
      `https://graph.facebook.com/v20.0/${waba_id}/subscribed_apps`,
      subscribeBody,
      {
        headers: {
          Authorization: `Bearer ${process.env.BUSSINESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("WABA Subscribed:", subscribeResponse.data);

    /*  Override the webhook URL */
    const overrideBody = {
      override_callback_uri: callback_url,
      verify_token: verify_token,
    };

    const overrideResponse = await axios.post(
      `https://graph.facebook.com/v20.0/${waba_id}/subscribed_apps`,
      overrideBody,
      {
        headers: {
          Authorization: `Bearer ${process.env.BUSSINESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(" Webhook overridden:", overrideResponse.data);

    return res.status(200).json({
      success: true,
      message: "WABA subscribed and webhook URL overridden successfully",
    });
  } catch (error) {
    console.error(" Error subscribing WABA from be:", error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data || error.message });
  }
};



// ==============================