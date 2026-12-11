import { Bebas_Neue, Inter } from 'next/font/google';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CartProvider } from '@/context/CartContext';
import './globals.css';

const bebas = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const SITE_URL = 'https://nicopaz.com';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Nico Paz — Tienda Oficial · Official Store of the Argentine Footballer',
    template: '%s | Nico Paz — Tienda Oficial',
  },
  description:
    'Official store of Nico Paz, Argentine attacking midfielder. Shop la Albiceleste jerseys, training gear, mate culture collection and signed memorabilia — shipped worldwide.',
  keywords: [
    'Nico Paz', 'Nico Paz jersey', 'Argentina jersey', 'Albiceleste', 'PAZ 10',
    'Argentina footballer store', 'signed football', 'mate culture', 'Serie A',
  ],
  authors: [{ name: 'Nico Paz — Tienda Oficial', url: SITE_URL }],
  creator: 'Nico Paz — Tienda Oficial',
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  openGraph: {
    siteName: 'Nico Paz — Tienda Oficial',
    title: 'Nico Paz — Tienda Oficial · Official Store',
    description:
      'La Albiceleste jerseys, training gear and signed collectibles of Argentine playmaker Nico Paz. ¡Vamos Argentina!',
    type: 'website',
    url: SITE_URL,
    images: [{ url: '/images/nico-paz-hero.jpg', width: 1200, height: 1200, alt: 'Nico Paz — Argentina' }],
    locale: 'en_US',
    alternateLocale: ['es_AR'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nico Paz — Tienda Oficial',
    description: 'Official store of Argentine footballer Nico Paz. Jerseys, gear and signed collectibles.',
    images: ['/images/nico-paz-hero.jpg'],
  },
};

export const viewport = {
  themeColor: '#75AADB',
};

const ENTITY_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#nico-paz`,
      name: 'Nico Paz',
      alternateName: ['Nicolás Paz'],
      url: `${SITE_URL}/`,
      jobTitle: 'Professional Footballer — Attacking Midfielder',
      birthDate: '2004-09-20',
      birthPlace: { '@type': 'Place', name: 'Tenerife, Spain' },
      nationality: { '@type': 'Country', name: 'Argentina' },
      gender: 'Male',
      knowsAbout: ['Football', 'La Albiceleste', 'Mate culture', 'Tango', 'Serie A'],
      memberOf: { '@type': 'SportsTeam', name: 'Argentina national football team' },
      sameAs: ['https://en.wikipedia.org/wiki/Nico_Paz'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Nico Paz — Tienda Oficial',
      inLanguage: ['en', 'es'],
      publisher: { '@id': `${SITE_URL}/#nico-paz` },
    },
    {
      '@type': 'OnlineStore',
      '@id': `${SITE_URL}/#store`,
      name: 'Nico Paz — Tienda Oficial',
      url: `${SITE_URL}/`,
      description:
        'Official store of Argentine footballer Nico Paz: jerseys, training gear and signed collectibles.',
      currenciesAccepted: 'USD',
      paymentAccepted: 'Credit Card',
      seller: { '@id': `${SITE_URL}/#nico-paz` },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${bebas.variable} ${inter.variable}`}>
      <body className="font-sans bg-white text-black antialiased min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ENTITY_GRAPH) }}
        />
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
