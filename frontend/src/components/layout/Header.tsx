'use client';

import type { ReactNode } from 'react';
import { useTelegram } from '@/hooks/useTelegram';
import { content } from '@/lib/content';
import { Garland } from '@/components/ui/Festive';
import { PhoneIcon } from '@/components/ui/Icons';
import { Logo } from '@/components/ui/Logo';

/** Bosh sahifa sarlavhasi: logo, qo'ng'iroq tugmasi va shaxsiy salomlashish */
export function Header() {
  const { firstName } = useTelegram();
  return (
    <header className="glass-panel rounded-b-[32px] pb-4 pt-[var(--safe-top)]">
      <Garland />
      <div className="flex items-center justify-between px-4 pt-1">
        <Logo className="h-10" />
        <a
          href={`tel:${content.brand.phone}`}
          className="liquid glow-violet flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold active:scale-95"
          aria-label={`Qo'ng'iroq qilish: ${content.brand.phoneLabel}`}
        >
          <PhoneIcon size={16} />
          Qo‘ng‘iroq
        </a>
      </div>
      <div className="px-4 pt-4">
        <h1 className="text-[22px] font-bold leading-tight">Salom, {firstName}! 👋</h1>
        <p className="mt-0.5 text-sm text-hint">Bugun nima tanovul qilamiz?</p>
      </div>
    </header>
  );
}

/** Ichki ekranlar uchun sodda sarlavha */
export function ScreenHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="flex items-end justify-between gap-3 px-4 pb-3 pt-[calc(var(--safe-top)+16px)]">
      <div>
        <h1 className="text-[26px] font-bold leading-none">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-hint">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
