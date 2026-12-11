export default function StoryTimeline({ timeline }) {
  return (
    <ol className="relative border-l-4 border-celeste ml-2 sm:ml-6 space-y-10">
      {timeline.map((item) => (
        <li key={item.year} className="relative pl-8 sm:pl-12">
          <span className="absolute -left-[18px] top-1 flex h-8 w-8 items-center justify-center rounded-full bg-sol border-2 border-black font-display text-sm pt-0.5" aria-hidden="true">
            {item.badge}
          </span>
          <p className="font-display text-3xl tracking-wide text-celeste-dark leading-none">
            {item.year} <span className="text-black">— {item.title}</span>
          </p>
          <p className="mt-2 text-gray-700 leading-relaxed max-w-2xl">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}
