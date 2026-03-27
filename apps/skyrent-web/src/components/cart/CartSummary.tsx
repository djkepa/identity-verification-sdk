import { Trash2 } from 'lucide-react';
import type { CartItem } from '../../store/cartStore';
import { useCartStore } from '../../store/cartStore';
import { RENTAL_DURATION_OPTIONS } from '../../data/drones';
import styles from './CartSummary.module.css';

interface CartSummaryProps {
  items: CartItem[];
  readOnly?: boolean;
}

export function CartSummary({ items, readOnly = false }: CartSummaryProps) {
  const removeItem = useCartStore((state) => state.removeItem);
  const updateDuration = useCartStore((state) => state.updateDuration);

  if (items.length === 0) {
    return <p className={styles.empty}>Your cart is empty.</p>;
  }

  return (
    <div className={styles.list}>
      {items.map((item) => (
        <div key={item.droneId} className={styles.item}>
          <div className={styles.itemInfo}>
            <div className={styles.itemName}>{item.name}</div>
            <div className={styles.itemRate}>${item.pricePerDay}/day</div>
          </div>
          <div className={styles.itemControls}>
            {readOnly ? (
              <span className={styles.daysReadonly}>
                {item.rentalDays} {item.rentalDays === 1 ? 'day' : 'days'}
              </span>
            ) : (
              <label className={styles.daysLabel}>
                Days:
                <select
                  value={item.rentalDays}
                  onChange={(e) => updateDuration(item.droneId, Number(e.target.value))}
                  className={styles.daysSelect}
                >
                  {RENTAL_DURATION_OPTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <span className={styles.itemTotal}>${item.pricePerDay * item.rentalDays}</span>
            {!readOnly && (
              <button
                onClick={() => removeItem(item.droneId)}
                className={styles.removeBtn}
                aria-label={`Remove ${item.name}`}
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
