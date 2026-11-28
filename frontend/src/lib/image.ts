/**
 * Admin yuklaydigan rasmni telefonning o'zida tayyorlash: markazdan kvadrat qilib qirqish va
 * kichraytirish (1024 px — mahsulot oynasi, 512 px — kartalar). Natija WebP, brauzer WebP
 * yarata olmasa (masalan, iPhone) — JPEG. Shunda yuklash tez va baza kichik bo'ladi.
 */

const FULL_SIZE = 1024;
const SMALL_SIZE = 512;

async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; done: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return { source: bitmap, width: bitmap.width, height: bitmap.height, done: () => bitmap.close() };
    } catch {
      // eski brauzer: pastdagi usul
    }
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('Rasmni ochib bo‘lmadi. Boshqa rasm tanlang (JPG yoki PNG)');
  }
  return { source: img, width: img.naturalWidth, height: img.naturalHeight, done: () => URL.revokeObjectURL(url) };
}

function render(source: CanvasImageSource, width: number, height: number, size: number): string {
  const side = Math.min(width, height);
  const target = Math.min(size, side);
  const canvas = document.createElement('canvas');
  canvas.width = target;
  canvas.height = target;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Rasmni tayyorlab bo‘lmadi');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, (width - side) / 2, (height - side) / 2, side, side, 0, 0, target, target);

  const webp = canvas.toDataURL('image/webp', 0.82);
  if (webp.startsWith('data:image/webp')) return webp;
  return canvas.toDataURL('image/jpeg', 0.85);
}

/** Tanlangan fayldan yuklashga tayyor ikki nusxa (data URL) */
export async function prepareImage(file: File): Promise<{ full: string; sm: string; preview: string }> {
  if (!file.type.startsWith('image/')) throw new Error('Faqat rasm tanlang');
  const { source, width, height, done } = await decode(file);
  try {
    if (Math.min(width, height) < 200) throw new Error('Rasm juda kichik. Kattaroq rasm tanlang');
    const full = render(source, width, height, FULL_SIZE);
    const sm = render(source, width, height, SMALL_SIZE);
    return { full, sm, preview: sm };
  } finally {
    done();
  }
}
