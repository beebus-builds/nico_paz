import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root,
  },
  async redirects() {
    return [
      // Campaign / lead short links
      { source: '/jersey', destination: '/en/shop', permanent: false },
      { source: '/camiseta', destination: '/es/shop', permanent: false },
      { source: '/sale', destination: '/en/shop', permanent: false },
      { source: '/ofertas', destination: '/es/shop', permanent: false },
      { source: '/historia', destination: '/es/story', permanent: false },
      { source: '/history', destination: '/en/story', permanent: false },
      // Official external sources
      { source: '/wiki', destination: 'https://en.wikipedia.org/wiki/Nico_Paz', permanent: false },
      { source: '/afa', destination: 'https://www.afa.com.ar/', permanent: false },
      { source: '/fifa', destination: 'https://www.fifa.com/', permanent: false },
      { source: '/serie-a', destination: 'https://www.legaseriea.it/', permanent: false },
    ];
  },
};

export default nextConfig;
