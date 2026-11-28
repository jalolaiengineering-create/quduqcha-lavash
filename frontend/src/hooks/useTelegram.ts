'use client';

import { useContext, useEffect, useMemo, useRef } from 'react';
import { TelegramContext } from '@/providers/TelegramProvider';
import { BRAND_COLOR, getWebApp, isInsideTelegram, supports } from '@/lib/telegram';

// ───────────────────────── Haptic feedback ─────────────────────────

export type HapticKind = 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning' | 'selection';

export function haptic(kind: HapticKind) {
  if (!supports('6.1')) return;
  const h = getWebApp()!.HapticFeedback;
  if (kind === 'selection') h.selectionChanged();
  else if (kind === 'success' || kind === 'error' || kind === 'warning') h.notificationOccurred(kind);
  else h.impactOccurred(kind);
}

// ───────────────────────── Saqlash (CloudStorage → localStorage) ─────────────────────────

function readLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // brauzer saqlashga ruxsat bermasa — e'tiborsiz
  }
}

export const storage = {
  get(key: string): Promise<string | null> {
    if (!supports('6.9')) return Promise.resolve(readLocal(key));
    return new Promise((resolve) => {
      const timeout = window.setTimeout(() => resolve(readLocal(key)), 1500);
      getWebApp()!.CloudStorage.getItem(key, (error, value) => {
        window.clearTimeout(timeout);
        resolve(!error && value ? value : readLocal(key));
      });
    });
  },
  set(key: string, value: string) {
    writeLocal(key, value);
    if (supports('6.9')) getWebApp()!.CloudStorage.setItem(key, value);
  },
};

// ───────────────────────── Dialoglar va havolalar ─────────────────────────

export function showAlert(message: string): Promise<void> {
  return new Promise((resolve) => {
    if (supports('6.2')) getWebApp()!.showAlert(message, () => resolve());
    else {
      window.alert(message);
      resolve();
    }
  });
}

export function showConfirm(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (supports('6.2')) getWebApp()!.showConfirm(message, (ok) => resolve(Boolean(ok)));
    else resolve(window.confirm(message));
  });
}

export function openTelegramLink(url: string) {
  if (isInsideTelegram()) getWebApp()!.openTelegramLink(url);
  else window.open(url, '_blank', 'noopener');
}

export function openLink(url: string) {
  if (isInsideTelegram()) getWebApp()!.openLink(url);
  else window.open(url, '_blank', 'noopener');
}

export type InvoiceStatus = 'paid' | 'cancelled' | 'failed' | 'pending';

export function openInvoice(url: string): Promise<InvoiceStatus> {
  return new Promise((resolve) => {
    if (supports('6.1')) getWebApp()!.openInvoice(url, (status) => resolve(status));
    else {
      window.open(url, '_blank', 'noopener');
      resolve('pending');
    }
  });
}

/** Telegram'dagi telefon raqamini so'raydi (foydalanuvchi ruxsat bersa) */
export function requestContact(): Promise<string | null> {
  return new Promise((resolve) => {
    if (!supports('6.9')) return resolve(null);
    getWebApp()!.requestContact((shared, response) => {
      if (shared && response?.status === 'sent') resolve(response.responseUnsafe.contact.phone_number);
      else resolve(null);
    });
  });
}

export const canRequestContact = () => supports('6.9');

/** Joylashuv: Telegram LocationManager (8.0+) yoki brauzer geolokatsiyasi */
export function requestLocation(): Promise<{ lat: number; lng: number } | null> {
  const viaBrowser = () =>
    new Promise<{ lat: number; lng: number } | null>((resolve) => {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 10_000 }
      );
    });

  if (!supports('8.0')) return viaBrowser();
  const lm = getWebApp()!.LocationManager;
  return new Promise((resolve) => {
    lm.init(() => {
      if (!lm.isLocationAvailable) return viaBrowser().then(resolve);
      lm.getLocation((data) => resolve(data ? { lat: data.latitude, lng: data.longitude } : null));
    });
  });
}

// ───────────────────────── MainButton (pastki asosiy tugma) ─────────────────────────

export type MainButtonOptions = {
  text: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  visible?: boolean;
};

type MainEntry = { ref: { current: MainButtonOptions } };
const mainStack: MainEntry[] = [];
let mainHandler: (() => void) | null = null;

// Bir vaqtda bir nechta ekran tugma so'rasa — eng oxirgi (ustki) ko'rinadi
function applyMainButton() {
  const tg = getWebApp();
  if (!tg?.initData) return;
  const mb = tg.MainButton;
  if (mainHandler) {
    mb.offClick(mainHandler);
    mainHandler = null;
  }
  const top = [...mainStack].reverse().find((e) => e.ref.current.visible !== false);
  if (!top) {
    mb.hideProgress();
    mb.hide();
    return;
  }
  const o = top.ref.current;
  const inactive = Boolean(o.disabled || o.loading);
  mb.setParams({
    text: o.text,
    color: o.disabled ? tg.themeParams.hint_color || '#9AA5A0' : BRAND_COLOR,
    text_color: '#FFFFFF',
    is_active: !inactive,
    is_visible: true,
  });
  if (o.loading) mb.showProgress(false);
  else mb.hideProgress();
  mainHandler = () => {
    const current = top.ref.current;
    if (!current.disabled && !current.loading) current.onClick();
  };
  mb.onClick(mainHandler);
}

/** Telegram ichida native MainButton'ni boshqaradi. native=false bo'lsa HTML tugma kerak */
export function useMainButton(options: MainButtonOptions): { native: boolean } {
  const native = isInsideTelegram();
  const ref = useRef(options);

  useEffect(() => {
    ref.current = options;
  });

  useEffect(() => {
    if (!native) return;
    const entry: MainEntry = { ref };
    mainStack.push(entry);
    applyMainButton();
    return () => {
      const index = mainStack.indexOf(entry);
      if (index >= 0) mainStack.splice(index, 1);
      applyMainButton();
    };
  }, [native]);

  useEffect(() => {
    if (native) applyMainButton();
  }, [native, options.text, options.disabled, options.loading, options.visible]);

  return { native };
}

// ───────────────────────── BackButton (orqaga) ─────────────────────────

type BackEntry = { ref: { current: () => void } };
const backStack: BackEntry[] = [];
let backHandler: (() => void) | null = null;

function applyBackButton() {
  if (!supports('6.1')) return;
  const bb = getWebApp()!.BackButton;
  if (backHandler) {
    bb.offClick(backHandler);
    backHandler = null;
  }
  const top = backStack[backStack.length - 1];
  if (!top) {
    bb.hide();
    return;
  }
  backHandler = () => top.ref.current();
  bb.onClick(backHandler);
  bb.show();
}

/** Bottom sheet va ichki ekranlarda Telegram BackButton'ni ko'rsatadi */
export function useBackButton(onBack: () => void, active = true) {
  const ref = useRef(onBack);

  useEffect(() => {
    ref.current = onBack;
  });

  useEffect(() => {
    if (!active || !supports('6.1')) return;
    const entry: BackEntry = { ref };
    backStack.push(entry);
    applyBackButton();
    return () => {
      const index = backStack.indexOf(entry);
      if (index >= 0) backStack.splice(index, 1);
      applyBackButton();
    };
  }, [active]);
}

// ───────────────────────── Asosiy hook ─────────────────────────

export function useTelegram() {
  const ctx = useContext(TelegramContext);
  if (!ctx) throw new Error('useTelegram faqat TelegramProvider ichida ishlatiladi');

  return useMemo(
    () => ({
      ...ctx,
      firstName: ctx.user?.first_name || 'Mehmon',
      fullName: [ctx.user?.first_name, ctx.user?.last_name].filter(Boolean).join(' '),
      haptic,
      storage,
      showAlert,
      showConfirm,
      openLink,
      openTelegramLink,
      openInvoice,
      requestContact,
      canRequestContact: canRequestContact(),
      requestLocation,
    }),
    [ctx]
  );
}
