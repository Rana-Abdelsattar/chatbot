import { useEffect, useState } from "react";
import styles from "./Template.module.css";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {Bars} from "react-loader-spinner"


export default function Template() {
  const [Alltemplates, setAllTemplates] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isLoading,setIsLoading]=useState(false)

  const [templateName, setTemplateName] = useState("");
  const [language, setLanguage] = useState("en");
  const [category, setCategory] = useState("UTILITY");

  // Header
  const [headerType, setHeaderType] = useState("NONE");
  const [headerText, setHeaderText] = useState("");
  const [headerExamples, setHeaderExamples] = useState([]);
  const [headerUrl, setHeaderUrl] = useState(""); 

  // Body
  const [bodyText, setBodyText] = useState("");
  const [bodyExamples, setBodyExamples] = useState([]);

  // Footer
  const [footerText, setFooterText] = useState("");

  // Buttons
  const [buttons, setButtons] = useState([]);
  const [buttonText, setButtonText] = useState("");
  const [buttonType, setButtonType] = useState("QUICK_REPLY");
  const [buttonUrl, setButtonUrl] = useState("");
  const [buttonPhone, setButtonPhone] = useState("");


  const [bodyVariables, setBodyVariables] = useState([]);
  const [headerVariables, setHeaderVariables] = useState([]);

 const fetchAllTemplates = async () => {
    try {
      setIsLoading(true)
      const res = await axios.get(
        "https://chatbotdemo.digipresence.net/template/getAllTemplates",
        {
          headers: {
            token: localStorage.getItem("token"),
            "Content-Type": "application/json",
          },
        }
      );
      if (res.data.success) {
        setAllTemplates(res.data.AllTemplates);
        console.log('All templates', Alltemplates)
      }
       await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('error while fetching approved template',error);
      toast.error('Faild to fetch Templates')
    } finally {
    setIsLoading(false); 
  }
  };
  
  useEffect( () => {
    const bodyVars = bodyText.match(/{{\d+}}/g) || [];
    setBodyVariables(bodyVars);
    const headerVars = headerText.match(/{{\d+}}/g) || [];
    setHeaderVariables(headerVars);
  }, [bodyText, headerText]);

  useEffect(()=>{
     fetchAllTemplates()
  },[])
  // Add button
 const addButton = () => {
  if (!buttonText.trim()) {
    toast.error("Button text is required");
    return;
  }
  if (buttonText.length > 25 && buttonType === "QUICK_REPLY") {
    toast.error("Quick Reply button text can't exceed 25 characters");
    return;
  }
  if (buttons.length >= 3) {
    toast.error("Maximum 3 buttons allowed per template");
    return;
  }

  if (buttonType === "URL" && !buttonUrl.trim()) {
    toast.error("URL is required for URL button type");
    return;
  }

  if (buttonType === "CALL" && !buttonPhone.trim()) {
    toast.error("Phone number is required for CALL button type");
    return;
  }

  
  const newButton = {
    type: buttonType,
    text: buttonText.substring(0, 25),
  };

  
  if (buttonType === "URL") {
    newButton.url = buttonUrl.trim();
  }


  if (buttonType === "CALL") {
    newButton.phone = buttonPhone.trim();
  }

  setButtons([...buttons, newButton]);
  setButtonText("");
  setButtonUrl("");
  setButtonPhone("");
};

  const removeButton = (index) => {
    const updated = [...buttons];
    updated.splice(index, 1);
    setButtons(updated);
  };

 const handleCreateTemplate = async () => {
  if (!templateName.trim() || !bodyText.trim()) {
    toast.error("Template Name and Body are required");
    return;
  }

  //Create clean components array
  const components = [];

  // Add HEADER
    if (headerType !== "NONE") {
      const header = { type: "HEADER", format: headerType };

      if (headerType === "TEXT") {
        header.text = headerText;
        if (headerVariables.length > 0 && headerExamples.filter(ex => ex.trim()).length > 0) {
          const validExamples = headerExamples.filter(ex => ex && ex.trim());
          header.example = {
            header_text: validExamples.map(ex => String(ex).trim())
          };
        }
      } else {
          if (headerUrl.trim()) {
          header.example = {
            header_handle: [headerUrl.trim()]
          };
        }
      }

      components.push(header);
    }

 // Add BODY (required)
    const bodyComponent = { type: "BODY", text: bodyText };
    if (bodyVariables.length > 0 && bodyExamples.filter(ex => ex.trim()).length > 0) {
      bodyComponent.example = {
        body_text: [bodyExamples.filter(ex => ex.trim())] 
      };
    }
    components.push(bodyComponent);

  // Add FOOTER (optional)
  if (footerText.trim()) {
    components.push({ 
      type: "FOOTER", 
      text: footerText 
    });
  }

  // Add BUTTONS (optional)
  if (buttons.length > 0) {
     components.push({
    type: "BUTTONS",
    buttons: buttons.map((b) => {
      const buttonObj = {
        type: b.type,
        text: b.text.length > 25 ? b.text.substring(0, 25) : b.text,
      };
      
      // Only add url for URL buttons
      if (b.type === "URL" && b.url?.trim()) {
        buttonObj.url = b.url.trim();
      }
      
      // Only add phone for CALL buttons
      if (b.type === "CALL" && b.phone?.trim()) {
        buttonObj.phone = b.phone.trim();
      }
      
      return buttonObj;
    })
  });
  }

  const payload = {
    name: templateName,
    language,
    category,
    components
  };

  console.log("Payload being sent to backend:", JSON.stringify(payload, null, 2));

  try {
    const res = await axios.post(
      "https://chatbotdemo.digipresence.net/template/createTemplate",
      payload,
      {
        headers: {
          token: localStorage.getItem("token"),
          "Content-Type": "application/json"
        }
      }
    );

    toast.success("Template created successfully!");
    console.log({ responseFromCreatingTemplateInFE: res.data });

    // Reset form
    setTemplateName("");
    setHeaderType("NONE");
    setHeaderText("");
    setHeaderExamples([]);
    setHeaderUrl("");
    setBodyText("");
    setBodyExamples([]);
    setFooterText("");
    setButtons([]);
    setShowModal(false);

    fetchAllTemplates();
  } catch (err) {
    console.error("Error creating template:", err);
    const errorMessage = err.response?.data?.message || "Error creating template";
    toast.error(errorMessage);
  }
};

const deleteTemplate=async(name)=>{
    const confirmed = window.confirm(`Are you sure you want to delete "${name}" template?`);
  if (!confirmed) return;
  try {
    const res= await axios.delete(`https://chatbotdemo.digipresence.net/template/deleteTemplate/${name}`,
      {
        headers: {
          token: localStorage.getItem("token"),
          "Content-Type": "application/json"
        }
      }
    )
    console.log("delete template response ",res.data)
    if(res.data.success){
      toast.success('Template deleted successfully')
       setAllTemplates((prev) => prev.filter((t) => t.name !== name));
    }

  } catch (error) {
    console.error('Catching Error While delete template',error)
  }
}

  return (
    <div className="container-fluid bg-dark p-3 vh-100 ">
      {/* Navbar */}
      <nav className="navbar bg-dark p-3">
        <div className="container-fluid ">
          <Link to="/connectWhatsApp">
            <button className={`btn p-2 text-light border-0`}>
              <i className="fa-solid fa-arrow-left me-3 "></i>
              Back to Dashboard
            </button>
          </Link>
        </div>
      </nav>

      {/* Header */}
      <header className="header p-3">
        <div className="title d-flex justify-content-between">
          <h1 className="text-light">Message Templates</h1>
          <button
            onClick={() => setShowModal(true)}
            className={`btn btnhover text-light ${styles.mainBgColor} ${styles.btnhover}`}
            style={{ width: "180px", padding: "0" }}
          >
            <i className="fa-solid fa-plus me-3"></i>
            New Template
          </button>
        </div>
        <p className={`${styles.textColor}`}>
          Create and manage your WhatsApp templates
        </p>
      </header>

      {/* Body */}
      <div
        className={`card mx-2 bg-dark d-flex flex-column align-items-center justify-content-center text-center p-5 ${styles.border}`}
      >

        {isLoading ?(<Bars
      height="100"
      width="100"
      color="#6fa36eff"
      ariaLabel="loading"
      wrapperStyle={{}}
      wrapperClass=""
      visible={true}
      className="mb-5"
    /> ) : Alltemplates?.length>0?( <>
    <table className={`${styles.tableFadeIn} table table-dark bg-dark table-hover  mt-3`}
      style={{ borderRadius: "10px", overflow: "hidden" }}
    >
      <thead className="table-light text-dark">
        <tr>
          <th>Template Name</th>
          <th>Status</th>
          <th>Delete</th>
        </tr>
      </thead>

      <tbody>
        {Alltemplates?.map((t) => (
          <tr key={t._id}>
            <td className="text-start text-light">{t.name}</td>

            <td>
              <span
                className={`badge ${
                  t.status === "APPROVED"
                    ? `${styles.badge_light_success}`
                    : t.status === "REJECTED"
                    ? `${styles.badge_light_danger}`
                    : `${styles.badge_light_warning}`
                }`}
              >
                {t.status || "PENDING"}
              </span>
            </td>

            <td>
              <button
                onClick={() => {
            const confirmed = window.confirm(`Are you sure you want to delete "${t.name}" template?`);
    if (confirmed) {
      deleteTemplate(t.name);
    }}
  }
                className="btn btn-sm btn-danger"
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table></>): (<div className={`templates ${styles.emptyFstateFadeIn}`}>
            <i
          className={`fa-solid fa-file-invoice fs-1 mb-3 ${styles.textColor}`}
        ></i>
        <h3 className="text-light mb-3">No templates yet</h3>
        <p className={`${styles.textColor} mb-3`}>
          Create your first message template to get started
        </p>
        </div>)}
        
       
      
        <button
          onClick={() => setShowModal(true)}
          className={`btn btnhover text-light p-3 ${styles.mainBgColor} ${styles.btnhover}`}
          style={{ width: "180px" }}
        >
          <i className="fa-solid fa-plus me-3"></i>
          New Template
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1050,
          }}
        >
          <div
            className="modal-content bg-dark text-light p-4 rounded"
            style={{
              maxWidth: "600px",
              width: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            {/* Modal Header */}
            <div className="modal-header d-flex justify-content-between align-items-center">
              <h4>
                Create New Template <br />
                <span className={`${styles.textColor} fs-6 fw-lighter`}>
                  Create a message template for approval
                </span>
              </h4>
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={() => setShowModal(false)}
                aria-label="Close"
              ></button>
            </div>

            {/* Modal Form */}
            <div className="modal-body mt-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreateTemplate();
                }}
              >
                {/* Template Name */}
                <div className="mb-3">
                  <label className="form-label">Template Name</label>
                  <input
                    type="text"
                    className={`form-control ${styles.myInput}`}
                    placeholder="e.g., welcome_message"
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                  />
                </div>

                {/* Language & Category */}
                <div className="d-flex gap-2 mb-3">
                   
                  <select
                    className={`form-select ${styles.myInput}`}
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option value="en">English</option>
                    <option value="ar">Arabic</option>
                  </select>
                  
                
                  <select
                    className={`form-select ${styles.myInput}`}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="UTILITY">UTILITY</option>
                    <option value="AUTHENTICATION">AUTHENTICATION</option>
                    <option value="TRANSACTIONAL">TRANSACTIONAL</option>
                    <option value="MARKETING">MARKETING</option>
                  </select></div>
                 
                

                {/* Header */}
                <div className="mb-3">
                  <label className="form-label">Header Type</label>
                  <select
                    className={`form-select ${styles.myInput}`}
                    value={headerType}
                    onChange={(e) => setHeaderType(e.target.value)}
                  >
                    <option value="NONE">None</option>
                    <option value="TEXT">Text</option>
                    <option value="IMAGE">Image</option>
                    <option value="VIDEO">Video</option>
                    <option value="DOCUMENT">Document</option>
                  </select>
                </div>

                {/* Header content */}
                {headerType === "TEXT" && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Header Text</label>
                      <input
                        type="text"
                        className={`form-control ${styles.myInput}`}
                        placeholder="Enter header text with {{1}}, {{2}}"
                        value={headerText}
                        onChange={(e) => setHeaderText(e.target.value)}
                      />
                    </div>
                    {headerVariables.length > 0 && (
                      <div className="mb-3">
                        <label className="form-label">Header Examples</label>
                        {headerVariables.map((v, idx) => (
                          <input
                            key={idx}
                            type="text"
                            className={`form-control mb-1 ${styles.myInput}`}
                            placeholder={`Example for ${v}`}
                            value={headerExamples[idx] || ""}
                            onChange={(e) => {
                              const newExamples = [...headerExamples];
                              newExamples[idx] = e.target.value;
                              setHeaderExamples(newExamples);
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}

                {["IMAGE", "VIDEO", "DOCUMENT"].includes(headerType) && (
                  <div className="mb-3">
                    <label className="form-label">
                      {headerType.charAt(0) + headerType.slice(1).toLowerCase()}{" "}
                      URL
                    </label>
                    <input
                      type="text"
                      className={`form-control ${styles.myInput}`}
                      placeholder={`Enter ${headerType.toLowerCase()} URL from internet`}
                      value={headerUrl}
                      onChange={(e) => setHeaderUrl(e.target.value)}
                    />
                  </div>
                )}

                {/* Body */}
                <div className="mb-3">
                  <label className="form-label">Body Text</label>
                  <textarea
                    className={`form-control ${styles.myInput}`}
                    rows="4"
                    placeholder="e.g., Hello {{1}}, your order #{{2}} is ready"
                    value={bodyText}
                    onChange={(e) => setBodyText(e.target.value)}
                  ></textarea>
                  {bodyVariables.length > 0 && (
                    <div className="mt-2">
                      <label className="form-label text-light">
                        Body Examples
                      </label>
                      {bodyVariables.map((v, idx) => (
                        <input
                          key={idx}
                          type="text"
                          className={`form-control mb-1 ${styles.myInput}`}
                          placeholder={`Example for ${v}`}
                          value={bodyExamples[idx] || ""}
                          onChange={(e) => {
                            const newExamples = [...bodyExamples];
                            newExamples[idx] = e.target.value;
                            setBodyExamples(newExamples);
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="mb-3">
                  <label className="form-label">Footer Text (optional)</label>
                  <input
                    type="text"
                    className={`form-control ${styles.myInput}`}
                    placeholder="Add footer text"
                    value={footerText}
                    onChange={(e) => setFooterText(e.target.value)}
                  />
                </div>

                {/* Buttons */}
                <div className="mb-3">
                  <label className="form-label">Buttons (optional)</label>
                  <div className="d-flex gap-2 mb-2">
                    <input
                      type="text"
                      className={`form-control ${styles.myInput}`}
                      placeholder="Button Text"
                      value={buttonText}
                      onChange={(e) => setButtonText(e.target.value)}
                    />
                    <select
                      className={`form-select ${styles.myInput}`}
                      value={buttonType}
                      onChange={(e) => setButtonType(e.target.value)}
                    >
                      <option value="QUICK_REPLY">Quick Reply</option>
                      <option value="URL">URL</option>
                      <option value="CALL">Call</option>
                    </select>
                  </div>
                  {buttonType === "URL" && (
                    <input
                      type="text"
                      className={`form-control mb-2 ${styles.myInput}`}
                      placeholder="URL"
                      value={buttonUrl}
                      onChange={(e) => setButtonUrl(e.target.value)}
                    />
                  )}
                  {buttonType === "CALL" && (
                    <input
                      type="text"
                      className={`form-control mb-2 ${styles.myInput}`}
                      placeholder="Phone Number"
                      value={buttonPhone}
                      onChange={(e) => setButtonPhone(e.target.value)}
                    />
                  )}
                  <button
                    type="button"
                    className={`btn btn-outline-primary mb-2`}
                    onClick={addButton}
                  >
                    Add Button
                  </button>

                  {buttons.length > 0 && (
                    <ul className="list-group">
                      {buttons.map((btn, idx) => (
                        <li
                          key={idx}
                          className="list-group-item d-flex justify-content-between align-items-center"
                        >
                          {btn.text}{" "}
                          {btn.url || btn.phone
                            ? `(${btn.url || btn.phone})`
                            : ""}
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => removeButton(idx)}
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Submit */}
                <div className="d-grid mt-4">
                  <button
                    type="submit"
                    className={`btn btn-success btn-lg fw-semibold ${styles.btnhover}`}
                  >
                    Create Template
                  </button>
                </div>

                {/* Preview */}
                <div className="mt-4">
                  <h5 className="text-light">Preview</h5>
                  {headerType === "TEXT" && headerText && (
                    <p className="text-primary">{headerText}</p>
                  )}
                  {["IMAGE", "VIDEO", "DOCUMENT"].includes(headerType) &&
                    headerUrl && (
                      <p className="text-info">
                        {headerType} URL: {headerUrl}
                      </p>
                    )}
                  <p className="text-light">{bodyText}</p>
                  {footerText && <p className="text-secondary">{footerText}</p>}
                  {buttons.length > 0 && (
                    <ul>
                      {buttons.map((b, idx) => (
                        <li key={idx} className="text-light">
                          {b.type}: {b.text}{" "}
                          {b.url || b.phone ? `(${b.url || b.phone})` : ""}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
