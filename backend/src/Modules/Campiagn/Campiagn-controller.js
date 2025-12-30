
import Campaign from '../../../DB/models/campiagn.model.js';
import Template from '../../../DB/models/templates.model.js';
import WhatsAppAccount from '../../../DB/models/whatsApp-accounts.model.js';
import axios from 'axios';
import XLSX from 'xlsx';

// extract variable indices from a text 
const extractVarsFromText = (text) => {
  if (!text || typeof text !== "string") return [];
  const matches = [...text.matchAll(/{{\s*(\d+)\s*}}/g)];
  return matches.map(m => Number(m[1]));
};


const analyzeTemplateVariables = (components = []) => {
  const compVarMap = {
    header: [],
    body: [],
    footer: [],
    buttons: [],
  };

  let globalVarCounter = 1; 

  components.forEach((comp) => {
    const varMap = []; 
    if (comp.text) {
      const vars = extractVarsFromText(comp.text);
      vars.forEach(() => varMap.push(globalVarCounter++));
    }

    if (comp.type === "HEADER") compVarMap.header = varMap;
    else if (comp.type === "BODY") compVarMap.body = varMap;
    else if (comp.type === "FOOTER") compVarMap.footer = varMap;
    else if (comp.type === "BUTTONS" && Array.isArray(comp.buttons)) {
      comp.buttons.forEach((btn, idx) => {
        const btnVarMap = [];
        if (btn.text) {
          const tVars = extractVarsFromText(btn.text);
          tVars.forEach(() => btnVarMap.push(globalVarCounter++));
        }
        if (btn.url) {
          const uVars = extractVarsFromText(btn.url);
          uVars.forEach(() => btnVarMap.push(globalVarCounter++));
        }
        if (btn.phone) {
          const pVars = extractVarsFromText(btn.phone);
          pVars.forEach(() => btnVarMap.push(globalVarCounter++));
        }
        if (btnVarMap.length) {
          compVarMap.buttons.push({ buttonIndex: idx, varParts: btnVarMap });
        }
      });
    }
  });

  return { compVarMap, maxVar: globalVarCounter - 1 };
};



const parseExcelBuffer = (buffer) => {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  return rows;
};


const buildSendComponentsFromTemplate = (templateComponents, row) => {
  const components = [];
  let globalVarCounter = 1; 

  const getVarValue = () => {
    const val = row[`var${globalVarCounter}`] ?? "";
    globalVarCounter++;
    return val;
  };

  // HEADER
  const headerComp = templateComponents.find(c => c.type === "HEADER");
  if (headerComp && headerComp.text) {
    const varIndices = extractVarsFromText(headerComp.text);
    if (varIndices.length) {
      components.push({
        type: "header",
        parameters: varIndices.map(() => ({ type: "text", text: String(getVarValue()) }))
      });
    }
  }

  // BODY
  const bodyComp = templateComponents.find(c => c.type === "BODY");
  if (bodyComp && bodyComp.text) {
    const varIndices = extractVarsFromText(bodyComp.text);
    if (varIndices.length) {
      components.push({
        type: "body",
        parameters: varIndices.map(() => ({ type: "text", text: String(getVarValue()) }))
      });
    }
  }

  // FOOTER
  const footerComp = templateComponents.find(c => c.type === "FOOTER");
  if (footerComp && footerComp.text) {
    const varIndices = extractVarsFromText(footerComp.text);
    if (varIndices.length) {
      components.push({
        type: "footer",
        parameters: varIndices.map(() => ({ type: "text", text: String(getVarValue()) }))
      });
    } 
  }
  // BUTTONS
  const buttonsComp = templateComponents.find(c => c.type === "BUTTONS");
  if (buttonsComp && Array.isArray(buttonsComp.buttons) && buttonsComp.buttons.length) {
    const buttonParameters = [];
    buttonsComp.buttons.forEach(btn => {
      if (btn.text) {
        const tVars = extractVarsFromText(btn.text);
        tVars.forEach(() => buttonParameters.push({ type: "text", text: String(getVarValue()) }));
      }
      if (btn.url) {
        const uVars = extractVarsFromText(btn.url);
        uVars.forEach(() => buttonParameters.push({ type: "text", text: String(getVarValue()) }));
      }
      if (btn.phone) {
        const pVars = extractVarsFromText(btn.phone);
        pVars.forEach(() => buttonParameters.push({ type: "text", text: String(getVarValue()) }));
      }
    });
    if (buttonParameters.length) {
      components.push({ type: "buttons", parameters: buttonParameters });
    }
    
  }

  return components;
};


// Controller: send bulk message and create campaign
export const createCampiagnAndSendBullkMessage = async (req, res) => {
  try {
    const userId = req.authUser._id;
    if (!userId)
      return res.status(401).json({ success: false, message: "Unauthorized, please login first" });

    const { name, message, template_id, template_name } = req.body;
    if (!name || !template_id)
      return res.status(400).json({ success: false, message: "Campaign name and template_id are required" });

    const template = await Template.findOne({ _id: template_id, userId });
    if (!template) return res.status(404).json({ success: false, message: "Template not found" });

    const whatsappAccount = await WhatsAppAccount.findOne({ userId });
    if (!whatsappAccount) return res.status(404).json({ success: false, message: "Please connect WhatsApp Business Account first" });
    console.log('whatsapp account that send the message',whatsappAccount.waba_id)
    if (!req.file || !req.file.buffer)
      return res.status(400).json({ success: false, message: "Excel file is required (field name: file)" });

    let rows;
    try {
      rows = parseExcelBuffer(req.file.buffer);
    } catch (err) {
      console.error("Failed to parse Excel", err);
      return res.status(400).json({ success: false, message: "Failed to parse Excel file" });
    }

    if (!Array.isArray(rows) || rows.length === 0)
      return res.status(400).json({ success: false, message: "Excel file contains no data" });
      rows = rows.map(row => {
      const normalized = {};
      for (const key of Object.keys(row)) {
        const cleanKey = key.trim().toLowerCase().replace(/\s+/g, "_");
        normalized[cleanKey] = row[key];
      }
      return normalized;
    });


    // Normalize and validate phone numbers
    const normalizedRows = [];
    const invalidRows = [];

rows.forEach((r, index) => {
  // console.log("phone_number",r.phone_number)
    
  let phone = (r.phone_number || "").toString().trim();

  
  phone = phone.replace(/[^\+\d]/g, '');

  if (!phone.startsWith("+")) {
    phone = phone.replace(/^(971|0)/, '');
    phone = `+971${phone}`;
  }
  if (!/^\+971\d{9}$/.test(phone)) {
    invalidRows.push({
      row: index + 2,
      phone: r.phone_number,
      reason: "Invalid format. Accepted format: +971XXXXXXXXX",
    });
  } else {
    normalizedRows.push({ ...r, phone_number: phone });
  }
});
    if (invalidRows.length > 0)
      return res.status(400).json({
        success: false,
        message: "Some phone numbers have invalid format. Accepted format: +971*********",
        errors: invalidRows
      });

    // Prepare recipients list
    const recipientsList = normalizedRows.map(row => ({
      phone_number: row.phone_number,
      name: row.name || "",
      status: "pending",
      variables: Object.keys(row).filter(k => k.startsWith("var")).reduce((acc, key) => {
        acc[key] = row[key]; return acc;
      }, {})
    }));

    if (recipientsList.length === 0)
      return res.status(400).json({ success: false, message: "No valid phone numbers found in Excel" });

    const { maxVar } = analyzeTemplateVariables(template.components || []);
    const firstRow = normalizedRows[0];
    const missingColumns = [];
    for (let i = 1; i <= maxVar; i++) if (!Object.prototype.hasOwnProperty.call(firstRow, `var${i}`)) missingColumns.push(`var${i}`);
    if (missingColumns.length)
      return res.status(400).json({ success: false, message: `Excel missing required columns: ${missingColumns.join(", ")}. Include phone_number and var1..var${maxVar}` });

    // Save campaign once
    const campaign = await Campaign.create({
      userId,
      name,
      message,
      template_id,
      template_name,
      variables: Array.from({ length: maxVar }, (_, i) => `var${i + 1}`),
      recipients: recipientsList
    });

    const BATCH_SIZE = 8;
    const results = [];

    const sendSingle = async (recipient, index) => {
      const phone = recipient.phone_number.replace(/\s+/g, "");
      const components = buildSendComponentsFromTemplate(template.components || [], recipient.variables);

      const payload = { messaging_product: "whatsapp", to: phone, type: "template", template: { name: template.name, language: { code: template.language || "en" }, components } };
       console.log("Payload to send:", JSON.stringify(payload, null, 2));
      try {
        const metaRes = await axios.post(
          `https://graph.facebook.com/v24.0/${whatsappAccount.phone_number_id}/messages`,
          payload,
          { headers: { Authorization: `Bearer ${whatsappAccount.access_token}`, "Content-Type": "application/json" }, timeout: 20000 }
        );
         console.log({metaResponseWhileSendBulkMessage:metaRes})
        // Update in memory only
        campaign.recipients[index].status = "sent";
        campaign.recipients[index].message_id = metaRes.data.messages?.[0]?.id || null;
        campaign.recipients[index].response = metaRes.data;

        results.push({ phone, status: "sent", response: metaRes.data });
      } catch (err) {
        console.error("Meta send error for phone", phone, err.response?.data || err.message);
        campaign.recipients[index].status = "failed";
        campaign.recipients[index].response = err.response?.data || err.message;
        results.push({ phone, status: "failed", reason: err.response?.data || err.message });
      }
    };

    // Run in batches
    for (let i = 0; i < recipientsList.length; i += BATCH_SIZE) {
      const batch = recipientsList.slice(i, i + BATCH_SIZE);
      await Promise.all(batch.map((r, idx) => sendSingle(r, i + idx)));
    }

    // Save campaign once after all updates
    await campaign.save();

    return res.status(200).json({
      success: true,
      message: `Campaign created and processed ${recipientsList.length} recipients`,
      campaign_id: campaign._id,
      results
    });

  } catch (error) {
    console.error("addCampaign error:", error);
    return res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};


// ===========================get All Campaigns ================================
export const getAllCampaigns = async (req, res) => {
  const userId = req.authUser._id
  try {
    const campaigns = await Campaign.find({userId})
      .sort({ createdAt: -1 });
    
      // console.log({campaigns})
    res.json({
      success: true,
      campaigns,
    });
  } catch (error) {
    console.error("Fetch campaigns error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
