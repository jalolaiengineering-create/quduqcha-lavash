import { create } from 'zustand';
import { api } from '@/lib/api';
import type { Category, Product, ShopConfig, Story } from '@/lib/types';

type MenuState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  categories: Category[];
  products: Product[];
  stories: Story[];
  config: ShopConfig | null;
  load: () => Promise<void>;
  /** Admin o'zgartirgandan keyin: skeleton ko'rsatmasdan yangilash */
  refresh: () => Promise<void>;
};

// Storislar ixtiyoriy: yuklanmasa bosh sahifa ularsiz ochiladi
const loadStories = () =>
  api
    .getStories()
    .then((r) => r.stories)
    .catch(() => [] as Story[]);

export const useMenuStore = create<MenuState>()((set, get) => ({
  status: 'idle',
  error: null,
  categories: [],
  products: [],
  stories: [],
  config: null,

  load: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: null });
    try {
      const [menu, config, stories] = await Promise.all([api.getMenu(), api.getConfig(), loadStories()]);
      set({ status: 'ready', categories: menu.categories, products: menu.products, config, stories });
    } catch (err) {
      set({ status: 'error', error: err instanceof Error ? err.message : 'Menyuni yuklab bo‘lmadi' });
    }
  },

  refresh: async () => {
    try {
      const [menu, config, stories] = await Promise.all([api.getMenu(), api.getConfig(), loadStories()]);
      set({ status: 'ready', error: null, categories: menu.categories, products: menu.products, config, stories });
    } catch {
      // keyingi ochilishda yangilanadi
    }
  },
}));
