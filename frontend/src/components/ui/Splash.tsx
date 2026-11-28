/* eslint-disable @next/next/no-img-element */
import { content } from '@/lib/content';

/**
 * Logotipli kirish ekrani: ilova ochilganda avval shu chiqadi,
 * keyin onboarding (birinchi marta) yoki bosh sahifa.
 */
export function Splash() {
  return (
    <div className="ambient fixed inset-0 z-[100] flex flex-col items-center justify-center gap-7 px-8" role="status" aria-label="Yuklanmoqda">
      <div className="splash-logo relative">
        <span className="splash-glow pointer-events-none absolute -inset-5 -z-10 rounded-[56px]" aria-hidden="true" />
        <img
          src={content.brand.badge}
          alt="Quduqcha Lavash"
          width={256}
          height={256}
          fetchPriority="high"
          className="h-64 w-64 max-w-[72vw] rounded-[44px] object-cover shadow-[0_24px_50px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/40"
        />
      </div>
      <p className="splash-tagline text-center text-[15px] font-medium text-hint">Mazali lavash — baxtli kayfiyat!</p>
      <div className="splash-tagline flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="splash-dot liquid glow-brand h-2.5 w-2.5 rounded-full" style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
      </div>
    </div>
  );
}
