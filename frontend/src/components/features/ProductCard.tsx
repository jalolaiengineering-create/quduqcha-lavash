/* eslint-disable @next/next/no-img-element */
'use client';

import { memo } from 'react';
import { haptic } from '@/hooks/useTelegram';
import { cn, defaultVariant, formatPriceShort, menuImage } from '@/lib/utils';
import type { Product } from '@/lib/types';
import { useCartStore } from '@/store/cartStore';
import { useUiStore } from '@/store/uiStore';
import { PlusIcon } from '@/components/ui/Icons';
import { QuantityControl } from '@/components/ui/QuantityControl';

type Props = { product: Product; className?: string; priority?: boolean };

/**
 * Menyu kartasi: rasm, nom va yashil narx tugmasi (➕).
 * Qo'shilgandan so'ng − / + tugmasiga aylanadi. Bir nechta o'lchamli taomda
 * standart o'lcham qo'shiladi, qolganlari mahsulot oynasida tanlanadi.
 */
export const ProductCard = memo(function ProductCard({ product, className, priority }: Props) {
  const openProduct = useUiStore((s) => s.openProduct);
  const variant = defaultVariant(product);
  const variantId = variant?.id ?? null;
  const price = variant?.price ?? product.price;
  const oldPrice = variant?.oldPrice ?? product.oldPrice;
  // Faqat shu kartaning soniga obuna: savatcha o'zgarganda qolgan kartalar qayta chizilmaydi
  const qty = useCartStore(
    (s) => s.entries.find((e) => e.productId === product.id && e.variantId === variantId)?.quantity ?? 0
  );
  const increment = () => {
    haptic('light');
    useCartStore.getState().add(product.id, variantId);
  };
  const decrement = () => {
    haptic('light');
    useCartStore.getState().setQuantity(product.id, variantId, qty - 1);
  };

  return (
    <article className={cn('glass-panel cv-auto flex flex-col rounded-[26px] p-2 pb-2.5', className)}>
      <button
        type="button"
        onClick={() => openProduct(product.id)}
        className="glass-field relative aspect-square w-full overflow-hidden rounded-[20px]"
        aria-label={`${product.name} — batafsil`}
      >
        {product.imageUrl ? (
          <img
            src={menuImage(product.imageUrl, 'sm')}
            alt=""
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 active:scale-95"
          />
        ) : (
          <span className="grid h-full place-items-center text-4xl">🍽️</span>
        )}
        {product.variants.length > 1 && (
          <span className="liquid-light absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10.5px] font-semibold">
            {product.variants.length} xil
          </span>
        )}
      </button>

      <button type="button" onClick={() => openProduct(product.id)} className="mt-2 px-1 text-left">
        <h3 className="line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-[1.3]">{product.name}</h3>
        <p className="mt-0.5 h-4 truncate text-[12px] text-hint">{variant ? variant.name : ' '}</p>
      </button>

      <div className="mt-2">
        {qty > 0 ? (
          <QuantityControl
            size="sm"
            value={qty}
            className="flex w-full justify-between"
            onIncrement={increment}
            onDecrement={decrement}
          />
        ) : (
          <button
            type="button"
            onClick={increment}
            aria-label={`${product.name}ni savatchaga qo'shish`}
            className="liquid glow-brand flex h-10 w-full items-center justify-between rounded-full pl-3.5 pr-1 font-semibold tabular-nums transition-transform active:scale-[0.97]"
          >
            <span className="flex items-baseline gap-1.5 text-[15px]">
              {oldPrice ? <s className="text-[11px] font-medium opacity-70">{formatPriceShort(oldPrice)}</s> : null}
              {formatPriceShort(price)}
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_0_0_1px_rgba(255,255,255,0.12)]">
              <PlusIcon size={16} />
            </span>
          </button>
        )}
      </div>
    </article>
  );
});

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('glass-panel rounded-[26px] p-2', className)}>
      <div className="skeleton aspect-square rounded-[20px]" />
      <div className="skeleton mx-1 mt-3 h-3.5 rounded-full" />
      <div className="skeleton mx-1 mt-2 h-3 w-1/2 rounded-full" />
      <div className="skeleton mt-3 h-10 rounded-full" />
    </div>
  );
}
