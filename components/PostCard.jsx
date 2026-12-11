import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function formatPostDate(dateStr, lang) {
  const d = new Date(dateStr || Date.now());
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function PostCard({ post, lang, t }) {
  const title = post.title?.[lang] || post.title?.en || post.title?.es || '';
  const excerpt = post.excerpt?.[lang] || post.excerpt?.en || post.excerpt?.es || '';
  const href = `/${lang}/blog/${post.slug}`;

  return (
    <article className="group border-2 border-black bg-white overflow-hidden card-hover flex flex-col">
      <Link href={href} className="block relative h-52 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-celeste-dark" aria-label={title}>
        <img src={post.image || '/images/nico-paz-hero.jpg'} alt={title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        {post.featured && (
          <span className="absolute top-3 left-3 bg-sol border border-black px-2 py-0.5 text-[10px] font-black uppercase tracking-wider">
            {t.featuredLabel}
          </span>
        )}
      </Link>
      <div className="p-5 flex flex-col flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-celeste-dark mb-2">
          {post.category} · {formatPostDate(post.publishedAt, lang)}
        </p>
        <h3 className="font-display text-2xl tracking-wide leading-tight mb-2 group-hover:text-celeste-dark transition-colors">
          <Link href={href} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark">{title}</Link>
        </h3>
        <p className="text-sm text-gray-600 leading-relaxed flex-1">{excerpt}</p>
        <Link href={href} className="mt-4 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-celeste-dark">
          {t.readMore} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}
