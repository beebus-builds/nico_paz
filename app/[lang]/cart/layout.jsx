import { getDictionary } from '@/lib/i18n/dictionaries';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    title: getDictionary(lang).cart.title,
    robots: { index: false, follow: false },
  };
}

export default function CartLayout({ children }) {
  return children;
}
