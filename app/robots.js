export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/cart', '/checkout', '/admin'],
    },
    sitemap: 'https://nicopaz.com/sitemap.xml',
    host: 'https://nicopaz.com',
  };
}
