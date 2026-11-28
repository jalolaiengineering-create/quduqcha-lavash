import { cn } from '@/lib/utils';

type Props = {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
};

/** Liquid glass switch: o'chiq — ichiga botgan shisha, yoqilgan — ko'k-binafsha shisha */
export function Switch({ checked, onChange, label }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative h-8 w-[56px] shrink-0 rounded-full transition-colors duration-200', checked ? 'liquid glow-violet switch-on' : 'glass-field')}
    >
      <span
        className={cn(
          'absolute left-0 top-1 h-6 w-6 rounded-full transition-transform duration-200',
          'bg-[radial-gradient(circle_at_35%_30%,#ffffff_0%,#f1f3f5_55%,#d4d9de_100%)] shadow-[0_2px_6px_rgba(0,0,0,0.35),inset_0_-1px_1px_rgba(0,0,0,0.08)]',
          checked ? 'translate-x-[28px]' : 'translate-x-1'
        )}
      />
    </button>
  );
}
