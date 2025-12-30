import  {useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./connect-whatsapp.module.css";
import axios from "axios";
import SubscriptionContext from "../Context/SubscriptionContext.jsx"; 
import CurrentPlan from "../CurrentPlan/CurrentPlan.jsx";
import PricingPlansSection from "../PricingPlansSection/PricingPlansSection.jsx";

export default function ConnectWhatsApp() {
  const [fbLoaded, setFbLoaded] = useState(false);
  const [Alltemplates,setAllTemplates]=useState([])
  const [approvedTemplates,setApprovedTemplates]=useState([])
  const [isLoading,setIsLoading]=useState(false)
  // const [isCreatingCheckout, setIsCreatingCheckout] = useState(false);
// const [checkoutId, setCheckoutId] = useState(null);
const [selectedPlan, setSelectedPlan] = useState(null);
  const navigate = useNavigate();

  const {subscription,hasSubscription}= useContext(SubscriptionContext)
  console.log({subscription})

//handle plan subscription 
const handleSubscribe = async (plan) => {
  try {
  
    setSelectedPlan(plan);

    const res = await axios.post("https://chatbotdemo.digipresence.net/api/payment/checkout",
      { planId: plan._id },
      {
        headers: {
          token: localStorage.getItem("token"),
        },
      }
    );

  
    navigate(`/checkout?checkoutId=${res.data.checkoutId}`);
    console.log("CheckoutId ready:", res.data.checkoutId);
  } catch (err) {
    console.error("Failed to create checkout", err);
  } 
};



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
        setAllTemplates(res?.data?.AllTemplates);

        console.log('All templates', res?.data?.AllTemplates)

       const approved= res?.data?.AllTemplates.filter((template)=> template.status === "APPROVED")
       setApprovedTemplates(approved)
       console.log("approved templates",approvedTemplates)
      }
       await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('error while fetching approved template',error);

    } finally {
    setIsLoading(false); 
  }
  };

  

  useEffect(() => {
    // Message listener
    const handleMessage = (event) => {
      if (
        !["https://www.facebook.com", "https://web.facebook.com"].includes(
          event.origin
        )
      )
        return;

      let data;
      try {
        data =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        console.log("Non-JSON message received:", event.data);
        return;
      }

      if (data.type === "WA_EMBEDDED_SIGNUP") {
        if (data.event === "FINISH") {
          const { phone_number_id, waba_id, business_id } = data.data;

          console.log(
            "WhatsApp signup finished!",
            data.data,
            phone_number_id,
            waba_id
          );
          localStorage.setItem("phone_number_id", phone_number_id);
          localStorage.setItem("waba_id", waba_id);
          localStorage.setItem("business_id", business_id);
        } else if (data.event === "CANCEL") {
          console.warn("User cancelled WhatsApp signup");
        } else if (data.event === "ERROR") {
          console.error(
            "Error during WhatsApp signup:",
            data.data.error_message
          );
        }
      }
    };

    window.addEventListener("message", handleMessage);

    // Load FB SDK
    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.defer = true;
    script.crossOrigin = "anonymous";
    script.onload = () => {
      window.FB.init({
        appId: "493508135956871",
        autoLogAppEvents: true,
        xfbml: true,
        version: "v24.0",
      });
      setFbLoaded(true);
      console.log(" FB SDK loaded");
    };
    document.body.appendChild(script);

    return () => {
      window.removeEventListener("message", handleMessage);
      document.body.removeChild(script);
    };
  }, []);

  useEffect(()=>{
fetchAllTemplates()

  },[])


  const launchWhatsAppSignup = () => {
    if (!fbLoaded || typeof FB === "undefined") {
      console.error("FB SDK not loaded yet!");
      return;
    }

    console.log("🚀 Launching WhatsApp Embedded Signup...");
    FB.login(
      (response) => {
        if (response.authResponse) {
          const code = response.authResponse.code;
          console.log("✅ Received authorization code:", code);

          fetch(`https://chatbotdemo.digipresence.net/api/exchange-code`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              code,
              redirect_uri: "https://chatbotdemo.digipresence.net/",
            }),
          })
            .then((res) => res.json())
            .then((data) => {
              console.log("Access Token Response from backend:", data);
              // =========send whatsapp account data to create collection
              if (data.access_token) {
                localStorage.setItem("access_token", data.access_token);
                fetch(
                  `https://chatbotdemo.digipresence.net/api/createBusinessAcount`,
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      access_token: localStorage.getItem("access_token"),
                      phone_number_id: localStorage.getItem("phone_number_id"),
                      waba_id: localStorage.getItem("waba_id"),
                      token: localStorage.getItem("token"),
                    }),
                  }
                )
                  .then((res) => res.json())
                  .then((data) => {
                    console.log("User", data);
                    //navigate to subscribe WABA
                    navigate("/subscribeWABA");
                  })
                  .catch((err) =>
                    console.log(
                      "Error While sending whatsapp business account data",
                      err
                    )
                  );
              } else {
                console.error("No access token in backend response:", data);
              }
            })
            // ===========================
            .catch((err) =>
              console.error("Error sending code to backend:", err)
            );
        } else {
          console.warn("User cancelled or closed login dialog.");
        }
      },
      {
        config_id: "717553733992745",
        response_type: "code",
        override_default_response_type: true,
        extras: {
          setup: {},
          featureType: "whatsapp_business_app_onboarding",
          sessionInfoVersion: "3",
        },
      }
    );
  };

  return (
    <>
      <div className="container-fluid  bg-dark p-3">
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
              <h3 className={`${styles.mainColor}`}>ChatBot Manager</h3>
            </div>
            <Link to='/login'>
            <button className={`btn ${styles.btnColor} border-0`} >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-log-out w-4 h-4 mr-2 me-2"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" x2="9" y1="12" y2="12"></line>
              </svg>
              Sign Out
            </button>
            </Link>
            
          </div>
        </nav>
        {/* ======================================body=============================== */}
        <div className="title my-4 p-3">
          <h1 className="text-light">Welcome back!</h1>
          <p className={`${styles.textColor}`}>
            Manage your chatbots and templates
          </p>
        </div>
       {/* ======================subscriptions to plan ================================== */}

        <div className="mt-2 p-3">
        {hasSubscription && subscription ? (
          <CurrentPlan subscription={subscription} />
        ) : (
          <PricingPlansSection plans={subscription?.plan || []}  
          onSubscribe={(plan) => {
            handleSubscribe(plan)
            
  }}/>
        )}
      </div>

{/* ============================== */}
        <div className={`section bg-dark my-3 p-3`}  style={{
    pointerEvents: hasSubscription ? "auto" : "none",
    opacity: hasSubscription ? 1 : 0.5,
  }}>
          <div className="row">
            <div className="col-md-3">
              <div className={`card bg-dark p-3 ${styles.cardBody}`}>
                <div className="cardTitle d-flex align-align-items-center ">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`lucide me-2 lucide-bot w-5 h-5 ${styles.mainColor}`}
                  >
                    <path d="M12 8V4H8"></path>
                    <rect width="16" height="12" x="4" y="8" rx="2"></rect>
                    <path d="M2 14h2"></path>
                    <path d="M20 14h2"></path>
                    <path d="M15 13v2"></path>
                    <path d="M9 13v2"></path>
                  </svg>
                  <h4 className="text-light">Bot Flows</h4>
                </div>
                <span className={`${styles.textColor}`}>
                  Create and manage your <br></br>chatbot flows
                </span>
                <p className="text-light mt-3 fw-bold">0</p>
                <span className={`${styles.textColor} mb-3`}>0 Active</span>
                <div className="cardFooter">
                  <button
                    onClick={launchWhatsAppSignup}
                    className={`btn btnhover text-light  w-100 ${styles.mainBgColor} ${styles.btnhover}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-plus w-4 h-4 mr-2 me-4"
                    >
                      <path d="M5 12h14"></path>
                      <path d="M12 5v14"></path>
                    </svg>
                    Create New Bot
                  </button>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className={`card bg-dark p-3 ${styles.cardBody}`}>
                <div className="cardTitle d-flex align-align-items-center ">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    className={`lucide lucide-file-text w-5 h-5 me-2 ${styles.mainColor}`}
                  >
                    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path>
                    <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
                    <path d="M10 9H8"></path>
                    <path d="M16 13H8"></path>
                    <path d="M16 17H8"></path>
                  </svg>
                  <h4 className="text-light">Templates</h4>
                </div>
                <span className={`${styles.textColor}`}>
                  Manage your message <br></br>templates
                </span>
                <p className="text-light mt-3 fw-bold">All Templates: {Alltemplates?.length}</p>
                <span className={`${styles.textColor} mb-3`}>Approved: {approvedTemplates?.length}</span>
                <div className="cardFooter">
                  <Link to='/template'>
                     <button
                    className={`btn btnhover text-light  w-100 ${styles.mainBgColor} ${styles.btnhover}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-plus w-4 h-4 mr-2 me-4"
                    >
                      <path d="M5 12h14"></path>
                      <path d="M12 5v14"></path>
                    </svg>
                    Create Template
                  </button>
                  </Link>
               
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className={`card bg-dark p-3 ${styles.cardBody}`}>
                <div className="cardTitle d-flex align-align-items-center ">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class={`lucide lucide-send w-5 h-5 me-2 ${styles.mainColor}`}
                  >
                    <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"></path>
                    <path d="m21.854 2.147-10.94 10.939"></path>
                  </svg>
                  <h4 className="text-light">Campaigns</h4>
                </div>
                <span className={`${styles.textColor}`}>
                  Send bulk messages to <br></br>customers
                </span>
                <p className="text-light mt-3 fw-bold">0</p>
                <span className={`${styles.textColor} mb-3`}>0 Sent</span>
                <div className="cardFooter">
                  <Link to='/Campaign'>
                  
                   <button
                    className={`btn btnhover text-light  w-100 ${styles.mainBgColor} ${styles.btnhover}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`lucide lucide-plus w-4 h-4 mr-2 me-4`}
                    >
                      <path d="M5 12h14"></path>
                      <path d="M12 5v14"></path>
                    </svg>
                    Create Campaign
                  </button>
                  </Link>
                 
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className={`card bg-dark p-3 ${styles.cardBody}`}>
                <div className="cardTitle d-flex align-align-items-center ">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    className={`lucide lucide-history w-5 h-5 me-2 ${styles.mainColor}`}
                  >
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                    <path d="M3 3v5h5"></path>
                    <path d="M12 7v5l4 2"></path>
                  </svg>
                  <h4 className="text-light">Chat History</h4>
                </div>
                <span className={`${styles.textColor}`}>
                  View conversation logs
                </span>
                
                <p className="text-light mt-3 fw-bold">0</p>
                <span className={`${styles.textColor} mb-3 `}>0 Active</span>
                <div className="cardFooter">
                  <Link to="/chatHistory">
                   <button
                    className={`btn btnhover text-light mt-4 w-100 ${styles.mainBgColor} ${styles.btnhover}`}
                  >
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
                      className="lucide lucide-history w-4 h-4 mr-2 me-3"
                    >
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                      <path d="M3 3v5h5"></path>
                      <path d="M12 7v5l4 2"></path>
                    </svg>
                    Chat History
                  </button>
                  </Link>
                 
                </div>
              </div>
            </div>
          </div>
        </div>
{/* ==========================footer====================== */}
        <div className={`section bg-dark my-3 p-3 ${styles.cardBody}`}>
          <h3 className="text-light">Recent Bots</h3>
          <span className={`${styles.textColor}`}>
            Your latest chatbot configurations
          </span>
          <div className="sectionBody d-flex flex-column align-content-center align-items-center   ">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              class="lucide lucide-bot w-12 h-12 mx-auto mb-4 text-light"
            >
              <path d="M12 8V4H8"></path>
              <rect width="16" height="12" x="4" y="8" rx="2"></rect>
              <path d="M2 14h2"></path>
              <path d="M20 14h2"></path>
              <path d="M15 13v2"></path>
              <path d="M9 13v2"></path>
            </svg>
            <p className={`${styles.textColor}`}>No bots created yet</p>
             
<button className={`btn ${styles.createBtn} border-0 w-25 p-2`} >
          
              Create Your First Bot
            </button>
            
          </div>
          
        </div>


      </div>
    </>
  );
}
