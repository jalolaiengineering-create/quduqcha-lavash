/* eslint-disable @next/next/no-img-element */
'use client';

import { useRef, useState } from 'react';
import { haptic } from '@/hooks/useTelegram';
import { api } from '@/lib/api';
import { prepareImage } from '@/lib/image';
import { cn, menuImage } from '@/lib/utils';
import { Spinner } from '@/components/ui/Button';

type Props = {
  value: string | null;
  onChange: (url: string) => void;
  onBusyChange?: (busy: boolean) => void;
  label?: string;
  round?: boolean;
};

/** Rasm tanlash: telefonda kvadrat qilib kichraytiriladi, keyin serverga yuklanadi */
export function AdminImagePicker({ value, onChange, onBusyChange, label = 'Rasm', round }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setBusyState = (value: boolean) => {
    setBusy(value);
    onBusyChange?.(value);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusyState(true);
    try {
      const image = await prepareImage(file);
      setPreview(image.preview);
      const { url } = await api.admin.uploadImage({ full: image.full, sm: image.sm });
      onChange(url);
      haptic('success');
    } catch (err) {
      setPreview(null);
      setError(err instanceof Error ? err.message : 'Rasmni yuklab bo‘lmadi');
      haptic('error');
    } finally {
      setBusyState(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const shown = preview ?? (value ? menuImage(value, 'sm') : null);

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-hint">{label}</p>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className={cn(
            'glass-field relative grid h-28 w-28 shrink-0 place-items-center overflow-hidden active:scale-[0.97]',
            round ? 'rounded-full' : 'rounded-[24px]'
          )}
          aria-label={shown ? 'Rasmni almashtirish' : 'Rasm yuklash'}
        >
          {shown ? <img src={shown} alt="" className="h-full w-full object-cover" /> : <span className="text-4xl">📷</span>}
          {busy && (
            <span className="absolute inset-0 grid place-items-center bg-black/40 text-white">
              <Spinner />
            </span>
          )}
        </button>
        <div className="min-w-0 text-[13px] leading-snug text-hint">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="liquid-light mb-2 h-9 rounded-full px-4 text-sm font-semibold text-ink active:scale-95 disabled:opacity-50"
          >
            {busy ? 'Yuklanmoqda…' : shown ? 'Almashtirish' : 'Rasm tanlash'}
          </button>
          <p>Kvadrat qilib qirqiladi. Taom markazda bo‘lsin.</p>
        </div>
      </div>
      {error && (
        <p className="mt-1.5 text-[13px] font-medium text-danger" role="alert">
          {error}
        </p>
      )}
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
    </div>
  );
}
