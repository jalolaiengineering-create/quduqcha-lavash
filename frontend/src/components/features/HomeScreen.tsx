/* eslint-disable @next/next/no-img-element */
'use client';

import { useMemo } from 'react';
import { content } from '@/lib/content';
import type { Product } from '@/lib/types';
import { menuImage } from '@/lib/utils';
import { useMenuStore } from '@/store/menuStore';
import { useUiStore } from '@/store/uiStore';
import { useUserStore } from '@/store/userStore';
import { Header } from '@/components/layout/Header';
import { Snowflake } from '@/components/ui/Festive';
import { ChevronRightIcon, PhoneIcon, ServiceBellIcon, TruckIcon } from '@/components/ui/Icons';
import { ServiceFeeBadge } from '@/components/ui/ServiceFeeBadge';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { ACTIVE_STATUSES, ActiveOrderCard } from './OrderCard';
import { ProductCard, ProductCardSkeleton } from './ProductCard';
import { Stories } from './Stories';

const HOME_ROWS = ['pizza', 'lavash', 'kebab'];

/** Bosh sahifa: ishonch va tezkor kirish — storislar, asosiy vidjet, kategoriyalar */
export function HomeScreen() {
  const { status, error, categories, products, config, load } = useMenuStore();
  const openCatalog = useUiStore((s) => s.openCatalog);
  const orders = useUserStore((s) => s.orders);
  const activeOrder = orders.find((o) => ACTIVE_STATUSES.includes(o.status));

  const categoryTiles = useMemo(
    () =>
      categories
        .map((c) => ({ ...c, cover: products.find((p) => p.category === c.slug)?.imageUrl ?? null }))
        .filter((c) => c.cover),
    [categories, products]
  );

  const rows = useMemo(
    () =>
      HOME_ROWS.map((slug) => ({
        category: categories.find((c) => c.slug === slug),
        items: products.filter((p) => p.category === slug).slice(0, 8),
      })).filter((r): r is { category: NonNullable<typeof r.category>; items: Product[] } => Boolean(r.category && r.items.length)),
    [categories, products]
  );

  return (
    <div className="pb-8">
      <Header />
      <Stories />

      {/* Asosiy vidjet */}
      <section className="px-4">
        <div className="liquid glow-brand relative overflow-hidden rounded-[32px] p-5 [--lg-shine:0.16]">
          <Snowflake className="absolute bottom-4 right-[22%] text-white/35" size={16} />
          <Snowflake className="absolute bottom-10 right-4 text-white/25" size={12} />
          {/* Brend logotipi (Yangi yil nishoni) */}
          <img
            src={content.brand.badgeSm}
            alt="Quduqcha Lavash"
            className="absolute right-4 top-4 h-[124px] w-[124px] rotate-[4deg] rounded-[26px] object-cover shadow-[0_16px_30px_-12px_rgba(0,0,0,0.7)] ring-2 ring-white/25"
          />
          <div className="relative max-w-[56%]">
            {content.festive && (
              <p className="text-[12.5px] font-bold italic leading-tight">
                <span className="text-[#ffd6d6]">Yangi yil</span> muborak!{' '}
                <span className="whitespace-nowrap text-gold">★ 2027 ★</span>
              </p>
            )}
            <h2 className="mt-2 text-[18px] font-bold leading-[1.2]">
              Issiq taomlar
              <br />
              eshigingizgacha
            </h2>
            <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-white/85">
              <TruckIcon size={15} /> Shahar bo‘ylab bepul
            </p>
            {config && config.serviceFeePercent > 0 && (
              <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-white/85">
                <ServiceBellIcon size={15} /> Xizmat haqi {config.serviceFeePercent}%
              </p>
            )}
            <button
              type="button"
              onClick={() => openCatalog()}
              className="liquid-light mt-4 inline-flex h-11 items-center gap-1 whitespace-nowrap rounded-full pl-5 pr-3.5 text-[15px] font-semibold [text-shadow:none] active:scale-95"
            >
              Buyurtma berish <ChevronRightIcon size={18} />
            </button>
          </div>
        </div>
      </section>

      {activeOrder && (
        <div className="mt-5">
          <ActiveOrderCard order={activeOrder} />
        </div>
      )}

      {status === 'error' && <ErrorState message={error ?? ''} onRetry={load} />}

      {/* Kategoriyalar */}
      <section className="mt-6" aria-labelledby="home-categories">
        <h2 id="home-categories" className="mb-3 px-4 text-lg font-bold">
          Kategoriyalar
        </h2>
        <div className="grid grid-cols-4 gap-x-2 gap-y-4 px-4">
          {status !== 'ready'
            ? Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <Skeleton className="aspect-square w-full rounded-[22px]" />
                  <Skeleton className="h-2.5 w-12 rounded-full" />
                </div>
              ))
            : categoryTiles.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => openCatalog(c.slug)}
                  className="flex flex-col items-center gap-1.5 active:scale-95"
                >
                  <span className="glass-panel aspect-square w-full overflow-hidden rounded-[24px] p-0.5">
                    <img src={menuImage(c.cover, 'sm')} alt="" loading="lazy" className="h-full w-full rounded-[22px] object-cover" />
                  </span>
                  <span className="w-full truncate text-center text-[11.5px] font-semibold">{c.name}</span>
                </button>
              ))}
        </div>
      </section>

      {/* Tezkor qatorlar */}
      {status !== 'ready'
        ? [0, 1].map((r) => (
            <section key={r} className="mt-7">
              <Skeleton className="mx-4 mb-3 h-5 w-32 rounded-full" />
              <div className="flex gap-3 overflow-hidden px-4">
                {[0, 1, 2].map((i) => (
                  <ProductCardSkeleton key={i} className="w-[156px] shrink-0" />
                ))}
              </div>
            </section>
          ))
        : rows.map(({ category, items }) => (
            <section key={category.slug} className="mt-7" aria-labelledby={`row-${category.slug}`}>
              <div className="mb-3 flex items-center justify-between px-4">
                <h2 id={`row-${category.slug}`} className="text-lg font-bold">
                  {category.emoji} {category.name}
                </h2>
                <button type="button" onClick={() => openCatalog(category.slug)} className="flex items-center text-sm font-semibold text-brand">
                  Barchasi <ChevronRightIcon size={16} />
                </button>
              </div>
              <div className="no-scrollbar -my-3 flex snap-x gap-3 overflow-x-auto px-4 py-3">
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} className="w-[156px] shrink-0 snap-start" />
                ))}
              </div>
            </section>
          ))}

      {/* Ma'lumot */}
      <section className="glass-panel mx-4 mt-8 space-y-3 rounded-[28px] p-4">
        <div className="flex items-center gap-3">
          <span className="liquid glow-brand grid h-10 w-10 shrink-0 place-items-center rounded-full">
            <TruckIcon size={20} />
          </span>
          <div>
            <p className="text-[14px] font-semibold">{content.brand.delivery}</p>
            {content.brand.workingHours && <p className="text-[12.5px] text-hint">{content.brand.workingHours}</p>}
          </div>
        </div>
        <a href={`tel:${content.brand.phone}`} className="flex items-center gap-3">
          <span className="liquid glow-violet grid h-10 w-10 shrink-0 place-items-center rounded-full">
            <PhoneIcon size={19} />
          </span>
          <div>
            <p className="text-[14px] font-semibold">{content.brand.phoneLabel}</p>
            <p className="text-[12.5px] text-hint">Buyurtma va savollar uchun</p>
          </div>
        </a>
        <ServiceFeeBadge variant="note" />
      </section>
    </div>
  );
}
