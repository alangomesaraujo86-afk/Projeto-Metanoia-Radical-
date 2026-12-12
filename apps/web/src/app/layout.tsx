import type { Metadata, Viewport } from 'next';
import { Archivo, Barlow_Condensed, IBM_Plex_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from './providers';
import './globals.css';

const body = Archivo({ subsets: ['latin'], variable: '--font-body' });
const headline = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-headline' });
const code = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-code' });

export const metadata: Metadata = {
  title: { default: 'RDCL Inventário', template: '%s · RDCL Inventário' },
  description: 'Gestão de inventário da RDCL Metanoia Radical',
  icons: { icon: '/logo.png' },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#141211' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${body.variable} ${headline.variable} ${code.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
