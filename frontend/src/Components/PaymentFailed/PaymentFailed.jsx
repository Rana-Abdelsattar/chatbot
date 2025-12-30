import style from './PaymentFailed.module.css'
import { useNavigate } from 'react-router-dom';
import { XCircle } from "lucide-react";

export default function PaymentFailed() {
 const navigate = useNavigate();

  const handleRetry = () => {
    navigate("/checkout"); 
  };

  return (
    <div className={`${style.container}`}>
      <div className={`${style.card}`}>
        <XCircle size={64} color="#dc3545" className="icon" />
        <h2 className={`${style.title}`}>Payment Failed</h2>
        <p className={`${style.message}`}>
          Oops! Something went wrong with your payment. Please try again.
        </p>
        <button className={`${style.button}`} onClick={handleRetry}>
          Retry Payment
        </button>
      </div>
    </div>
  );
}
