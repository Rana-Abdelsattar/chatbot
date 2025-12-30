
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Login from "./Components/LogIn/Login.jsx";
import SignUp from "./Components/SignUp/SignUp.jsx";
import ConnectWhatsApp from "./Components/connect_Whatsapp/ConnectWhatsApp.jsx";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SubscribeWABA from "./Components/SubscribeWABA/SubscribeWABA.jsx";
import Campaign from "./Components/Campaign_Manager/Campaign.jsx";
import Template from "./Components/Template/Template.jsx";
import BotCreation from "./Components/BotCreation/BotCreation.jsx";
import Chat_history from "./Components/chat_history/Chat_history.jsx";
import Templatetest from "./Components/templateTest/Templatetest.jsx";
import ProtectedRoute from "./Components/protectedRoute/ProtectedRoute.jsx";
import CampaignHistory from "./Components/Campaigns-History/CampaignHistory.jsx";
import CampaignDetails from "./Components/Campaign-details/CampaignDetails.jsx";
import { SubscriptionProvider } from "./Components/Context/SubscriptionContext.jsx";
import Checkout from "./Components/Checkout/Checkout.jsx";
import CheckPaymentComplete from "./Components/Check_payment_complete/CheckPaymentComplete.jsx";
import PaymentSuccess from "./Components/PaymentSuccess/PaymentSuccess.jsx";
import PaymentFailed from "./Components/PaymentFailed/PaymentFailed.jsx";

export default function App() {
  const routers = createBrowserRouter([
    { path: "/", element: <Login /> },
    { path: "login", element: <Login /> },
    { path: "register", element: <SignUp /> },
    { path: "connectWhatsApp", element:<ProtectedRoute><ConnectWhatsApp /> </ProtectedRoute> },
    { path: "subscribeWABA", element:<ProtectedRoute><SubscribeWABA /></ProtectedRoute>  },
    {path:"Campaign",element: <ProtectedRoute><Campaign/></ProtectedRoute>},
    {path:"template",element:<ProtectedRoute><Template/></ProtectedRoute>},
    {path:"botCreation",element:<ProtectedRoute><BotCreation/></ProtectedRoute> },
    {path:"chatHistory",element:<ProtectedRoute><Chat_history/></ProtectedRoute>},
    {path:"templateTest",element: <ProtectedRoute><Templatetest/></ProtectedRoute>},
    {path:"campaignHistory",element: <ProtectedRoute><CampaignHistory/></ProtectedRoute>},
    {path:"campaignDetails/:id",element: <ProtectedRoute><CampaignDetails/></ProtectedRoute>},
    {path:"checkout",element: <Checkout/>},
    {path:"check-payment-complete",element: <CheckPaymentComplete/>},
    {path:"payment-success",element:<PaymentSuccess/>},
    {path:"payment-failed",element: <PaymentFailed/>},



    








    { path: "*", element: <h1>Not found 404</h1> },
  ]);

  return (
    <SubscriptionProvider>
      <RouterProvider router={routers}></RouterProvider>
      <ToastContainer position="top-right" autoClose={3000} transition:Bounce />
    </SubscriptionProvider>
  );
}
