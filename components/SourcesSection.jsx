import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

export default function SourcesSection({ sources, lang, headingId = 'sources-title' }) {
  return (
    <section className="py-16 bg-white" aria-labelledby={headingId}>
      <div className="container-custom">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">{sources.kicker}</p>
        <h2 id={headingId} className="font-display text-5xl tracking-wide leading-[0.95] mb-8">
          {sources.titleA} <span className="text-celeste-dark">{sources.titleB}</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {sources.items.map((source) => (
            <a key={source.url} href={source.url} target="_blank" rel="noopener" className="group border-2 border-black bg-white p-5 card-hover block">
              <span className="flex items-center justify-between gap-2 font-bold group-hover:text-celeste-dark">
                {source.name}
                <ExternalLink size={16} className="shrink-0 text-gray-400 group-hover:text-celeste-dark" />
              </span>
              <span className="mt-2 block text-sm text-gray-500 leading-relaxed">{source.desc}</span>
            </a>
          ))}
        </div>
        <p className="mt-6 text-sm text-gray-500">
          {sources.bottomA}{' '}
          <Link href={`/${lang}/shop`} className="font-bold text-celeste-dark underline underline-offset-4">{sources.shopLink}</Link>{' '}
          {sources.bottomB}{' '}
          <Link href={`/${lang}/shop`} className="font-bold text-celeste-dark underline underline-offset-4">{sources.featuredLink}</Link>{sources.bottomC}
        </p>
      </div>
    </section>
  );
}
