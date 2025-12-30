import './Checkout.css'
import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

export default function Checkout() {
 const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const checkoutId = searchParams.get("checkoutId");

  useEffect(() => {
    if (!checkoutId) {
      navigate("/connectWhatsApp");
      return;
    }

    window.wpwlOptions = {
      style: "card",
      locale: "en",
      paymentTarget: "_top",
      card: {
        showHolder: true,
        showExpiry: true,
      },
    };

    const script = document.createElement("script");
    script.src = `https://test.oppwa.com/v1/paymentWidgets.js?checkoutId=${checkoutId}`;
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [checkoutId, navigate]);


  return (
    <div className="checkoutPage">
      
      <div className="checkoutCard ">
        <nav className='d-flex'>
             
             <Link to="/connectWhatsApp" className='ms-auto'>
              <button className={`btn p-2 text-light border-0 btnColor`}>
                <i className=" text-light fa-solid fa-arrow-left me-3 "></i>
                Back
              </button>
            </Link>
        
        </nav>
         
        <h3 className="mb-5 text-center">Complete Payment</h3>

        <form
          action={`${window.location.origin}/check-payment-complete`}
          className="paymentWidgets"
          data-brands="VISA MASTER AMEX"
        />
      </div>
   
    </div>
  );

}
