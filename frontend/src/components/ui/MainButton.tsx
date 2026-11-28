'use client';

import { useMainButton, type MainButtonOptions } from '@/hooks/useTelegram';
import { cn } from '@/lib/utils';
import { Button } from './Button';

type Props = MainButtonOptions & {
  className?: string;
  /** Fon gradientisiz (to'liq ekranli oynalarda) */
  plain?: boolean;
};

/**
 * Sticky CTA. Telegram ichida — native MainButton (ekran pastida),
 * oddiy brauzerda — shu joyda HTML sticky tugma.
 */
export function MainButton({ className, plain, ...options }: Props) {
  const { native } = useMainButton(options);
  if (native || options.visible === false) return null;

  return (
    <div className={cn('sticky z-30 px-4 pb-3 pt-4', !plain && 'bg-linear-to-t from-page via-page/95 to-transparent', className)}>
      <Button block size="lg" onClick={options.onClick} disabled={options.disabled} loading={options.loading}>
        {options.text}
      </Button>
    </div>
  );
}
