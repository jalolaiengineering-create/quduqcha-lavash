'use client';

import { useCallback, useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useCartStore } from '@/store/cartStore';
import { useMenuStore } from '@/store/menuStore';
import { haptic } from '@/hooks/useTelegram';
import { cartKey, findVariant } from '@/lib/utils';
import type { Product, Variant } from '@/lib/types';

export type CartLine = {
  key: string;
  product: Product;
  variant: Variant | null;
  quantity: number;
  unitPrice: number;
  total: number;
};

/**
 * Savat logikasi: saqlangan yozuvlarni menyu bilan birlashtiradi va summalarni hisoblaydi.
 * Bu faqat ko'rsatish uchun — yakuniy narx backendda qayta hisoblanadi.
 */
export function useCart() {
  const { entries, orderBump, add, setQuantity, remove, setOrderBump, clear } = useCartStore(
    useShallow((s) => ({
      entries: s.entries,
      orderBump: s.orderBump,
      add: s.add,
      setQuantity: s.setQuantity,
      remove: s.remove,
      setOrderBump: s.setOrderBump,
      clear: s.clear,
    }))
  );
  const { products, config } = useMenuStore(useShallow((s) => ({ products: s.products, config: s.config })));

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const lines = useMemo<CartLine[]>(
    () =>
      entries.flatMap((entry) => {
        const product = byId.get(entry.productId);
        if (!product) return [];
        const variant = findVariant(product, entry.variantId);
        if (product.variants.length && !variant) return [];
        const unitPrice = variant?.price ?? product.price;
        return [
          {
            key: cartKey(product.id, entry.variantId),
            product,
            variant,
            quantity: entry.quantity,
            unitPrice,
            total: unitPrice * entry.quantity,
          },
        ];
      }),
    [entries, byId]
  );

  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  const itemsTotal = lines.reduce((sum, l) => sum + l.total, 0);
  const bumpProduct = config?.orderBump ?? null;
  const bumpTotal = orderBump && bumpProduct && lines.length ? bumpProduct.price : 0;
  const subtotal = itemsTotal + bumpTotal;
  const serviceFeePercent = config?.serviceFeePercent ?? 0;
  const serviceFee = Math.round((subtotal * serviceFeePercent) / 100);
  const deliveryFee = lines.length ? (config?.deliveryFee ?? 0) : 0;
  const total = subtotal + serviceFee + deliveryFee;

  const quantityOf = useCallback(
    (productId: number, variantId: string | null) =>
      entries.find((e) => e.productId === productId && e.variantId === variantId)?.quantity ?? 0,
    [entries]
  );

  const increment = useCallback(
    (productId: number, variantId: string | null, quantity = 1) => {
      haptic('light');
      add(productId, variantId, quantity);
    },
    [add]
  );

  const decrement = useCallback(
    (productId: number, variantId: string | null) => {
      haptic('light');
      const current = useCartStore.getState().entries.find((e) => e.productId === productId && e.variantId === variantId);
      if (current) setQuantity(productId, variantId, current.quantity - 1);
    },
    [setQuantity]
  );

  const toggleBump = useCallback(
    (value: boolean) => {
      haptic('selection');
      setOrderBump(value);
    },
    [setOrderBump]
  );

  return {
    lines,
    count,
    itemsTotal,
    subtotal,
    serviceFee,
    serviceFeePercent,
    deliveryFee,
    total,
    bumpProduct,
    bumpEnabled: orderBump && Boolean(bumpProduct),
    bumpTotal,
    quantityOf,
    increment,
    decrement,
    remove,
    toggleBump,
    clear,
    /** Backendga yuboriladigan yozuvlar (menyuda borlari) */
    payloadItems: lines.map((l) => ({ productId: l.product.id, variantId: l.variant?.id ?? null, quantity: l.quantity })),
  };
}
