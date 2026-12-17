import { Bebas_Neue, Inter } from 'next/font/google';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import AssistantWidget from '@/components/AssistantWidget';
import ReferralAttribution from '@/components/ReferralAttribution';
import PwaRegister from '@/components/PwaRegister';
import { CartProvider } from '@/context/CartContext';
import { locales, hasLocale, getDictionary } from '@/lib/i18n/dictionaries';
import '../globals.css';

const bebas = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const SITE_URL = 'https://nicopaz.com';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: dict.meta.title,
      template: `%s | Nico Paz — ${lang === 'es' ? 'Tienda Oficial' : 'Official Store'}`,
    },
    description: dict.meta.description,
    keywords: [
      'Nico Paz', 'Nico Paz jersey', 'Argentina jersey', 'Albiceleste', 'PAZ 10',
      'Argentina footballer store', 'signed football', 'mate culture', 'Serie A',
      'camiseta Argentina', 'tienda Nico Paz',
    ],
    authors: [{ name: 'Nico Paz — Tienda Oficial', url: SITE_URL }],
    creator: 'Nico Paz — Tienda Oficial',
    alternates: {
      canonical: `/${lang}`,
      languages: {
        en: '/en',
        es: '/es',
        'x-default': '/es',
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
    },
    openGraph: {
      siteName: 'Nico Paz — Tienda Oficial',
      title: dict.meta.title,
      description: dict.meta.description,
      type: 'website',
      url: `${SITE_URL}/${lang}`,
      images: [{ url: '/images/nico-paz-hero.jpg', width: 1200, height: 1200, alt: 'Nico Paz — Argentina' }],
      locale: lang === 'es' ? 'es_AR' : 'en_US',
      alternateLocale: [lang === 'es' ? 'en_US' : 'es_AR'],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Nico Paz — Tienda Oficial',
      description: dict.meta.description,
      images: ['/images/nico-paz-hero.jpg'],
    },
  };
}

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
      description: 'Official store of Argentine footballer Nico Paz: jerseys, training gear and signed collectibles.',
      currenciesAccepted: 'USD',
      paymentAccepted: 'Credit Card',
      seller: { '@id': `${SITE_URL}/#nico-paz` },
    },
  ],
};

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <html lang={lang} className={`${bebas.variable} ${inter.variable}`}>
      <body className="font-sans bg-white text-black antialiased min-h-screen flex flex-col">
        {/* PWA: React hoists these <link> tags into <head>. */}
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ENTITY_GRAPH) }}
        />
        <CartProvider>
          <Navbar lang={lang} dict={dict} />
          <main className="flex-1">{children}</main>
          <Footer lang={lang} dict={dict} />
          <WhatsAppButton lang={lang} dict={dict} />
          <AssistantWidget lang={lang} dict={dict} />
          <PwaRegister lang={lang} t={dict.pwa} />
          <ReferralAttribution />
        </CartProvider>
      </body>
    </html>
  );
}
