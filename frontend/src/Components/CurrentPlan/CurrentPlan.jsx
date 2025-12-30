import styles from './CurrentPlan.module.css'

const CurrentPlan = ({ subscription }) => {
  const { plan, billingCycle, endDate } = subscription;

  return (
    <section className={`${styles.subscriptionSection}`}>
      <h2 className={`${styles.sectionTitle}`}>Your Current Plan</h2>

      <div className={`${styles.planCard} ${styles.activePlan}`}>
        <div className={`${styles.planHeader}`}>
          <h3>{plan.name}</h3>
          <span className={`${styles.badge}`}>ACTIVE</span>
        </div>

        <p className={`${styles.price}`}>
          ${plan.price} <span>/ {billingCycle}</span>
        </p>

        <ul className={`${styles.features}`}>
          <li>✔ {plan.messageLimit.toLocaleString()} Messages</li>
          
        </ul>

        <div className={`${styles.planFooter}`}>
          <p className={`${styles.expiry}`}>
            Valid until {new Date(endDate).toLocaleDateString()}
          </p>

          <button className={`${styles.btnOutline}`}>
            Manage Subscription
          </button>
        </div>
      </div>
    </section>
  );
};

export default CurrentPlan;