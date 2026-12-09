import { create } from 'zustand';
import { ApiError, apiRequest } from '../api/client';

export type SavedOrder = {
  orderNumber: string;
  /** Date and time the order was placed, as an ISO string */
  placedAt: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  payment: 'online' | 'cod';
  addressLines: string[];
};

type OrderState = {
  orders: SavedOrder[];
  loading: boolean;
  error: string | null;
  /** Loads the signed-in person's orders from the server */
  loadOrders: () => Promise<void>;
  clearOrders: () => void;
};

export const useOrderStore = create<OrderState>()((set) => ({
  orders: [],
  loading: false,
  error: null,

  loadOrders: async () => {
    set({ loading: true, error: null });
    try {
      const orders = await apiRequest<SavedOrder[]>('/api/orders');
      set({ orders, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof ApiError ? error.message : 'Could not load your orders.',
      });
    }
  },

  clearOrders: () => set({ orders: [], error: null }),
}));
