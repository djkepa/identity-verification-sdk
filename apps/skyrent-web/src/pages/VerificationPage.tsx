import { Navigate, useNavigate } from 'react-router-dom';
import { VerificationFlow } from '../components/verification/VerificationFlow';
import { useCartStore } from '../store/cartStore';
import { verificationSession } from '../utils/verificationSession';
import type { IdentityData } from '@skyrent/identity-sdk';
import styles from './VerificationPage.module.css';

export function VerificationPage() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const handleVerificationComplete = (data: IdentityData) => {
    verificationSession.save(data);
    navigate('/checkout', { state: { verificationResult: data } });
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Identity Verification</h1>
      <p className={styles.subheading}>
        Complete identity verification to proceed with your rental.
      </p>
      <VerificationFlow onComplete={handleVerificationComplete} />
    </div>
  );
}
