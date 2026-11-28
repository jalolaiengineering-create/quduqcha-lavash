/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { haptic, useBackButton } from '@/hooks/useTelegram';
import type { Story } from '@/lib/types';
import { cn, menuImage } from '@/lib/utils';
import { useMenuStore } from '@/store/menuStore';
import { CloseIcon } from '@/components/ui/Icons';

const SLIDE_MS = 5000;
const SEEN_KEY = 'quduqcha-stories-seen';
const seenId = (story: Story) => `s${story.id}`;

function readSeen(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
  } catch {
    return [];
  }
}

/** Instagram uslubidagi storislar (admin panel orqali qo'shiladi) */
export function Stories() {
  const stories = useMenuStore((s) => s.stories);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [seen, setSeen] = useState<string[]>([]);

  useEffect(() => setSeen(readSeen()), []);

  const markSeen = (id: string) => {
    setSeen((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(SEEN_KEY, JSON.stringify(next));
      } catch {
        // e'tiborsiz
      }
      return next;
    });
  };

  if (!stories.length) return null;

  return (
    <>
      <div className="no-scrollbar flex gap-3.5 overflow-x-auto px-4 py-4" aria-label="Storislar">
        {stories.map((story, i) => {
          const isSeen = seen.includes(seenId(story));
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => {
                haptic('light');
                setOpenIndex(i);
                markSeen(seenId(story));
              }}
              className="flex w-[72px] shrink-0 flex-col items-center gap-1.5"
            >
              <span
                className={cn(
                  'rounded-full p-[2.5px]',
                  isSeen ? 'bg-hint/30' : 'shadow-[-6px_8px_16px_-8px_rgba(34,211,238,0.7),6px_8px_16px_-8px_rgba(168,85,247,0.7)]'
                )}
                style={isSeen ? undefined : { background: `conic-gradient(from 200deg, #22d3ee, #8b5cf6, #ec4899, #f97316, #19c39b, #22d3ee)` }}
              >
                <span className="glass-panel block rounded-full p-[2.5px]">
                  <img
                    src={menuImage(story.imageUrl, 'sm')}
                    alt=""
                    className={cn('h-[60px] w-[60px] rounded-full bg-tint', story.coverFit === 'contain' ? 'object-contain p-2.5' : 'object-cover')}
                  />
                </span>
              </span>
              <span className="w-full truncate text-center text-[11.5px] font-medium">{story.title}</span>
            </button>
          );
        })}
      </div>
      {openIndex !== null && (
        <StoryViewer
          stories={stories}
          startIndex={Math.min(openIndex, stories.length - 1)}
          onSeen={markSeen}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}

function StoryViewer({
  stories,
  startIndex,
  onSeen,
  onClose,
}: {
  stories: Story[];
  startIndex: number;
  onSeen: (id: string) => void;
  onClose: () => void;
}) {
  const [storyIndex, setStoryIndex] = useState(startIndex);
  const [slideIndex, setSlideIndex] = useState(0);
  const story = stories[storyIndex];
  const slide = story.slides[slideIndex] ?? { title: story.title, text: '' };

  useBackButton(onClose);

  const next = useCallback(() => {
    if (slideIndex < story.slides.length - 1) setSlideIndex((s) => s + 1);
    else if (storyIndex < stories.length - 1) {
      onSeen(seenId(stories[storyIndex + 1]));
      setStoryIndex((s) => s + 1);
      setSlideIndex(0);
    } else onClose();
  }, [slideIndex, story.slides.length, storyIndex, stories, onClose, onSeen]);

  const prev = () => {
    if (slideIndex > 0) setSlideIndex((s) => s - 1);
    else if (storyIndex > 0) {
      setStoryIndex((s) => s - 1);
      setSlideIndex(0);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(next, SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [next]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return createPortal(
    <div
      className="animate-fade-in fixed inset-0 z-[60] flex flex-col text-white"
      style={{ background: `radial-gradient(120% 90% at 50% 20%, ${story.color}, #0b0f0d)` }}
      role="dialog"
      aria-modal="true"
      aria-label={story.title}
    >
      <div className="flex gap-1 px-3 pt-[calc(var(--safe-top)+10px)]">
        {story.slides.map((_, i) => (
          <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
            <div
              key={`${storyIndex}-${slideIndex}-${i}`}
              className="h-full bg-white"
              style={{
                width: i < slideIndex ? '100%' : '0%',
                animation: i === slideIndex ? `story-fill ${SLIDE_MS}ms linear forwards` : undefined,
              }}
            />
          </div>
        ))}
      </div>
      <style>{`@keyframes story-fill { from { width: 0% } to { width: 100% } }`}</style>

      <div className="flex items-center justify-between px-4 pt-3">
        <div className="flex items-center gap-2.5">
          <img src={menuImage(story.imageUrl, 'sm')} alt="" className="h-9 w-9 rounded-full bg-white/20 object-cover" />
          <span className="text-sm font-semibold">{story.title}</span>
        </div>
        <button type="button" onClick={onClose} aria-label="Yopish" className="liquid glow-aurora grid h-10 w-10 place-items-center rounded-full">
          <CloseIcon size={20} />
        </button>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center px-8 text-center">
        {slide.media?.type === 'video' ? (
          <video src={slide.media.src} autoPlay muted playsInline className="mb-6 max-h-[45vh] rounded-3xl" />
        ) : (
          <img
            src={slide.media?.src ?? menuImage(story.imageUrl, 'full')}
            alt=""
            className={cn(
              'mb-8 h-52 w-52 rounded-[36px] bg-white/10 shadow-2xl',
              !slide.media && story.coverFit === 'contain' ? 'bg-white object-contain p-8' : 'object-cover'
            )}
          />
        )}
        <h2 key={`t-${storyIndex}-${slideIndex}`} className="animate-rise-in text-[26px] font-bold leading-tight">
          {slide.title}
        </h2>
        <p key={`p-${storyIndex}-${slideIndex}`} className="animate-rise-in mt-3 max-w-[300px] text-[15px] leading-relaxed text-white/85">
          {slide.text}
        </p>

        <button type="button" aria-label="Oldingi" onClick={prev} className="absolute inset-y-0 left-0 w-1/3" />
        <button type="button" aria-label="Keyingi" onClick={next} className="absolute inset-y-0 right-0 w-2/3" />
      </div>
      <div className="h-[calc(var(--safe-bottom)+32px)]" />
    </div>,
    document.body
  );
}
