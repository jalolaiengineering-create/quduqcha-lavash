import { create } from 'zustand';
import { api } from '@/lib/api';
import type { Category, Product, ShopConfig } from '@/lib/types';

type MenuState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  categories: Category[];
  products: Product[];
  config: ShopConfig | null;
  load: () => Promise<void>;
};

export const useMenuStore = create<MenuState>()((set, get) => ({
  status: 'idle',
  error: null,
  categories: [],
  products: [],
  config: null,

  load: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: null });
    try {
      const [menu, config] = await Promise.all([api.getMenu(), api.getConfig()]);
      set({ status: 'ready', categories: menu.categories, products: menu.products, config });
    } catch (err) {
      set({ status: 'error', error: err instanceof Error ? err.message : 'Menyuni yuklab bo‘lmadi' });
    }
  },
}));
