import Link from 'next/link';
import SunOfMayo from '@/components/SunOfMayo';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { lang as getLang } from 'next/root-params';

export default async function NotFound() {
  const langParam = await getLang();
  const lang = langParam === 'en' ? 'en' : 'es';
  const t = getDictionary(lang).notFound;

  return (
    <section className="pt-40 pb-24 text-center">
      <div className="container-custom flex flex-col items-center">
        <SunOfMayo className="h-20 w-20 mb-6" />
        <h1 className="font-display text-7xl tracking-wide mb-3">{t.title}</h1>
        <p className="text-gray-500 mb-8">{t.text}</p>
        <Link href={`/${lang}`} className="btn-primary">{t.cta}</Link>
      </div>
    </section>
  );
}
