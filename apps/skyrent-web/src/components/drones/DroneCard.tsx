import { useState, useEffect, useRef } from 'react';
import { Wind, Star } from 'lucide-react';
import { type Drone, RENTAL_DURATION_OPTIONS } from '../../data/drones';
import styles from './DroneCard.module.css';

interface DroneCardProps {
  drone: Drone;
  onAddToCart: (drone: Drone, days: number) => void;
}

export function DroneCard({ drone, onAddToCart }: DroneCardProps) {
  const [days, setDays] = useState(1);
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isRented = drone.availability === 'rented';

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  const handleAddToCart = () => {
    if (isRented) return;
    onAddToCart(drone, days);
    setAdded(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => setAdded(false), 1500);
  };

  const cardClass = [styles.card, isRented ? styles.cardRented : ''].filter(Boolean).join(' ');
  const btnClass = [
    styles.addBtn,
    isRented ? styles.addBtnRented : added ? styles.addBtnAdded : styles.addBtnAvailable,
  ].join(' ');
  const priceTotalClass = [styles.priceTotal, isRented ? styles.priceTotalRented : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cardClass}>
      <div className={styles.imageWrapper}>
        {!imgError && drone.images[0] ? (
          <img
            src={drone.images[0]}
            alt={drone.name}
            onError={() => setImgError(true)}
            className={styles.image}
          />
        ) : (
          <div className={styles.imageFallback}>
            <Wind size={48} strokeWidth={1} aria-hidden="true" />
          </div>
        )}
        {isRented && <div className={styles.rentedBadge}>Rented</div>}
        {drone.category === 'cargo' && drone.specs.payload && (
          <div className={styles.payloadBadge}>📦 {drone.specs.payload}</div>
        )}
      </div>

      <div className={styles.body}>
        <div>
          <div className={styles.brand}>{drone.brand}</div>
          <h3 className={styles.name}>{drone.name}</h3>
        </div>

        <div className={styles.rating}>
          <Star size={13} fill="currentColor" className={styles.ratingValue} aria-hidden="true" />
          <span className={styles.ratingValue}>{drone.rating.toFixed(1)}</span>
          <span className={styles.ratingCount}>({drone.reviews} reviews)</span>
        </div>

        <p className={styles.description}>{drone.description}</p>

        <div className={styles.specs}>
          <span className={styles.specPill}>
            <span className={styles.specLabel}>Speed</span>
            {drone.specs.maxSpeed}
          </span>
          <span className={styles.specPill}>
            <span className={styles.specLabel}>Range</span>
            {drone.specs.range}
          </span>
          <span className={styles.specPill}>
            <span className={styles.specLabel}>Flight</span>
            {drone.specs.flightTime}
          </span>
          <span className={styles.specPill}>
            <span className={styles.specLabel}>Weight</span>
            {drone.specs.weight}
          </span>
          {drone.specs.camera && (
            <span className={styles.specPill}>
              <span className={styles.specLabel}>Camera</span>
              {drone.specs.camera}
            </span>
          )}
          {drone.specs.payload && (
            <span className={styles.specPill}>
              <span className={styles.specLabel}>Payload</span>
              {drone.specs.payload}
            </span>
          )}
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.durationRow}>
          <label htmlFor={`days-${drone.id}`} className={styles.durationLabel}>
            Rental duration:
          </label>
          <select
            id={`days-${drone.id}`}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            disabled={isRented}
            className={styles.durationSelect}
          >
            {RENTAL_DURATION_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d} {d === 1 ? 'day' : 'days'}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.priceRow}>
          <div className={styles.priceBlock}>
            <div className={styles.pricePerDay}>${drone.pricePerDay}/day</div>
            <div className={priceTotalClass}>${drone.pricePerDay * days} total</div>
          </div>
          <button onClick={handleAddToCart} disabled={added || isRented} className={btnClass}>
            {isRented ? 'Unavailable' : added ? 'Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
