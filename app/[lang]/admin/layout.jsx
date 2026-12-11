import { getDictionary } from '@/lib/i18n/dictionaries';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return {
    title: getDictionary(lang).admin.title,
    robots: { index: false, follow: false },
  };
}

export default function AdminLayout({ children }) {
  return children;
}
