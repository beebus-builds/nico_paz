'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff } from 'lucide-react';
import SunOfMayo from '@/components/SunOfMayo';
import { getDictionary } from '@/lib/i18n/dictionaries';

export default function AdminLoginPage() {
  const params = useParams();
  const lang = params.lang === 'en' ? 'en' : 'es';
  const t = getDictionary(lang).adminPosts;
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) throw new Error('login failed');
      router.push(`/${lang}/admin`);
      router.refresh();
    } catch {
      setError(t.loginFailed);
      setLoading(false);
    }
  };

  return (
    <section className="pt-40 pb-24 bg-[#f5f8fb]">
      <div className="container-custom max-w-md">
        <div className="border-2 border-black bg-white shadow-[8px_8px_0_#75aadb] p-8 text-center">
          <SunOfMayo className="h-16 w-16 mx-auto mb-4" />
          <h1 className="font-display text-4xl tracking-wide mb-2">{t.loginTitle}</h1>
          <p className="text-sm text-gray-500 mb-6">{t.loginText}</p>
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1" htmlFor="admin-password">
                {t.password}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                  className="input-field pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t.hidePassword : t.showPassword}
                  title={showPassword ? t.hidePassword : t.showPassword}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
            {error && <p className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 px-4 py-3">{error}</p>}
            <button type="submit" disabled={loading} className="w-full btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-60">
              <Lock size={16} /> {t.loginButton}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
