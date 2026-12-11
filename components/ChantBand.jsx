export default function ChantBand({ chant }) {
  return (
    <div className="relative overflow-hidden bg-black text-white px-6 py-10 sm:px-12">
      <div className="albiceleste-stripes absolute inset-y-0 right-0 w-24 opacity-20" aria-hidden="true" />
      <div className="relative">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-sol mb-3">{chant.kicker}</p>
        <p className="font-display text-4xl sm:text-6xl tracking-wide leading-tight">
          {chant.lineA} <span className="text-celeste">Nico Paz</span>!<br />
          {chant.lineB}
        </p>
        <p className="mt-3 text-white/60 text-sm max-w-lg">{chant.sub}</p>
      </div>
    </div>
  );
}
