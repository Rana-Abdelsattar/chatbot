import  { useState } from "react";
import styles from "./BotCreation.module.css";
import { Link } from "react-router-dom";

export default function BotCreation() {
  const [botName, setBotName] = useState("");
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [flows, setFlows] = useState([
    { id: 1, name: "Flow 1", keyword: "", reply: "", action: "" },
  ]);

  const addFlow = () => {
    const newFlowId = flows.length + 1;
    setFlows([
      ...flows,
      {
        id: newFlowId,
        name: `Flow ${newFlowId}`,
        keyword: "",
        reply: "",
        action: "",
      },
    ]);
  };

  const handleFlowChange = (id, field, value) => {
    setFlows(
      flows.map((flow) => (flow.id === id ? { ...flow, [field]: value } : flow))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const botData = { botName, welcomeMessage, isActive, flows };
    console.log("Bot Data:", botData);
    // send to API here
  };

  const deleteFlow = (id) => {
    const updatedFlows = flows
      .filter((flow) => flow.id !== id)
      .map((flow, index) => ({
        ...flow,
        id: index + 1,
        name: `Flow ${index + 1}`,
      }));
    setFlows(updatedFlows);
  };
  return (
    <>
      <div className="container-fluid bg-dark p-3 ">
        {/* ============navbar================= */}
        <nav className="navbar  bg-dark p-3">
          <div className="container-fluid ">
            <Link to="/connectWhatsApp">
              <button className={`btn p-2 ${styles.btnColor} border-0`}>
                <i className="fa-solid fa-arrow-left me-3 "></i>
                Back to Dashboard
              </button>
            </Link>
          </div>
        </nav>

        {/* -=============Basic Information ================== */}
        <div
          className={`card mx-2 bg-dark p-5 d-flex flex-column  w-75 justify-content-center align-items-center`}
        >
          <form onSubmit={handleSubmit} className={`w-100`}>
            <div className="p-3">
              <h1 className="text-light">Create New Bot</h1>
              <p className={`${styles.textColor}`}>
                Configure your chatbot's responses and behavior
              </p>
            </div>
            <div className={`${styles.border} p-4`}>
              <p className="text-light">
                <strong>Basic Information</strong>
              </p>
              <span className={`${styles.textColor}`}>
                Set up your bot's name and welcome message
              </span>
              <div className={`card bg-dark w-75`}>
                <div>
                  <label className="text-light mb-1 mt-3">Bot Name</label>
                  <input
                    type="text"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    placeholder="e.g., Customer Support Bot"
                    className={`form-control ${styles.myInput}`}
                  />
                </div>

                <div>
                  <label className="text-light mb-1 mt-3">
                    Welcome Message
                  </label>
                  <input
                    type="text"
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                    placeholder="Hello! How can I help you today?"
                    className={`form-control ${styles.myInput} mb-3`}
                  />
                </div>

                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="botToggle"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    style={{
                      backgroundColor: "#471991",
                      width: "50px",
                      height: "25px",
                    }}
                  />
                  <label
                    className="form-check-label text-light ms-2"
                    htmlFor="botToggle"
                  >
                    Bot is {isActive ? "Active" : "Inactive"}
                  </label>
                </div>
              </div>
            </div>
            {/* ===========flows=============== */}
            <div className={`Flows p-5 mt-3 bg-dark p-5 ${styles.border}`}>
              <div className={`d-flex justify-content-between `}>
                <div>
                  {" "}
                  <h3 className="text-light">Bot Flows</h3>
                  <span className={`${styles.textColor}`}>
                    Define keywords and automatic responses
                  </span>
                </div>

                <button
                  type="button"
                  onClick={addFlow}
                  style={{
                    padding: "10px 20px",
                    background: "#6c28d9",
                    color: "white",
                    border: "none",
                    borderRadius: 5,
                    cursor: "pointer",
                    marginBottom: 20,
                  }}
                >
                  Add Flow
                </button>
              </div>

              {/* ========================== */}
              {flows.map((flow) => (
                <div
                  className={`${styles.border} p-3 my-4 d-flex justify-content-between align-items-start`}
                  key={flow.id}
                >
                  <div style={{ flex: 1 }}>
                    <h4 className="text-light">{flow.name}</h4>

                    <div style={{ marginBottom: 10 }}>
                      <label className="text-light mb-2">Keyword/Trigger</label>
                      <input
                        type="text"
                        value={flow.keyword}
                        onChange={(e) =>
                          handleFlowChange(flow.id, "keyword", e.target.value)
                        }
                        placeholder="e.g., hello, pricing, support"
                        className={`form-control ${styles.myInput} mb-3`}
                      />
                    </div>

                    <div style={{ marginBottom: 10 }}>
                      <label className="text-light mb-2">Reply Message</label>
                      <input
                        type="text"
                        value={flow.reply}
                        onChange={(e) =>
                          handleFlowChange(flow.id, "reply", e.target.value)
                        }
                        placeholder="Bot's response to this keyword"
                        className={`form-control ${styles.myInput} mb-3`}
                      />
                    </div>

                    <div style={{ marginBottom: 10 }}>
                      <label className="text-light mb-2">
                        Action (Optional)
                      </label>
                      <input
                        type="text"
                        value={flow.action}
                        onChange={(e) =>
                          handleFlowChange(flow.id, "action", e.target.value)
                        }
                        placeholder="e.g., create_booking, send_email"
                        className={`form-control ${styles.myInput} mb-3`}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn ms-3"
                    onClick={() => deleteFlow(flow.id)}
                    title="Delete Flow"
                  >
                    <i class="fa-solid fa-trash text-danger "></i>
                  </button>
                </div>
              ))}

              {/* ========================= */}
            </div>

            <br />
            <button
              type="submit"
              className={`btn btnhover text-light p-2 w-100 ${styles.mainBgColor} ${styles.btnhover}`}
            >
              Create Bot
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
