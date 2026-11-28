/**
 * Ilovadagi matnlar. Ma'lumotlar Quduqcha Lavash bosma menyusidan olingan.
 * [Kvadrat qavs] ichidagilar — joy-to'ldirgich: haqiqiy ma'lumot bilan almashtiring.
 */

export const content = {
  /** Yangi yil bezaklari (girlyanda, qor). Bayramdan keyin false qiling */
  festive: true,

  brand: {
    logo: '/images/brand/logo.png',
    /** Yangi yil logotipi (kvadrat): kirish ekrani, onboarding va Hero kartada */
    badge: '/images/brand/badge.webp',
    badgeSm: '/images/brand/badge-sm.webp',
    phone: '+998919440111',
    phoneLabel: '+998 (91) 944-01-11',
    delivery: "Shahar bo'ylab yetkazib berish — bepul",
    // [Ish vaqti: masalan, 10:00 – 02:00]
    workingHours: null as string | null,
  },

  onboarding: [
    {
      kind: 'hero' as const,
      image: '/images/brand/badge.webp',
      title: 'Ishtahangiz ochildimi?',
      text: 'Pitsa, lavash, burger va milliy taomlar — bir necha bosishda, issiq holda eshigingizgacha.',
    },
    {
      kind: 'steps' as const,
      title: 'Bu qanday ishlaydi?',
      steps: [
        { icon: '🌯', title: 'Taomni tanlang', text: "Menyudan sevimli taomingizni savatchaga qo'shing" },
        { icon: '📍', title: 'Manzilni kiriting', text: 'Telefon va manzil keyingi safar uchun saqlanadi' },
        { icon: '🚚', title: 'Kuryerni kuting', text: "Shahar bo'ylab yetkazish bepul, holati botda keladi" },
      ],
    },
    {
      kind: 'proof' as const,
      image: '/images/menu/chiz-dablburger.webp',
      stat: '10.000+',
      title: 'dan ortiq mijozlar biz bilan!',
      text: "Siz ham qo'shiling — birinchi buyurtmangizni hoziroq bering!",
    },
  ],
};
