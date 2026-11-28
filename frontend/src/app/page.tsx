'use client';

import { useEffect, useRef, useState } from 'react';
import { useTelegram } from '@/hooks/useTelegram';
import { useMenuStore } from '@/store/menuStore';
import { useUiStore } from '@/store/uiStore';
import { useUserStore } from '@/store/userStore';
import { BottomNavigation } from '@/components/layout/BottomNavigation';
import { AdminScreen } from '@/components/features/AdminScreen';
import { CartScreen } from '@/components/features/CartScreen';
import { CatalogScreen } from '@/components/features/CatalogScreen';
import { HomeScreen } from '@/components/features/HomeScreen';
import { Onboarding } from '@/components/features/Onboarding';
import { OrderSuccess } from '@/components/features/OrderSuccess';
import { ProductSheet } from '@/components/features/ProductSheet';
import { ProfileScreen } from '@/components/features/ProfileScreen';
import { Splash } from '@/components/ui/Splash';
import { Toast } from '@/components/ui/Toast';

const ONBOARDING_KEY = 'onboarding_seen_v1';
// Ilova ochilganda logotip ekrani kamida shuncha ko'rinadi
const INTRO_MS = 1700;

export default function Page() {
  const { storage } = useTelegram();
  const [onboarding, setOnboarding] = useState<'checking' | 'show' | 'done'>('checking');
  const [introDone, setIntroDone] = useState(false);
  const tab = useUiStore((s) => s.tab);
  const setTab = useUiStore((s) => s.setTab);
  const loadMenu = useMenuStore((s) => s.load);
  const loadProfile = useUserStore((s) => s.loadProfile);
  const loadOrders = useUserStore((s) => s.loadOrders);
  const isAdmin = useUserStore((s) => s.isAdmin);
  // Botdagi "⚙️ Admin panel" tugmasi: ?panel=admin — admin ekanligi tasdiqlangach bir marta ochiladi
  const wantsAdmin = useRef<boolean | null>(null);

  useEffect(() => {
    if (wantsAdmin.current === null) {
      wantsAdmin.current = new URLSearchParams(window.location.search).get('panel') === 'admin';
    }
    if (wantsAdmin.current && isAdmin && onboarding === 'done') {
      wantsAdmin.current = false;
      setTab('admin');
    }
  }, [isAdmin, onboarding, setTab]);

  // Menyu, profil va buyurtmalar
  useEffect(() => {
    loadMenu();
    loadProfile();
    loadOrders();
    const onVisible = () => document.visibilityState === 'visible' && loadOrders();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [loadMenu, loadProfile, loadOrders]);

  // Onboarding faqat bir marta (CloudStorage, bo'lmasa localStorage)
  useEffect(() => {
    let alive = true;
    storage.get(ONBOARDING_KEY).then((value) => {
      if (alive) setOnboarding(value === '1' ? 'done' : 'show');
    });
    return () => {
      alive = false;
    };
  }, [storage]);

  // Avval logotip, keyin onboarding / bosh sahifa
  useEffect(() => {
    const timer = window.setTimeout(() => setIntroDone(true), INTRO_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Tab almashganda sahifa boshiga
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  if (!introDone || onboarding === 'checking') return <Splash />;

  if (onboarding === 'show') {
    return (
      <Onboarding
        onDone={() => {
          storage.set(ONBOARDING_KEY, '1');
          setOnboarding('done');
        }}
      />
    );
  }

  return (
    <div className="mx-auto min-h-[var(--tg-viewport-height,100dvh)] max-w-[480px] pb-[calc(var(--nav-h)+var(--safe-bottom))]">
      <main key={tab} className="animate-fade-in">
        {tab === 'home' && <HomeScreen />}
        {tab === 'catalog' && <CatalogScreen />}
        {tab === 'cart' && <CartScreen />}
        {tab === 'profile' && <ProfileScreen />}
        {tab === 'admin' && <AdminScreen />}
      </main>
      <BottomNavigation />
      <ProductSheet />
      <OrderSuccess />
      <Toast />
    </div>
  );
}
