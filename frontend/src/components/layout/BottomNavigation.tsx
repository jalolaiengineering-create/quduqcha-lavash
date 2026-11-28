'use client';

import { useCart } from '@/hooks/useCart';
import { haptic } from '@/hooks/useTelegram';
import { cn } from '@/lib/utils';
import { useUiStore, type Tab } from '@/store/uiStore';
import { CartIcon, HomeIcon, MenuIcon, UserIcon } from '@/components/ui/Icons';

const TABS: { id: Tab; label: string; Icon: typeof HomeIcon }[] = [
  { id: 'home', label: 'Bosh sahifa', Icon: HomeIcon },
  { id: 'catalog', label: 'Menyu', Icon: MenuIcon },
  { id: 'cart', label: 'Savatcha', Icon: CartIcon },
  { id: 'profile', label: 'Profil', Icon: UserIcon },
];

/** Suzuvchi liquid glass pastki menyu; faol bo'lim shisha "linza" ichida */
export function BottomNavigation() {
  const tab = useUiStore((s) => s.tab);
  const setTab = useUiStore((s) => s.setTab);
  const { count } = useCart();

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(var(--safe-bottom)+10px)]"
      aria-label="Asosiy menyu"
    >
      <ul className="glass-panel glass-bar pointer-events-auto mx-auto grid h-16 max-w-[456px] grid-cols-4 gap-1 rounded-full p-1.5">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => {
                  if (!active) haptic('selection');
                  setTab(id);
                }}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-full w-full flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-semibold transition-colors',
                  active ? 'liquid glow-brand' : 'text-hint active:scale-95'
                )}
              >
                <span className="relative">
                  <Icon size={22} strokeWidth={active ? 2.3 : 1.9} />
                  {id === 'cart' && count > 0 && (
                    <span
                      key={count}
                      className="liquid glow-sunset animate-pop absolute -right-3 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-bold"
                    >
                      {count > 99 ? '99+' : count}
                    </span>
                  )}
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
