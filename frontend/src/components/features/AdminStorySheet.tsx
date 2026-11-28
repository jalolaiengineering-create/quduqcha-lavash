'use client';

import { useEffect, useState } from 'react';
import { haptic } from '@/hooks/useTelegram';
import { api } from '@/lib/api';
import type { Story } from '@/lib/types';
import { cn } from '@/lib/utils';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { AdminImagePicker } from './AdminImagePicker';

/** Storis ochilganda orqa fon rangi (backend ham faqat shularni qabul qiladi) */
export const STORY_COLORS = ['#138D73', '#0D6E5A', '#C62828', '#E3A512', '#6D28D9', '#0E7490', '#1F2937'];

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: (story: Story) => void;
};

/** Admin: yangi storis — rasm, sarlavha, matn va fon rangi */
export function AdminStorySheet({ open, onClose, onSaved }: Props) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [color, setColor] = useState(STORY_COLORS[0]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setImageUrl(null);
      setTitle('');
      setText('');
      setColor(STORY_COLORS[0]);
      setError(null);
    }
  }, [open]);

  const save = async () => {
    if (!imageUrl) return setError('Storis uchun rasm yuklang');
    if (!title.trim()) return setError('Sarlavhani yozing');
    setSaving(true);
    setError(null);
    try {
      const { story } = await api.admin.createStory({ title: title.trim(), text: text.trim(), imageUrl, color });
      haptic('success');
      onSaved(story);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Saqlab bo‘lmadi');
      haptic('error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} label="Yangi storis">
      <div className="space-y-4 px-5 pb-4 pt-6">
        <h2 className="pr-12 text-[22px] font-bold leading-tight">Yangi storis</h2>

        <AdminImagePicker value={imageUrl} onChange={setImageUrl} onBusyChange={setUploading} label="Rasm" round />

        <Input
          id="story-title"
          label="Sarlavha"
          hint="Doira ostida va storis ichida ko‘rinadi"
          value={title}
          maxLength={40}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Masalan: Yangi taom!"
        />
        <Textarea
          id="story-text"
          label="Matn"
          rows={3}
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
          placeholder="Masalan: Go‘shtli pide endi menyuda. Shoshiling!"
        />

        <div>
          <p className="mb-2 text-[13px] font-semibold text-hint">Fon rangi</p>
          <div className="flex flex-wrap gap-2.5">
            {STORY_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  haptic('selection');
                  setColor(c);
                }}
                aria-label={`Rang ${c}`}
                aria-pressed={color === c}
                className={cn('h-10 w-10 rounded-full transition-transform active:scale-90', color === c && 'ring-[3px] ring-brand ring-offset-2 ring-offset-surface')}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {/* Oldindan ko'rish */}
        <div
          className="flex items-center gap-3 rounded-[24px] p-4 text-white"
          style={{ background: `radial-gradient(120% 120% at 30% 20%, ${color}, #0b0f0d)` }}
          aria-hidden="true"
        >
          <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-white/20" />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold">{title || 'Sarlavha'}</p>
            <p className="line-clamp-2 text-[13px] text-white/80">{text || 'Storis matni shu yerda'}</p>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-hint/10 bg-surface px-5 pb-[calc(var(--safe-bottom)+12px)] pt-3">
        {error && (
          <p className="mb-2 text-[13px] font-medium text-danger" role="alert">
            {error}
          </p>
        )}
        <Button block size="lg" loading={saving} disabled={uploading} onClick={save}>
          Storisni joylash
        </Button>
      </div>
    </BottomSheet>
  );
}
