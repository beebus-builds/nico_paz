import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const SITE_URL = 'https://nicopaz.com';
export const SITE_NAME = 'Nico Paz — Tienda Oficial';

const ROUTE_META = {
  '/': {
    title: 'Nico Paz — Tienda Oficial · Official Store of the Argentine Footballer',
    description:
      'Official store of Nico Paz, Argentine attacking midfielder. Shop la Albiceleste jerseys, training gear, mate culture collection and signed memorabilia — shipped worldwide.',
    type: 'website',
  },
  '/shop': {
    title: 'La Tienda · Shop — Nico Paz | Jerseys, Training Gear & Collectibles',
    description:
      'Browse the official Nico Paz collection: home and away jerseys (PAZ 10), training apparel, supporter accessories and signed collectibles. Worldwide shipping.',
    type: 'website',
  },
  '/cart': { title: 'Tu Carrito · Your Cart — Nico Paz', noindex: true },
  '/checkout': { title: 'Finalizar Compra · Checkout — Nico Paz', noindex: true },
  '/admin': { title: 'Admin — Nico Paz', noindex: true },
};

function setMeta(selector, attr, key, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  if (content) el.setAttribute('content', content);
  else el.removeAttribute('content');
  return el;
}

function setTitleAndCanonical(pathname, title) {
  document.title = title;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', `${SITE_URL}${pathname === '/' ? '/' : pathname}`);
}

export function useRouteSeo(overrides = null) {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = overrides || ROUTE_META[pathname] || ROUTE_META['/'];
    const path = overrides?.path || pathname;
    setTitleAndCanonical(path, meta.title);
    setMeta('meta[name="description"]', 'name', 'description', meta.description);
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      meta.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
    );
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
    setMeta('meta[property="og:type"]', 'property', 'og:type', meta.type || 'website');
    setMeta('meta[property="og:url"]', 'property', 'og:url', `${SITE_URL}${path === '/' ? '/' : path}`);
    if (meta.image) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', meta.image);
      setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
      setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', meta.image);
    }
  }, [pathname, overrides?.title, overrides?.description]);
}

export function useJsonLd(id, data) {
  useEffect(() => {
    if (!data) return undefined;
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('script');
      el.id = id;
      el.type = 'application/ld+json';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
    return () => el.remove();
  }, [id, data]);
}
