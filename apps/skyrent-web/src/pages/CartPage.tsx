import { useNavigate } from 'react-router-dom';
import { useCartStore, selectTotalPrice } from '../store/cartStore';
import { CartSummary } from '../components/cart/CartSummary';
import styles from './CartPage.module.css';

export function CartPage() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const totalPrice = useCartStore(selectTotalPrice);

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Your Cart</h1>

      <CartSummary items={items} />

      {items.length > 0 && (
        <div className={styles.footer}>
          <span className={styles.total}>Total: ${totalPrice}</span>
          <button onClick={() => navigate('/verification')} className="btn btnPrimary">
            Continue to Verification
          </button>
        </div>
      )}

      {items.length === 0 && (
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
