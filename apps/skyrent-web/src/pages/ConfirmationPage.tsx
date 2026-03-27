import { Link, useLocation, Navigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import styles from './ConfirmationPage.module.css';

export function ConfirmationPage() {
  const location = useLocation();

  if (!location.state?.rentalComplete) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.icon}>
        <CheckCircle2 size={28} aria-hidden="true" />
      </div>
      <h1 className={styles.heading}>Rental Confirmed</h1>
      <p className={styles.description}>
        Your drone rental has been confirmed. You will receive a confirmation email shortly.
      </p>
      <Link to="/" className="btn btnPrimary">
        Browse More Drones
      </Link>
    </div>
  );
}
