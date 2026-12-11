import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { getPublishedPosts, getPostBySlug } from '@/lib/blog';
import PostCard, { formatPostDate } from '@/components/PostCard';
import LeadCapture from '@/components/LeadCapture';
import { locales, hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

const SITE_URL = 'https://nicopaz.com';

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return locales.flatMap((lang) => posts.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const post = await getPostBySlug(slug);
  if (!post) return {};
  const title = post.title?.[lang] || post.title?.en || '';
  const description = post.excerpt?.[lang] || post.excerpt?.en || '';
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}/blog/${post.slug}`,
      languages: {
        en: `/en/blog/${post.slug}`,
        es: `/es/blog/${post.slug}`,
        'x-default': `/es/blog/${post.slug}`,
      },
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: `${SITE_URL}/${lang}/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      images: [{ url: post.image || '/images/nico-paz-hero.jpg', alt: title }],
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.blog;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const title = post.title?.[lang] || post.title?.en || post.title?.es || '';
  const body = post.body?.[lang] || post.body?.en || post.body?.es || '';
  const paragraphs = body.split(/\n\s*\n/).filter(Boolean);

  const related = (await getPublishedPosts())
    .filter((p) => p.slug !== post.slug && p.category === post.category)
    .slice(0, 3);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: post.excerpt?.[lang] || post.excerpt?.en || '',
    image: post.image ? `${SITE_URL}${post.image.startsWith('/') ? '' : '/'}${post.image}` : undefined,
    datePublished: post.publishedAt,
    author: { '@id': `${SITE_URL}/#nico-paz` },
    publisher: { '@id': `${SITE_URL}/#store` },
    mainEntityOfPage: `${SITE_URL}/${lang}/blog/${post.slug}`,
    inLanguage: lang,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.home, item: `${SITE_URL}/${lang}` },
      { '@type': 'ListItem', position: 2, name: t.blogCrumb, item: `${SITE_URL}/${lang}/blog` },
      { '@type': 'ListItem', position: 3, name: title, item: `${SITE_URL}/${lang}/blog/${post.slug}` },
    ],
  };

  return (
    <section className="pt-36 pb-16 bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <div className="container-custom max-w-4xl">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <Link href={`/${lang}`} className="hover:text-celeste-dark underline-offset-4 hover:underline">{t.home}</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link href={`/${lang}/blog`} className="hover:text-celeste-dark underline-offset-4 hover:underline">{t.blogCrumb}</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="text-black" aria-current="page">{title}</span>
        </nav>

        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
          {post.category} · {formatPostDate(post.publishedAt, lang)} · {t.byTeam}
        </p>
        <h1 className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95] mb-8">{title}</h1>

        {post.image && (
          <img
            src={post.image}
            alt={title}
            className="w-full h-[420px] object-cover object-top border-2 border-black shadow-[10px_10px_0_#75aadb] mb-10"
          />
        )}

        <div className="space-y-5 text-gray-700 leading-relaxed text-[17px]">
          {paragraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="mt-12">
          <LeadCapture lang={lang} t={dict.leadGen} source={`blog:${post.slug}`} variant="inline" />
        </div>

        <Link href={`/${lang}/blog`} className="mt-10 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-celeste-dark hover:underline underline-offset-4">
          <ArrowLeft size={15} /> {t.backToBlog}
        </Link>

        {related.length > 0 && (
          <div className="mt-16">
            <div className="fileteado-strip h-2 mb-10" aria-hidden="true" />
            <h2 className="font-display text-4xl tracking-wide mb-8">{t.relatedTitle}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item) => (
                <PostCard key={item.id} post={item} lang={lang} t={t} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
