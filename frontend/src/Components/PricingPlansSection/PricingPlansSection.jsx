import styles from './PricingPlanSection.module.css'

const PricingPlansSection = ({ plans,onSubscribe }) => {
  return (
    <section className={`${styles.subscriptionSection}`}>
      <h2 className={`${styles.sectionTitle}`}>Choose Your Plan</h2>
      <p className={`${styles.sectionSubtitle}`}>
        Unlock all chatbot features by subscribing to a plan
      </p>

      <div className={`${styles.plansGrid}`}>
        {plans?.map((plan) => (
          <div
            key={plan._id}
            className={`${styles.planCard} ${plan.isPopular ? "popular" : ""}`}
          >
            {plan.isPopular && (
              <span className={`${styles.popularBadge}`}>MOST POPULAR</span>
            )}

            <h3>{plan.name}</h3>

            <p className={`${styles.price}`}>
              ${plan.price} <span>/ month</span>
            </p>

            <ul className={`${styles.features}`}>
              <li>✔ {plan.messageLimit.toLocaleString()} Messages</li>
             
            </ul>

            <button
              onClick={() => onSubscribe && onSubscribe(plan)} 
            className={`${styles.btnPrimary}`}>
              Subscribe
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PricingPlansSection;