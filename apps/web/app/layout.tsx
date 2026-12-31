import type { Metadata, Viewport } from 'next';
import { Baloo_2, Nunito } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const baloo = Baloo_2({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-baloo' });
const nunito = Nunito({ subsets: ['latin'], weight: ['600', '800'], variable: '--font-nunito' });

export const metadata: Metadata = {
  title: 'Petualangan Pelangi',
  description: 'Dunia ceria, petualangan tiada henti! Game petualangan gratis untuk anak 3–15 tahun, tanpa iklan.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Pelangi', statusBarStyle: 'black-translucent' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#8fd0ff' };

export default function RootLayout({ children }: { children: ReactNode }) {
  // Browser extensions such as ClickUp add a class to <body> before React starts; that is not our mismatch.
  return <html lang="id" className={`${baloo.variable} ${nunito.variable}`}><body suppressHydrationWarning>{children}</body></html>;
}
