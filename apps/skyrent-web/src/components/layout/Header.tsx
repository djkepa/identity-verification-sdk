import { Link } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';
import { Crosshair, ShoppingCart } from 'lucide-react';
import styles from './Header.module.css';

export function Header() {
  const itemCount = useCartStore((state) => state.items.length);

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.logo}>
        <div className={styles.logoMark}>
          <Crosshair size={18} color="white" strokeWidth={2} aria-hidden="true" />
        </div>
        SkyRent
      </Link>
      <nav className={styles.nav}>
        <Link to="/" className={styles.navLink}>
          Browse
        </Link>
        <Link to="/cart" className={styles.cartLink}>
          <ShoppingCart size={16} aria-hidden="true" />
          Cart
          {itemCount > 0 && <span className={styles.cartBadge}>{itemCount}</span>}
        </Link>
      </nav>
    </header>
  );
}
