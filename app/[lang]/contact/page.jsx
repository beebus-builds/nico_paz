import { notFound } from 'next/navigation';
import { Clock3, Languages } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import ContactForm from '@/components/ContactForm';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.contact.metaTitle,
    description: dict.contact.metaDesc,
    alternates: {
      canonical: `/${lang}/contact`,
      languages: { en: '/en/contact', es: '/es/contact', 'x-default': '/es/contact' },
    },
  };
}

export default async function ContactPage({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <PageHeader
        kicker={dict.contact.kicker}
        titleA={dict.contact.titleA}
        titleB={dict.contact.titleB}
        intro={dict.contact.intro}
      />
      <section className="py-16 bg-[#f5f8fb]">
        <div className="container-custom grid lg:grid-cols-[1fr_340px] gap-10 items-start">
          <ContactForm t={dict.contact.form} lang={lang} />
          <aside className="space-y-4">
            <div className="border-2 border-black bg-white p-6 card-hover">
              <Clock3 size={26} className="text-celeste-dark mb-3" />
              <p className="font-bold">{dict.contact.responseTime}</p>
            </div>
            <div className="border-2 border-black bg-white p-6 card-hover">
              <Languages size={26} className="text-celeste-dark mb-3" />
              <p className="font-bold">{dict.contact.responseTimeEs}</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
