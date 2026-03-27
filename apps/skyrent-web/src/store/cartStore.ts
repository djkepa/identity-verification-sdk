import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  droneId: string;
  name: string;
  pricePerDay: number;
  rentalDays: number;
  category: 'filming' | 'cargo';
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (droneId: string) => void;
  updateDuration: (droneId: string, days: number) => void;
  clearCart: () => void;
}

export const selectTotalPrice = (state: Pick<CartStore, 'items'>) =>
  state.items.reduce((sum, item) => sum + item.pricePerDay * item.rentalDays, 0);

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const exists = state.items.find((i) => i.droneId === item.droneId);
          if (exists) {
            return { items: state.items.map((i) => (i.droneId === item.droneId ? item : i)) };
          }
          return { items: [...state.items, item] };
        }),
      removeItem: (droneId) =>
        set((state) => ({ items: state.items.filter((i) => i.droneId !== droneId) })),
      updateDuration: (droneId, days) =>
        set((state) => ({
          items: state.items.map((i) => (i.droneId === droneId ? { ...i, rentalDays: days } : i)),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'skyrent-cart',
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
