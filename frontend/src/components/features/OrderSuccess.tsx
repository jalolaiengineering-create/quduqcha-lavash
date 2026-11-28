'use client';

import { useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useBackButton } from '@/hooks/useTelegram';
import { formatPrice } from '@/lib/utils';
import { useUiStore } from '@/store/uiStore';
import { Button } from '@/components/ui/Button';
import { Garland } from '@/components/ui/Festive';
import { MainButton } from '@/components/ui/MainButton';

/** Buyurtma qabul qilingandan keyingi ekran */
export function OrderSuccess() {
  const order = useUiStore((s) => s.successOrder);
  const setSuccessOrder = useUiStore((s) => s.setSuccessOrder);
  const setTab = useUiStore((s) => s.setTab);

  const close = useCallback(
    (tab: 'home' | 'profile') => {
      setSuccessOrder(null);
      setTab(tab);
      window.scrollTo({ top: 0 });
    },
    [setSuccessOrder, setTab]
  );

  useBackButton(() => close('home'), Boolean(order));

  if (!order) return null;

  return createPortal(
    <div className="ambient animate-fade-in fixed inset-0 z-[55] mx-auto flex max-w-[480px] flex-col" role="dialog" aria-modal="true" aria-labelledby="success-title">
      <div className="pt-[var(--safe-top)]">
        <Garland />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <div className="liquid glow-brand grid h-24 w-24 place-items-center rounded-full">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeDasharray="24" strokeDashoffset="24" style={{ animation: 'check-draw 0.5s 0.2s ease-out forwards' }} />
          </svg>
        </div>
        <h1 id="success-title" className="mt-7 text-[26px] font-bold leading-tight">
          Buyurtma qabul qilindi!
        </h1>
        <p className="mt-2 text-[15px] text-hint">
          Buyurtma <b className="text-ink">#{order.id}</b> · {formatPrice(order.totalPrice)}
        </p>
        <p className="glass-panel mt-5 max-w-[290px] rounded-[22px] px-4 py-3 text-[14px] leading-relaxed">
          🔔 Buyurtma holati o‘zgarganda Telegram botda xabar beramiz.
        </p>
        <Button variant="secondary" className="mt-6" onClick={() => close('profile')}>
          Buyurtmalarim
        </Button>
      </div>
      <MainButton text="Bosh sahifaga" onClick={() => close('home')} plain className="bottom-0 pb-[calc(var(--safe-bottom)+16px)]" />
    </div>,
    document.body
  );
}
