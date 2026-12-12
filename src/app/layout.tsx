import './globals.css';
import { IBM_Plex_Sans } from 'next/font/google';
import type { ReactNode } from 'react';

const font = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans' });

export const metadata = { title: 'Training Hub' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
