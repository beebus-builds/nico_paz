'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Send, MessageCircleQuestion, Loader2 } from 'lucide-react';

// Same manager number as the WhatsApp button (digits only, country code included).
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5491123456789';

export default function AssistantWidget({ lang, dict }) {
  const t = dict.assistant;
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(() => [
    { role: 'bot', text: t.greeting, chips: t.chips },
  ]);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  const send = async (raw) => {
    const msg = String(raw ?? input).trim();
    if (!msg || sending) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: msg }]);
    setSending(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, lang }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages((m) => [...m, { role: 'bot', ...data }]);
    } catch {
      setMessages((m) => [...m, { role: 'bot', text: t.answers.fallback }]);
    } finally {
      setSending(false);
    }
  };

  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    lang === 'es' ? '¡Hola! Estaba chattando con el asistente de la tienda sobre: ' : 'Hi! I was chatting with the store assistant about: '
  )}`;

  return (
    <div className="fixed bottom-5 left-5 z-[60] flex flex-col items-start gap-3">
      {open && (
        <div className="w-80 max-w-[calc(100vw-2.5rem)] border-2 border-black bg-white shadow-[8px_8px_0_#75aadb] overflow-hidden flex flex-col">
          <div className="bg-celeste-deep text-white px-4 py-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <MessageCircleQuestion size={22} />
              </span>
              <div>
                <p className="font-display text-xl tracking-wide leading-none pt-0.5">{t.title}</p>
                <p className="text-[11px] text-white/75">{t.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.close}
              className="p-1 hover:bg-white/20 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div ref={scrollRef} className="h-80 overflow-y-auto p-4 space-y-3 bg-[#f5f8fb]" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] border-2 border-black px-3 py-2 text-sm leading-relaxed ${
                    m.role === 'user' ? 'bg-celeste text-black' : 'bg-white text-gray-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {m.links?.length > 0 && (
                    <span className="mt-2 flex flex-wrap gap-2">
                      {m.links.map((l) => (
                        <a
                          key={l.href}
                          href={l.href}
                          className="inline-block border border-black bg-celeste-light/40 px-2 py-1 text-[11px] font-black uppercase tracking-wider hover:bg-sol transition-colors"
                        >
                          {l.label}
                        </a>
                      ))}
                    </span>
                  )}
                  {m.escalate && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener"
                      className="mt-2 inline-flex w-full items-center justify-center gap-2 border-2 border-black bg-[#25d366] px-2 py-1.5 text-[11px] font-black uppercase tracking-wider text-white hover:bg-[#128c7e] transition-colors"
                    >
                      {t.escalate}
                    </a>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <span className="inline-flex items-center gap-2 border-2 border-black bg-white px-3 py-2 text-sm text-gray-500">
                  <Loader2 size={14} className="animate-spin" /> …
                </span>
              </div>
            )}
          </div>

          {(() => {
            const last = [...messages].reverse().find((m) => m.role === 'bot' && m.chips?.length);
            return last ? (
              <div className="flex flex-wrap gap-1.5 px-4 py-2 bg-[#f5f8fb] border-t border-black/10">
                {last.chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => send(chip)}
                    disabled={sending}
                    className="rounded-full border border-black/40 bg-white px-2.5 py-1 text-[11px] font-bold hover:bg-celeste-light/40 transition-colors disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            ) : null;
          })()}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex border-t-2 border-black"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              aria-label={t.placeholder}
              className="flex-1 px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-inset focus:ring-celeste-dark"
              maxLength={500}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label={t.send}
              className="px-4 bg-celeste border-l-2 border-black hover:bg-sol transition-colors disabled:opacity-50"
            >
              <Send size={17} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? t.close : t.open}
        aria-expanded={open}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-celeste text-black shadow-[4px_4px_0_rgba(0,0,0,0.85)] border-2 border-black hover:bg-sol transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark focus-visible:ring-offset-2"
      >
        {!open && <span className="absolute inset-0 rounded-full bg-celeste animate-ping opacity-30" aria-hidden="true" />}
        <span className="relative">
          {open ? <X size={26} /> : <MessageCircleQuestion size={27} />}
        </span>
      </button>
    </div>
  );
}