import SunOfMayo from './SunOfMayo';

export default function PageHeader({ kicker, titleA, titleB, intro }) {
  return (
    <section className="bg-[#f5f8fb] border-b-2 border-black/10">
      <div className="container-custom pt-40 pb-14">
        <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-4">
          <SunOfMayo className="h-7 w-7" /> {kicker}
        </p>
        <h1 className="font-display text-6xl sm:text-7xl tracking-wide leading-[0.95] mb-5">
          {titleA} <span className="text-celeste-dark">{titleB}</span>
        </h1>
        {intro && <p className="text-gray-600 leading-relaxed max-w-2xl">{intro}</p>}
      </div>
      <div className="flag-bands h-2.5" aria-hidden="true" />
    </section>
  );
}
