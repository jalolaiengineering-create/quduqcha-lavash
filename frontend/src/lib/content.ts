/**
 * Ilovadagi matnlar. Ma'lumotlar Quduqcha Lavash bosma menyusidan olingan.
 * [Kvadrat qavs] ichidagilar — joy-to'ldirgich: haqiqiy ma'lumot bilan almashtiring.
 */

export type StorySlide = {
  title: string;
  text: string;
  /** Rasm yoki video (masalan, mijoz video-sharhi): "/images/stories/review1.mp4" */
  media?: { type: 'image' | 'video'; src: string };
};

export type Story = {
  id: string;
  title: string;
  cover: string;
  /** Keng logotip/ikonka bo'lsa 'contain' */
  coverFit?: 'cover' | 'contain';
  color: string;
  slides: StorySlide[];
};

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

  stories: [
    {
      id: 'new-year',
      title: 'Yangi yil',
      cover: '/images/brand/badge-sm.webp',
      color: '#C62828',
      slides: [
        { title: 'Yangi yil muborak! 2027', text: 'Bayram dasturxoningiz uchun pitsa, kuskalar va salatlar — Quduqcha Lavash’dan.' },
        { title: '[Bayram aksiyasi]', text: '[Aksiya shartlari shu yerga: masalan, katta buyurtmaga sovg‘a]' },
      ],
    },
    {
      id: 'delivery',
      title: 'Dostavka',
      cover: '/images/brand/truck.png',
      coverFit: 'contain',
      color: '#138D73',
      slides: [
        { title: "Shahar bo'ylab — bepul", text: 'Buyurtmangizni shahar bo‘ylab bepul yetkazib beramiz.' },
        { title: 'Savol bormi?', text: 'Qo‘ng‘iroq qiling: +998 (91) 944-01-11' },
      ],
    },
    {
      id: 'reviews',
      title: 'Sharhlar',
      cover: '/images/menu/big-lavash.webp',
      color: '#E3A512',
      slides: [{ title: '[Mijoz video-sharhi shu yerga]', text: "Haqiqiy mijoz sharhini video yoki rasm sifatida qo'shing (content.ts → media)" }],
    },
    {
      id: 'how',
      title: 'Qanday?',
      cover: '/images/menu/lavash.webp',
      color: '#0D6E5A',
      slides: [
        { title: '1. Tanlang', text: "Menyudan taom va o'lchamni tanlang" },
        { title: '2. Manzil', text: 'Telefon va manzilni kiriting' },
        { title: '3. Kuting', text: 'Buyurtma holati haqida botda xabar beramiz' },
      ],
    },
  ] satisfies Story[],
};
