import { useState } from 'react';
import { drones } from '../data/drones';
import { DroneGrid } from '../components/drones/DroneGrid';
import { useCartStore } from '../store/cartStore';
import type { Drone } from '../data/drones';
import styles from './BrowsePage.module.css';

const FILTER_LABELS: Record<'all' | 'filming' | 'cargo', string> = {
  all: 'All Drones',
  filming: 'Filming',
  cargo: 'Cargo',
};

export function BrowsePage() {
  const [filter, setFilter] = useState<'all' | 'filming' | 'cargo'>('all');
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = (drone: Drone, days: number) => {
    addItem({
      droneId: drone.id,
      name: drone.name,
      pricePerDay: drone.pricePerDay,
      rentalDays: days,
      category: drone.category,
    });
  };

  const filmingDrones = drones.filter((d) => d.category === 'filming');
  const cargoDrones = drones.filter((d) => d.category === 'cargo');

  return (
    <div>
      <h1 className={styles.heading}>Browse Drones</h1>

      <div className={styles.filters}>
        {(['all', 'filming', 'cargo'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={
              filter === cat ? `${styles.filterBtn} ${styles.filterBtnActive}` : styles.filterBtn
            }
          >
            {FILTER_LABELS[cat]}
          </button>
        ))}
      </div>

      {filter === 'all' ? (
        <>
          <section>
            <h2 className={styles.sectionHeading}>Filming Drones</h2>
            <DroneGrid drones={filmingDrones} onAddToCart={handleAddToCart} />
          </section>
          <section className={styles.section}>
            <h2 className={styles.sectionHeading}>Cargo Drones</h2>
            <DroneGrid drones={cargoDrones} onAddToCart={handleAddToCart} />
          </section>
        </>
      ) : (
        <DroneGrid
          drones={drones.filter((d) => d.category === filter)}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
}
