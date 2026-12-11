import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Flame, Music, Trophy, ArrowRight } from 'lucide-react';
import ProductGrid from '../components/ProductGrid';
import ProductCard from '../components/ProductCard';
import SunOfMayo from '../components/SunOfMayo';
import { useCart } from '../context/CartContext';
import { useJsonLd } from '../seo/useSeo';
import { ExternalLink } from 'lucide-react';

const TICKER = ['¡Vamos Argentina!', '¡Vamos Paz!', 'La Albiceleste', 'Sol de Mayo', 'El Pibe de Oro', 'Desde el barrio al mundo'];

const FAQS = [
  {
    q: '¿Quién es Nico Paz? · Who is Nico Paz?',
    a: 'Nico Paz es un futbolista profesional argentino, mediocampista ofensivo (el clásico Nº 10), nacido el 20 de septiembre de 2004 en Tenerife, España, hijo del exdefensor argentino Pablo Paz. Debutó en Primera con el Real Madrid en la Champions League en 2023, debutó con la Selección Argentina en 2024 y hoy brilla en la Serie A italiana. · Nico Paz is an Argentine professional footballer (attacking midfielder, No. 10) born 20 September 2004 in Tenerife, son of former Argentina defender Pablo Paz. He debuted for Real Madrid in the Champions League in 2023, for Argentina in 2024, and now stars in Serie A.',
  },
  {
    q: '¿Qué vende la tienda oficial de Nico Paz? · What does the official store sell?',
    a: 'La Tienda Oficial vende camisetas locales y alternativas con el dorsal PAZ 10, indumentaria de entrenamiento, accesorios de hincha (como la bufanda) y coleccionables firmados, como la pelota autografiada por Nico. · The official store sells home and away jerseys with PAZ 10, training apparel, supporter accessories and signed collectibles such as the ball autographed by Nico.',
  },
  {
    q: '¿Hacen envíos internacionales? · Do you ship internationally?',
    a: 'Sí. Enviamos a todo el mundo desde Argentina para la hinchada argentina en el exterior y fans de todo el planeta. · Yes. We ship worldwide from Argentina for the Argentine fanbase abroad and fans everywhere.',
  },
  {
    q: '¿Los productos firmados son auténticos? · Are signed items authentic?',
    a: 'Sí, los coleccionables firmados están autografiados personalmente por Nico Paz y se venden como piezas de colección limitadas. · Yes, signed collectibles are personally autographed by Nico Paz and sold as limited collector pieces.',
  },
  {
    q: '¿Puedo devolver un producto? · Can I return a product?',
    a: 'Sí, aceptamos devoluciones fáciles y sin costo dentro del plazo indicado en la compra, con pago seguro y envío rápido a todo el mundo. · Yes, we offer easy free returns within the stated window, with secure checkout and fast worldwide shipping.',
  },
];

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

const OFFICIAL_SOURCES = [
  {
    name: 'Nico Paz — Wikipedia',
    desc: 'Trayectoria completa, estadísticas y palmarés del crack argentino.',
    url: 'https://en.wikipedia.org/wiki/Nico_Paz',
  },
  {
    name: 'AFA — Selección Argentina',
    desc: 'La casa de la Albiceleste: convocatorias y noticias oficiales.',
    url: 'https://www.afa.com.ar/',
  },
  {
    name: 'FIFA',
    desc: 'El organismo mundial del fútbol: mundiales, rankings y noticias.',
    url: 'https://www.fifa.com/',
  },
  {
    name: 'Serie A',
    desc: 'La liga italiana donde Nico Paz despliega su magia cada fin de semana.',
    url: 'https://www.legaseriea.it/',
  },
];

const TIMELINE = [
  {
    year: '2004',
    title: 'Nace en Tenerife',
    text: 'Hijo de Pablo Paz, ex-defensor argentino. La celeste y blanca ya corría por la sangre.',
    en: 'Born in Tenerife to Argentine ex-defender Pablo Paz.',
  },
  {
    year: '2016',
    title: 'La Fábrica de Chamartín',
    text: 'Llega a la cantera del Real Madrid con 11 años. Empieza el camino del 10.',
    en: 'Joins Real Madrid’s academy aged 11. The road of the No. 10 begins.',
  },
  {
    year: '2023',
    title: 'Debut en Primera',
    text: 'Debut oficial con el Real Madrid en Champions. Zurda mágica, visión de crack.',
    en: 'Official Real Madrid debut in the Champions League.',
  },
  {
    year: '2024',
    title: 'La Albiceleste',
    text: 'Viste la camiseta de Argentina. El sueño de todo pibe: jugar para su país.',
    en: 'Pulls on the Argentina shirt — every kid’s dream.',
  },
  {
    year: 'Hoy',
    title: 'Serie A · El Mago',
    text: 'Brilla en Italia con la zurda más talentosa del continente. Y esto recién empieza, che.',
    en: 'Shining in Serie A. And this is only the beginning.',
  },
];

const CULTURE = [
  {
    icon: Coffee,
    es: 'El Mate',
    en: 'The Ritual',
    text: 'Compartir un mate es compartir todo. En el vestuario y en la calle, el ritual que nos une.',
    accent: 'bg-sol',
  },
  {
    icon: Flame,
    es: 'El Asado',
    en: 'The Sunday Asado',
    text: 'Domingo de asado, familia y fútbol en la tele. Donde nace cada hincha argentino.',
    accent: 'bg-[#d64550]',
  },
  {
    icon: Music,
    es: 'El Tango',
    en: 'The Soul',
    text: 'Melancolía y pasión en cada nota. El tango suena en Buenos Aires igual que en un estadio.',
    accent: 'bg-celeste',
  },
  {
    icon: Trophy,
    es: 'El Fútbol',
    en: 'The Religion',
    text: 'No es un deporte: es identidad. Del potrero al Mundial, el fútbol es nuestra casa.',
    accent: 'bg-[#2e9e63]',
  },
];

function Ticker() {
  const row = [...TICKER, ...TICKER];
  return (
    <div className="relative overflow-hidden bg-celeste border-y-2 border-black py-2.5" aria-label="¡Vamos Argentina! ¡Vamos Paz!">
      <div className="animate-marquee flex w-max items-center gap-8 pr-8">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8" aria-hidden={copy === 1}>
            {row.map((phrase, i) => (
              <span key={`${copy}-${i}`} className="flex items-center gap-8 whitespace-nowrap">
                <span className="font-display text-xl tracking-wider text-black">{phrase}</span>
                <SunOfMayo className="h-5 w-5 shrink-0" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  useJsonLd('faq-schema', FAQ_SCHEMA);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const featured = products.filter((p) => p.featured);

  return (
    <>
      {/* ——— HERO ——— */}
      <section className="relative overflow-hidden bg-celeste-deep text-white">
        <div className="albiceleste-stripes absolute inset-y-0 right-0 w-1/3 opacity-25 hidden lg:block" aria-hidden="true" />
        <div className="absolute -top-10 right-[8%] hidden md:block" aria-hidden="true">
          <SunOfMayo className="h-44 w-44 opacity-90" spin />
        </div>
        <span
          className="font-display absolute -bottom-10 left-0 text-[26vw] leading-none text-white/5 select-none pointer-events-none"
          aria-hidden="true"
        >
          PAZ 10
        </span>

        <div className="container-custom relative z-10 grid lg:grid-cols-2 gap-12 items-center px-4 sm:px-6 lg:px-8 pt-44 pb-20">
          <div>
            <span className="inline-flex items-center gap-2 bg-sol text-black px-3 py-1.5 text-[11px] font-black tracking-[0.18em] uppercase mb-6">
              <SunOfMayo className="h-4 w-4" /> Argentina · La Albiceleste · El 10
            </span>
            <h1 className="font-display text-[26vw] sm:text-8xl xl:text-9xl leading-[0.85] tracking-wide mb-5">
              NICO<br />
              PAZ<span className="text-sol">.</span>
            </h1>
            <p className="font-display text-2xl sm:text-3xl tracking-wide text-celeste-light mb-3">
              EL PIBE DE ORO
            </p>
            <p className="text-lg text-white/85 mb-4 max-w-md leading-relaxed">
              De Tenerife a Europa, con el corazón en Argentina. La tienda oficial del
              crack argentino: camisetas, indumentaria y tesoros firmados.
            </p>
            <p className="text-sm text-white/55 mb-8 max-w-md">
              The official store of the Argentine playmaker — kits, training gear and signed collectibles, shipped to the world.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
                Comprar Ahora <ArrowRight size={16} />
              </Link>
              <a href="#historia" className="btn-outline inline-flex items-center">
                Su Historia
              </a>
            </div>
            <dl className="mt-12 flex gap-10 text-white">
              <div>
                <dt className="font-display text-4xl text-sol pt-1">Nº 10</dt>
                <dd className="text-[10px] uppercase tracking-[0.2em] text-white/60">El Mago · Playmaker</dd>
              </div>
              <div>
                <dt className="font-display text-4xl pt-1">ARG</dt>
                <dd className="text-[10px] uppercase tracking-[0.2em] text-white/60">Nacionalidad · Nationality</dd>
              </div>
              <div>
                <dt className="font-display text-4xl pt-1">2004</dt>
                <dd className="text-[10px] uppercase tracking-[0.2em] text-white/60">Nacido · Born</dd>
              </div>
            </dl>
          </div>

          <div className="relative hidden lg:block">
            <div className="fileteado-strip h-2.5 w-full" aria-hidden="true" />
            <img
              src="/images/nico-paz-hero.jpg"
              alt="Nico Paz con la camiseta de la Selección Argentina — Argentina vs Egipto, Mundial 2026"
              className="w-full h-[520px] object-cover object-top border-4 border-t-0 border-black shadow-[12px_12px_0_#f6b40e]"
            />
            <p className="mt-3 text-[11px] text-white/50">
              Foto: Bryan Berlin / WikiPortraits ·{' '}
              <a href="https://commons.wikimedia.org/wiki/File:Nico_Paz_Argentina_v_Egypt_7_July_2026-031_(cropped).jpg" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white">
                CC BY-SA 4.0 vía Wikimedia Commons
              </a>
            </p>
            <div className="absolute -bottom-6 -left-6 bg-white text-black border-2 border-black shadow-[6px_6px_0_#75aadb] px-5 py-4 max-w-xs">
              <p className="font-display text-2xl tracking-wide leading-none">“Ponerse la celeste y blanca <span className="text-celeste-dark">no se explica, se siente.</span>”</p>
              <p className="text-[11px] uppercase tracking-widest text-gray-500 mt-2">— La hinchada · The fans</p>
            </div>
          </div>
        </div>
        <div className="flag-bands relative z-10 h-3" aria-hidden="true" />
      </section>

      <Ticker />

      {/* ——— HISTORIA ——— */}
      <section id="historia" className="py-20 scroll-mt-28 bg-[#f5f8fb]">
        <div className="container-custom">
          <div className="max-w-2xl mb-12">
            <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
              <SunOfMayo className="h-6 w-6" /> Su Historia · His Story
            </p>
            <h2 className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95] mb-4">
              De pibe de barrio<br />a <span className="text-celeste-dark">10 de la Albiceleste</span>
            </h2>
            <p className="text-gray-600 leading-relaxed">
              Nico Paz nació en Tenerife, pero su corazón siempre fue argentino. Esta es la
              historia de un pibe que eligió jugar para el país de su padre — y del Maradona.
            </p>
          </div>

          <ol className="relative border-l-4 border-celeste ml-2 sm:ml-6 space-y-10">
            {TIMELINE.map((item) => (
              <li key={item.year} className="relative pl-8 sm:pl-12">
                <span className="absolute -left-[18px] top-1 flex h-8 w-8 items-center justify-center rounded-full bg-sol border-2 border-black font-display text-sm pt-0.5" aria-hidden="true">
                  {item.year.slice(-2)}
                </span>
                <p className="font-display text-3xl tracking-wide text-celeste-dark leading-none">
                  {item.year} <span className="text-black">— {item.title}</span>
                </p>
                <p className="mt-2 text-gray-700 leading-relaxed max-w-2xl">{item.text}</p>
                <p className="text-sm text-gray-400">{item.en}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ——— CULTURA ——— */}
      <section id="cultura" className="py-20 scroll-mt-28 bg-white">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
                <SunOfMayo className="h-6 w-6" /> Cultura Argentina · Argentine Culture
              </p>
              <h2 className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95]">
                Lo que nos hace <span className="text-celeste-dark">argentinos</span>
              </h2>
            </div>
            <p className="text-gray-500 max-w-sm text-sm leading-relaxed">
              Nico Paz lleva todo esto en la mochila, a donde vaya. Mate, asado, tango y fútbol:
              la cultura que late detrás de cada camiseta.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CULTURE.map((item) => (
              <article
                key={item.es}
                className="group border-2 border-black bg-white p-6 card-hover"
              >
                <span className={`mb-5 flex h-12 w-12 items-center justify-center border-2 border-black text-black ${item.accent}`}>
                  <item.icon size={24} strokeWidth={2.2} />
                </span>
                <h3 className="font-display text-3xl tracking-wide leading-none">{item.es}</h3>
                <p className="text-[10px] uppercase tracking-[0.2em] text-celeste-dark font-bold mt-1 mb-3">{item.en}</p>
                <p className="text-sm text-gray-600 leading-relaxed">{item.text}</p>
              </article>
            ))}
          </div>

          <figure className="mt-12 grid sm:grid-cols-2 gap-6">
            <div>
              <img
                src="/images/nico-paz-spain-1.jpg"
                alt="Nico Paz jugando para Argentina contra España en la final del Mundial 2026"
                loading="lazy"
                className="w-full h-96 object-cover object-top border-2 border-black shadow-[8px_8px_0_#75aadb]"
              />
              <figcaption className="mt-3 text-[11px] text-gray-400">
                Nico Paz — Argentina vs España, final del Mundial 2026. Foto: Bryan Berlin · CC BY-SA 4.0 vía Wikimedia Commons.
              </figcaption>
            </div>
            <div>
              <img
                src="/images/nico-paz-spain-2.jpg"
                alt="Nico Paz con la celeste y blanca durante la final del Mundial 2026"
                loading="lazy"
                className="w-full h-96 object-cover object-top border-2 border-black shadow-[8px_8px_0_#f6b40e]"
              />
              <figcaption className="mt-3 text-[11px] text-gray-400">
                La celeste y blanca en la final. Foto: Bryan Berlin · CC BY-SA 4.0 vía Wikimedia Commons.
              </figcaption>
            </div>
          </figure>

          <div className="mt-12 relative overflow-hidden bg-black text-white px-6 py-10 sm:px-12">
            <div className="albiceleste-stripes absolute inset-y-0 right-0 w-24 opacity-20" aria-hidden="true" />
            <div className="relative">
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-sol mb-3">La Hinchada Canta · The Crowd Sings</p>
              <p className="font-display text-4xl sm:text-6xl tracking-wide leading-tight">
                ¡Vamos, vamos, <span className="text-celeste">Nico Paz</span>!<br />
                ¡Esto es Argentina, viejo!
              </p>
              <p className="mt-3 text-white/60 text-sm max-w-lg">
                Come on, come on, Nico Paz! This is Argentina, mate! — sung from Rosario to Naples, wherever the celeste y blanca plays.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="fileteado-strip h-2.5" aria-hidden="true" />

      {/* ——— DESTACADOS ——— */}
      {featured.length > 0 && (
        <section id="destacados" className="py-16 bg-[#f5f8fb] scroll-mt-28">
          <div className="container-custom">
            <div className="flex justify-between items-end mb-8">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">Lo mejor · Featured</p>
                <h2 className="font-display text-5xl tracking-wide leading-none">Destacados</h2>
              </div>
              <Link
                to="/shop"
                className="hidden sm:inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider underline decoration-sol decoration-2 underline-offset-4 hover:text-celeste-dark transition-colors"
              >
                Ver todo <ArrowRight size={15} />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} onAdd={addToCart} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ——— RESPUESTA RÁPIDA · AEO ——— */}
      <section className="py-16 bg-white" aria-labelledby="quick-answer-title">
        <div className="container-custom">
          <div className="border-2 border-black bg-celeste-light/25 shadow-[8px_8px_0_#75aadb] p-6 sm:p-10 grid md:grid-cols-[1fr_320px] gap-8">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">Respuesta rápida · Quick answer</p>
              <h2 id="quick-answer-title" className="font-display text-4xl sm:text-5xl tracking-wide leading-[0.95] mb-4">
                ¿Quién es Nico Paz?
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                <strong>Nico Paz</strong> es un futbolista profesional <strong>argentino</strong> que juega como
                mediocampista ofensivo — el clásico <strong>Nº 10</strong>. Nació el{' '}
                <strong>20 de septiembre de 2004 en Tenerife</strong>, hijo de Pablo Paz, exdefensor de la
                Selección Argentina. Se formó en el Real Madrid, debutó en la Champions League en 2023,
                debutó con la <strong>Albiceleste en 2024</strong> y hoy juega en la Serie A.
              </p>
              <p className="text-gray-500 text-sm leading-relaxed">
                In short: Nico Paz is an Argentine No. 10 playmaker, born in Tenerife in 2004, raised at
                Real Madrid, Argentina international since 2024. Read{' '}
                <a href="#historia" className="font-bold text-celeste-dark underline underline-offset-4">his full story</a>{' '}
                or shop the{' '}
                <Link to="/shop" className="font-bold text-celeste-dark underline underline-offset-4">official collection</Link>.
              </p>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ['Nacionalidad · Nationality', 'Argentina'],
                ['Posición · Position', 'Mediocampista ofensivo · Attacking midfielder'],
                ['Nacimiento · Born', '20/09/2004 — Tenerife, España'],
                ['Pierda · Foot', 'Zurda · Left-footed'],
                ['Selección · National team', 'Argentina (2024–)'],
              ].map(([term, def]) => (
                <div key={term} className="flex justify-between gap-4 border-b border-black/10 pb-2">
                  <dt className="font-bold text-gray-500">{term}</dt>
                  <dd className="font-semibold text-right">{def}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ——— FAQ · AEO ——— */}
      <section id="faq" className="py-16 scroll-mt-28 bg-[#f5f8fb]" aria-labelledby="faq-title">
        <div className="container-custom max-w-4xl">
          <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
            <SunOfMayo className="h-6 w-6" /> Preguntas Frecuentes · FAQ
          </p>
          <h2 id="faq-title" className="font-display text-5xl tracking-wide leading-[0.95] mb-8">
            Todo sobre <span className="text-celeste-dark">Nico Paz</span> y su tienda
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group border-2 border-black bg-white open:shadow-[6px_6px_0_#75aadb]">
                <summary className="cursor-pointer list-none px-5 py-4 font-bold flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark">
                  {faq.q}
                  <span className="font-display text-2xl text-celeste-dark group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="px-5 pb-5 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ——— FUENTES OFICIALES · external links / E-E-A-T ——— */}
      <section className="py-16 bg-white" aria-labelledby="sources-title">
        <div className="container-custom">
          <p className="text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">Fuentes oficiales · Official sources</p>
          <h2 id="sources-title" className="font-display text-5xl tracking-wide leading-[0.95] mb-8">
            Seguí al crack <span className="text-celeste-dark">en las fuentes</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OFFICIAL_SOURCES.map((source) => (
              <a
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noopener"
                className="group border-2 border-black bg-white p-5 card-hover block"
              >
                <span className="flex items-center justify-between gap-2 font-bold group-hover:text-celeste-dark">
                  {source.name}
                  <ExternalLink size={16} className="shrink-0 text-gray-400 group-hover:text-celeste-dark" />
                </span>
                <span className="mt-2 block text-sm text-gray-500 leading-relaxed">{source.desc}</span>
              </a>
            ))}
          </div>
          <p className="mt-6 text-sm text-gray-500">
            ¿Buscando productos? Volvé a{' '}
            <Link to="/shop" className="font-bold text-celeste-dark underline underline-offset-4">la tienda oficial</Link>{' '}
            o mirá los{' '}
            <a href="#destacados" className="font-bold text-celeste-dark underline underline-offset-4">destacados</a>.
          </p>
        </div>
      </section>

      {/* ——— TIENDA ——— */}
      <section className="pb-20 bg-white">
        <div className="container-custom">
          <div id="tienda" />
          <ProductGrid products={products} onAdd={addToCart} />
          {loading && (
            <p className="text-center text-sm text-gray-400">Cargando la tienda… · Loading the shop…</p>
          )}
        </div>
      </section>
    </>
  );
}
