import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/bricolage-grotesque';
import './globals.css';

export const metadata: Metadata = { title: 'Meridian', manifest: './manifest.webmanifest' };
export const viewport: Viewport = { themeColor: '#111110', colorScheme: 'dark' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
