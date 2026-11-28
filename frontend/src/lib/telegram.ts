import type { WebApp, WebAppUser } from '@twa-dev/types';

// telegram-web-app.js (layout.tsx da ulangan) window.Telegram.WebApp ni yaratadi
declare global {
  interface Window {
    Telegram?: { WebApp: WebApp };
  }
}

export type { WebApp, WebAppUser };

export function getWebApp(): WebApp | null {
  if (typeof window === 'undefined') return null;
  return window.Telegram?.WebApp ?? null;
}

/** Ilova haqiqatan Telegram ichida ochilganmi (initData mavjud) */
export function isInsideTelegram(): boolean {
  return Boolean(getWebApp()?.initData);
}

/** Telegram ichida va kerakli Bot API versiyasi qo'llab-quvvatlanadimi */
export function supports(version: string): boolean {
  const tg = getWebApp();
  return Boolean(tg?.initData && tg.isVersionAtLeast(version));
}

export const BRAND_COLOR = '#138D73';
