export default function FaqAccordion({ items }) {
  return (
    <div className="space-y-3">
      {items.map((faq) => (
        <details key={faq.q} className="group border-2 border-black bg-white open:shadow-[6px_6px_0_#75aadb]">
          <summary className="cursor-pointer list-none px-5 py-4 font-bold flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark">
            {faq.q}
            <span className="font-display text-2xl text-celeste-dark group-open:rotate-45 transition-transform">+</span>
          </summary>
          <p className="px-5 pb-5 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
        </details>
      ))}
    </div>
  );
}
