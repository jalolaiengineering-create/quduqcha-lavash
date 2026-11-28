# Quduqcha Lavash — Telegram bot + Mini App

Yetkazib berish xizmati uchun Telegram bot (`@quduqcha_lavash_bot`) va bot ichida ochiladigan
Mini App (menyu, savatcha, buyurtma). Dizayn va menyu bosma menyudan olingan: yashil brend
rangi, Poppins shrifti, 12 kategoriya, 90 ta taom va ularning haqiqiy rasmlari.

```
QUDUQCHA LAVASH/
├── backend/    Node.js: grammY bot + Express API + PostgreSQL (NeonDB)
└── frontend/   Next.js (App Router) + TypeScript + Tailwind + Zustand — Mini App
```

## Qanday ishlaydi

1. Mijoz botga `/start` yozadi → "🍕 Menyuni ochish" tugmasi Mini App'ni ochadi.
2. Mini App menyuni `GET /api/products` dan oladi, savatcha telefonda saqlanadi.
3. "Buyurtma berish" → `POST /api/order`. Backend Telegram `initData` imzosini bot tokeni bilan
   tekshiradi, **narxlarni bazadan qayta hisoblaydi** (frontend yuborgan summaga ishonmaydi),
   buyurtmani saqlaydi.
4. Admin (yoki admin guruh) botda buyurtma xabarini oladi va tugmalar bilan holatni o'zgartiradi:
   ✅ Qabul qilish → 🚚 Yo'lga chiqdi → 📦 Yetkazildi (yoki ❌ Bekor qilish).
   Har bir o'zgarish mijozga bot orqali xabar qilinadi.

## Lokal ishga tushirish

Node.js 20+ kerak.

```powershell
cd backend
npm install
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:3000, API: http://localhost:4000/api.
Brauzerda menyu va savatcha ishlaydi; buyurtma berish faqat Telegram ichida (imzo kerak).
Lokal sinov uchun: `backend/.env` da `ALLOW_DEV_AUTH=true` va `frontend/.env.local` da
`NEXT_PUBLIC_DEV_AUTH=true` (productionda ikkalasi ham `false`).

### Lokal backend va ishlayotgan bot

Bot Render'da webhook bilan ishlaydi. Lokal backend buni ko'rsa, **botga tegmaydi** — faqat API
ishlaydi (logda: "lokal polling yoqilmadi"). Shunday qilinmasa, lokal polling webhook'ni o'chirib,
botni Render'dan tortib olardi.

Botni vaqtincha kompyuterga olish kerak bo'lsa: `backend/.env` ga `FORCE_POLLING=true`. Ishingiz
tugagach uni o'chiring va Render'da **Manual Deploy → Deploy latest commit** bosing — bot webhook'ni
qayta o'rnatadi.

## Birinchi sozlash

1. **ADMIN_ID**: botga `id` yozing → chiqqan raqamni Render → Environment
   dagi `ADMIN_ID` ga yozing (admin guruh bo'lsa, botni guruhga qo'shib, guruhda `/id` yozing;
   ID manfiy bo'ladi). Bir nechta admin: `ADMIN_ID=111,222`.
2. **Xizmat haqi**: menyudagi 10% faqat kafeda ovqatlanganlar uchun, shuning uchun yetkazib
   berishda `SERVICE_FEE_PERCENT=0` (ilovada xizmat haqi ko'rinmaydi). Kerak bo'lsa foizni yozing —
   Mini App'da belgi va savatchadagi qator avtomatik paydo bo'ladi.
3. **Aloqa**: `SUPPORT_PHONE` (hozir +998919440111), xohlasangiz `SUPPORT_USERNAME`.

## Hozirgi joylashuv (production)

| Qism | Hosting | Manzil |
| --- | --- | --- |
| Backend + bot | Render (Web Service, Free, Ohio) | https://quduqcha-lavash.onrender.com |
| Mini App | Vercel (`quduqcha-lavash` loyihasi) | https://quduqcha-lavash.vercel.app |
| Baza | Neon (us-east-2) | — |

**Yangilash:** `main` branch'ga push → Vercel o'zi qayta yig'adi. Render GitHub'ga ulangan bo'lsa
u ham o'zi yangilanadi, aks holda Render'da **Manual Deploy → Deploy latest commit**.

### Backend — Render
- Root Directory: `backend`, Build: `npm ci`, Start: `npm start`, Health Check: `/api/health`.
- Environment: `backend/.env.render` faylidagilar (Render → Environment → **Add from .env**).
  `PORT` va `WEBHOOK_URL` qo'shilmaydi: Render `PORT` va `RENDER_EXTERNAL_URL` ni o'zi beradi,
  bot shu manzil bilan **webhook** rejimiga avtomatik o'tadi.
- Free tarifda server 15 daqiqa so'rovsiz qolsa uxlaydi; Telegram xabari uni uyg'otadi
  (birinchi javob 30–50 soniya kechikishi mumkin). Doim tez bo'lishi uchun — Starter tarif.
- Sozlama o'zgarsa (masalan `ADMIN_ID`): Render → Environment → tahrirlash →
  **Save, rebuild, and deploy**.

### Frontend — Vercel
- Root Directory: `frontend`. Environment: `BACKEND_URL=https://quduqcha-lavash.onrender.com`
  (Mini App `/api/*` so'rovlarini shu manzilga proksilaydi, CORS sozlash shart emas).
- Ochiq manzil — faqat `quduqcha-lavash.vercel.app`. `...-jalolaiengineering-1543.vercel.app`
  kabi avtomatik manzillar Vercel himoyasi bilan yopiq.
- Mini App manzili o'zgarsa, Render'dagi `WEBAPP_URL` ni ham almashtiring: `/start` tugmasi,
  chatdagi "Menyu" tugmasi va CORS shundan olinadi.
- Ixtiyoriy: @BotFather → `/newapp` orqali `t.me/quduqcha_lavash_bot/menu` kabi to'g'ridan-to'g'ri havola.

## Onlayn to'lov (ixtiyoriy)

@BotFather → bot → **Payments** → Click yoki Payme ulang → olingan tokenni
`PAYMENT_PROVIDER_TOKEN` ga yozing. Mini App'da "Onlayn to'lov" usuli avtomatik paydo bo'ladi
(Telegram to'lov oynasi, `UZS`). Token bo'lmasa — naqd / kuryerga to'lov.

## Admin panel (Mini App ichida)

`ADMIN_ID` dagi foydalanuvchilar uchun: **Profil → ⚙️ Admin panel**, yoki botga `/admin` (yoki `/start`)
yozilganda chiqadigan **⚙️ Admin panel** tugmasi.

- **Taomlar:** narxni (o'lchamlari bilan) tahrirlash, yangi taom qo'shish (rasm, nom, kategoriya,
  narx, tavsif, tarkib, tayyorlanishi), taomni yashirish/ko'rsatish, "⭐ Tavsiya" belgisi.
- **Storislar:** rasm + sarlavha + matn + fon rangi bilan qo'shish, o'chirish.
- Rasmlar telefonda kvadrat qilib kichraytiriladi va bazada saqlanadi (`images` jadvali) —
  Render qayta ishga tushganda yo'qolmaydi.
- O'zgarish mijozlarga darhol ko'rinadi. Har bir admin so'rovi serverda `ADMIN_ID` bo'yicha
  qayta tekshiriladi; boshqa foydalanuvchilarga panel ko'rinmaydi va API ruxsat bermaydi.

## Menyuni SQL orqali tahrirlash

Menyu bazada (`products`, `categories` jadvallari). Admin panel yetmagan holatlar uchun Neon → SQL Editor:

```sql
-- narxni o'zgartirish
UPDATE products SET price = 38000 WHERE slug = 'lavash';
-- o'lchamli taom narxi
UPDATE products SET variants = '[{"id":"orta","name":"O''rta","price":105000,"default":true},{"id":"katta","name":"Katta","price":135000}]'
  WHERE slug = 'assorti-pizza';
-- vaqtincha yashirish
UPDATE products SET is_active = false WHERE slug = 'baliq';
-- tarkib / tavsif qo'shish
UPDATE products SET description = 'Mol go''shti, pishloq, pomidor', ingredients = '["Mol go''shti","Pishloq"]' WHERE slug = 'big-lavash';
```

Rasmlar: `frontend/public/images/menu/<slug>.webp` (yangi rasmni shu nom bilan almashtiring,
keyin git'ga push qiling — Vercel o'zi yangilaydi).

### Taom tarkibi va tayyorlanishi

Mahsulot oynasidagi tavsif, "Tarkibi" va "Qanday tayyorlanadi" matnlari bitta faylda:
`backend/src/database/menuDetails.js`. Ular rasmlar va odatiy retseptlar asosidagi **qoralama** —
oshpaz bilan tekshirib tuzating (ayniqsa allergenlar). O'zgartirgach bazaga yozish:

```powershell
cd backend; npm run menu:details
```

Bot yangi matnni 1 daqiqa ichida ko'rsatadi.

## Tasdiqlash kerak bo'lgan joylar

Bosma menyuda yozilmagan, taxminiy nomlangan:
- Pitsa o'lchamlari: **O'rta / Katta** (masalan, 30 sm / 40 sm bo'lsa — nomini o'zgartiring)
- Tovuqli lavash: **Mini / Oddiy / Big** (28 000 / 31 000 / 37 000)
- Qiyma (25 000 / 35 000) va Tovuq kuska (22 000 / 32 000): **Oddiy / Katta** six

Joy-to'ldirgichlar (`frontend/src/lib/content.ts`): mijozlar soni, bayram aksiyasi,
mijoz video-sharhi, ish vaqti. Yangi yil bezaklari: `festive: false` qilib o'chiriladi.

## Xavfsizlik

- `.env` fayllarini hech kimga yubormang va git'ga qo'shmang (`.gitignore` da).
- Bot tokeni va baza paroli chatda ochiq yuborilgan — ishga tushirishdan oldin yangilash tavsiya
  etiladi: @BotFather → `/revoke`, Neon → Roles → Reset password. Yangi qiymatlarni
  `backend/.env` ga va Render → Environment ga yozing.
