import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL('https://sator.design'),
  title: 'SATOR Studio — Beyond Bespoke',
  description: 'SATOR Studio. Yacht design, interiors and bespoke objects.',
  openGraph: {
    type: 'website',
    images: [{
      url: '/images/sator-share.jpg',
      secureUrl: 'https://sator.design/images/sator-share.jpg',
      type: 'image/jpeg',
      width: 1200,
      height: 630,
      alt: 'SATOR Studio — Beyond Bespoke',
    }],
    url: 'https://sator.design',
    siteName: 'SATOR Studio',
    title: 'SATOR Studio — Beyond Bespoke',
    description: 'SATOR Studio. Yacht design, interiors and bespoke objects.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SATOR Studio — Beyond Bespoke',
    description: 'SATOR Studio. Yacht design, interiors and bespoke objects.',
    images: ['/images/sator-share.jpg'],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
