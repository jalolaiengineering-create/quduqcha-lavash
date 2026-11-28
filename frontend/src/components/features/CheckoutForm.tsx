'use client';

import { useState } from 'react';
import { useTelegram } from '@/hooks/useTelegram';
import { cn, formatPhone } from '@/lib/utils';
import type { PaymentMethod, PaymentMethodId } from '@/lib/types';
import { CheckIcon, CloseIcon, PinIcon } from '@/components/ui/Icons';
import { Input, Textarea } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Button';

export type CheckoutValues = {
  name: string;
  phone: string;
  address: string;
  comment: string;
  location: { lat: number; lng: number } | null;
};

export type CheckoutErrors = Partial<Record<'phone' | 'address', string>>;

type Props = {
  values: CheckoutValues;
  errors: CheckoutErrors;
  onChange: (patch: Partial<CheckoutValues>) => void;
};

/** Yetkazib berish ma'lumotlari: ism, telefon (Telegram'dan olish mumkin), manzil va joylashuv */
export function CheckoutForm({ values, errors, onChange }: Props) {
  const { canRequestContact, requestContact, requestLocation, showAlert, haptic } = useTelegram();
  const [locating, setLocating] = useState(false);

  const fillPhone = async () => {
    const phone = await requestContact();
    if (phone) {
      haptic('success');
      onChange({ phone: formatPhone(phone.startsWith('+') ? phone : `+${phone}`) });
    }
  };

  const addLocation = async () => {
    setLocating(true);
    const location = await requestLocation();
    setLocating(false);
    if (location) {
      haptic('success');
      onChange({ location });
    } else {
      await showAlert("Joylashuvni aniqlab bo'lmadi. Ruxsat berilganini tekshiring yoki manzilni yozing.");
    }
  };

  return (
    <section id="checkout" className="glass-panel mx-4 scroll-mt-4 space-y-4 rounded-[28px] p-4" aria-labelledby="checkout-title">
      <h2 id="checkout-title" className="text-[17px] font-bold">
        Yetkazib berish
      </h2>
      <Input
        id="name"
        label="Ismingiz"
        autoComplete="name"
        value={values.name}
        onChange={(e) => onChange({ name: e.target.value })}
        placeholder="Ism"
        maxLength={80}
      />
      <Input
        id="phone"
        label="Telefon raqam"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={values.phone}
        onChange={(e) => onChange({ phone: e.target.value })}
        placeholder="+998 90 123 45 67"
        error={errors.phone}
        maxLength={20}
        action={
          canRequestContact ? (
            <button type="button" onClick={fillPhone} className="text-[13px] font-semibold text-brand">
              Telegram raqamim
            </button>
          ) : undefined
        }
      />
      <Textarea
        id="address"
        label="Manzil"
        autoComplete="street-address"
        value={values.address}
        onChange={(e) => onChange({ address: e.target.value })}
        placeholder="Ko‘cha, uy, xonadon, mo‘ljal"
        error={errors.address}
        maxLength={300}
      />
      {values.location ? (
        <div className="liquid-light flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[13.5px] font-semibold">
          <CheckIcon size={16} />
          <span className="flex-1">Joylashuv qo‘shildi</span>
          <button type="button" onClick={() => onChange({ location: null })} aria-label="Joylashuvni olib tashlash" className="grid h-7 w-7 place-items-center rounded-full">
            <CloseIcon size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={addLocation}
          disabled={locating}
          className="liquid-light flex h-12 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold active:scale-[0.98] disabled:opacity-60"
        >
          {locating ? <Spinner className="h-4 w-4" /> : <PinIcon size={18} />}
          Joylashuvni yuborish
        </button>
      )}
      <Textarea
        id="comment"
        label="Izoh (ixtiyoriy)"
        value={values.comment}
        onChange={(e) => onChange({ comment: e.target.value })}
        placeholder="Domofon, qavat, qo‘shimcha istaklar..."
        maxLength={500}
      />
    </section>
  );
}

const PAYMENT_ICONS: Record<PaymentMethodId, string> = { cash: '💵', card_on_delivery: '💳', online: '⚡' };

export function PaymentMethods({
  methods,
  value,
  onChange,
}: {
  methods: PaymentMethod[];
  value: PaymentMethodId;
  onChange: (id: PaymentMethodId) => void;
}) {
  const { haptic } = useTelegram();
  return (
    <section className="glass-panel mx-4 rounded-[28px] p-4" aria-labelledby="payment-title">
      <h2 id="payment-title" className="mb-3 text-[17px] font-bold">
        To‘lov usuli
      </h2>
      <div role="radiogroup" aria-labelledby="payment-title" className="space-y-2">
        {methods.map((m) => {
          const active = m.id === value;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                haptic('selection');
                onChange(m.id);
              }}
              className={cn(
                'flex w-full items-center gap-3 rounded-full px-4 py-3 text-left transition-transform active:scale-[0.98]',
                active ? 'liquid glow-brand' : 'glass-field'
              )}
            >
              <span className="text-xl">{PAYMENT_ICONS[m.id]}</span>
              <span className="flex-1 text-[14.5px] font-semibold">{m.label}</span>
              <span className={cn('grid h-5 w-5 place-items-center rounded-full border-2', active ? 'border-white bg-white text-[#0f7a62]' : 'border-hint/40')}>
                {active && <CheckIcon size={12} />}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
