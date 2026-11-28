/* eslint-disable @next/next/no-img-element */
'use client';

import { cn, formatPrice, menuImage } from '@/lib/utils';
import type { Product } from '@/lib/types';
import { Switch } from '@/components/ui/Switch';

/** Qo'shimcha taklif: bitta switch, standart holatda o'chiq */
export function OrderBump({ product, enabled, onToggle }: { product: Product; enabled: boolean; onToggle: (v: boolean) => void }) {
  return (
    <div
      className={cn(
        'glass-panel mx-4 flex items-center gap-3 rounded-[28px] border-2 border-dashed p-3.5 transition-colors',
        enabled ? 'border-[#8b5cf6]/60' : 'border-transparent'
      )}
    >
      {product.imageUrl && <img src={menuImage(product.imageUrl, 'sm')} alt="" className="glass-field h-14 w-14 shrink-0 rounded-[18px] object-cover" />}
      <p className="flex-1 text-[13.5px] leading-snug">
        Bunga qo‘shimcha ravishda <b className="font-semibold">{product.name}</b> ham olasizmi? Atigi{' '}
        <b className="font-semibold text-brand">{formatPrice(product.price)}</b>
      </p>
      <Switch checked={enabled} onChange={onToggle} label={`${product.name} qo'shish`} />
    </div>
  );
}
