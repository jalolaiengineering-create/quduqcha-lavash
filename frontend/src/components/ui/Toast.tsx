'use client';

import { useUiStore } from '@/store/uiStore';
import { CheckIcon } from './Icons';

export function Toast() {
  const toast = useUiStore((s) => s.toast);
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(var(--safe-top)+12px)] z-[70] flex justify-center px-4">
      <div
        key={toast.id}
        role="status"
        className="liquid glow-violet animate-rise-in flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold"
      >
        <span className="grid h-5 w-5 place-items-center rounded-full bg-[#19c39b] text-white">
          <CheckIcon size={13} />
        </span>
        {toast.text}
      </div>
    </div>
  );
}
