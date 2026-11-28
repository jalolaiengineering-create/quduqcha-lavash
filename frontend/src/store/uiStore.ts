import { create } from 'zustand';
import type { Order } from '@/lib/types';

/** 'admin' — pastki menyuda yo'q, Profil yoki bot tugmasi orqali ochiladi */
export type Tab = 'home' | 'catalog' | 'cart' | 'profile' | 'admin';

type UiState = {
  tab: Tab;
  setTab: (tab: Tab) => void;
  catalogCategory: string;
  openCatalog: (category?: string) => void;
  setCatalogCategory: (category: string) => void;
  productId: number | null;
  openProduct: (id: number) => void;
  closeProduct: () => void;
  successOrder: Order | null;
  setSuccessOrder: (order: Order | null) => void;
  toast: { id: number; text: string } | null;
  showToast: (text: string) => void;
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUiStore = create<UiState>()((set) => ({
  tab: 'home',
  setTab: (tab) => set({ tab }),
  catalogCategory: 'all',
  openCatalog: (category = 'all') => set({ tab: 'catalog', catalogCategory: category }),
  setCatalogCategory: (catalogCategory) => set({ catalogCategory }),
  productId: null,
  openProduct: (productId) => set({ productId }),
  closeProduct: () => set({ productId: null }),
  successOrder: null,
  setSuccessOrder: (successOrder) => set({ successOrder }),
  toast: null,
  showToast: (text) => {
    clearTimeout(toastTimer);
    set({ toast: { id: Date.now(), text } });
    toastTimer = setTimeout(() => set({ toast: null }), 1800);
  },
}));
