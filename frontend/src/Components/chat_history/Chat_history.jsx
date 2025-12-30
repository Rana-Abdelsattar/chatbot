import { Link } from "react-router-dom";
import styles from "./chat_history.module.css";

export default function Chat_history() {
  return (
    <>
      <div className="container-fluid bg-dark p-3 vh-100">
        <nav className="navbar  bg-dark">
          <div className="container-fluid">
            <div className="d-flex justify-content-center align-items-center">
              <div className={`${styles.mainBgColor} p-2 rounded-3 mx-2`}>
                {" "}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-message-square w-6 h-6 text-primary-foreground text-light"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
              </div>
              <h3 className={`${styles.mainColor}`}>Chat History</h3>
            </div>
            <Link to="/connectWhatsApp">
              <button className={`btn ${styles.btnColor} border-0`}>
                Back to Dashboard
              </button>
            </Link>
          </div>
        </nav>

        <div className="content mt-3 p-3 bg-dark">
          <div className="row">
            <div className="col-md-4">
              <div className={`p-3 ${styles.cardBody} `}>
                <div className="title">
                  <h3 className="text-light">Conversations</h3>
                  <span className={`${styles.textColor}`}>
                    0 total conversations
                  </span>
                </div>
                <div className="conversation mb-5 d-flex flex-column justify-content-center align-items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="34"
                    height="34"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-message-square w-12 h-12 mx-auto mb-1 opacity-50 text-light"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                  </svg>
                   <div className={`${styles.textColor}`}>No Conversation Yet</div>
                </div>
              </div>
            </div>
            <div className="col-md-8">
              <div className={`p-3 ${styles.cardBody} `}>
                <div className="title">
                  <h3 className="text-light">Messages</h3>
                  <span className={`${styles.textColor}`}>
                    select conversations to show messages
                  </span>
                </div>
                 <div className="conversation mb-5 d-flex flex-column justify-content-center align-items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="34"
                    height="34"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-message-square w-12 h-12 mx-auto mb-1 opacity-50 text-light"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                  </svg>
                   <div className={`${styles.textColor}`}>Select a conversation to view messages</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
