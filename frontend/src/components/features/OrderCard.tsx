'use client';

import { useState } from 'react';
import { cn, formatDate, formatPrice } from '@/lib/utils';
import type { Order, OrderStatus } from '@/lib/types';
import { ChevronRightIcon } from '@/components/ui/Icons';

const STATUS_STYLE: Record<OrderStatus, string> = {
  awaiting_payment: 'bg-hint/15 text-hint',
  new: 'bg-sky-500/12 text-sky-600',
  accepted: 'bg-amber-500/15 text-amber-600',
  delivering: 'bg-violet-500/12 text-violet-600',
  delivered: 'bg-brand-soft text-brand',
  cancelled: 'bg-danger/10 text-danger',
};

const PAYMENT_LABEL = { cash: 'Naqd pul', card_on_delivery: 'Karta (kuryerga)', online: "Onlayn to'lov" } as const;

export function StatusBadge({ order }: { order: Order }) {
  return (
    <span className={cn('rounded-full px-2.5 py-1 text-[12px] font-semibold', STATUS_STYLE[order.status])}>
      {order.statusLabel}
    </span>
  );
}

export const ACTIVE_STATUSES: OrderStatus[] = ['new', 'accepted', 'delivering'];

const STEPS: { status: OrderStatus; label: string; icon: string }[] = [
  { status: 'new', label: 'Qabul', icon: '📝' },
  { status: 'accepted', label: 'Tayyorlanmoqda', icon: '👨‍🍳' },
  { status: 'delivering', label: "Yo'lda", icon: '🚚' },
  { status: 'delivered', label: 'Yetkazildi', icon: '😋' },
];

/** Bosh sahifadagi faol buyurtma kartasi (holat bosqichlari bilan) */
export function ActiveOrderCard({ order }: { order: Order }) {
  const current = STEPS.findIndex((s) => s.status === order.status);
  return (
    <section className="glass-panel mx-4 rounded-[28px] p-4" aria-label="Faol buyurtma">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12px] font-semibold text-hint">Faol buyurtma</p>
          <p className="text-base font-bold">#{order.id} · {formatPrice(order.totalPrice)}</p>
        </div>
        <StatusBadge order={order} />
      </div>
      <ol className="mt-4 grid grid-cols-4 gap-1">
        {STEPS.map((step, i) => {
          const done = i <= current;
          return (
            <li key={step.status} className="flex flex-col items-center gap-1.5 text-center">
              <span className={cn('h-2 w-full rounded-full', done ? 'liquid glow-brand' : 'glass-field')} />
              <span className={cn('text-lg', !done && 'opacity-40 grayscale')}>{step.icon}</span>
              <span className={cn('text-[10.5px] font-medium leading-tight', done ? 'text-ink' : 'text-hint')}>{step.label}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Profil: buyurtmalar tarixi elementi (bosilsa tafsilot ochiladi) */
export function OrderCard({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const count = order.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <article className="glass-panel rounded-[24px]">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-bold">#{order.id}</span>
            <StatusBadge order={order} />
          </div>
          <p className="mt-1 truncate text-[13px] text-hint">
            {formatDate(order.createdAt)} · {count} ta taom
          </p>
        </div>
        <span className="font-bold tabular-nums">{formatPrice(order.totalPrice)}</span>
        <ChevronRightIcon size={18} className={cn('shrink-0 text-hint transition-transform', open && 'rotate-90')} />
      </button>
      {open && (
        <div className="animate-fade-in border-t border-line px-4 pb-4 pt-3 text-[13.5px]">
          <ul className="space-y-1.5">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span>
                  {item.name}
                  {item.variantName ? ` (${item.variantName})` : ''} × {item.quantity}
                </span>
                <span className="shrink-0 tabular-nums text-hint">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
            {order.serviceFee > 0 && (
              <li className="flex justify-between gap-3 text-hint">
                <span>Xizmat haqi</span>
                <span className="tabular-nums">{formatPrice(order.serviceFee)}</span>
              </li>
            )}
          </ul>
          <p className="mt-3 text-hint">📍 {order.customer.address}</p>
          <p className="mt-1 text-hint">💳 {PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}</p>
        </div>
      )}
    </article>
  );
}
