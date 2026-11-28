'use client';

import { useMemo, useState } from 'react';
import { haptic } from '@/hooks/useTelegram';
import { cn, normalizeSearch } from '@/lib/utils';
import type { Product } from '@/lib/types';
import { useMenuStore } from '@/store/menuStore';
import { useUiStore } from '@/store/uiStore';
import { ScreenHeader } from '@/components/layout/Header';
import { CloseIcon, SearchIcon } from '@/components/ui/Icons';
import { ServiceFeeBadge } from '@/components/ui/ServiceFeeBadge';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { ProductCard, ProductCardSkeleton } from './ProductCard';

function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 px-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}

/** Katalog: qidiruv, gorizontal kategoriya teglari va kartochkalar */
export function CatalogScreen() {
  const { status, error, categories, products, load } = useMenuStore();
  const category = useUiStore((s) => s.catalogCategory);
  const setCategory = useUiStore((s) => s.setCatalogCategory);
  const [query, setQuery] = useState('');

  const chips = useMemo(
    () => [
      { slug: 'all', name: 'Barchasi', emoji: '✨' },
      ...(products.some((p) => p.isRecommended) ? [{ slug: 'recommended', name: 'Tavsiya', emoji: '⭐' }] : []),
      ...categories.filter((c) => products.some((p) => p.category === c.slug)),
    ],
    [categories, products]
  );

  const search = normalizeSearch(query);
  const results = useMemo(() => {
    if (search) return products.filter((p) => normalizeSearch(`${p.name} ${p.description}`).includes(search));
    if (category === 'recommended') return products.filter((p) => p.isRecommended);
    if (category !== 'all') return products.filter((p) => p.category === category);
    return products;
  }, [products, category, search]);

  const sections = useMemo(
    () =>
      categories
        .map((c) => ({ category: c, items: products.filter((p) => p.category === c.slug) }))
        .filter((s) => s.items.length),
    [categories, products]
  );

  return (
    <div className="pb-6">
      <ScreenHeader
        title="Menyu"
        subtitle={status === 'ready' ? `${products.length} xil taom` : undefined}
        action={<ServiceFeeBadge />}
      />

      <div className="glass-bar sticky top-0 z-20 pb-3 pt-1">
        <div className="px-4">
          <label className="relative block">
            <span className="sr-only">Taom qidirish</span>
            <SearchIcon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-hint" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Taom qidirish..."
              className="glass-field h-12 w-full rounded-full pl-11 pr-10 text-[15px] outline-none placeholder:text-hint"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Tozalash"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-hint/15 text-hint"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </label>
        </div>

        {!search && (
          <div className="no-scrollbar -mb-3 mt-1 flex gap-2 overflow-x-auto px-4 pb-4 pt-2" role="tablist" aria-label="Kategoriyalar">
            {chips.map((chip) => {
              const active = chip.slug === category;
              return (
                <button
                  key={chip.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    haptic('selection');
                    setCategory(chip.slug);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={cn(
                    'flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13.5px] font-semibold transition-transform active:scale-95',
                    active ? 'liquid glow-aurora' : 'liquid-light text-ink'
                  )}
                >
                  <span>{chip.emoji}</span>
                  {chip.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {status === 'error' && <ErrorState message={error ?? ''} onRetry={load} />}

      {(status === 'loading' || status === 'idle') && (
        <div className="grid grid-cols-2 gap-3 px-4">
          {Array.from({ length: 6 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      )}

      {status === 'ready' &&
        (search || category !== 'all' ? (
          results.length ? (
            <Grid products={results} />
          ) : (
            <EmptyState icon="🔍" title="Hech narsa topilmadi" text="Boshqa so‘z bilan qidirib ko‘ring" />
          )
        ) : (
          <div className="space-y-7">
            {sections.map(({ category: c, items }) => (
              <section key={c.slug} aria-labelledby={`cat-${c.slug}`}>
                <h2 id={`cat-${c.slug}`} className="mb-3 px-4 text-lg font-bold">
                  {c.emoji} {c.name}
                </h2>
                <Grid products={items} />
              </section>
            ))}
          </div>
        ))}
    </div>
  );
}
