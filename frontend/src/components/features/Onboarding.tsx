/* eslint-disable @next/next/no-img-element */
'use client';

import { useRef, useState } from 'react';
import { haptic } from '@/hooks/useTelegram';
import { content } from '@/lib/content';
import { cn, menuImage } from '@/lib/utils';
import { Garland, Snowflake } from '@/components/ui/Festive';
import { Logo } from '@/components/ui/Logo';
import { MainButton } from '@/components/ui/MainButton';

/** Birinchi kirishda bir marta ko'rsatiladigan 3 ta slayd */
export function Onboarding({ onDone }: { onDone: () => void }) {
  const slides = content.onboarding;
  const [index, setIndex] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const last = index === slides.length - 1;

  const goTo = (i: number) => {
    const el = scroller.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) {
      setIndex(i);
      haptic('selection');
    }
  };

  return (
    <div className="ambient animate-fade-in fixed inset-0 z-50 mx-auto flex max-w-[480px] flex-col">
      <div className="pt-[var(--safe-top)]">
        <Garland />
      </div>
      <div className="flex items-center justify-between px-4">
        <Logo className="h-9" />
        {!last && (
          <button type="button" onClick={onDone} className="px-2 py-1 text-sm font-semibold text-hint">
            O‘tkazib yuborish
          </button>
        )}
      </div>

      <div ref={scroller} onScroll={onScroll} className="no-scrollbar flex flex-1 snap-x snap-mandatory overflow-x-auto">
        {slides.map((slide, i) => (
          <section
            key={i}
            className="flex w-full shrink-0 snap-center flex-col items-center justify-center px-7 text-center"
            aria-hidden={i !== index}
          >
            {slide.kind === 'steps' ? (
              <ol className="mb-8 w-full max-w-[320px] space-y-3 text-left">
                {slide.steps.map((step, n) => (
                  <li key={step.title} className="glass-panel flex items-center gap-4 rounded-[28px] p-4">
                    <span className="liquid-light relative grid h-14 w-14 shrink-0 place-items-center rounded-[20px] text-2xl">
                      {step.icon}
                      <span className="liquid glow-brand absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full text-[12px] font-bold">
                        {n + 1}
                      </span>
                    </span>
                    <span>
                      <span className="block text-[15px] font-semibold">{step.title}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-hint">{step.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : slide.kind === 'hero' ? (
              // Brend logotipi (Yangi yil nishoni)
              <div className="relative mb-8">
                <span className="splash-glow pointer-events-none absolute -inset-4 -z-10 rounded-[52px]" aria-hidden="true" />
                <img
                  src={slide.image}
                  alt="Quduqcha Lavash"
                  className="h-64 w-64 max-w-[70vw] rounded-[40px] object-cover shadow-[0_24px_50px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/40"
                />
              </div>
            ) : (
              <div className="relative mb-8 grid h-64 w-64 place-items-center">
                <span className="glass-panel absolute inset-4 rounded-full" />
                <Snowflake className="absolute left-2 top-6 text-sky-400/70" size={22} />
                <Snowflake className="absolute bottom-8 right-0 text-sky-400/60" size={16} />
                <img src={menuImage(slide.image, 'full')} alt="" className="relative h-56 w-56 object-contain" />
              </div>
            )}
            {'stat' in slide && (
              <p className="liquid glow-brand mb-3 rounded-full px-7 py-2 text-[40px] font-bold leading-none tracking-tight tabular-nums">
                {slide.stat}
              </p>
            )}
            <h2 className="text-[26px] font-bold leading-tight">{slide.title}</h2>
            {'text' in slide && <p className="mt-3 max-w-[320px] text-[15px] leading-relaxed text-hint">{slide.text}</p>}
          </section>
        ))}
      </div>

      <div className="flex justify-center gap-2 py-5" aria-hidden="true">
        {slides.map((_, i) => (
          <span key={i} className={cn('h-2 rounded-full transition-all duration-300', i === index ? 'liquid glow-brand w-7' : 'w-2 bg-hint/30')} />
        ))}
      </div>

      <MainButton
        text={last ? 'Boshlash' : 'Keyingi'}
        onClick={() => (last ? onDone() : goTo(index + 1))}
        plain
        className="bottom-0 pb-[calc(var(--safe-bottom)+16px)]"
      />
      <div className="h-[var(--safe-bottom)]" />
    </div>
  );
}
