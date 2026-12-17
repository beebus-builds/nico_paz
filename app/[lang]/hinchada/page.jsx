'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Camera, Upload, CheckCircle2, Loader2, MapPin } from 'lucide-react';
import { getDictionary } from '@/lib/i18n/dictionaries';

export default function FanWallPage() {
  const { lang: langParam } = useParams();
  const lang = langParam === 'en' ? 'en' : 'es';
  const t = getDictionary(lang).fanWall;

  const [photos, setPhotos] = useState(null);
  const [file, setFile] = useState(null);
  const [fanName, setFanName] = useState('');
  const [city, setCity] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | done | error

  useEffect(() => {
    let alive = true;
    fetch('/api/fan-photos')
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => alive && setPhotos(Array.isArray(d) ? d : []))
      .catch(() => alive && setPhotos([]));
    return () => { alive = false; };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('fanName', fanName);
      body.append('city', city);
      body.append('lang', lang);
      const res = await fetch('/api/fan-photos', { method: 'POST', body });
      if (!res.ok) throw new Error();
      setStatus('done');
      setFile(null);
      setFanName('');
      setCity('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section className="pt-36 pb-20 bg-[#f5f8fb] min-h-screen">
      <div className="container-custom">
        <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">
          <Camera size={15} /> {t.kicker}
        </p>
        <h1 className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95] mb-3 max-w-3xl">
          {t.titleA} <span className="text-celeste-dark">{t.titleB}</span>
        </h1>
        <p className="text-gray-500 text-sm mb-12 max-w-xl leading-relaxed">{t.intro}</p>

        <div className="grid lg:grid-cols-[380px_1fr] gap-10 items-start">
          {/* ——— Upload card ——— */}
          <div className="border-2 border-black bg-white p-6 shadow-[8px_8px_0_#75aadb] lg:sticky lg:top-24">
            <p className="flex items-center gap-2 font-display text-2xl tracking-wide mb-1">
              <Upload size={20} className="text-celeste-dark" /> {t.uploadTitle}
            </p>
            <p className="text-xs text-gray-500 mb-4">{t.uploadText}</p>

            {status === 'done' ? (
              <div className="space-y-3">
                <p className="inline-flex items-center gap-2 border-2 border-black bg-green-50 px-4 py-3 text-sm font-bold text-green-800">
                  <CheckCircle2 size={17} /> {t.success}
                </p>
                <button type="button" onClick={() => setStatus('idle')} className="text-[11px] font-black uppercase tracking-wider text-celeste-dark underline underline-offset-4">
                  {t.successAgain}
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label htmlFor="fw-file" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.fileLabel}</label>
                  <input
                    id="fw-file"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="w-full text-sm file:mr-3 file:border-2 file:border-black file:bg-celeste file:px-3 file:py-1.5 file:text-xs file:font-black file:uppercase file:tracking-wider hover:file:bg-sol file:transition-colors"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="fw-name" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.nameLabel}</label>
                  <input id="fw-name" value={fanName} onChange={(e) => setFanName(e.target.value)} className="input-field" placeholder={t.namePh} maxLength={40} required />
                </div>
                <div>
                  <label htmlFor="fw-city" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.cityLabel}</label>
                  <input id="fw-city" value={city} onChange={(e) => setCity(e.target.value)} className="input-field" placeholder={t.cityPh} maxLength={60} />
                </div>
                <button type="submit" disabled={status === 'sending' || !file} className="w-full py-3 btn-primary inline-flex items-center justify-center gap-2 text-xs disabled:opacity-60">
                  {status === 'sending' && <Loader2 size={15} className="animate-spin" />}
                  {status === 'sending' ? t.sending : t.submit}
                </button>
                {status === 'error' && <p className="text-xs font-semibold text-red-600">{t.failed}</p>}
                <p className="text-[10px] text-gray-400 text-center">{t.moderationNote}</p>
              </form>
            )}
          </div>

          {/* ——— Wall ——— */}
          <div>
            {photos === null ? (
              <p className="text-gray-400 text-sm">…</p>
            ) : photos.length === 0 ? (
              <p className="border-2 border-dashed border-black/30 p-12 text-center text-gray-500 text-sm">{t.empty}</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {photos.map((p) => (
                  <figure key={p.id} className="group border-2 border-black bg-white card-hover overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt={p.fanName ? `${t.photoAlt} — ${p.fanName}` : t.photoAlt} loading="lazy" className="w-full aspect-square object-cover" />
                    <figcaption className="p-2.5">
                      <p className="text-xs font-black truncate">{p.fanName}</p>
                      {p.city && (
                        <p className="text-[10px] text-gray-500 inline-flex items-center gap-1 truncate">
                          <MapPin size={10} /> {p.city}
                        </p>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12">
          <Link href={`/${lang}/shop`} className="btn-primary inline-block text-sm">{getDictionary(lang).grid.title} →</Link>
        </div>
      </div>
    </section>
  );
}