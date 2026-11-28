import { create } from 'zustand';
import { api, canAuthenticate } from '@/lib/api';
import type { Order, Profile } from '@/lib/types';

type UserState = {
  profile: Profile | null;
  /** Backend ADMIN_ID bo'yicha aniqlaydi; admin so'rovlari serverda yana tekshiriladi */
  isAdmin: boolean;
  orders: Order[];
  ordersStatus: 'idle' | 'loading' | 'ready' | 'error';
  loadProfile: () => Promise<void>;
  loadOrders: () => Promise<void>;
  saveProfile: (patch: { phone?: string; address?: string }) => Promise<void>;
  addOrder: (order: Order) => void;
};

export const useUserStore = create<UserState>()((set, get) => ({
  profile: null,
  isAdmin: false,
  orders: [],
  ordersStatus: 'idle',

  loadProfile: async () => {
    if (!canAuthenticate()) return;
    try {
      const { user, isAdmin } = await api.getMe();
      set({ profile: user, isAdmin: Boolean(isAdmin) });
    } catch {
      // profil ixtiyoriy: xato bo'lsa buyurtma formasi bo'sh ochiladi
    }
  },

  loadOrders: async () => {
    if (!canAuthenticate() || get().ordersStatus === 'loading') return;
    set({ ordersStatus: get().orders.length ? 'ready' : 'loading' });
    try {
      const { orders } = await api.getOrders();
      set({ orders, ordersStatus: 'ready' });
    } catch {
      set({ ordersStatus: get().orders.length ? 'ready' : 'error' });
    }
  },

  saveProfile: async (patch) => {
    const { user } = await api.updateMe(patch);
    set({ profile: user });
  },

  addOrder: (order) => set((state) => ({ orders: [order, ...state.orders.filter((o) => o.id !== order.id)] })),
}));
