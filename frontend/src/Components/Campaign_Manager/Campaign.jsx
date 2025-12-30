import { useState, useEffect } from "react";
import styles from "./Campaign.module.css";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

export default function Campaign() {
  const [campaignName, setCampaignName] = useState("");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [approvedTemplates, setApprovedTemplates] = useState([]);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [campaigns, setCampaigns] = useState([]);

const [excelData, setExcelData] = useState([]);
const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
     fetchCampaigns()
    fetchApprovedTemplates();

  }, []);



//  ================= 
const handleFileUpload = (e) => {
  const uploadedFile = e.target.files[0];
  setFile(uploadedFile);

  const reader = new FileReader();
  reader.onload = (event) => {
    const data = new Uint8Array(event.target.result);
    const workbook = XLSX.read(data, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

    setExcelData(jsonData);
    //open pop up
    setShowPreview(true); 
  };
  reader.readAsArrayBuffer(uploadedFile);
}; 
// ===============
const fetchCampaigns = async () => {
  try {
    const res = await axios.get(
      "https://chatbotdemo.digipresence.net/campiagn/getAllCampaigns",
      {
        headers: {
          token: localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
      }
    );
    if (res.data?.success) setCampaigns(res.data?.campaigns);
    console.log({campaigns})
  } catch (error) {
    console.error(error);
    toast.error("Failed to load campaigns");
  }
};

  const fetchApprovedTemplates = async () => {
    setTemplateLoading(true);
    try {
      const res = await axios.get(
        "https://chatbotdemo.digipresence.net/template/AllApprovedTemplate",
        {
          headers: {
            token: localStorage.getItem("token"),
            "Content-Type": "application/json",
          },
        }
      );
      if (res.data.success) {
        setApprovedTemplates(res.data.templates);
        console.log(res?.data?.templates)
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load approved templates");
    } finally {
      setTemplateLoading(false);
    }
  };

  const handleTemplateChange = (e) => {
    const templateId = e.target.value;
    setSelectedTemplate(templateId);

    if (templateId) {
      const template = approvedTemplates.find((t) => t._id === templateId);
      if (template) {
        setMessage(generateTemplatePreview(template));
      }
    } else {
      setMessage("");
    }
  };

  const generateTemplatePreview = (template) => {
    const lines = [];

    template.components.forEach((component) => {
      if (component.type === "HEADER" && component.text) {
        lines.push(`Header: ${component.text}`);
      }
      if (component.type === "BODY" && component.text) {
        lines.push(` Body: ${component.text}`);
      }
      if (component.type === "FOOTER" && component.text) {
        lines.push(` Footer: ${component.text}`);
      }
      if (component.type === "BUTTONS" && component.buttons) {
        component.buttons.forEach((btn, index) => {
          lines.push(`Button ${index + 1}: ${btn.text}`);
        });
      }
    });

    let counter = 1;
    return lines
      .map((line) => line.replace(/{{\d+}}/g, () => `{var${counter++}}`))
      .join("\n");
  };

const generateExcelSample = () => {
  const template = approvedTemplates.find((t) => t._id === selectedTemplate);
  if (!template) return;

  // let variables = []; 
const header = ["phone_number"]; 
  let globalVarCounter = 1; 

  // template.components.forEach((comp) => {
  //   if (comp.text) {
  //     const matches = comp.text.match(/{{\d+}}/g);
  //     if (matches) {
  //       matches.forEach(() => variables.push(`var${globalVarCounter++}`));
  //     }
  //   }
  //   if (comp.buttons) {
  //     comp.buttons.forEach((btn) => {
  //       ["text", "url", "phone"].forEach((field) => {
  //         if (btn[field]) {
  //           const matches = btn[field].match(/{{\d+}}/g);
  //           if (matches) {
  //             matches.forEach(() => variables.push(`var${globalVarCounter++}`));
  //           }
  //         }
  //       });
  //     });
  //   }
  // });

  

    template.components.forEach((comp) => {
    // ----- HEADER -----
    if (comp.type === "HEADER" && comp.text) {
      const matches = comp.text.match(/{{\d+}}/g);
      if (matches) {
        matches.forEach((_, idx) => {
          const example =
            comp.example?.header_text && comp.example.header_text[idx]
              ? comp.example.header_text[idx]
              : "";
          header.push(`var${globalVarCounter} (eg: ${example})`);
          globalVarCounter++;
        });
      }
    }

    // ----- BODY -----
    if (comp.type === "BODY" && comp.text) {
      const matches = comp.text.match(/{{\d+}}/g);
      if (matches) {
        matches.forEach((_, idx) => {
          const example =
            comp.example?.body_text &&
            comp.example.body_text[0] &&
            comp.example.body_text[0][idx]
              ? comp.example.body_text[0][idx]
              : "";
          header.push(`var${globalVarCounter} (eg: ${example})`);
          globalVarCounter++;
        });
      }
    }

    // ----- BUTTONS -----
    if (comp.type === "BUTTONS" && comp.buttons) {
      comp.buttons.forEach((btn) => {
        ["text", "url", "phone"].forEach((field) => {
          if (btn[field]) {
            const matches = btn[field].match(/{{\d+}}/g);
            if (matches) {
              matches.forEach(() => {
                header.push(`var${globalVarCounter} (eg: )`);
                globalVarCounter++;
              });
            }
          }
        });
      });
    }
  });

  // const header = ["phone_number", ...variables];

  // create Excel workbook
  const worksheet = XLSX.utils.aoa_to_sheet([header]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sample");
  XLSX.writeFile(workbook, "bulk_sample.xlsx");
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!campaignName || !selectedTemplate) {
      toast.error(
        "Please fill all required fields including selecting a template!"
      );
      return;
    }

    const selectedTemplateObj = approvedTemplates.find(
      (t) => t._id === selectedTemplate
    );

    const formData = new FormData();
    formData.append("name", campaignName);
    formData.append("message", message);
    formData.append("template_id", selectedTemplate);
    formData.append("template_name", selectedTemplateObj.name);
    if (file) formData.append("file", file);

    try {
      const res = await axios.post(
        "https://chatbotdemo.digipresence.net/campiagn/AddCampaign",
        formData,
        { headers: 
          {token: localStorage.getItem("token"),
             "Content-Type": "multipart/form-data" 
            } }
      );
      if (res.data.success) {
        toast.success("Campaign created successfully!");
        setCampaignName("");
        setMessage("");
        setSelectedTemplate("");
        setFile(null);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error creating campaign!");
    }
  };

  return (
    <div className="container-fluid bg-dark p-3">
      <nav className="navbar bg-dark p-3">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <h3 className={`${styles.mainColor}`}>Campaign Manager</h3>
          <Link to="/connectWhatsApp">
            <button className={`btn ${styles.btnColor} border-0`}>
              Back to Dashboard
            </button>
          </Link>
        </div>
      </nav>

      <div className="campSectionCards">
        <div className="row">
          {/* LEFT SIDE */}
          <div className="col-md-6">
            <div className={`card bg-dark p-5 ${styles.border}`}>
              <form onSubmit={handleSubmit}>
                <label className="mb-2 text-light">Campaign Name</label>
                <input
                  className={`form-control p-2 rounded mb-4 ${styles.myInput}`}
                  placeholder="e.g. Welcome Campaign"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                />

                <label className="mb-2 text-light">
                  Select Approved Template
                </label>
                <select
                  className={`form-control p-2 rounded mb-4 ${styles.myInput}`}
                  value={selectedTemplate}
                  onChange={handleTemplateChange}
                  disabled={templateLoading}
                >
                  <option value="">
                    {templateLoading
                      ? "Loading templates..."
                      : "-- Choose a template --"}
                  </option>
                  {approvedTemplates.map((template) => (
                    <option key={template._id} value={template._id}>
                      {template.name} ({template.category})
                    </option>
                  ))}
                </select>

                {selectedTemplate && (
                  <div className={`p-3 rounded mb-4 ${styles.border}`}>
                    <p className={`mb-2 ${styles.mainColor}`}>
                      <strong>Template Preview:</strong>
                    </p>
                    <div className={styles.metaPreview}>
                      {(() => {
                        let varCounter = 1;
                        const template = approvedTemplates.find(
                          (t) => t._id === selectedTemplate
                        );
                        return template.components.map((comp, idx) => {
                          if (comp.type === "HEADER") {
                            return (
                              <div key={idx} className={styles.metaHeader}>
                                {comp.text.replace(
                                  /{{\d+}}/g,
                                  () => `{var${varCounter++}}`
                                )}
                              </div>
                            );
                          }
                          if (comp.type === "BODY") {
                            return (
                              <div key={idx} className={styles.metaBody}>
                                {comp.text.replace(
                                  /{{\d+}}/g,
                                  () => `{var${varCounter++}}`
                                )}
                              </div>
                            );
                          }
                          if (comp.type === "FOOTER") {
                            return (
                              <div key={idx} className={styles.metaFooter}>
                                {comp.text.replace(
                                  /{{\d+}}/g,
                                  () => `{var${varCounter++}}`
                                )}
                              </div>
                            );
                          }
                          if (comp.type === "BUTTONS") {
                            return comp.buttons.map((btn, bIdx) => (
                              <button
                                key={bIdx}
                                className={`w-50 ${styles.metaButton}`}
                              >
                                {btn.text.replace(
                                  /{{\d+}}/g,
                                  () => `{var${varCounter++}}`
                                )}
                              </button>
                            ));
                          }
                          return null;
                        });
                      })()}
                    </div>
                    <button
                      type="button"
                      className={`btn btn-success mt-3`}
                      onClick={generateExcelSample}
                    >
                      Download Excel Sample
                    </button>
                  </div>
                )}

                <label className="text-light mb-2">Upload Excel File</label>
                <input
                  type="file"
                  className={`form-control bg-dark mb-3 text-white ${styles.customFileInput}`}
                  onChange={
                    // (e) => setFile(e.target.files[0])
                    handleFileUpload
                  }
                />

                <button
                  type="submit"
                  className={`btn btnhover text-light mt-4 w-100 ${styles.mainBgColor} ${styles.btnhover}`}
                >
                  Create Campaign
                </button>
              </form>
  <footer>
        <div className={`card bg-dark  mt-5`}>
          <Link to='/campaignHistory'>
          <button  className={`${styles.btnColor} p-2`}>Campaign History</button>
          </Link>
         </div>
      </footer>

            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="col-md-6">
            <div className={`card bg-dark p-5 ${styles.border}`}>
              <div className="cardTitle d-flex align-items-center mb-3">
                <p className="text-light mb-0">
                  <strong>API Onboarding</strong>
                </p>
              </div>
              <span className={`${styles.textColor}`}>
                Integrate via API to add recipients programmatically
              </span>
              <div className={`card my-4 p-3 ${styles.cardColor} text-light`}>
                <p>POST /api/campaigns</p>
                <pre>
                  {`{
  "name": "Campaign Name",
  "message": "Your message",
  "template_id": "template_id_here",
  "template_name": "Template Name",
  "recipients": [
    {
      "phone_number": "+1234567890",
      "name": "Customer Name"
    }
  ]
}`}
                </pre>
              </div>
              <div className="rightSideFooter d-flex align-items-center">
                <i className="fa-regular fa-calendar-days text-light me-3"></i>
                <p className="text-light mb-0">
                  Contact support to get your API credentials and detailed
                  integration guide.
                </p>
              </div>
            </div>
          </div>
        </div>


      </div>

    
      {showPreview && (
  <div className="modal d-block bg-dark bg-opacity-75">
    <div className="modal-dialog modal-lg">
      <div className="modal-content bg-dark text-light p-3">

        <div className="modal-header border-secondary">
          <h5 className="modal-title">Preview Excel Data</h5>
          <button
            className="btn-close btn-close-white"
            onClick={() => setShowPreview(false)}
          ></button>
        </div>

        <div className="modal-body">
          {excelData.length === 0 ? (
            <p>No data found in Excel.</p>
          ) : (
            <table className="table table-dark table-bordered">
              <thead>
                <tr>
                  {Object.keys(excelData[0]).map((col, i) => (
                    <th key={i}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {excelData.map((row, idx) => (
                  <tr key={idx}>
                    {Object.keys(row).map((col, i) => (
                      <td key={i}>{row[col]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="modal-footer border-secondary">
          <button
            className="btn btn-success"
            onClick={() => setShowPreview(false)}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  </div>
)}

    </div>
  );
}






