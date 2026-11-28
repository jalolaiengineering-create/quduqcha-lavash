import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { preload } from 'react-dom';
import { Poppins } from 'next/font/google';
import { TelegramProvider } from '@/providers/TelegramProvider';
import '@/styles/globals.css';

// Bosma menyudagi shrift
const poppins = Poppins({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Quduqcha Lavash — yetkazib berish',
  description: 'Pitsa, lavash, burger va milliy taomlar. Shahar bo‘ylab bepul yetkazib berish.',
  icons: { icon: '/images/brand/icon.webp' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#138D73',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Kirish ekranidagi logotip sahifa bilan birga darhol yuklansin
  preload('/images/brand/badge.webp', { as: 'image', fetchPriority: 'high' });
  return (
    <html lang="uz" className={poppins.variable} suppressHydrationWarning>
      <body>
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        <TelegramProvider>{children}</TelegramProvider>
      </body>
    </html>
  );
}
