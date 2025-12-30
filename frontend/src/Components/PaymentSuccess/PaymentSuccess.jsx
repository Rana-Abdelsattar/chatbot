
import { useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import style from './PaymentSuccess.module.css'
export default function PaymentSuccess() {
const navigate = useNavigate();

  const handleGoDashboard = () => {
    navigate("/connectWhatsApp");
  };

  return (
    <div className={`${style.container}`}>
      <div className={`${style.card}`}>
        <CheckCircle size={64} color="#28a745" className="icon" />
        <h2 className={`${style.title}`}>Payment Successful!</h2>
        <p className={`${style.message}`}>
          Thank you! Your payment has been completed successfully.
        </p>
        <button className={`${style.button}`} onClick={handleGoDashboard}>
          Go to Back
        </button>
      </div>
    </div>
  );
}
