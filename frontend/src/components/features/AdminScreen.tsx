/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { haptic, showConfirm, useBackButton } from '@/hooks/useTelegram';
import { api } from '@/lib/api';
import type { AdminProduct, Category, Story } from '@/lib/types';
import { cn, formatPriceShort, menuImage, normalizeSearch } from '@/lib/utils';
import { useMenuStore } from '@/store/menuStore';
import { useUiStore } from '@/store/uiStore';
import { useUserStore } from '@/store/userStore';
import { ScreenHeader } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { ChevronRightIcon, CloseIcon, PlusIcon, SearchIcon, TrashIcon } from '@/components/ui/Icons';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';
import { AdminProductSheet } from './AdminProductSheet';
import { AdminStorySheet } from './AdminStorySheet';

type Section = 'products' | 'stories';

/** Admin panel: taomlar (narx, yangi taom) va storislar. Faqat ADMIN_ID dagilar uchun */
export function AdminScreen() {
  const isAdmin = useUserStore((s) => s.isAdmin);
  const setTab = useUiStore((s) => s.setTab);
  const [section, setSection] = useState<Section>('products');

  useBackButton(() => setTab('profile'));

  if (!isAdmin) {
    return (
      <EmptyState
        icon="🔒"
        title="Faqat admin uchun"
        text="Bu bo‘lim faqat do‘kon adminlariga ochiq"
        action={<Button onClick={() => setTab('profile')}>Profilga qaytish</Button>}
      />
    );
  }

  return (
    <div className="pb-8">
      <ScreenHeader
        title="Admin panel"
        subtitle="Menyu va storislarni boshqarish"
        action={
          <button
            type="button"
            onClick={() => setTab('profile')}
            aria-label="Yopish"
            className="liquid-light grid h-10 w-10 place-items-center rounded-full text-ink active:scale-90"
          >
            <CloseIcon size={18} />
          </button>
        }
      />

      <div className="px-4 pb-3">
        <div className="glass-field grid grid-cols-2 gap-1 rounded-full p-1" role="tablist" aria-label="Bo‘limlar">
          {(
            [
              ['products', '🍽 Taomlar'],
              ['stories', '📸 Storislar'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={section === id}
              onClick={() => {
                haptic('selection');
                setSection(id);
              }}
              className={cn('h-10 rounded-full text-[14px] font-semibold transition-colors', section === id ? 'liquid glow-brand' : 'text-hint')}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {section === 'products' ? <ProductsSection /> : <StoriesSection />}
    </div>
  );
}

// ─────────────── Taomlar ───────────────

function priceText(p: AdminProduct) {
  return p.variants.length ? p.variants.map((v) => formatPriceShort(v.price)).join(' / ') : formatPriceShort(p.price);
}

function ProductsSection() {
  const refreshMenu = useMenuStore((s) => s.refresh);
  const showToast = useUiStore((s) => s.showToast);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<{ product: AdminProduct | null } | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await api.admin.getProducts();
      setCategories(data.categories);
      setProducts(data.products);
      setStatus('ready');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yuklab bo‘lmadi');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const q = normalizeSearch(query);
    return products.filter(
      (p) => (category === 'all' || p.category === category) && (!q || normalizeSearch(p.name).includes(q))
    );
  }, [products, category, query]);

  const hiddenCount = products.filter((p) => !p.isActive).length;

  const onSaved = (saved: AdminProduct, created: boolean) => {
    setProducts((list) => (created ? [...list, saved] : list.map((p) => (p.id === saved.id ? saved : p))));
    setEditing(null);
    showToast(created ? `“${saved.name}” menyuga qo‘shildi` : 'Saqlandi');
    refreshMenu();
  };

  return (
    <section aria-label="Taomlar">
      <div className="glass-bar sticky top-0 z-20 pb-2 pt-1">
        <div className="flex gap-2 px-4">
          <label className="relative block flex-1">
            <span className="sr-only">Taom qidirish</span>
            <SearchIcon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-hint" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Taom qidirish..."
              className="glass-field h-12 w-full rounded-full pl-11 pr-4 text-[15px] outline-none placeholder:text-hint"
            />
          </label>
          <Button
            className="h-12 shrink-0 px-4"
            onClick={() => {
              haptic('light');
              setEditing({ product: null });
            }}
            disabled={status !== 'ready'}
          >
            <PlusIcon size={18} />
            Yangi
          </Button>
        </div>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto px-4 pb-2 pt-1">
          {[{ slug: 'all', name: 'Barchasi', emoji: '🍽' }, ...categories].map((c) => {
            const active = c.slug === category;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => {
                  haptic('selection');
                  setCategory(c.slug);
                }}
                aria-pressed={active}
                className={cn(
                  'flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold active:scale-95',
                  active ? 'liquid glow-aurora' : 'liquid-light text-ink'
                )}
              >
                <span>{c.emoji}</span>
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {status === 'loading' && (
        <div className="space-y-2 px-4 pt-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[76px]" />
          ))}
        </div>
      )}
      {status === 'error' && <ErrorState message={error} onRetry={load} />}

      {status === 'ready' && (
        <>
          <p className="px-4 pb-2 pt-1 text-[12.5px] text-hint">
            {visible.length} ta taom{hiddenCount > 0 && ` · ${hiddenCount} tasi yashirin`} · tahrirlash uchun bosing
          </p>
          {visible.length === 0 ? (
            <EmptyState icon="🔍" title="Topilmadi" text="Boshqa nom bilan qidirib ko‘ring" />
          ) : (
            <ul className="space-y-2 px-4">
              {visible.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => {
                      haptic('light');
                      setEditing({ product: p });
                    }}
                    className={cn('glass-panel cv-auto flex w-full items-center gap-3 rounded-[22px] p-2 pr-3 text-left active:scale-[0.99]', !p.isActive && 'opacity-60')}
                  >
                    {p.imageUrl ? (
                      <img src={menuImage(p.imageUrl, 'sm')} alt="" loading="lazy" className="h-[60px] w-[60px] shrink-0 rounded-2xl bg-tint object-cover" />
                    ) : (
                      <span className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-2xl bg-tint text-2xl">🍽️</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{p.name}</span>
                      <span className="block truncate text-[13.5px] font-semibold tabular-nums text-brand">{priceText(p)} so‘m</span>
                      <span className="mt-0.5 flex flex-wrap gap-1">
                        {!p.isActive && <Badge tone="muted">Yashirin</Badge>}
                        {p.isRecommended && <Badge tone="gold">⭐ Tavsiya</Badge>}
                        {p.isBump && <Badge tone="muted">Savatcha taklifi</Badge>}
                      </span>
                    </span>
                    <ChevronRightIcon size={18} className="shrink-0 text-hint" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <AdminProductSheet
        open={editing !== null}
        product={editing?.product ?? null}
        categories={categories}
        defaultCategory={category !== 'all' ? category : categories[0]?.slug ?? ''}
        onClose={() => setEditing(null)}
        onSaved={onSaved}
      />
    </section>
  );
}

function Badge({ tone, children }: { tone: 'muted' | 'gold'; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[11px] font-semibold',
        tone === 'gold' ? 'bg-amber-400/20 text-amber-700 dark:text-amber-300' : 'bg-hint/15 text-hint'
      )}
    >
      {children}
    </span>
  );
}

// ─────────────── Storislar ───────────────

function StoriesSection() {
  const refreshMenu = useMenuStore((s) => s.refresh);
  const showToast = useUiStore((s) => s.showToast);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [stories, setStories] = useState<Story[]>([]);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await api.admin.getStories();
      setStories(data.stories);
      setStatus('ready');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yuklab bo‘lmadi');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (story: Story) => {
    const ok = await showConfirm(`“${story.title}” storisini o‘chirasizmi? Uni qaytarib bo‘lmaydi.`);
    if (!ok) return;
    setDeletingId(story.id);
    try {
      await api.admin.deleteStory(story.id);
      setStories((list) => list.filter((s) => s.id !== story.id));
      haptic('success');
      showToast('Storis o‘chirildi');
      refreshMenu();
    } catch (err) {
      haptic('error');
      showToast(err instanceof Error ? err.message : 'O‘chirib bo‘lmadi');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section aria-label="Storislar" className="px-4">
      <Button
        block
        className="mb-3"
        onClick={() => {
          haptic('light');
          setAdding(true);
        }}
      >
        <PlusIcon size={18} />
        Yangi storis
      </Button>

      {status === 'loading' && (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[76px]" />
          ))}
        </div>
      )}
      {status === 'error' && <ErrorState message={error} onRetry={load} />}
      {status === 'ready' && stories.length === 0 && (
        <EmptyState icon="📸" title="Storis yo‘q" text="Aksiya, yangi taom yoki mijoz sharhini storis qilib joylang" />
      )}

      {status === 'ready' && stories.length > 0 && (
        <>
          <p className="pb-2 text-[12.5px] text-hint">Bosh sahifada shu tartibda ko‘rinadi (yangisi birinchi)</p>
          <ul className="space-y-2">
            {stories.map((s) => (
              <li key={s.id} className="glass-panel flex items-center gap-3 rounded-[22px] p-2 pr-2">
                <img
                  src={menuImage(s.imageUrl, 'sm')}
                  alt=""
                  className={cn('h-[60px] w-[60px] shrink-0 rounded-full bg-tint', s.coverFit === 'contain' ? 'object-contain p-2' : 'object-cover')}
                  style={{ boxShadow: `0 0 0 2.5px ${s.color}` }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{s.title}</span>
                  <span className="line-clamp-2 text-[13px] leading-snug text-hint">
                    {s.slides.map((sl) => sl.text || sl.title).join(' · ')}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => remove(s)}
                  disabled={deletingId === s.id}
                  aria-label={`“${s.title}” storisini o‘chirish`}
                  className="liquid-light grid h-10 w-10 shrink-0 place-items-center rounded-full text-danger active:scale-90 disabled:opacity-50"
                >
                  <TrashIcon size={18} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <AdminStorySheet
        open={adding}
        onClose={() => setAdding(false)}
        onSaved={(story) => {
          setStories((list) => [story, ...list]);
          setAdding(false);
          showToast('Storis joylandi');
          refreshMenu();
        }}
      />
    </section>
  );
}
