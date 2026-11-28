'use client';

import { createContext, useEffect, useState, type ReactNode } from 'react';
import { getWebApp, type WebApp, type WebAppUser } from '@/lib/telegram';
import { Splash } from '@/components/ui/Splash';

export type TelegramContextValue = {
  webApp: WebApp | null;
  /** Telegram ichida ochilgan (initData bor) */
  isTelegram: boolean;
  user: WebAppUser | null;
  colorScheme: 'light' | 'dark';
};

export const TelegramContext = createContext<TelegramContextValue | null>(null);

const SCRIPT_WAIT_MS = 1500;

function systemScheme(): 'light' | 'dark' {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Mini App yuklanganini tekshiradi: telegram-web-app.js tayyor bo'lgach ready()/expand()
 * chaqiriladi, mavzu (light/dark) o'rnatiladi. Tayyor bo'lguncha splash ko'rsatiladi.
 */
export function TelegramProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<TelegramContextValue | null>(null);

  useEffect(() => {
    let cancelled = false;
    let themeHandler: (() => void) | null = null;

    const init = () => {
      if (cancelled) return;
      const tg = getWebApp();
      const isTelegram = Boolean(tg?.initData);

      if (tg && isTelegram) {
        tg.ready();
        tg.expand();
        if (tg.isVersionAtLeast('7.7')) tg.disableVerticalSwipes();
        if (tg.isVersionAtLeast('6.1')) {
          tg.setHeaderColor('secondary_bg_color');
          tg.setBackgroundColor('secondary_bg_color');
        }
        if (tg.isVersionAtLeast('7.10')) tg.setBottomBarColor('secondary_bg_color');
      }

      const scheme = tg && isTelegram ? tg.colorScheme : systemScheme();
      document.documentElement.dataset.theme = scheme;

      setValue({
        webApp: isTelegram ? tg : null,
        isTelegram,
        user: (isTelegram && tg?.initDataUnsafe.user) || null,
        colorScheme: scheme,
      });

      if (tg && isTelegram) {
        themeHandler = () => {
          document.documentElement.dataset.theme = tg.colorScheme;
          setValue((prev) => (prev ? { ...prev, colorScheme: tg.colorScheme } : prev));
        };
        tg.onEvent('themeChanged', themeHandler);
      }
    };

    // Skript odatda tayyor bo'ladi; tarmoq sekin bo'lsa biroz kutamiz
    if (getWebApp()) {
      init();
    } else {
      const started = Date.now();
      const timer = window.setInterval(() => {
        if (getWebApp() || Date.now() - started > SCRIPT_WAIT_MS) {
          window.clearInterval(timer);
          init();
        }
      }, 50);
      return () => {
        cancelled = true;
        window.clearInterval(timer);
      };
    }

    return () => {
      cancelled = true;
      if (themeHandler) getWebApp()?.offEvent('themeChanged', themeHandler);
    };
  }, []);

  if (!value) return <Splash />;
  return <TelegramContext.Provider value={value}>{children}</TelegramContext.Provider>;
}
