// Backend (bot + API) manzili. /api/* so'rovlari shu yerga proksilanadi,
// shuning uchun Mini App uchun bitta https manzil yetarli (CORS ham kerak emas).
const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:4000').replace(/\/+$/, '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Telegram ichida test qilish uchun tunnel (ngrok / cloudflared) manzillari
  allowedDevOrigins: ['*.ngrok-free.app', '*.trycloudflare.com'],
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }];
  },
  // Taom rasmlari telefonda keshlanadi: har ochilganda qayta yuklanmaydi.
  // Rasm almashtirilsa, 1 soat ichida yangisi ko'rinadi (fonda yangilanadi).
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=604800' }],
      },
    ];
  },
};

export default nextConfig;
