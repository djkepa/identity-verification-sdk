import type { Drone } from '../../data/drones';
import { DroneCard } from './DroneCard';
import styles from './DroneGrid.module.css';

interface DroneGridProps {
  drones: Drone[];
  onAddToCart: (drone: Drone, days: number) => void;
}

export function DroneGrid({ drones, onAddToCart }: DroneGridProps) {
  if (drones.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyText}>No drones match this filter.</p>
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {drones.map((drone) => (
        <DroneCard key={drone.id} drone={drone} onAddToCart={onAddToCart} />
      ))}
    </div>
  );
}
