'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useBackButton } from '@/hooks/useTelegram';
import { cn } from '@/lib/utils';
import { CloseIcon } from './Icons';

type Props = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
};

const CLOSE_DISTANCE = 110;

/** Pastdan chiquvchi oyna: Telegram BackButton, pastga tortib yopish, Esc */
export function BottomSheet({ open, onClose, label, children }: Props) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  const [drag, setDrag] = useState(0);
  const startY = useRef<number | null>(null);

  useBackButton(onClose, open);

  useEffect(() => {
    if (open) {
      setMounted(true);
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setShown(true));
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }
    setShown(false);
    const timer = setTimeout(() => setMounted(false), 300);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const onTouchStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (startY.current === null) return;
    setDrag(Math.max(0, e.touches[0].clientY - startY.current));
  };
  const onTouchEnd = () => {
    if (drag > CLOSE_DISTANCE) onClose();
    startY.current = null;
    setDrag(0);
  };

  return createPortal(
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={label}>
      <div
        className={cn('absolute inset-0 bg-black/45 transition-opacity duration-300', shown ? 'opacity-100' : 'opacity-0')}
        onClick={onClose}
      />
      <div
        className="glass-panel bg-surface absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] max-w-[480px] flex-col overflow-hidden rounded-t-[32px] ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        style={{
          transform: shown ? `translateY(${drag}px)` : 'translateY(100%)',
          transition: drag ? 'none' : 'transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
      >
        <div
          className="absolute inset-x-0 top-0 z-10 flex h-7 touch-none justify-center pt-2.5"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <span className="h-1.5 w-10 rounded-full bg-black/20" />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="liquid-light absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full text-ink active:scale-90"
        >
          <CloseIcon size={18} />
        </button>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>,
    document.body
  );
}
