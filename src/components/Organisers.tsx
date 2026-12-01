import React, { useCallback, useEffect, useState } from 'react';
import { formatUk } from '../../shared/time';

interface Application {
  id: string;
  email: string;
  plan: string;
  consultation_slot: string;
  created_at: string;
  profile: {
    name: string; age: number; gender: string; city: string; country: string;
    sect: string; religiosity: string; maritalStatus: string; bio: string;
    preferences: { ageRange: { min: number; max: number }; sect: string[]; religiosity: string[]; maritalStatus: string[] };
  };
}

const KEY = 'zc-admin-token';

const Organisers: React.FC = () => {
  const [token, setToken] = useState(() => { try { return sessionStorage.getItem(KEY) ?? ''; } catch { return ''; } });
  const [input, setInput] = useState('');
  const [apps, setApps] = useState<Application[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPast, setShowPast] = useState(false);

  const load = useCallback(async (t: string) => {
    setError(null);
    const r = await fetch('/api/admin/applications', { headers: { authorization: `Bearer ${t}` } });
    if (r.status === 401) { setError('That token was not accepted.'); setToken(''); try { sessionStorage.removeItem(KEY); } catch {} return; }
    if (!r.ok) { setError('Could not load applications.'); return; }
    setApps((await r.json()).applications);
    try { sessionStorage.setItem(KEY, t); } catch {}
  }, []);

  useEffect(() => { if (token) load(token); }, [token, load]);

  const remove = async (a: Application) => {
    if (!confirm(`Permanently delete ${a.profile.name}'s application? This cannot be undone.`)) return;
    const r = await fetch(`/api/admin/applications/${a.id}`, { method: 'DELETE', headers: { authorization: `Bearer ${token}` } });
    if (r.ok) setApps(prev => prev?.filter(x => x.id !== a.id) ?? null);
    else setError('Delete failed.');
  };

  if (!token) {
    return (
      <form className="max-w-sm mx-auto bg-white border border-stone-200 rounded-2xl p-6 space-y-4"
        onSubmit={e => { e.preventDefault(); setToken(input.trim()); }}>
        <h1 className="text-xl font-bold text-emerald-950">Organiser sign-in</h1>
        <label className="block text-sm font-semibold text-stone-600">Admin token
          <input type="password" value={input} onChange={e => setInput(e.target.value)} autoComplete="current-password"
            className="mt-1 w-full p-2.5 border border-stone-300 rounded-xl" />
        </label>
        {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
        <button className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl">Sign in</button>
      </form>
    );
  }

  const now = new Date().toISOString();
  const shown = (apps ?? []).filter(a => showPast || a.consultation_slot >= now);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-emerald-950">Applications {apps && <span className="text-stone-400 font-medium">({shown.length})</span>}</h1>
        <div className="flex gap-2 items-center text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={showPast} onChange={e => setShowPast(e.target.checked)} /> Show past consultations</label>
          <button onClick={() => load(token)} className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white">Refresh</button>
          <button onClick={() => { setToken(''); setApps(null); try { sessionStorage.removeItem(KEY); } catch {} }} className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white">Sign out</button>
        </div>
      </div>
      {error && <p role="alert" className="text-red-700 mb-4">{error}</p>}
      {apps && shown.length === 0 && <p className="text-stone-500">No upcoming consultations.</p>}
      <div className="space-y-4">
        {shown.map(a => (
          <section key={a.id} className="bg-white border border-stone-200 rounded-2xl p-5">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-stone-900">{a.profile.name}, {a.profile.age} <span className="text-stone-500 font-medium">· {a.profile.gender}</span></h2>
                <p className="text-sm text-stone-600">{a.profile.city}, {a.profile.country} · <a className="text-emerald-700 underline" href={`mailto:${a.email}`}>{a.email}</a></p>
              </div>
              <div className="text-right text-sm">
                <p className="font-semibold text-emerald-900">{formatUk(a.consultation_slot)}</p>
                <p className="text-stone-500">{a.plan} plan</p>
              </div>
            </div>
            <p className="text-sm mt-3"><strong>Faith:</strong> {a.profile.sect}, {a.profile.religiosity} · <strong>Status:</strong> {a.profile.maritalStatus}</p>
            <p className="text-sm text-stone-700 mt-2">{a.profile.bio}</p>
            <p className="text-sm mt-2 text-stone-600"><strong>Looking for:</strong> age {a.profile.preferences.ageRange.min}–{a.profile.preferences.ageRange.max}; {a.profile.preferences.sect.join(', ') || 'any sect'}; {a.profile.preferences.religiosity.join(', ') || 'any practice'}; {a.profile.preferences.maritalStatus.join(', ') || 'any status'}</p>
            <div className="mt-3 flex justify-between items-center text-xs text-stone-400">
              <span>Applied {new Date(a.created_at).toLocaleDateString('en-GB')}</span>
              <button onClick={() => remove(a)} className="text-red-700 hover:underline">Delete application</button>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default Organisers;
