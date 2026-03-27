import { describe, it, expect, beforeEach } from 'vitest';
import { useCartStore, selectTotalPrice } from '../cartStore';

const filmingDrone = {
  droneId: 'drone-1',
  name: 'SkyEye Pro 4K',
  pricePerDay: 89,
  rentalDays: 3,
  category: 'filming' as const,
};

const cargoDrone = {
  droneId: 'drone-2',
  name: 'HeavyLift 500',
  pricePerDay: 199,
  rentalDays: 1,
  category: 'cargo' as const,
};

describe('cartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('adds an item to the cart', () => {
    useCartStore.getState().addItem(filmingDrone);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].name).toBe('SkyEye Pro 4K');
  });

  it('upserts (replaces) an existing item instead of duplicating it', () => {
    useCartStore.getState().addItem(filmingDrone);
    useCartStore.getState().addItem({ ...filmingDrone, rentalDays: 7 });
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].rentalDays).toBe(7);
  });

  it('removes an item by droneId', () => {
    useCartStore.getState().addItem(filmingDrone);
    useCartStore.getState().removeItem('drone-1');
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('updates rental duration for a specific drone', () => {
    useCartStore.getState().addItem(filmingDrone);
    useCartStore.getState().updateDuration('drone-1', 5);
    expect(useCartStore.getState().items[0].rentalDays).toBe(5);
  });

  it('calculates the total price correctly across multiple items', () => {
    useCartStore.getState().addItem(filmingDrone);
    useCartStore.getState().addItem(cargoDrone);
    expect(selectTotalPrice(useCartStore.getState())).toBe(466);
  });

  it('clears all items', () => {
    useCartStore.getState().addItem(filmingDrone);
    useCartStore.getState().addItem(cargoDrone);
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(selectTotalPrice(useCartStore.getState())).toBe(0);
  });
});
