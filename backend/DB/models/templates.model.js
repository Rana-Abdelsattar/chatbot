
import mongoose from 'mongoose'


const ButtonSchema = new mongoose.Schema(
  {
    type: { 
      type: String, 
      required: true,
      enum: ["QUICK_REPLY", "URL", "CALL"]
    },
    text: { 
      type: String, 
      required: true,
      maxlength: 25
    },
    url: { 
      type: String 
    }, 
    phone: { 
      type: String 
    }, 
  },
  { _id: false }
);

// Schema for components
const ComponentSchema = new mongoose.Schema(
  {
    type: { 
      type: String, 
      required: true,
      enum: ["HEADER", "BODY", "FOOTER", "BUTTONS"]
    },
    format: { 
      type: String,
      enum: ["TEXT", "IMAGE", "VIDEO", "DOCUMENT"]
    }, // Only for HEADER
    text: { 
      type: String,
      maxlength: 1024
    }, // For HEADER[TEXT], BODY, FOOTER
    example: { 
      type: mongoose.Schema.Types.Mixed 
    }, // For variables examples
    media_url: { 
      type: String 
    }, // For HEADER[IMAGE/VIDEO/DOCUMENT]
    buttons: { 
      type: [ButtonSchema] ,
       required: function () {
        return this.type === "BUTTONS"; 
      },
      default: undefined 
    } 
  },
  { _id: false }
);

// Main Template Schema
const TemplateSchema = new mongoose.Schema(
  {
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true  
  },
  whatsAppBusinessAccoundId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "WhatsAppAccount",
    required: true 
  },
    name: { 
      type: String, 
      required: true, 
      trim: true,
      maxlength: 512
    },
    language: { 
      type: String, 
      default: "en",
      enum: ["en", "ar"]
    },
    category: { 
      type: String, 
      default: "UTILITY",
      enum: ["UTILITY", "MARKETING", "TRANSACTIONAL","AUTHENTICATION"]
    },
    components: { 
      type: [ComponentSchema], 
      default: []
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },
    metaTemplateId: { 
      type: String 
    }, // Store Meta's template ID after approval
  },
  { 
    timestamps: true 
  }
);

export default mongoose.model("Template", TemplateSchema);








