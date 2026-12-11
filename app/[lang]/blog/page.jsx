import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import PostCard from '@/components/PostCard';
import { getPublishedPosts } from '@/lib/blog';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.blog.metaTitle,
    description: dict.blog.metaDesc,
    alternates: {
      canonical: `/${lang}/blog`,
      languages: { en: '/en/blog', es: '/es/blog', 'x-default': '/es/blog' },
    },
  };
}

export default async function BlogPage({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const posts = await getPublishedPosts();
  const [first, ...rest] = posts;

  return (
    <>
      <PageHeader kicker={dict.blog.kicker} titleA={dict.blog.titleA} titleB={dict.blog.titleB} intro={dict.blog.intro} />
      <section className="py-16 bg-white">
        <div className="container-custom">
          {posts.length === 0 ? (
            <p className="text-center text-gray-500 py-16">{dict.blog.empty}</p>
          ) : (
            <>
              {first && (
                <div className="mb-12">
                  <PostCard post={first} lang={lang} t={dict.blog} />
                </div>
              )}
              {rest.length > 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rest.map((post) => (
                    <PostCard key={post.id} post={post} lang={lang} t={dict.blog} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
