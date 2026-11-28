import { content } from '@/lib/content';

const BULB_COLORS = ['#c62828', '#e3a512', '#138d73', '#2f7fd8', '#c62828', '#e3a512', '#138d73'];

/** Menyudagi kabi rangli chiroqlar girlyandasi */
export function Garland({ count = 14 }: { count?: number }) {
  if (!content.festive) return null;
  return (
    <div className="garland" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i + 0.5) * (100 / count)}%`,
            background: BULB_COLORS[i % BULB_COLORS.length],
            color: BULB_COLORS[i % BULB_COLORS.length],
            top: `${9 + Math.sin((i / (count - 1)) * Math.PI) * 4}px`,
            animationDelay: `${(i % 4) * 0.4}s`,
          }}
        />
      ))}
    </div>
  );
}

export function Snowflake({ className, size = 16 }: { className?: string; size?: number }) {
  if (!content.festive) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2M4 10.2l3.1-.5-1.1-3M20 13.8l-3.1.5 1.1 3M4 13.8l3.1.5-1.1 3M20 10.2l-3.1-.5 1.1-3" />
    </svg>
  );
}
