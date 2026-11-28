/* eslint-disable @next/next/no-img-element */
import { content } from '@/lib/content';
import { cn } from '@/lib/utils';

/** Quduqcha Lavash logotipi; qorong'i mavzuda oq plashka ustida (to'q yashil rang ko'rinishi uchun) */
export function Logo({ className }: { className?: string }) {
  return (
    <span className="inline-flex dark:rounded-xl dark:bg-white dark:px-2 dark:py-1">
      <img src={content.brand.logo} alt="Quduqcha Lavash" className={cn('w-auto', className)} />
    </span>
  );
}
