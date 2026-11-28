import type { Product, Variant } from './types';

/** 35000 -> "35 000 so'm" (bo'lingan joylar uzilmaydi) */
export function formatPrice(amount: number): string {
  const digits = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${digits} so'm`;
}

/** Menyudagi kabi: 35000 -> "35.000" */
export function formatPriceShort(amount: number): string {
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Rasmlar yangilansa raqamni oshiring: telefonlardagi eski kesh chetlab o'tiladi
const IMAGE_VERSION = '6';

/**
 * Taom rasmi manzili. "sm" — kartalar uchun yengil 512 px nusxa,
 * "full" — mahsulot oynasi uchun katta (1024 px gacha). Tashqi URL o'zgarmaydi.
 */
export function menuImage(url: string | null | undefined, size: 'sm' | 'full' = 'full'): string {
  if (!url) return '';
  // Admin yuklagan rasm (bazada): kichik nusxasi ?size=sm
  if (url.startsWith('/api/images/')) return size === 'sm' ? `${url}?size=sm` : url;
  if (!url.startsWith('/images/menu/')) return url;
  const path = size === 'sm' ? url.replace('/images/menu/', '/images/menu/sm/') : url;
  return `${path}?v=${IMAGE_VERSION}`;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function defaultVariant(product: Product): Variant | null {
  return product.variants.find((v) => v.isDefault) ?? product.variants[0] ?? null;
}

export function findVariant(product: Product, variantId: string | null): Variant | null {
  if (!product.variants.length) return null;
  if (!variantId) return defaultVariant(product);
  return product.variants.find((v) => v.id === variantId) ?? null;
}

export function unitPrice(product: Product, variantId: string | null): number {
  return findVariant(product, variantId)?.price ?? product.price;
}

/** Eng arzon narx ("...dan" ko'rsatish uchun) */
export function minPrice(product: Product): number {
  return product.variants.length ? Math.min(...product.variants.map((v) => v.price)) : product.price;
}

export const cartKey = (productId: number, variantId: string | null) => `${productId}:${variantId ?? ''}`;

export function formatDate(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Raqamlarni ajratib oladi; 9 xonali bo'lsa 998 qo'shiladi */
export function phoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 9 ? `998${digits}` : digits;
}

export function isValidPhone(raw: string): boolean {
  const digits = phoneDigits(raw);
  return digits.length >= 9 && digits.length <= 15;
}

/** "+998901234567" -> "+998 90 123 45 67" */
export function formatPhone(raw: string | null | undefined): string {
  if (!raw) return '';
  const d = raw.replace(/\D/g, '');
  if (d.startsWith('998') && d.length === 12) {
    return `+998 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10, 12)}`;
  }
  return raw.startsWith('+') ? raw : `+${d}`;
}

/** Qidiruv uchun: kichik harf va o‘/o'/oʻ apostroflarini bir xil qilish */
export function normalizeSearch(value: string): string {
  return value.toLowerCase().replace(/[‘’ʻʼ`´]/g, "'").trim();
}

export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '🙂'
  );
}
