/* eslint-disable @next/next/no-img-element */
'use client';

import type { CartLine } from '@/hooks/useCart';
import { formatPrice, menuImage } from '@/lib/utils';
import { useUiStore } from '@/store/uiStore';
import { QuantityControl } from '@/components/ui/QuantityControl';

type Props = {
  lines: CartLine[];
  onIncrement: (productId: number, variantId: string | null) => void;
  onDecrement: (productId: number, variantId: string | null) => void;
};

/** "Siz nimalarni olyapsiz": tanlangan taomlar, miqdorni o'zgartirish (0 bo'lsa o'chadi) */
export function CartList({ lines, onIncrement, onDecrement }: Props) {
  const openProduct = useUiStore((s) => s.openProduct);
  return (
    <ul className="glass-panel mx-4 divide-y divide-line rounded-[28px] px-3">
      {lines.map((line) => (
        <li key={line.key} className="flex items-center gap-3 py-3">
          <button type="button" onClick={() => openProduct(line.product.id)} className="glass-field h-16 w-16 shrink-0 overflow-hidden rounded-[18px]">
            {line.product.imageUrl && <img src={menuImage(line.product.imageUrl, 'sm')} alt="" className="h-full w-full object-cover" />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] font-semibold">{line.product.name}</p>
            <p className="truncate text-[12.5px] text-hint">
              {line.variant ? `${line.variant.name} · ` : ''}
              {formatPrice(line.unitPrice)}
            </p>
            <p className="mt-1 text-[14px] font-bold tabular-nums">{formatPrice(line.total)}</p>
          </div>
          <QuantityControl
            size="sm"
            value={line.quantity}
            onIncrement={() => onIncrement(line.product.id, line.variant?.id ?? null)}
            onDecrement={() => onDecrement(line.product.id, line.variant?.id ?? null)}
          />
        </li>
      ))}
    </ul>
  );
}
