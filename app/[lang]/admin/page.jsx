'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Plus, LayoutGrid, DollarSign, FileText, Mail, LogOut, Pencil, ShoppingBag, Users, Download, MapPin, CalendarDays, BadgeCheck, Copy, Check, ExternalLink, BellRing, Gift, Package, Zap, Send, Target, Camera, ThumbsUp, ThumbsDown, BarChart3 } from 'lucide-react';
import AdminForm from '@/components/AdminForm';
import PostForm from '@/components/PostForm';
import MatchForm from '@/components/MatchForm';
import CertForm from '@/components/CertForm';
import BundleForm from '@/components/BundleForm';
import DropForm from '@/components/DropForm';
import AdminAnalytics from '@/components/AdminAnalytics';
import { formatPersonalization } from '@/lib/personalization';
import { getDictionary } from '@/lib/i18n/dictionaries';

export default function AdminPage() {
  const params = useParams();
  const lang = params.lang === 'en' ? 'en' : 'es';
  const router = useRouter();
  const dict = getDictionary(lang);
  const t = dict.admin;
  const tp = dict.adminPosts;
  const tm = dict.adminMatches;
  const tc = dict.adminCerts;
  const tg = dict.adminGiftCards;
  const tb = dict.adminBundles;
  const tz = dict.adminDrops;
  const tf = dict.adminFanPhotos;

  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [posts, setPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [leads, setLeads] = useState([]);
  const [matches, setMatches] = useState([]);
  const [certs, setCerts] = useState([]);
  const [restockAlerts, setRestockAlerts] = useState([]);
  const [giftCards, setGiftCards] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [editingBundle, setEditingBundle] = useState(null);
  const [drops, setDrops] = useState([]);
  const [editingDrop, setEditingDrop] = useState(null);
  const [fanPhotos, setFanPhotos] = useState([]);
  const [notifyingDrop, setNotifyingDrop] = useState(null);
  const [dropNotifyMsg, setDropNotifyMsg] = useState('');
  const [copiedCert, setCopiedCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editingMatch, setEditingMatch] = useState(null);
  const [cartItems, setCartItems] = useState(0);
  const [cartValue, setCartValue] = useState(0);

  const loadAll = useCallback(async () => {
    try {
      const [prodRes, postRes, msgRes, ordRes, leadRes, matchRes, certRes, restockRes, giftRes, bundleRes, dropRes, photoRes, cartRes] = await Promise.all([
        fetch('/api/products').then((r) => r.json()),
        fetch('/api/posts/manage').then((r) => r.json()),
        fetch('/api/messages').then((r) => r.json()),
        fetch('/api/orders').then((r) => r.json()).catch(() => []),
        fetch('/api/leads').then((r) => r.json()).catch(() => []),
        fetch('/api/matches').then((r) => r.json()).catch(() => []),
        fetch('/api/certificates/manage').then((r) => r.json()).catch(() => []),
        fetch('/api/restock').then((r) => r.json()).catch(() => []),
        fetch('/api/gift-cards/manage').then((r) => r.json()).catch(() => []),
        fetch('/api/bundles?all=true').then((r) => r.json()).catch(() => []),
        fetch('/api/drops').then((r) => r.json()).catch(() => []),
        fetch('/api/fan-photos/manage').then((r) => r.json()).catch(() => []),
        fetch('/api/cart?cartId=admin-preview').then((r) => r.json()).catch(() => ({ items: [] })),
      ]);
      setProducts(Array.isArray(prodRes) ? prodRes : []);
      setPosts(Array.isArray(postRes) ? postRes : []);
      setMessages(Array.isArray(msgRes) ? msgRes : []);
      setOrders(Array.isArray(ordRes) ? ordRes : []);
      setLeads(Array.isArray(leadRes) ? leadRes : []);
      setMatches(Array.isArray(matchRes) ? matchRes : []);
      setCerts(Array.isArray(certRes) ? certRes : []);
      setRestockAlerts(Array.isArray(restockRes) ? restockRes : []);
      setGiftCards(Array.isArray(giftRes) ? giftRes : []);
      setBundles(Array.isArray(bundleRes) ? bundleRes : []);
      setDrops(Array.isArray(dropRes) ? dropRes : []);
      setFanPhotos(Array.isArray(photoRes) ? photoRes : []);
      const items = cartRes?.items || [];
      setCartItems(items.reduce((s, i) => s + i.quantity, 0));
      setCartValue(items.reduce((s, i) => s + i.price * i.quantity, 0));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push(`/${lang}/admin/login`);
    router.refresh();
  };

  const handleProductSaved = (data, isEdit) => {
    if (isEdit) {
      setProducts((prev) => prev.map((p) => (p.id === data.id ? data : p)));
      setEditingProduct(null);
    } else {
      setProducts((prev) => [...prev, data]);
    }
  };

  const handleProductDelete = async (id) => {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handlePostSaved = (data, isEdit) => {
    if (isEdit) {
      setPosts((prev) => prev.map((p) => (p.id === data.id ? data : p)));
      setEditingPost(null);
    } else {
      setPosts((prev) => [data, ...prev]);
    }
  };

  const handleOrderStatus = async (id, status) => {
    const res = await fetch('/api/orders', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...updated } : o)));
    }
  };

  const handleOrderDelete = async (id) => {
    await fetch(`/api/orders?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const exportLeadsCsv = () => {
    const rows = [['email', 'source', 'lang', 'date'], ...leads.map((l) => [l.email, l.source, l.lang, new Date(l.createdAt).toISOString()])];
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nico-paz-leads.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePostDelete = async (id) => {
    await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleMatchSaved = (data, isEdit) => {
    if (isEdit) {
      setMatches((prev) => prev.map((m) => (m.id === data.id ? data : m)).sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff)));
      setEditingMatch(null);
    } else {
      setMatches((prev) => [...prev, data].sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff)));
    }
  };

  const handleMatchDelete = async (id) => {
    await fetch(`/api/matches/${id}`, { method: 'DELETE' });
    setMatches((prev) => prev.filter((m) => m.id !== id));
    if (editingMatch?.id === id) setEditingMatch(null);
  };

  const handleCertIssued = (cert) => {
    setCerts((prev) => [cert, ...prev]);
  };

  const handleCertStatus = async (id, status) => {
    const res = await fetch(`/api/certificates/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setCerts((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
    }
  };

  const handleCertDelete = async (id) => {
    await fetch(`/api/certificates/${id}`, { method: 'DELETE' });
    setCerts((prev) => prev.filter((c) => c.id !== id));
  };

  const handleGiftCardVoid = async (id, voided) => {
    const res = await fetch(`/api/gift-cards/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voided }),
    });
    if (res.ok) {
      setGiftCards((prev) => prev.map((g) => (g.id === id ? { ...g, voided, status: voided ? 'void' : 'active' } : g)));
    }
  };

  const handleGiftCardDelete = async (id) => {
    await fetch(`/api/gift-cards/${id}`, { method: 'DELETE' });
    setGiftCards((prev) => prev.filter((g) => g.id !== id));
  };

  const handleBundleSaved = (data, isEdit) => {
    if (isEdit) {
      setBundles((prev) => prev.map((b) => (b.id === data.id ? data : b)));
      setEditingBundle(null);
    } else {
      setBundles((prev) => [...prev, data]);
    }
  };

  const handleBundleDelete = async (id) => {
    await fetch(`/api/bundles/${id}`, { method: 'DELETE' });
    setBundles((prev) => prev.filter((b) => b.id !== id));
    if (editingBundle?.id === id) setEditingBundle(null);
  };

  const handleDropSaved = (data, isEdit) => {
    const sorted = (list) => [...list].sort((a, b) => new Date(a.releaseAt) - new Date(b.releaseAt));
    if (isEdit) {
      setDrops((prev) => sorted(prev.map((d) => (d.id === data.id ? data : d))));
      setEditingDrop(null);
    } else {
      setDrops((prev) => sorted([...prev, data]));
    }
  };

  const handleDropDelete = async (id) => {
    await fetch(`/api/drops/${id}`, { method: 'DELETE' });
    setDrops((prev) => prev.filter((d) => d.id !== id));
    if (editingDrop?.id === id) setEditingDrop(null);
  };

  const handlePhotoStatus = async (id, status) => {
    const res = await fetch(`/api/fan-photos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFanPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    }
  };

  const handlePhotoDelete = async (id) => {
    await fetch(`/api/fan-photos/${id}`, { method: 'DELETE' });
    setFanPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleResolveMatch = async (m) => {
    const input = window.prompt(tm.resolvePrompt, '1-0');
    if (!input) return;
    const parsed = input.match(/^\s*(\d{1,2})\s*[-–:]\s*(\d{1,2})\s*$/);
    if (!parsed) {
      window.alert(tm.resolveInvalid);
      return;
    }
    try {
      const res = await fetch('/api/predictions/resolve', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId: m.id, home: Number(parsed[1]), away: Number(parsed[2]) }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      window.alert(tm.resolved.replace('{exact}', data.exact).replace('{total}', data.total));
    } catch {
      window.alert(tm.resolveFailed);
    }
  };

  const handleDropNotify = async (id) => {
    setNotifyingDrop(id);
    setDropNotifyMsg('');
    try {
      const res = await fetch(`/api/drops/${id}/notify`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setDrops((prev) =>
          prev.map((d) => (d.id === id ? { ...d, waitlist: { ...d.waitlist, notified: d.waitlist.total } } : d))
        );
        setDropNotifyMsg(tz.notifySent.replace('{n}', data.sent));
      }
    } finally {
      setNotifyingDrop(null);
    }
  };

  const copyCertLink = async (cert) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/cert/${cert.code}`);
      setCopiedCert(cert.code);
      setTimeout(() => setCopiedCert(null), 2000);
    } catch {
      // Clipboard blocked — nothing to do.
    }
  };

  if (loading) {
    return (
      <div className="container-custom pt-40 pb-20 text-center">
        <p className="text-gray-500">{t.loading}</p>
      </div>
    );
  }

  const tabs = [
    { key: 'products', label: tp.tabs.products, icon: LayoutGrid },
    { key: 'matches', label: `${tp.tabs.matches} (${matches.length})`, icon: CalendarDays },
    { key: 'certs', label: `${tp.tabs.certificates} (${certs.length})`, icon: BadgeCheck },
    { key: 'giftcards', label: `${tp.tabs.giftCards} (${giftCards.length})`, icon: Gift },
    { key: 'bundles', label: `${tp.tabs.bundles} (${bundles.length})`, icon: Package },
    { key: 'drops', label: `${tp.tabs.drops} (${drops.length})`, icon: Zap },
    { key: 'fanphotos', label: `${tp.tabs.fanPhotos} (${fanPhotos.filter((p) => p.status === 'pending').length})`, icon: Camera },
    { key: 'analytics', label: tp.tabs.analytics, icon: BarChart3 },
    { key: 'posts', label: tp.tabs.posts, icon: FileText },
    { key: 'messages', label: `${tp.tabs.messages} (${messages.length})`, icon: Mail },
    { key: 'orders', label: `${tp.orders} (${orders.length})`, icon: ShoppingBag },
    { key: 'leads', label: `${tp.leads} (${leads.length})`, icon: Users },
  ];

  return (
    <section className="pt-36 pb-16">
      <div className="container-custom">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-10">
          <div>
            <h1 className="font-display text-5xl tracking-wide mb-1">{t.title}</h1>
            <p className="text-gray-500 text-sm uppercase tracking-wider">{t.sub}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href={`/${lang}`} className="text-sm font-medium text-gray-600 hover:text-celeste-dark transition-colors">
              {t.back}
            </Link>
            <button onClick={handleLogout} className="inline-flex items-center gap-2 text-sm font-bold border-2 border-black px-3 py-1.5 hover:bg-black hover:text-white transition-colors">
              <LogOut size={15} /> {tp.logout}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
          <div className="bg-black p-6 text-white">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs text-gray-400 uppercase tracking-wider">{t.totalProducts}</span>
              <Plus size={16} className="opacity-50" />
            </div>
            <div className="font-display text-4xl pt-1">{products.length}</div>
          </div>
          <div className="bg-black p-6 text-white">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs text-gray-400 uppercase tracking-wider">{tp.allPosts}</span>
              <FileText size={16} className="opacity-50" />
            </div>
            <div className="font-display text-4xl pt-1">{posts.length}</div>
          </div>
          <div className="bg-black p-6 text-white">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs text-gray-400 uppercase tracking-wider">{tp.messagesTitle}</span>
              <Mail size={16} className="opacity-50" />
            </div>
            <div className="font-display text-4xl pt-1">{messages.length}</div>
          </div>
          <div className="bg-black p-6 text-white">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs text-gray-400 uppercase tracking-wider">{tp.leads}</span>
              <Users size={16} className="opacity-50" />
            </div>
            <div className="font-display text-4xl pt-1">{leads.length}</div>
          </div>
          <div className="bg-celeste p-6 text-black border-2 border-black">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs uppercase tracking-wider font-bold">{t.cartValue}</span>
              <DollarSign size={16} className="opacity-50" />
            </div>
            <div className="font-display text-4xl pt-1">${cartValue.toFixed(2)}</div>
            <p className="text-[11px] uppercase tracking-wider mt-1">{t.cartItems}: {cartItems}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-10" role="tablist" aria-label="Admin">
          {tabs.map((item) => (
            <button
              key={item.key}
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 border-2 border-black font-display text-lg tracking-wide transition-colors ${
                tab === item.key ? 'bg-black text-white' : 'bg-white text-black hover:bg-celeste-light'
              }`}
            >
              <item.icon size={17} /> {item.label}
            </button>
          ))}
        </div>

        {tab === 'products' && (
          <div className="space-y-12">
            <AdminForm key={editingProduct?.id || 'new-product'} onSubmit={handleProductSaved} t={dict.adminForm} initial={editingProduct} />
            <div>
              <h2 className="font-display text-3xl tracking-wide mb-5">{t.catalog}</h2>
              {products.length === 0 ? (
                <p className="text-gray-500">{t.noProducts}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border-2 border-black">
                    <thead>
                      <tr className="border-b-2 border-black bg-celeste-light/40">
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{t.image}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{t.productTitle}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{t.category}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{t.price}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{t.stock}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id} className="border-b border-black/10 hover:bg-celeste-light/20 transition-colors">
                          <td className="py-3 px-4"><img src={p.image} alt={p.title} className="w-12 h-12 object-cover border border-black/20" /></td>
                          <td className="py-3 px-4 font-medium">{p.title}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{p.category}</td>
                          <td className="py-3 px-4 text-sm font-bold text-right">$ {Number(p.price).toFixed(2)}</td>
                          <td className="py-3 px-4 text-sm text-right">
                            {p.stock}
                            {p.stock === 0 && restockAlerts.filter((a) => a.productId === p.id).length > 0 && (
                              <span
                                className="ml-2 inline-flex items-center gap-1 border border-black bg-sol px-1.5 py-0.5 text-[10px] font-black"
                                title={tp.restockAlerts}
                              >
                                <BellRing size={10} /> {restockAlerts.filter((a) => a.productId === p.id).length}
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            <button onClick={() => setEditingProduct(p)} className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              <Pencil size={12} /> {t.edit}
                            </button>
                            <button onClick={() => handleProductDelete(p.id)} className="text-xs font-bold text-red-600 hover:text-red-800 underline decoration-red-200 underline-offset-2">{t.delete}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'matches' && (
          <div className="space-y-12">
            <MatchForm key={editingMatch?.id || 'new-match'} t={tm} initial={editingMatch} onSubmit={handleMatchSaved} />
            <div>
              <h2 className="font-display text-3xl tracking-wide mb-5">{tm.allMatches}</h2>
              {matches.length === 0 ? (
                <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tm.noMatches}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border-2 border-black">
                    <thead>
                      <tr className="border-b-2 border-black bg-celeste-light/40">
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tm.opponent}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tm.competition}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tm.date}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tm.venue}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tm.phase}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{tm.discount}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matches.map((m) => (
                        <tr key={m.id} className="border-b border-black/10 hover:bg-celeste-light/20 transition-colors">
                          <td className="py-3 px-4 font-medium">
                            {m.homeAway === 'away' ? '@ ' : ''}{m.opponent}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">{m.competition || '—'}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{new Date(m.kickoff).toLocaleString(lang === 'es' ? 'es-AR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{[m.venue, m.city].filter(Boolean).join(' · ') || '—'}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-black uppercase tracking-wider border border-black px-2 py-0.5 ${
                              m.phase === 'matchday' ? 'bg-sol' : m.phase === 'upcoming' ? 'bg-celeste' : 'bg-gray-200 text-gray-500'
                            }`}>
                              {tm.phases[m.phase] || m.phase}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-right font-bold">
                            {m.discountCode ? `${m.discountCode}${m.discountPercent ? ` · ${m.discountPercent}%` : ''}` : '—'}
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            <button onClick={() => handleResolveMatch(m)} className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              <Target size={12} /> {tm.resolve}
                            </button>
                            <button onClick={() => setEditingMatch(m)} className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              <Pencil size={12} /> {t.edit}
                            </button>
                            <button onClick={() => handleMatchDelete(m.id)} className="text-xs font-bold text-red-600 hover:text-red-800 underline decoration-red-200 underline-offset-2">{t.delete}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'certs' && (
          <div className="space-y-12">
            <CertForm t={tc} products={products} onSubmit={handleCertIssued} />
            <div>
              <h2 className="font-display text-3xl tracking-wide mb-5">{tc.all}</h2>
              {certs.length === 0 ? (
                <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tc.none}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border-2 border-black">
                    <thead>
                      <tr className="border-b-2 border-black bg-celeste-light/40">
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tc.code}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{t.productTitle}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tc.serial}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tc.event}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tc.status}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {certs.map((c) => (
                        <tr key={c.id} className="border-b border-black/10 hover:bg-celeste-light/20 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={`/api/certificates/qr/${encodeURIComponent(c.code)}`} alt={tc.qrAlt} className="w-10 h-10 border border-black/20 shrink-0" />
                              <span className="font-mono font-bold text-sm">{c.code}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm">{c.productTitle || c.productId}</td>
                          <td className="py-3 px-4 text-sm font-mono">{c.serial || '—'}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{c.event || '—'}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-black uppercase tracking-wider border border-black px-2 py-0.5 ${c.status === 'active' ? 'bg-green-500 text-white' : 'bg-red-100 text-red-700'}`}>
                              {c.status === 'active' ? tc.active : tc.revoked}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            <button onClick={() => copyCertLink(c)} className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              {copiedCert === c.code ? <Check size={12} /> : <Copy size={12} />} {copiedCert === c.code ? tc.copied : tc.copyLink}
                            </button>
                            <a href={`/cert/${c.code}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              <ExternalLink size={12} /> {tc.viewPage}
                            </a>
                            <button onClick={() => handleCertStatus(c.id, c.status === 'active' ? 'revoked' : 'active')} className="text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              {c.status === 'active' ? tc.revoke : tc.restore}
                            </button>
                            <button onClick={() => handleCertDelete(c.id)} className="text-xs font-bold text-red-600 hover:text-red-800 underline decoration-red-200 underline-offset-2">{t.delete}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'giftcards' && (
          <div>
            <h2 className="font-display text-3xl tracking-wide mb-5">{tg.all}</h2>
            {giftCards.length === 0 ? (
              <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tg.none}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border-2 border-black">
                  <thead>
                    <tr className="border-b-2 border-black bg-celeste-light/40">
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tg.code}</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{tg.amount}</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{tg.balance}</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tg.buyer}</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tg.recipient}</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tg.expires}</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tg.status}</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {giftCards.map((g) => (
                      <tr key={g.id} className="border-b border-black/10 hover:bg-celeste-light/20 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-sm">{g.code}</td>
                        <td className="py-3 px-4 text-sm text-right">${g.amount.toFixed(2)}</td>
                        <td className="py-3 px-4 text-sm text-right font-bold">${g.balance.toFixed(2)}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{g.buyerEmail || '—'}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{g.recipientEmail || '—'}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{g.expiresAt ? new Date(g.expiresAt).toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US') : '—'}</td>
                        <td className="py-3 px-4">
                          <span className={`text-[10px] font-black uppercase tracking-wider border border-black px-2 py-0.5 ${
                            g.status === 'active' ? 'bg-green-500 text-white' : g.status === 'void' ? 'bg-gray-300 text-gray-600' : 'bg-red-100 text-red-700'
                          }`}>
                            {tg.statuses[g.status] || g.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <button onClick={() => handleGiftCardVoid(g.id, !g.voided)} className="text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                            {g.voided ? tg.restore : tg.void}
                          </button>
                          <button onClick={() => handleGiftCardDelete(g.id)} className="text-xs font-bold text-red-600 hover:text-red-800 underline decoration-red-200 underline-offset-2">{t.delete}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'bundles' && (
          <div className="space-y-12">
            <BundleForm key={editingBundle?.id || 'new-bundle'} t={tb} products={products} initial={editingBundle} onSubmit={handleBundleSaved} />
            <div>
              <h2 className="font-display text-3xl tracking-wide mb-5">{tb.all}</h2>
              {bundles.length === 0 ? (
                <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tb.none}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border-2 border-black">
                    <thead>
                      <tr className="border-b-2 border-black bg-celeste-light/40">
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{t.productTitle}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tb.items}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{tb.discountLabel}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{tb.price}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tb.status}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bundles.map((b) => (
                        <tr key={b.id} className="border-b border-black/10 hover:bg-celeste-light/20 transition-colors">
                          <td className="py-3 px-4 font-medium">
                            {b.name?.[lang] || b.name?.en}
                            <span className="block text-[10px] text-gray-400 font-mono">/{b.slug}</span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">{b.items?.length || 0}</td>
                          <td className="py-3 px-4 text-sm text-right font-bold">−{b.discountPercent}%</td>
                          <td className="py-3 px-4 text-sm text-right">${Number(b.bundlePrice || 0).toFixed(2)}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-black uppercase tracking-wider border border-black px-2 py-0.5 ${b.active ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                              {b.active ? tb.active : tb.inactive}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            <a href={`/${lang}/bundle/${b.slug}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              <ExternalLink size={12} /> {tc.viewPage}
                            </a>
                            <button onClick={() => setEditingBundle(b)} className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              <Pencil size={12} /> {t.edit}
                            </button>
                            <button onClick={() => handleBundleDelete(b.id)} className="text-xs font-bold text-red-600 hover:text-red-800 underline decoration-red-200 underline-offset-2">{t.delete}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'drops' && (
          <div className="space-y-12">
            <DropForm key={editingDrop?.id || 'new-drop'} t={tz} products={products} initial={editingDrop} onSubmit={handleDropSaved} />
            <div>
              <h2 className="font-display text-3xl tracking-wide mb-2">{tz.all}</h2>
              {dropNotifyMsg && <p className="mb-4 inline-block border-2 border-black bg-black text-white px-3 py-2 text-sm font-bold">{dropNotifyMsg}</p>}
              {drops.length === 0 ? (
                <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tz.none}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border-2 border-black">
                    <thead>
                      <tr className="border-b-2 border-black bg-celeste-light/40">
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{t.productTitle}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tz.releaseAt}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tz.phase}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{tz.waitlist}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {drops.map((d) => (
                        <tr key={d.id} className="border-b border-black/10 hover:bg-celeste-light/20 transition-colors">
                          <td className="py-3 px-4 font-medium">
                            {d.product?.title || d.productId}
                            {d.note && <span className="block text-[11px] text-gray-400">{d.note}</span>}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">{new Date(d.releaseAt).toLocaleString(lang === 'es' ? 'es-AR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-black uppercase tracking-wider border border-black px-2 py-0.5 ${
                              d.phase === 'live' ? 'bg-sol' : d.phase === 'scheduled' ? 'bg-celeste' : 'bg-gray-200 text-gray-500'
                            }`}>
                              {tz.phases[d.phase] || d.phase}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-right font-bold">
                            {d.waitlist.notified}/{d.waitlist.total}
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            <button
                              onClick={() => handleDropNotify(d.id)}
                              disabled={notifyingDrop === d.id || d.waitlist.total === 0 || d.waitlist.notified >= d.waitlist.total}
                              className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3 disabled:opacity-40 disabled:no-underline"
                            >
                              <Send size={12} /> {notifyingDrop === d.id ? tz.notifying : tz.notify}
                            </button>
                            <button onClick={() => setEditingDrop(d)} className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              <Pencil size={12} /> {t.edit}
                            </button>
                            <button onClick={() => handleDropDelete(d.id)} className="text-xs font-bold text-red-600 hover:text-red-800 underline decoration-red-200 underline-offset-2">{t.delete}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'fanphotos' && (
          <div className="space-y-12">
            {(() => {
              const pending = fanPhotos.filter((p) => p.status === 'pending');
              return (
                <div>
                  <h2 className="font-display text-3xl tracking-wide mb-5">
                    {tf.pending} {pending.length > 0 && <span className="text-celeste-dark">({pending.length})</span>}
                  </h2>
                  {pending.length === 0 ? (
                    <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tf.nonePending}</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                      {pending.map((p) => (
                        <div key={p.id} className="border-2 border-black bg-white overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.url} alt={p.fanName || tf.pendingBadge} className="w-full aspect-square object-cover" />
                          <div className="p-3">
                            <p className="text-xs font-black truncate">{p.fanName}</p>
                            {p.city && <p className="text-[10px] text-gray-500 truncate">{p.city}</p>}
                            <div className="mt-2 flex gap-2">
                              <button onClick={() => handlePhotoStatus(p.id, 'approved')} className="flex-1 inline-flex items-center justify-center gap-1 border-2 border-black bg-green-500 text-white px-2 py-1.5 text-[10px] font-black uppercase tracking-wider hover:bg-green-600 transition-colors">
                                <ThumbsUp size={11} /> {tf.approve}
                              </button>
                              <button onClick={() => handlePhotoStatus(p.id, 'rejected')} className="flex-1 inline-flex items-center justify-center gap-1 border-2 border-black bg-white px-2 py-1.5 text-[10px] font-black uppercase tracking-wider hover:bg-red-50 transition-colors">
                                <ThumbsDown size={11} /> {tf.reject}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div>
              <h2 className="font-display text-3xl tracking-wide mb-5">{tf.all}</h2>
              {fanPhotos.length === 0 ? (
                <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tf.none}</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                  {fanPhotos.map((p) => (
                    <div key={p.id} className="border-2 border-black/60 bg-white overflow-hidden relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={p.fanName || tf.all} className="w-full aspect-square object-cover" />
                      <span className={`absolute top-1 left-1 text-[8px] font-black uppercase tracking-wider border border-black px-1 py-0.5 ${
                        p.status === 'approved' ? 'bg-green-500 text-white' : p.status === 'rejected' ? 'bg-red-200 text-red-800' : 'bg-sol'
                      }`}>
                        {p.status === 'approved' ? tf.approvedBadge : p.status === 'rejected' ? tf.rejectedBadge : tf.pendingBadge}
                      </span>
                      <div className="p-1.5 flex justify-between items-center gap-1">
                        <span className="text-[9px] font-bold truncate">{p.fanName}</span>
                        <button onClick={() => handlePhotoDelete(p.id)} className="text-[9px] font-bold text-red-600 hover:text-red-800 underline shrink-0">{t.delete}</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'analytics' && <AdminAnalytics lang={lang} t={dict.adminAnalytics} />}

        {tab === 'posts' && (
          <div className="space-y-12">
            <PostForm key={editingPost?.id || 'new-post'} t={tp} initial={editingPost} onSubmit={handlePostSaved} />
            <div>
              <h2 className="font-display text-3xl tracking-wide mb-5">{tp.allPosts}</h2>
              {posts.length === 0 ? (
                <p className="text-gray-500">{tp.noPosts}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border-2 border-black">
                    <thead>
                      <tr className="border-b-2 border-black bg-celeste-light/40">
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{t.productTitle}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{t.category}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tp.date}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tp.status}</th>
                        <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600 text-right">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {posts.map((p) => (
                        <tr key={p.id} className="border-b border-black/10 hover:bg-celeste-light/20 transition-colors">
                          <td className="py-3 px-4 font-medium">{p.title?.[lang] || p.title?.en}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{p.category}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{p.publishedAt}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-black uppercase tracking-wider border border-black px-2 py-0.5 ${p.status === 'draft' ? 'bg-gray-200' : 'bg-celeste'}`}>
                              {p.status === 'draft' ? tp.draft : new Date(p.publishedAt) > new Date() ? tp.scheduled : tp.published}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            <button onClick={() => setEditingPost(p)} className="inline-flex items-center gap-1 text-xs font-bold text-black/60 hover:text-celeste-dark underline decoration-gray-300 underline-offset-2 mr-3">
                              <Pencil size={12} /> {t.edit}
                            </button>
                            <button onClick={() => handlePostDelete(p.id)} className="text-xs font-bold text-red-600 hover:text-red-800 underline decoration-red-200 underline-offset-2">{t.delete}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div>
            <h2 className="font-display text-3xl tracking-wide mb-5">{tp.orders}</h2>
            {orders.length === 0 ? (
              <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tp.noOrders}</p>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => (
                  <article key={o.id} className="border-2 border-black bg-white p-5 card-hover">
                    <div className="flex flex-wrap justify-between gap-3 mb-3">
                      <div>
                        <p className="font-bold">{tp.orderCustomer}: {o.customer?.name || '-'} · {o.customer?.email || ''}</p>
                        {o.customer?.location && (
                          <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-celeste-dark">
                            <MapPin size={14} />
                            {Number(o.customer.location.lat).toFixed(5)}, {Number(o.customer.location.lng).toFixed(5)}
                            {o.customer.location.accuracy ? ` (±${Math.round(o.customer.location.accuracy)}m)` : ''}
                            {' · '}
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${o.customer.location.lat},${o.customer.location.lng}`}
                              target="_blank"
                              rel="noopener"
                              className="underline underline-offset-4 hover:text-black"
                            >
                              {tp.viewOnMap}
                            </a>
                          </p>
                        )}
                        <p className="text-xs text-gray-400">{tp.orderDate}: {new Date(o.createdAt).toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')} · #{o.id.slice(0, 8)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="text-[11px] font-black uppercase tracking-wider text-gray-500" htmlFor={`os-${o.id}`}>{tp.orderStatus}</label>
                        <select
                          id={`os-${o.id}`}
                          value={o.status || 'pending'}
                          onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                          className="border-2 border-black px-2 py-1 text-sm font-bold bg-white"
                        >
                          {Object.entries(tp.statuses).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                          ))}
                        </select>
                        <button onClick={() => handleOrderDelete(o.id)} className="text-xs font-bold text-red-600 hover:text-red-800 underline decoration-red-200 underline-offset-2">{t.delete}</button>
                      </div>
                    </div>
                    <ul className="text-sm text-gray-700 space-y-1 mb-3">
                      {(o.items || []).map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-4">
                          <span>
                            {item.title}
                            {item.personalization && (
                              <span className="font-black tracking-widest text-celeste-dark uppercase"> · {formatPersonalization(item.personalization)}</span>
                            )}
                            {' × '}{item.quantity}
                          </span>
                          <span className="font-semibold">${(Number(item.price) * item.quantity).toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-right font-black">{tp.orderTotal}: ${Number(o.total).toFixed(2)}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'leads' && (
          <div>
            <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
              <h2 className="font-display text-3xl tracking-wide">{tp.leadsTitle}</h2>
              {leads.length > 0 && (
                <button onClick={exportLeadsCsv} className="inline-flex items-center gap-2 btn-primary">
                  <Download size={16} /> {tp.exportCsv}
                </button>
              )}
            </div>
            {leads.length === 0 ? (
              <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tp.noLeads}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border-2 border-black">
                  <thead>
                    <tr className="border-b-2 border-black bg-celeste-light/40">
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tp.leadEmail}</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tp.leadSource}</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">Lang</th>
                      <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-600">{tp.leadDate}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((l) => (
                      <tr key={l.id} className="border-b border-black/10 hover:bg-celeste-light/20">
                        <td className="py-3 px-4 font-medium">{l.email}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{l.source}</td>
                        <td className="py-3 px-4 text-sm uppercase text-gray-600">{l.lang}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{new Date(l.createdAt).toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'messages' && (
          <div>
            <h2 className="font-display text-3xl tracking-wide mb-5">{tp.messagesTitle}</h2>
            {messages.length === 0 ? (
              <p className="text-gray-500 border-2 border-dashed border-black/30 p-8 text-center">{tp.noMessages}</p>
            ) : (
              <div className="space-y-4">
                {messages.map((m) => (
                  <article key={m.id} className="border-2 border-black bg-white p-5 card-hover">
                    <div className="flex flex-wrap justify-between gap-2 mb-2">
                      <p className="font-bold">{m.subject}</p>
                      <p className="text-xs text-gray-400">{tp.received}: {new Date(m.createdAt).toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')}</p>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">{tp.messageFrom}: {m.name} · {m.email}</p>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{m.message}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
