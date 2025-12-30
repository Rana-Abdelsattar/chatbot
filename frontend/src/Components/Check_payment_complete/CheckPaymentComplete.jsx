
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios'
export default function CheckPaymentComplete() {
  const navigate = useNavigate();
  const location = useLocation()

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const resourcePath = params.get("resourcePath");

    if (!resourcePath) {
      navigate("/payment-failed");
      return;
    }

    const verifyPayment = async () => {
      try {
        const res = await axios.get(`https://chatbotdemo.digipresence.net/api/payment/complete?resourcePath=${encodeURIComponent(resourcePath)}`);
        if (res.data.success) navigate("/payment-success");
        else navigate("/payment-failed");
      } catch {
        navigate("/payment-failed");
      }
    };

    verifyPayment();
  }, [location, navigate]);

  return <div>Payment is being verified</div>;
}
