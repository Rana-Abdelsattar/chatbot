import Template from '../../../DB/models/templates.model.js'
import WhatsAppAccount from '../../../DB/models/whatsApp-accounts.model.js'
import  axios from 'axios'

export const createTemplate = async (req, res, _) => {
  try {
    const templateData = req.body; 
    const userId = req.authUser._id;

    
    if (!templateData.name || !templateData.components) {
  
      return res.status(400).json({success:false,message:"Template name and components are required"})
    }

    const hasBody = templateData.components.some((c) => c.type === "BODY");
    if (!hasBody) {
      return res.status(400).json({success:false,message:"BODY component is required"})
    }

     //get WhatsApp account for this user
    
    const whatsappAccount = await WhatsAppAccount.findOne({ userId });
    if (!whatsappAccount) {
      return res.status(404).json({success:false,message:"Please connect WhatsApp Business Account first"})
    }

    // Send frontend templateData directly to Meta API
    console.log("template data before sending to meta", templateData)
    const metaResponse = await axios.post(
      `https://graph.facebook.com/v24.0/${whatsappAccount.waba_id}/message_templates`,
      templateData, 
      {
        headers: {
          Authorization: `Bearer ${whatsappAccount.access_token}`,
          "Content-Type": "application/json"
        }
      }
    );
     console.log({metaResponseForCreatingTemplate:metaResponse})
    // Save to database with user context
    const template = await Template.create({
      ...templateData, 
      userId,
      whatsAppBusinessAccoundId: whatsappAccount._id,
      status: "PENDING",
      metaTemplateId: metaResponse.data.id
    });

    res.status(201).json({
      success: true,
      message: "Template created successfully",
      data: template
    });

  } catch (error) {
    
     console.error("Error in createTemplate:", error.message);
  
    let errorMessage = "Failed to create template";
    let statusCode = 500;

    if (error.response?.data) {
      errorMessage = error.response.data.message || error.response.data.error?.message || error.message;
      statusCode = error.response.status || 500;
      console.error({
        metaErrorDetails: {
          status: error.response.status,
          message: errorMessage,
          data: error.response.data
        }
      });
    } else {
      console.error({
        errorWhileSendingTemplateForMetaInBackend: error.message
      });
    }

    res.status(statusCode).json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

// ========================get Approved Templates =============================

export const getApprovedTemplates = async (req, res) => {
  try {
    const userId = req.authUser._id;
  // console.log('User ID:', userId);
    //================= Get WhatsApp account for this user
    const whatsappAccount = await WhatsAppAccount.findOne({ userId });
    if (!whatsappAccount) {
      return res.status(404).json({
        success: false,
        message: "Please connect WhatsApp Business Account first"
      });
    }
   console.log('WABA ID:', whatsappAccount.waba_id);
    try {
      // ============ Fetch from Meta API ============
      const metaResponse = await axios.get(
        `https://graph.facebook.com/v24.0/${whatsappAccount.waba_id}/message_templates`,
        {
          headers: {
            Authorization: `Bearer ${whatsappAccount.access_token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const metaTemplates = metaResponse.data.data || [];
        // console.log('Meta API returned templates:', metaTemplates.length);
      // console.log('Template IDs from Meta:', metaTemplates.map(t => ({ id: t.id, name: t.name, status: t.status })));

      // ============ Sync ALL Templates with Database (Upsert) ============
      if (metaTemplates.length > 0) {
           const syncResults = [];
        for (const metaTemplate of metaTemplates) {  
           const result = await Template.findOneAndUpdate(
            {
              metaTemplateId: metaTemplate.id,
              userId
            },
            {
              name: metaTemplate.name,
              status: metaTemplate.status, 
              category: metaTemplate.category,
              language: metaTemplate.language,
              components: metaTemplate.components || [],
              whatsAppBusinessAccoundId: whatsappAccount._id,
              userId,
              updatedAt: new Date()
            },
            { upsert: true, new: true }
          );
           syncResults.push({
            metaTemplateId: metaTemplate.id,
            name: metaTemplate.name,
            status: metaTemplate.status,
            dbId: result._id
          });
        }
        
        // console.log(`Synced ${metaTemplates.length} templates to database`);
          // console.log('Sync results:', syncResults);
      }

      // ============ Return Only Approved Templates from Database ============
      const approvedTemplates = await Template.find({
        userId,
        status: "APPROVED"
      }).select("_id metaTemplateId name status category language components lastSyncedAt");

      res.status(200).json({
        success: true,
        message: "Templates synced successfully",
        templates: approvedTemplates,
        source: "database-synced",
        lastSync: new Date()
      });

    } catch (metaError) {
      // ============ If Meta API fails return APPROVED templates from database ============
      console.error("Meta API Error While getting All Approved data:", metaError.message);

      // Return only APPROVED templates from database
      const cachedTemplates = await Template.find({
        userId,
        status: "APPROVED"
      }).select("_id metaTemplateId name status category language components");

      res.status(200).json({
        success: true,
        message: "Meta API unavailable, returning cached templates",
        templates: cachedTemplates,
        source: "database-fallback",
        lastSync: "cached"
      });
    }

  } catch (error) {
    console.error("Error in getApprovedTemplates:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching templates",
      error: error.message
    });
  }
}
// =========================fetch All Templates=================

export const fetchAllTemplates= async(req,res)=>{
  const userId= req.authUser._id

   const whatsappAccount = await WhatsAppAccount.findOne({ userId });
    if (!whatsappAccount) {
      return res.status(404).json({
        success: false,
        message: "Please connect WhatsApp Business Account first"
      });
    }
  //  console.log('WABA ID:', whatsappAccount.waba_id);

   try {
    const AllTemplates= await Template.find({userId})
    // console.log("All Templates",AllTemplates)
    if(AllTemplates.length == 0) return res.status(400).json({success:false, message:"No Templates Found", AllTemplates:[]})

      return res.status(200).json({success:true,message:"All Templates", AllTemplates})
   } catch (error) {
    console.error("Error while fetching All templates from Database", error)
     return res.status(500).json({
      success: false,
      message: "Server error while fetching templates",
      error: error.message
    });
   }

}




// =========================delete Template By Name===========================

export const deleteTemplate=async(req,res)=>{
    const userId = req.authUser._id;
       const templateName = req.params.name;

        if (!templateName) {
      return res.status(400).json({
        success: false,
        message: "Template name is required"
      });
    }
     const template = await Template.findOne({ userId, name: templateName });
    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Template not found"
      });
    }

     const whatsappAccount = await WhatsAppAccount.findOne({ userId });
    if (!whatsappAccount) {
      return res.status(404).json({
        success: false,
        message: "Please connect WhatsApp Business Account first"
      });
    }
   console.log('WABA ID:', whatsappAccount.waba_id);
  
   try {
    const MetaResponse=await axios.delete(`https://graph.facebook.com/v24.0/${whatsappAccount.waba_id}/message_templates?name=${templateName}`,
       {
        headers: {
          Authorization: `Bearer ${whatsappAccount.access_token}`,
          "Content-Type": "application/json"
        }
      }
    ) 
    console.log('deleting template',MetaResponse?.data) 
     await Template.deleteOne({ userId, name: templateName });

    return res.json({
      success: true,
      message: "Template deleted successfully",
      metaResponse: MetaResponse.data
    });
    
   } catch (error) {
     console.error("Error deleting template:", error?.response?.data || error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete template",
      error: error?.response?.data || error.message
    });
   }
 


  
}

