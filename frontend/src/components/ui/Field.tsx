import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type BaseProps = { label: string; error?: string; hint?: ReactNode; action?: ReactNode };

const control = 'glass-field w-full rounded-2xl border px-4 text-[15px] text-ink placeholder:text-hint/80 outline-none';

function Wrapper({ id, label, error, hint, action, children }: BaseProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-hint">
          {label}
        </label>
        {action}
      </div>
      {children}
      {error ? (
        <p className="mt-1.5 text-[13px] font-medium text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[13px] text-hint">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ id, label, error, hint, action, className, ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} action={action}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        className={cn(control, 'h-12', error ? 'border-danger' : 'border-transparent', className)}
        {...rest}
      />
    </Wrapper>
  );
}

export function Textarea({ id, label, error, hint, action, className, ...rest }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string }) {
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} action={action}>
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        rows={2}
        className={cn(control, 'resize-none py-3 leading-snug', error ? 'border-danger' : 'border-transparent', className)}
        {...rest}
      />
    </Wrapper>
  );
}
