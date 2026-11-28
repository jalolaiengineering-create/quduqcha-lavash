import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CartEntry } from '@/lib/types';

const MAX_QUANTITY = 50;

type CartState = {
  entries: CartEntry[];
  /** Order bump (qo'shimcha taklif). Standart holatda o'chiq */
  orderBump: boolean;
  add: (productId: number, variantId: string | null, quantity?: number) => void;
  setQuantity: (productId: number, variantId: string | null, quantity: number) => void;
  remove: (productId: number, variantId: string | null) => void;
  setOrderBump: (value: boolean) => void;
  clear: () => void;
};

const same = (e: CartEntry, productId: number, variantId: string | null) =>
  e.productId === productId && e.variantId === variantId;

// Savatcha localStorage'da saqlanadi: ilova qayta ochilganda yo'qolmaydi
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      entries: [],
      orderBump: false,

      add: (productId, variantId, quantity = 1) =>
        set((state) => {
          const existing = state.entries.find((e) => same(e, productId, variantId));
          if (existing) {
            return {
              entries: state.entries.map((e) =>
                e === existing ? { ...e, quantity: Math.min(e.quantity + quantity, MAX_QUANTITY) } : e
              ),
            };
          }
          return { entries: [...state.entries, { productId, variantId, quantity: Math.min(quantity, MAX_QUANTITY) }] };
        }),

      setQuantity: (productId, variantId, quantity) =>
        set((state) => ({
          entries:
            quantity <= 0
              ? state.entries.filter((e) => !same(e, productId, variantId))
              : state.entries.map((e) =>
                  same(e, productId, variantId) ? { ...e, quantity: Math.min(quantity, MAX_QUANTITY) } : e
                ),
        })),

      remove: (productId, variantId) =>
        set((state) => ({ entries: state.entries.filter((e) => !same(e, productId, variantId)) })),

      setOrderBump: (value) => set({ orderBump: value }),

      clear: () => set({ entries: [], orderBump: false }),
    }),
    {
      name: 'quduqcha-cart',
      version: 1,
      // window yo'q joyda (server) xato beradi va persist o'chadi — shu kerak
      storage: createJSONStorage(() => window.localStorage),
      partialize: (state) => ({ entries: state.entries }),
    }
  )
);
