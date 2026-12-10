import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { getLang } from '@/lib/i18n/server';
import './globals.css';

// Same self-hosted fonts as the AGS website (SIL Open Font Licence, see fonts/OFL-*.txt).
const inter = localFont({
  variable: '--font-inter', display: 'swap',
  src: [
    { path: './fonts/inter-latin-400-normal.woff2', weight: '400' },
    { path: './fonts/inter-latin-600-normal.woff2', weight: '600' },
    { path: './fonts/inter-latin-700-normal.woff2', weight: '700' },
  ],
});
const telugu = localFont({
  variable: '--font-noto-telugu', display: 'swap',
  src: [
    { path: './fonts/noto-sans-telugu-telugu-400-normal.woff2', weight: '400' },
    { path: './fonts/noto-sans-telugu-telugu-600-normal.woff2', weight: '600' },
    { path: './fonts/noto-sans-telugu-telugu-700-normal.woff2', weight: '700' },
  ],
});

export const metadata: Metadata = {
  title: { default: 'AGS Business OS', template: '%s · AGS' },
  description: 'Adithya Group of Services – service management platform',
  applicationName: 'AGS Business OS',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icons/icon.svg' },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#0E1B34', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${inter.variable} ${telugu.variable}`}>
      <body>{children}</body>
    </html>
  );
}
