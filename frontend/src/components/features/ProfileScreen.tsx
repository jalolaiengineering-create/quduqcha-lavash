/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import { useTelegram } from '@/hooks/useTelegram';
import { canAuthenticate } from '@/lib/api';
import { content } from '@/lib/content';
import { formatPhone, initials, isValidPhone } from '@/lib/utils';
import { useMenuStore } from '@/store/menuStore';
import { useUiStore } from '@/store/uiStore';
import { useUserStore } from '@/store/userStore';
import { ScreenHeader } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { ChatIcon, ChevronRightIcon, PhoneIcon, RefreshIcon } from '@/components/ui/Icons';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { OrderCard } from './OrderCard';

/** Profil: ism, aloqa ma'lumotlari, buyurtmalar tarixi va yordam */
export function ProfileScreen() {
  const tg = useTelegram();
  const config = useMenuStore((s) => s.config);
  const setTab = useUiStore((s) => s.setTab);
  const showToast = useUiStore((s) => s.showToast);
  const { profile, isAdmin, orders, ordersStatus, loadOrders, saveProfile } = useUserStore();
  const signedIn = canAuthenticate();

  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const name = tg.fullName || profile?.fullName || 'Mehmon';
  const photo = tg.user?.photo_url;

  const startEdit = () => {
    setPhone(formatPhone(profile?.phone));
    setAddress(profile?.address ?? '');
    setError(null);
    setEditing(true);
  };

  const save = async () => {
    if (!isValidPhone(phone)) return setError('Telefon raqamni to‘liq kiriting');
    if (address.trim().length < 5) return setError('Manzilni to‘liqroq yozing');
    setSaving(true);
    try {
      await saveProfile({ phone, address });
      tg.haptic('success');
      showToast('Saqlandi');
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 pb-8">
      <ScreenHeader title="Profil" />

      <section className="glass-panel mx-4 flex items-center gap-4 rounded-[28px] p-4">
        {photo ? (
          <img src={photo} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <span className="liquid glow-aurora grid h-16 w-16 place-items-center rounded-full text-xl font-bold">{initials(name)}</span>
        )}
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{name}</p>
          {tg.user?.username && <p className="truncate text-sm text-hint">@{tg.user.username}</p>}
        </div>
      </section>

      {isAdmin && (
        <button
          type="button"
          onClick={() => {
            tg.haptic('light');
            setTab('admin');
          }}
          className="liquid glow-aurora mx-4 flex w-[calc(100%-2rem)] items-center gap-3 rounded-[26px] px-4 py-3.5 text-left active:scale-[0.99]"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15 text-2xl">⚙️</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-bold">Admin panel</span>
            <span className="block text-[13px] text-white/75">Narxlar, yangi taomlar va storislar</span>
          </span>
          <ChevronRightIcon size={20} />
        </button>
      )}

      {!signedIn ? (
        <p className="glass-panel mx-4 rounded-[22px] px-4 py-3 text-[13.5px] leading-snug">
          Buyurtmalar tarixi va saqlangan manzil Telegram ichida ochilganda ko‘rinadi.
        </p>
      ) : (
        <section className="glass-panel mx-4 rounded-[28px] p-4" aria-labelledby="my-info">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="my-info" className="text-[17px] font-bold">
              Mening ma’lumotlarim
            </h2>
            {!editing && (
              <button type="button" onClick={startEdit} className="liquid-light h-9 rounded-full px-4 text-sm font-semibold active:scale-95">
                Tahrirlash
              </button>
            )}
          </div>
          {editing ? (
            <div className="space-y-3">
              <Input id="profile-phone" label="Telefon" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 90 123 45 67" />
              <Textarea id="profile-address" label="Manzil" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Ko‘cha, uy, xonadon" />
              {error && <p className="text-[13px] font-medium text-danger">{error}</p>}
              <div className="flex gap-2 pt-1">
                <Button variant="secondary" className="flex-1" onClick={() => setEditing(false)}>
                  Bekor qilish
                </Button>
                <Button className="flex-1" loading={saving} onClick={save}>
                  Saqlash
                </Button>
              </div>
            </div>
          ) : (
            <dl className="space-y-2.5 text-[14.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-hint">Telefon</dt>
                <dd className="text-right font-medium">{profile?.phone ? formatPhone(profile.phone) : '—'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-hint">Manzil</dt>
                <dd className="text-right font-medium">{profile?.address || '—'}</dd>
              </div>
            </dl>
          )}
        </section>
      )}

      {signedIn && (
        <section aria-labelledby="history">
          <div className="mb-3 flex items-center justify-between px-4">
            <h2 id="history" className="text-[17px] font-bold">
              Buyurtmalar tarixi
            </h2>
            <button type="button" onClick={loadOrders} aria-label="Yangilash" className="liquid-light grid h-10 w-10 place-items-center rounded-full text-ink active:scale-90">
              <RefreshIcon size={18} />
            </button>
          </div>
          <div className="space-y-2.5 px-4">
            {ordersStatus === 'loading' && [0, 1].map((i) => <Skeleton key={i} className="h-[74px]" />)}
            {ordersStatus !== 'loading' && orders.length === 0 && (
              <EmptyState
                icon="🧾"
                title="Hali buyurtma yo‘q"
                text="Birinchi buyurtmangizni bering — u shu yerda ko‘rinadi"
                action={<Button onClick={() => setTab('catalog')}>Menyuni ochish</Button>}
              />
            )}
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        </section>
      )}

      <section className="glass-panel mx-4 rounded-[28px] p-4" aria-labelledby="support">
        <h2 id="support" className="mb-3 text-[17px] font-bold">
          Yordam
        </h2>
        <div className="grid gap-2">
          <a href={`tel:${config?.supportPhone || content.brand.phone}`} className="liquid glow-violet flex h-[52px] items-center gap-3 rounded-full px-5 font-semibold active:scale-[0.98]">
            <PhoneIcon size={19} />
            {formatPhone(config?.supportPhone || content.brand.phone)}
          </a>
          {config?.supportUsername && (
            <button
              type="button"
              onClick={() => tg.openTelegramLink(`https://t.me/${config.supportUsername}`)}
              className="liquid glow-aurora flex h-[52px] items-center gap-3 rounded-full px-5 font-semibold active:scale-[0.98]"
            >
              <ChatIcon size={19} />
              Operatorga yozish
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
