import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useCartStore, selectTotalPrice } from '../store/cartStore';
import { CartSummary } from '../components/cart/CartSummary';
import { verificationSession } from '../utils/verificationSession';
import type { IdentityData } from '@skyrent/identity-sdk';
import styles from './CheckoutPage.module.css';

export function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const totalPrice = useCartStore(selectTotalPrice);
  const clearCart = useCartStore((state) => state.clearCart);

  const verificationResult = (location.state?.verificationResult ?? verificationSession.load()) as
    | IdentityData
    | undefined;

  if (!verificationResult || verificationResult.status !== 'verified') {
    return <Navigate to="/verification" replace />;
  }

  const handleCompleteRental = () => {
    clearCart();
    verificationSession.clear();
    navigate('/confirmation', { state: { rentalComplete: true } });
  };

  const { selfieUrl, phone, address, score } = verificationResult;

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Checkout</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>Verified Identity</h2>
        <div className={styles.identityCard}>
          {selfieUrl && (
            <img src={selfieUrl} alt="Verified selfie" className={styles.selfieAvatar} />
          )}
          <div className={styles.identityBody}>
            <div className={styles.verifiedBadge}>
              <span className={styles.verifiedDot} aria-hidden="true" />
              Identity verified — Score: {score}/100
            </div>
            <div className={styles.identityGrid}>
              <div>
                <span className={styles.identityFieldLabel}>Phone: </span>
                {phone || '—'}
              </div>
              <div>
                <span className={styles.identityFieldLabel}>Address: </span>
                {address.street}, {address.city}, {address.state} {address.postalCode},{' '}
                {address.country}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>Rental Summary</h2>
        <CartSummary items={items} readOnly />
      </section>

      {items.length > 0 ? (
        <div className={styles.cartFooter}>
          <button onClick={handleCompleteRental} className="btn btnSuccess">
            Complete Rental — ${totalPrice}
          </button>
        </div>
      ) : (
        <div className={styles.empty}>
          <p className={styles.emptyText}>Your cart is empty.</p>
          <button onClick={() => navigate('/')} className="btn btnPrimary">
            Browse Drones
          </button>
        </div>
      )}
    </div>
  );
}
