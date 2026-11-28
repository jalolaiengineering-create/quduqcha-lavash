'use client';

import { haptic, showAlert } from '@/hooks/useTelegram';
import { content } from '@/lib/content';
import { cn } from '@/lib/utils';
import { useMenuStore } from '@/store/menuStore';
import { InfoIcon, ServiceBellIcon } from './Icons';

type Props = {
  /** pill — menyudagi kabi yashil lenta; note — kichik izoh qatori */
  variant?: 'pill' | 'note';
  className?: string;
};

/**
 * "Xizmat haqi 10%" belgisi. Bosilsa, qanday hisoblanishi tushuntiriladi.
 * Foiz backend sozlamasidan (SERVICE_FEE_PERCENT) olinadi; 0 bo'lsa ko'rinmaydi.
 */
export function ServiceFeeBadge({ variant = 'pill', className }: Props) {
  const percent = useMenuStore((s) => s.config?.serviceFeePercent ?? 0);
  if (!percent) return null;

  const explain = () => {
    haptic('light');
    showAlert(
      `Buyurtma summasiga ${percent}% xizmat haqi qo‘shiladi. ` +
        'Savatchada u alohida qatorda ko‘rsatiladi va jami summaga kiritiladi.\n\n' +
        `${content.brand.delivery}.`
    );
  };

  if (variant === 'note') {
    return (
      <button
        type="button"
        onClick={explain}
        className={cn('liquid-light flex w-full items-center gap-2 rounded-2xl px-3.5 py-2.5 text-left text-[13px] font-medium', className)}
      >
        <ServiceBellIcon size={18} className="shrink-0" />
        <span className="flex-1">Narxlarga {percent}% xizmat haqi qo‘shiladi</span>
        <InfoIcon size={16} className="shrink-0 opacity-70" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={explain}
      aria-label={`Xizmat haqi ${percent} foiz — batafsil`}
      className={cn(
        'liquid glow-brand inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full pl-2.5 pr-3 text-[11.5px] font-bold uppercase tracking-wide active:scale-95',
        className
      )}
    >
      <ServiceBellIcon size={15} />
      Xizmat haqi {percent}%
    </button>
  );
}
