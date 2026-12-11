import { Coffee, Flame, Music, Trophy } from 'lucide-react';

const ICONS = [Coffee, Flame, Music, Trophy];
const ACCENTS = ['bg-sol', 'bg-[#d64550]', 'bg-celeste', 'bg-[#2e9e63]'];

export default function CultureCards({ cards }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, i) => {
        const Icon = ICONS[i];
        return (
          <article key={card.title} className="group border-2 border-black bg-white p-6 card-hover">
            <span className={`mb-5 flex h-12 w-12 items-center justify-center border-2 border-black text-black ${ACCENTS[i]}`}>
              <Icon size={24} strokeWidth={2.2} />
            </span>
            <h3 className="font-display text-3xl tracking-wide leading-none">{card.title}</h3>
            <p className="text-[10px] uppercase tracking-[0.2em] text-celeste-dark font-bold mt-1 mb-3">{card.sub}</p>
            <p className="text-sm text-gray-600 leading-relaxed">{card.text}</p>
          </article>
        );
      })}
    </div>
  );
}
