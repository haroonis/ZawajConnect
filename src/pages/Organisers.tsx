import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FAMILY_LABELS, FamilyInvolvement, STATUSES, STATUS_LABELS, Status } from '../../shared/plans';
import { formatUk } from '../../shared/time';
import { Logo } from '../components/Layout';

interface Application {
  id: string; email: string; plan: string; consultation_slot: string; created_at: string; status: Status; notes: string;
  profile: {
    name: string; age: number; gender: string; phone?: string | null; city: string; country: string; family?: FamilyInvolvement;
    sect: string; sectOther?: string | null; religiosity: string; maritalStatus: string; maritalOther?: string | null; bio: string;
    preferences: { ageRange: { min: number; max: number }; sect: string[]; religiosity: string[]; maritalStatus: string[] };
  };
}

const KEY = 'zc-admin-token';
const read = () => { try { return sessionStorage.getItem(KEY) ?? ''; } catch { return ''; } };
const write = (t: string) => { try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch { /* ignore */ } };
type View = 'upcoming' | Status | 'all';

const Organisers: React.FC = () => {
  const [token, setToken] = useState(read);
  const [input, setInput] = useState('');
  const [apps, setApps] = useState<Application[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>('upcoming');
  const [q, setQ] = useState('');

  const api = useCallback((path: string, init: RequestInit = {}) =>
    fetch(`/api/admin/${path}`, { ...init, headers: { ...(init.headers || {}), authorization: `Bearer ${token}`, 'content-type': 'application/json' } }), [token]);

  const load = useCallback(async () => {
    setError(null);
    const r = await api('applications');
    if (r.status === 401) { setError('That token was not accepted.'); setToken(''); write(''); return; }
    if (!r.ok) { setError('Could not load applications.'); return; }
    setApps((await r.json()).applications);
    write(token);
  }, [api, token]);
  useEffect(() => { if (token) load(); }, [token, load]);

  const patch = async (id: string, change: Partial<Pick<Application, 'status' | 'notes'>>) => {
    setApps((prev) => prev?.map((a) => (a.id === id ? { ...a, ...change } : a)) ?? null);
    const r = await api(`applications/${id}`, { method: 'PATCH', body: JSON.stringify(change) });
    if (!r.ok) setError('Could not save that change. Please refresh.');
  };
  const remove = async (a: Application) => {
    const r = await api(`applications/${a.id}`, { method: 'DELETE' });
    if (r.ok) setApps((prev) => prev?.filter((x) => x.id !== a.id) ?? null); else setError('Delete failed.');
  };

  const now = new Date().toISOString();
  const counts = useMemo(() => {
    const c: Record<string, number> = { upcoming: 0, all: apps?.length ?? 0 };
    for (const a of apps ?? []) { c[a.status] = (c[a.status] ?? 0) + 1; if (a.consultation_slot >= now && a.status === 'new') c.upcoming++; }
    return c;
  }, [apps, now]);
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (apps ?? [])
      .filter((a) => (view === 'all' ? true : view === 'upcoming' ? a.consultation_slot >= now && a.status === 'new' : a.status === view))
      .filter((a) => !term || `${a.profile.name} ${a.email} ${a.profile.city}`.toLowerCase().includes(term))
      .sort((x, y) => (view === 'upcoming' ? x.consultation_slot.localeCompare(y.consultation_slot) : y.created_at.localeCompare(x.created_at)));
  }, [apps, view, q, now]);

  if (!token) {
    return (
      <>
        <header className="px-6 py-5 border-b border-line"><Logo size="sm" /></header>
        <form className="max-w-[380px] mx-auto px-6 py-16 space-y-5" onSubmit={(e) => { e.preventDefault(); setToken(input.trim()); }}>
          <h1 className="text-[36px]">Organiser sign-in</h1>
          <div><label className="label" htmlFor="tok">Admin token</label>
            <input id="tok" type="password" className="field" value={input} onChange={(e) => setInput(e.target.value)} autoComplete="current-password" /></div>
          {error && <p role="alert" className="text-danger text-[15px]">{error}</p>}
          <button className="btn w-full">Sign in</button>
        </form>
      </>
    );
  }

  const tabs: [View, string][] = [['upcoming', 'Awaiting consultation'], ...STATUSES.map((s) => [s, STATUS_LABELS[s]] as [View, string]), ['all', 'All']];
  return (
    <>
      <header className="px-6 py-5 border-b border-line flex justify-between items-center gap-4">
        <Logo size="sm" />
        <div className="flex gap-4 text-[14px]">
          <button className="btn-quiet text-[14px]" onClick={load}>Refresh</button>
          <button className="btn-quiet text-[14px]" onClick={() => { setToken(''); setApps(null); write(''); }}>Sign out</button>
        </div>
      </header>
      <main className="max-w-[1000px] mx-auto px-6 py-10">
        <h1 className="text-[40px] mb-6">Applications</h1>
        <div className="flex flex-wrap gap-2 mb-5" role="tablist">
          {tabs.map(([v, l]) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
              className={`px-3.5 py-2 text-[14px] border rounded-[2px] cursor-pointer ${view === v ? 'bg-deep text-on-deep border-deep' : 'border-line hover:border-soft'}`}>
              {l} <span className="opacity-70">{counts[v] ?? 0}</span>
            </button>
          ))}
        </div>
        <input className="field mb-6" placeholder="Search by name, email or town" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        {error && <p role="alert" className="text-danger mb-4">{error}</p>}
        {apps && shown.length === 0 && <p className="text-soft py-10 text-center">{view === 'upcoming' ? 'No consultations waiting. New applications will appear here.' : 'Nothing here yet.'}</p>}
        <div className="space-y-5">{shown.map((a) => <Card key={a.id} a={a} past={a.consultation_slot < now} patch={patch} remove={remove} />)}</div>
      </main>
    </>
  );
};

const uk = (s: string) => s.replace(/Practicing/g, 'Practising').replace(/practicing/g, 'practising');

const Card: React.FC<{ a: Application; past: boolean; patch: (id: string, c: Partial<Pick<Application, 'status' | 'notes'>>) => void; remove: (a: Application) => void }> = ({ a, past, patch, remove }) => {
  const [notes, setNotes] = useState(a.notes);
  const [confirming, setConfirming] = useState(false);
  const p = a.profile;
  return (
    <article className="bg-card border border-line p-6">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h2 className="text-[28px]">{p.name}, {p.age} <span className="text-soft text-[20px]">· {p.gender === 'Female' ? 'Woman' : 'Man'}</span></h2>
          <p className="text-[15px] text-soft">{p.city}, {p.country}</p>
          <p className="text-[15px] mt-1 flex flex-wrap gap-x-4">
            <a className="link" href={`mailto:${a.email}`}>{a.email}</a>{p.phone && <a className="link" href={`tel:${p.phone.replace(/\s/g, '')}`}>{p.phone}</a>}
          </p>
        </div>
        <div className="text-right">
          <p className={`font-display text-[22px] leading-tight ${past ? 'text-soft' : ''}`}>{formatUk(a.consultation_slot)}</p>
          <p className="text-soft text-[14px]">{a.plan} · applied {new Date(a.created_at).toLocaleDateString('en-GB')}</p>
        </div>
      </div>
      <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-[15px] mt-4 border-t border-line pt-4">
        <div><dt className="inline text-soft">Faith: </dt><dd className="inline">{p.sect === 'Other' && p.sectOther ? `Other: ${p.sectOther}` : p.sect}, {uk(p.religiosity).toLowerCase()}</dd></div>
        <div><dt className="inline text-soft">Marital status: </dt><dd className="inline">{p.maritalStatus === 'Single' ? 'Never married' : p.maritalStatus === 'Other' && p.maritalOther ? `Other: ${p.maritalOther}` : p.maritalStatus}</dd></div>
        <div><dt className="inline text-soft">Family involved: </dt><dd className="inline">{p.family ? FAMILY_LABELS[p.family] : 'Not stated'}</dd></div>
        <div><dt className="inline text-soft">Looking for: </dt><dd className="inline">aged {p.preferences.ageRange.min}–{p.preferences.ageRange.max}; {p.preferences.sect.join(', ')}; {uk(p.preferences.religiosity.join(', ')).toLowerCase()}</dd></div>
      </dl>
      <p className="text-[16px] mt-3 whitespace-pre-line">{p.bio}</p>
      <div className="grid sm:grid-cols-[200px_1fr] gap-4 mt-5 border-t border-line pt-4">
        <div><label className="label text-[14px]" htmlFor={`s-${a.id}`}>Status</label>
          <select id={`s-${a.id}`} className="field py-2.5" value={a.status} onChange={(e) => patch(a.id, { status: e.target.value as Status })}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select></div>
        <div><label className="label text-[14px]" htmlFor={`n-${a.id}`}>Private notes <span className="text-soft">(saved when you click away)</span></label>
          <textarea id={`n-${a.id}`} className="field min-h-[80px] text-[15px]" value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== a.notes && patch(a.id, { notes })} /></div>
      </div>
      <div className="text-right mt-3 text-[14px]">
        {confirming ? (
          <span className="inline-flex gap-4 items-center">Permanently delete this application?
            <button className="text-danger underline cursor-pointer" onClick={() => remove(a)}>Delete</button>
            <button className="btn-quiet text-[14px]" onClick={() => setConfirming(false)}>Cancel</button></span>
        ) : <button className="text-danger hover:underline cursor-pointer" onClick={() => setConfirming(true)}>Delete application</button>}
      </div>
    </article>
  );
};

export default Organisers;
