/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useMemo, useState } from 'react';
import { useCart } from '@/hooks/useCart';
import { haptic } from '@/hooks/useTelegram';
import { content } from '@/lib/content';
import { cn, defaultVariant, formatPrice, formatPriceShort, menuImage } from '@/lib/utils';
import type { Product } from '@/lib/types';
import { useMenuStore } from '@/store/menuStore';
import { useUiStore } from '@/store/uiStore';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { CheckIcon } from '@/components/ui/Icons';
import { MainButton } from '@/components/ui/MainButton';
import { QuantityControl } from '@/components/ui/QuantityControl';
import { ServiceFeeBadge } from '@/components/ui/ServiceFeeBadge';

/** Mahsulot oynasi (bottom sheet): katta rasm, o'lcham, tarkib, kafolat va sticky CTA */
export function ProductSheet() {
  const productId = useUiStore((s) => s.productId);
  const closeProduct = useUiStore((s) => s.closeProduct);
  const products = useMenuStore((s) => s.products);
  const product = useMemo(() => products.find((p) => p.id === productId) ?? null, [products, productId]);

  // Yopilish animatsiyasi davomida oxirgi mahsulotni ko'rsatib turamiz
  const [shown, setShown] = useState<Product | null>(product);
  if (product && product !== shown) setShown(product);

  const onClose = useCallback(() => closeProduct(), [closeProduct]);

  return (
    <BottomSheet open={Boolean(product)} onClose={onClose} label={shown?.name ?? 'Mahsulot'}>
      {shown && <ProductDetails key={shown.id} product={shown} open={Boolean(product)} onDone={onClose} />}
    </BottomSheet>
  );
}

function ProductDetails({ product, open, onDone }: { product: Product; open: boolean; onDone: () => void }) {
  const { increment } = useCart();
  const showToast = useUiStore((s) => s.showToast);
  const config = useMenuStore((s) => s.config);
  const categories = useMenuStore((s) => s.categories);
  const [variantId, setVariantId] = useState<string | null>(defaultVariant(product)?.id ?? null);
  const [qty, setQty] = useState(1);

  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  const price = variant?.price ?? product.price;
  const variantIndex = variant ? product.variants.indexOf(variant) : 0;
  const imageScale = product.variants.length > 1 ? 0.86 + (0.14 * variantIndex) / (product.variants.length - 1) : 1;
  const category = categories.find((c) => c.slug === product.category);

  const trust = [
    { icon: '🚚', text: content.brand.delivery },
    { icon: '🔔', text: 'Buyurtma holati haqida botda xabar beramiz' },
    ...(config?.paymentMethods.some((m) => m.id === 'cash') ? [{ icon: '💵', text: "To'lov — yetkazib berilganda" }] : []),
  ];

  const add = () => {
    increment(product.id, variantId, qty);
    haptic('success');
    showToast(`${product.name} savatchaga qo'shildi`);
    onDone();
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="relative grid place-items-center px-8 pb-5 pt-10">
        {product.imageUrl ? (
          <img
            src={menuImage(product.imageUrl, 'full')}
            alt={product.name}
            className="glass-panel aspect-square w-full max-w-[280px] rounded-[32px] object-cover p-1 transition-transform duration-300"
            style={{ transform: `scale(${imageScale})` }}
          />
        ) : (
          <span className="text-7xl">🍽️</span>
        )}
      </div>

      <div className="flex-1 px-5 pb-4 pt-5">
        {category && (
          <p className="text-[13px] font-semibold text-brand">
            {category.emoji} {category.name}
          </p>
        )}
        <h2 className="mt-1 text-[24px] font-bold leading-tight">{product.name}</h2>
        {product.description && <p className="mt-2 text-[15px] leading-relaxed text-hint">{product.description}</p>}

        {product.variants.length > 1 && (
          <section className="mt-5">
            <h3 className="mb-2 text-sm font-semibold text-hint">O‘lchamni tanlang</h3>
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(product.variants.length, 3)}, minmax(0, 1fr))` }}>
              {product.variants.map((v) => {
                const active = v.id === variantId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      haptic('selection');
                      setVariantId(v.id);
                    }}
                    aria-pressed={active}
                    className={cn(
                      'rounded-[20px] px-2 py-2.5 text-center transition-transform active:scale-[0.97]',
                      active ? 'liquid glow-brand' : 'glass-field'
                    )}
                  >
                    <span className="block text-[14px] font-semibold">{v.name}</span>
                    <span className={cn('mt-0.5 block text-[13px] tabular-nums', active ? 'text-white/80' : 'text-hint')}>
                      {formatPriceShort(v.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {product.ingredients.length > 0 && (
          <section className="mt-5" aria-labelledby="ingredients-title">
            <h3 id="ingredients-title" className="mb-2.5 flex items-center gap-2 text-[15px] font-bold">
              <span aria-hidden="true">🧾</span> Tarkibi
            </h3>
            <ul className="flex flex-wrap gap-2">
              {product.ingredients.map((item) => (
                <li key={item} className="glass-field flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium">
                  <CheckIcon size={13} className="shrink-0 text-brand" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        {product.preparation && (
          <section className="mt-5" aria-labelledby="preparation-title">
            <h3 id="preparation-title" className="mb-2.5 flex items-center gap-2 text-[15px] font-bold">
              <span aria-hidden="true">👨‍🍳</span> Qanday tayyorlanadi
            </h3>
            <p className="glass-field rounded-[22px] px-4 py-3.5 text-[14px] leading-relaxed">{product.preparation}</p>
          </section>
        )}

        <ul className="glass-field mt-5 space-y-2.5 rounded-[22px] p-4">
          {trust.map((t) => (
            <li key={t.text} className="flex items-center gap-3 text-[13.5px]">
              <span className="text-base">{t.icon}</span>
              {t.text}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-[15px] font-semibold">Soni</span>
          <QuantityControl value={qty} onIncrement={() => setQty((q) => Math.min(q + 1, 50))} onDecrement={() => setQty((q) => Math.max(q - 1, 1))} />
        </div>

        <ServiceFeeBadge variant="note" className="mt-4" />
      </div>

      <MainButton text={`Savatchaga qo‘shish — ${formatPrice(price * qty)}`} onClick={add} visible={open} className="bottom-0 pb-[calc(var(--safe-bottom)+12px)]" />
    </div>
  );
}
