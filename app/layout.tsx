import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PRIME CREATIVES — Create. Connect. Curate Possibilities.',
  description: 'A little Christmas something, just for you. A personal note from PRIME CREATIVES.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
