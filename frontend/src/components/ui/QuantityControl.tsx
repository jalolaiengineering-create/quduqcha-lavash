import { cn } from '@/lib/utils';
import { MinusIcon, PlusIcon } from './Icons';

type Props = {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  size?: 'sm' | 'md';
  className?: string;
};

/** − n + tugmasi */
export function QuantityControl({ value, onIncrement, onDecrement, size = 'md', className }: Props) {
  const box = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const icon = size === 'sm' ? 15 : 18;
  return (
    <div
      className={cn('liquid glow-brand inline-flex items-center rounded-full p-0.5', className)}
      role="group"
      aria-label="Soni"
    >
      <button type="button" onClick={onDecrement} aria-label="Kamaytirish" className={cn('grid place-items-center rounded-full active:bg-white/20', box)}>
        <MinusIcon size={icon} />
      </button>
      <span key={value} className={cn('animate-pop text-center font-bold tabular-nums', size === 'sm' ? 'min-w-5 text-sm' : 'min-w-7 text-base')}>
        {value}
      </span>
      <button type="button" onClick={onIncrement} aria-label="Ko'paytirish" className={cn('grid place-items-center rounded-full active:bg-white/20', box)}>
        <PlusIcon size={icon} />
      </button>
    </div>
  );
}
