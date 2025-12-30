import { createContext, useState, useEffect } from "react";
import axios from "axios";

const SubscriptionContext = createContext();

export function SubscriptionProvider({ children }) {
  const [subscription, setSubscription] = useState(null);
  const [hasSubscription, setHasSubscription] = useState(false);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const res = await axios.get("https://chatbotdemo.digipresence.net/Plans/ISsubscripe",
          {
            headers:{
              token:localStorage.getItem('token'),
               "Content-Type": "application/json",
            }
          }
        );

        if (res.data.hasSubscription) {
          setSubscription(res.data.subscription);
          setHasSubscription(true);
        } else {
          setSubscription(res.data);
          setHasSubscription(false);
        }
      } catch (err) {
        console.error("Failed to fetch subscription:", err);
      }
    };

    fetchSubscription();
  }, []);

  return (
    <SubscriptionContext.Provider
      value={{
        subscription,
        hasSubscription,
        setSubscription,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export default SubscriptionContext;