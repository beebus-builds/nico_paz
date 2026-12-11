'use client';

import { useState } from 'react';
import { X, Send } from 'lucide-react';

// TODO: set NEXT_PUBLIC_WHATSAPP_NUMBER (country code + number, digits only)
// in .env locally and in Vercel Environment Variables — e.g. 5491123456789
// (Argentina country code 54 + mobile 9 + area + number). Placeholder below.
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5491123456789';

function WhatsAppIcon({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

export default function WhatsAppButton({ lang, dict }) {
  const t = dict.whatsapp;
  const [open, setOpen] = useState(false);
  const [topicIdx, setTopicIdx] = useState(0);
  const [name, setName] = useState('');
  const [message, setMessage] = useState(() => dict.whatsapp.topicMessages[0]);

  const selectTopic = (i) => {
    setTopicIdx(i);
    setMessage(t.topicMessages[i]);
  };

  const finalMessage = name.trim() ? `${name.trim()} — ${message}` : message;
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(finalMessage)}`;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 max-w-[calc(100vw-2.5rem)] border-2 border-black bg-white shadow-[8px_8px_0_#25d366] overflow-hidden">
          <div className="bg-[#128c7e] text-white px-4 py-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                <WhatsAppIcon size={22} />
              </span>
              <div>
                <p className="font-display text-xl tracking-wide leading-none pt-0.5">{t.title}</p>
                <p className="text-[11px] text-white/80">{t.greeting}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.closeLabel}
              className="p-1 hover:bg-white/20 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-4 space-y-3 bg-[#ece5dd]">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.topics[0]}>
              {t.topics.map((topic, i) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => selectTopic(i)}
                  aria-pressed={i === topicIdx}
                  className={`rounded-full border border-[#128c7e] px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    i === topicIdx ? 'bg-[#128c7e] text-white' : 'bg-white text-[#128c7e] hover:bg-celeste-light/40'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              className="w-full border border-black/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#128c7e]"
              aria-label={t.namePlaceholder}
            />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.messagePlaceholder}
              rows={4}
              className="w-full border border-black/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#128c7e] resize-none"
              aria-label={t.messagePlaceholder}
            />
            <a
              href={waLink}
              target="_blank"
              rel="noopener"
              className="flex w-full items-center justify-center gap-2 bg-[#25d366] text-white font-black uppercase tracking-wider text-sm py-3 hover:bg-[#128c7e] transition-colors"
            >
              <WhatsAppIcon size={18} /> {t.openButton}
            </a>
            <p className="text-center text-[10px] uppercase tracking-widest text-gray-500">
              {t.topics[topicIdx]}
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? t.closeLabel : `${t.label} — ${t.title}`}
        aria-expanded={open}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[4px_4px_0_rgba(0,0,0,0.85)] border-2 border-black hover:bg-[#128c7e] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#128c7e] focus-visible:ring-offset-2"
      >
        {!open && <span className="absolute inset-0 rounded-full bg-[#25d366] animate-ping opacity-30" aria-hidden="true" />}
        <span className="relative">
          {open ? <X size={26} /> : <WhatsAppIcon size={27} />}
        </span>
      </button>
    </div>
  );
}
