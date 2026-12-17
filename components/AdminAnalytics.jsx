'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Send, Loader2, Trophy, Gift, Users, Ticket, Zap, Camera, BadgeCheck, BellRing } from 'lucide-react';

function StatCard({ label, value, sub, icon: Icon, accent = false }) {
  return (
    <div className={`${accent ? 'bg-celeste text-black' : 'bg-black text-white'} p-5 border-2 border-black`}>
      <div className="flex justify-between items-start mb-3">
        <span className={`text-[10px] uppercase tracking-wider font-bold ${accent ? 'text-black/60' : 'text-gray-400'}`}>{label}</span>
        {Icon && <Icon size={15} className="opacity-50" />}
      </div>
      <div className="font-display text-3xl pt-0.5 leading-none">{value}</div>
      {sub && <p className={`text-[10px] uppercase tracking-wider mt-1.5 ${accent ? 'text-black/60' : 'text-gray-400'}`}>{sub}</p>}
    </div>
  );
}

export default function AdminAnalytics({ lang, t }) {
  const [data, setData] = useState(null);
  const [push, setPush] = useState({ title: '', body: '', lang: 'all', url: '' });
  const [pushSending, setPushSending] = useState(false);
  const [pushResult, setPushResult] = useState('');

  useEffect(() => {
    let alive = true;
    fetch('/api/analytics')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && setData(d))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  if (!data) {
    return <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">…</p>;
  }

  const maxDaily = Math.max(...(data.daily || []).map((d) => d.revenue), 1);
  const totalLeads = (data.leadSources || []).reduce((s, l) => s + l.n, 0);

  const sendPush = async (e) => {
    e.preventDefault();
    setPushSending(true);
    setPushResult('');
    try {
      const res = await fetch('/api/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(push),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPushResult(result.error?.includes('not configured') ? t.pushNotConfigured : t.pushFailed);
      } else {
        setPushResult(t.pushSent.replace('{sent}', result.sent).replace('{failed}', result.failed));
        setPush((p) => ({ ...p, title: '', body: '' }));
      }
    } catch {
      setPushResult(t.pushFailed);
    } finally {
      setPushSending(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* ——— Money ——— */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t.revenue} value={`$${Number(data.revenue || 0).toFixed(2)}`} sub={`${data.orders} ${t.orders.toLowerCase()}`} icon={BarChart3} accent />
        <StatCard label={t.leads} value={totalLeads} sub={`${data.couponRedemptions} ${t.couponRedemptions.toLowerCase()}`} icon={Ticket} />
        <StatCard label={t.points} value={data.loyalty?.points || 0} sub={`${data.loyalty?.members || 0} ${t.members.toLowerCase()}`} icon={Trophy} />
        <StatCard label={t.giftCards} value={`$${Number(data.giftCards?.redeemed || 0).toFixed(0)}`} sub={`${t.redeemed.toLowerCase()} / $${Number(data.giftCards?.issued || 0).toFixed(0)} ${t.issued.toLowerCase()}`} icon={Gift} />
      </div>

      {/* ——— Revenue chart ——— */}
      <div className="border-2 border-black bg-white p-6">
        <h3 className="font-display text-2xl tracking-wide mb-4">{t.last14}</h3>
        {(data.daily || []).length === 0 ? (
          <p className="text-sm text-gray-400">{t.noData}</p>
        ) : (
          <svg viewBox="0 0 560 150" className="w-full h-40" role="img" aria-label={t.last14} preserveAspectRatio="none">
            {(data.daily || []).map((d, i) => {
              const w = 560 / Math.max((data.daily || []).length, 1);
              const h = Math.max(3, (d.revenue / maxDaily) * 128);
              return (
                <rect key={d.day} x={i * w + 3} y={132 - h} width={Math.max(4, w - 6)} height={h} fill="#75AADB" stroke="#000" strokeWidth="1">
                  <title>{`${d.day}: $${Number(d.revenue).toFixed(2)}`}</title>
                </rect>
              );
            })}
            <line x1="0" y1="132" x2="560" y2="132" stroke="#000" strokeWidth="2" />
          </svg>
        )}
        <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-gray-500">
          {Object.entries(data.statuses || {}).map(([status, n]) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 border border-black ${status === 'cancelled' ? 'bg-gray-300' : status === 'delivered' ? 'bg-green-500' : status === 'shipped' ? 'bg-celeste' : status === 'confirmed' ? 'bg-sol' : 'bg-white'}`} />
              {status}: <strong>{n}</strong>
            </span>
          ))}
        </div>
      </div>

      {/* ——— Tables ——— */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="border-2 border-black bg-white p-5">
          <h3 className="font-display text-2xl tracking-wide mb-4">{t.topProducts}</h3>
          {(data.topProducts || []).length === 0 ? (
            <p className="text-sm text-gray-400">{t.noData}</p>
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {data.topProducts.map((p) => (
                  <tr key={p.title} className="border-t border-black/10">
                    <td className="py-2 pr-2 font-medium truncate max-w-48">{p.title}</td>
                    <td className="py-2 text-right text-gray-500">{p.qty}×</td>
                    <td className="py-2 text-right font-bold">${Number(p.revenue).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-2 border-black bg-white p-5">
          <h3 className="font-display text-2xl tracking-wide mb-4">{t.leadSources}</h3>
          {(data.leadSources || []).length === 0 ? (
            <p className="text-sm text-gray-400">{t.noData}</p>
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {data.leadSources.map((l) => (
                  <tr key={l.source} className="border-t border-black/10">
                    <td className="py-2 pr-2 font-medium">{l.source}</td>
                    <td className="py-2 text-right font-bold">{l.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-2 border-black bg-white p-5">
          <h3 className="font-display text-2xl tracking-wide mb-4">{t.topCities}</h3>
          {(data.topCities || []).length === 0 ? (
            <p className="text-sm text-gray-400">{t.noData}</p>
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {data.topCities.map((c) => (
                  <tr key={c.city} className="border-t border-black/10">
                    <td className="py-2 pr-2 font-medium truncate max-w-48">{c.city}</td>
                    <td className="py-2 text-right font-bold">{c.orders}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-2 border-black bg-white p-5">
          <h3 className="font-display text-2xl tracking-wide mb-4">{t.topReferrers}</h3>
          {(data.topReferrers || []).length === 0 ? (
            <p className="text-sm text-gray-400">{t.noData}</p>
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {data.topReferrers.map((r) => (
                  <tr key={r.fan} className="border-t border-black/10">
                    <td className="py-2 pr-2 font-medium">{r.fan}</td>
                    <td className="py-2 text-right font-bold">{r.orders}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="mt-3 text-[11px] text-gray-400">
            {t.refSigned}: <strong>{data.referrals?.signedUp || 0}</strong> · {t.refOrdered}: <strong>{data.referrals?.ordered || 0}</strong>
          </p>
        </div>
      </div>

      {/* ——— Community pulse ——— */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t.matchesUpcoming} value={data.matches?.upcoming || 0} sub={`${data.matches?.total || 0} total`} icon={Zap} />
        <StatCard label={t.predictions} value={data.predictions?.total || 0} sub={`${data.predictions?.exact || 0} ${t.exactCalls.toLowerCase()}`} icon={Trophy} />
        <StatCard label={t.drops} value={data.drops?.drops || 0} sub={`${data.drops?.waitlist || 0} ${t.dropWaitlist.toLowerCase()}`} icon={BellRing} />
        <StatCard label={t.photosPending} value={data.photos?.pending || 0} sub={`${data.photos?.approved || 0} ${t.photosApproved.toLowerCase()}`} icon={Camera} />
        <StatCard label={t.certsActive} value={data.certificates?.active || 0} sub={`${data.certificates?.total || 0} total`} icon={BadgeCheck} />
        <StatCard label={t.members} value={data.loyalty?.members || 0} sub={`${data.loyalty?.points || 0} ${t.points.toLowerCase()}`} icon={Users} />
        <StatCard label={t.pushTitle} value={data.pushSubscribers || 0} icon={Send} />
        <StatCard label={t.couponRedemptions} value={data.couponRedemptions || 0} icon={Ticket} />
      </div>

      {/* ——— Push sender ——— */}
      <div className="border-2 border-black bg-white p-6 shadow-[6px_6px_0_#75aadb]">
        <h3 className="font-display text-2xl tracking-wide mb-1 flex items-center gap-2">
          <Send size={20} className="text-celeste-dark" /> {t.pushTitle}
        </h3>
        <p className="text-xs text-gray-500 mb-4">
          {data.pushSubscribers > 0 ? t.pushSubs.replace('{n}', data.pushSubscribers) : t.pushNoSubs}
        </p>
        <form onSubmit={sendPush} className="space-y-3 max-w-xl">
          <input
            value={push.title}
            onChange={(e) => setPush((p) => ({ ...p, title: e.target.value }))}
            className="input-field"
            placeholder={t.pushTitleField}
            maxLength={100}
            required
          />
          <textarea
            value={push.body}
            onChange={(e) => setPush((p) => ({ ...p, body: e.target.value }))}
            className="input-field h-16"
            placeholder={t.pushBody}
            maxLength={300}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <select value={push.lang} onChange={(e) => setPush((p) => ({ ...p, lang: e.target.value }))} className="input-field">
              <option value="all">{t.pushLangOptions.all}</option>
              <option value="en">{t.pushLangOptions.en}</option>
              <option value="es">{t.pushLangOptions.es}</option>
            </select>
            <input
              value={push.url}
              onChange={(e) => setPush((p) => ({ ...p, url: e.target.value }))}
              className="input-field"
              placeholder={t.pushUrl}
            />
          </div>
          <button type="submit" disabled={pushSending || data.pushSubscribers === 0} className="btn-primary inline-flex items-center gap-2 text-xs disabled:opacity-50">
            {pushSending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            {pushSending ? t.pushSending : t.pushSend}
          </button>
          {pushResult && <p className="text-sm font-semibold">{pushResult}</p>}
        </form>
      </div>
    </div>
  );
}