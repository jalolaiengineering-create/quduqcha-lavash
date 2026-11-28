'use client';

import { useEffect, useState } from 'react';
import { useCart } from '@/hooks/useCart';
import { useTelegram } from '@/hooks/useTelegram';
import { ApiError, api, canAuthenticate } from '@/lib/api';
import { formatPhone, formatPrice, isValidPhone } from '@/lib/utils';
import type { Order, PaymentMethodId } from '@/lib/types';
import { useMenuStore } from '@/store/menuStore';
import { useUiStore } from '@/store/uiStore';
import { useUserStore } from '@/store/userStore';
import { ScreenHeader } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { MainButton } from '@/components/ui/MainButton';
import { ServiceFeeBadge } from '@/components/ui/ServiceFeeBadge';
import { EmptyState } from '@/components/ui/States';
import { CartList } from './CartList';
import { CheckoutForm, PaymentMethods, type CheckoutErrors, type CheckoutValues } from './CheckoutForm';
import { OrderBump } from './OrderBump';

/** Savatcha — asosiy konversiya nuqtasi: taomlar, order bump, manzil, to'lov va jami */
export function CartScreen() {
  const cart = useCart();
  const config = useMenuStore((s) => s.config);
  const reloadMenu = useMenuStore((s) => s.load);
  const profile = useUserStore((s) => s.profile);
  const loadProfile = useUserStore((s) => s.loadProfile);
  const loadOrders = useUserStore((s) => s.loadOrders);
  const addOrder = useUserStore((s) => s.addOrder);
  const setTab = useUiStore((s) => s.setTab);
  const setSuccessOrder = useUiStore((s) => s.setSuccessOrder);
  const tg = useTelegram();

  const [form, setForm] = useState<CheckoutValues>(() => ({
    name: tg.fullName,
    phone: formatPhone(profile?.phone),
    address: profile?.address ?? '',
    comment: '',
    location: null,
  }));
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const methods = config?.paymentMethods.length ? config.paymentMethods : [{ id: 'cash' as const, label: 'Naqd pul (kuryerga)' }];
  const [payment, setPayment] = useState<PaymentMethodId>(methods[0].id);
  const activePayment = methods.some((m) => m.id === payment) ? payment : methods[0].id;

  // Profil keyinroq yuklansa — bo'sh maydonlarni to'ldiramiz
  useEffect(() => {
    if (!profile) return;
    setForm((f) => ({
      ...f,
      phone: f.phone || formatPhone(profile.phone),
      address: f.address || profile.address || '',
    }));
  }, [profile]);

  const canOrder = canAuthenticate();
  const minOrder = config?.minOrderAmount ?? 0;
  const belowMin = cart.subtotal < minOrder;

  const patchForm = (patch: Partial<CheckoutValues>) => {
    setForm((f) => ({ ...f, ...patch }));
    if (patch.phone !== undefined || patch.address !== undefined) {
      setErrors((e) => ({ ...e, ...(patch.phone !== undefined && { phone: undefined }), ...(patch.address !== undefined && { address: undefined }) }));
    }
  };

  const finish = (order: Order) => {
    tg.haptic('success');
    cart.clear();
    addOrder(order);
    setSuccessOrder(order);
    loadProfile();
    loadOrders();
  };

  const submit = async () => {
    const nextErrors: CheckoutErrors = {};
    if (!isValidPhone(form.phone)) nextErrors.phone = 'Telefon raqamni to‘liq kiriting';
    if (form.address.trim().length < 5) nextErrors.address = 'Yetkazib berish manzilini yozing';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      tg.haptic('error');
      document.getElementById('checkout')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    setSubmitting(true);
    try {
      const { order, invoiceLink } = await api.createOrder({
        items: cart.payloadItems,
        orderBump: cart.bumpEnabled,
        paymentMethod: activePayment,
        customer: { name: form.name, phone: form.phone, address: form.address, comment: form.comment, location: form.location },
      });

      if (invoiceLink) {
        const status = await tg.openInvoice(invoiceLink);
        if (status === 'paid') finish({ ...order, status: 'new', statusLabel: 'Yangi', paymentStatus: 'paid' });
        else if (status === 'failed') await tg.showAlert("To'lov amalga oshmadi. Qayta urinib ko'ring yoki boshqa usulni tanlang.");
        return;
      }
      finish(order);
    } catch (err) {
      tg.haptic('error');
      await tg.showAlert(err instanceof Error ? err.message : 'Xatolik yuz berdi');
      if (err instanceof ApiError && err.status === 409) reloadMenu();
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart.count) {
    return (
      <>
        <ScreenHeader title="Savatcha" />
        <EmptyState
          icon="🛒"
          title="Savatchangiz bo‘sh"
          text="Menyudan sevimli taomingizni tanlang — biz issiq holda yetkazamiz"
          action={<Button onClick={() => setTab('catalog')}>Menyuni ochish</Button>}
        />
      </>
    );
  }

  const ctaText =
    activePayment === 'online' ? `To‘lash · ${formatPrice(cart.total)}` : `Buyurtma berish · ${formatPrice(cart.total)}`;

  return (
    <div>
      <ScreenHeader
        title="Savatcha"
        subtitle={`${cart.count} ta taom`}
        action={
          <button
            type="button"
            onClick={async () => {
              if (await tg.showConfirm('Savatchani tozalaysizmi?')) cart.clear();
            }}
            className="liquid-light mb-0.5 h-9 rounded-full px-4 text-sm font-semibold text-danger active:scale-95"
          >
            Tozalash
          </button>
        }
      />

      <div className="space-y-4 pb-4">
        <CartList lines={cart.lines} onIncrement={cart.increment} onDecrement={cart.decrement} />

        {cart.bumpProduct && <OrderBump product={cart.bumpProduct} enabled={cart.bumpEnabled} onToggle={cart.toggleBump} />}

        <CheckoutForm values={form} errors={errors} onChange={patchForm} />

        <PaymentMethods methods={methods} value={activePayment} onChange={setPayment} />

        <section className="glass-panel mx-4 space-y-2 rounded-[28px] p-4 text-[14.5px]" aria-label="Jami">
          <ServiceFeeBadge variant="note" className="mb-3" />
          <Row label="Taomlar" value={formatPrice(cart.itemsTotal)} />
          {cart.bumpTotal > 0 && cart.bumpProduct && <Row label={cart.bumpProduct.name} value={formatPrice(cart.bumpTotal)} />}
          {cart.serviceFee > 0 && (
            <Row
              label={
                <span className="inline-flex items-center gap-1.5">
                  Xizmat haqi
                  <span className="liquid glow-brand rounded-full px-2 py-px text-[11px] font-bold">+{cart.serviceFeePercent}%</span>
                </span>
              }
              value={formatPrice(cart.serviceFee)}
            />
          )}
          <Row
            label="Yetkazib berish"
            value={cart.deliveryFee > 0 ? formatPrice(cart.deliveryFee) : <span className="font-semibold text-brand">Bepul</span>}
          />
          <div className="flex items-baseline justify-between border-t border-dashed border-line pt-3">
            <span className="text-base font-semibold">Jami</span>
            <span className="text-[24px] font-bold tabular-nums">{formatPrice(cart.total)}</span>
          </div>
          {belowMin && <p className="text-[13px] font-medium text-danger">Minimal buyurtma: {formatPrice(minOrder)}</p>}
        </section>

        {!canOrder && (
          <p className="glass-panel mx-4 rounded-[22px] px-4 py-3 text-[13.5px] leading-snug">
            Buyurtma berish uchun ilovani Telegram ichida oching
            {config?.botUsername ? (
              <>
                :{' '}
                <a className="font-semibold text-brand underline" href={`https://t.me/${config.botUsername}`}>
                  @{config.botUsername}
                </a>
              </>
            ) : null}
          </p>
        )}
      </div>

      <MainButton
        text={ctaText}
        onClick={submit}
        loading={submitting}
        disabled={!canOrder || belowMin}
        className="bottom-[calc(var(--nav-h)+var(--safe-bottom))]"
      />
    </div>
  );
}

function Row({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-hint">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}
