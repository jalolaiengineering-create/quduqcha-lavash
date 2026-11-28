import { cn, formatPriceShort } from '@/lib/utils';

type Props = {
  price: number;
  oldPrice?: number | null;
  /** Narxdan oldin kichik yozuv: "O'rta", "dan" */
  prefix?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

/** Bosma menyudagi yashil narx lentasi: "35.000" */
export function PriceBadge({ price, oldPrice, prefix, size = 'md', className }: Props) {
  return (
    <span
      className={cn(
        'price-badge inline-flex items-baseline gap-1 rounded-lg font-semibold tabular-nums tracking-wide',
        size === 'sm' && 'px-2 py-0.5 text-[13px]',
        size === 'md' && 'px-2.5 py-1 text-[15px]',
        size === 'lg' && 'px-3.5 py-1.5 text-xl',
        className
      )}
    >
      {prefix && <span className="text-[0.7em] font-medium opacity-85">{prefix}</span>}
      {oldPrice ? <s className="text-[0.72em] font-medium opacity-70">{formatPriceShort(oldPrice)}</s> : null}
      {formatPriceShort(price)}
    </span>
  );
}
