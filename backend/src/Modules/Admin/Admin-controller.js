import WhatsAppAccount from "../../../DB/models/whatsApp-accounts.model.js";

// ===================get WABA accounts
export const getAllWABAs = async (req, res) => {
  try {
    const wabas = await WhatsAppAccount.find().populate('userId', 'username');
    res.status(200).json({ wabas });
  } catch (error) {
    console.log('Error While FInd ALL WABA from DB')
    res.status(500).json({ error: error.message });
  }
};