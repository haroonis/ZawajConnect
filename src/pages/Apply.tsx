import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CONSULTATION_TIMES, FAMILY_LABELS, FAMILY_OPTIONS, FamilyInvolvement, PLANS } from '../../shared/plans';
import { formatUk, ukDateTimeToUtc } from '../../shared/time';
import { Logo } from '../components/Layout';
import { Ornament } from '../components/Art';
import { go } from '../router';
import { SITE } from '../site';

// ---------------------------------------------------------------- data
const SECTS = ['Sunni', 'Shia', 'Other'] as const;
const PRACTICE: [string, string][] = [
  ['Very Practicing', 'Prayer, modest dress and Islamic learning are central to daily life.'],
  ['Practicing', 'I pray regularly and try to live by my faith.'],
  ['Somewhat Practicing', 'Faith matters to me, and I am growing in practice.'],
  ['Not Practicing', 'I am not currently practising, but faith is part of who I am.'],
];
const PRACTICE_LABEL: Record<string, string> = {
  'Very Practicing': 'Very practising', Practicing: 'Practising', 'Somewhat Practicing': 'Somewhat practising', 'Not Practicing': 'Not currently practising',
};
const MARITAL: [string, string][] = [['Single', 'Never married'], ['Married', 'Married'], ['Divorced', 'Divorced'], ['Widowed', 'Widowed'], ['Other', 'Other']];
const MARITAL_LABEL = Object.fromEntries(MARITAL);

export interface Draft {
  name: string; gender: '' | 'Male' | 'Female'; age: string; city: string; country: string; maritalStatus: string; maritalOther: string;
  sect: string; sectOther: string; religiosity: string; family: '' | FamilyInvolvement; bio: string;
  prefMin: string; prefMax: string; prefSect: string[]; prefReligiosity: string[]; prefMarital: string[];
  plan: string; slot: string; email: string; phone: string; password: string; confirm: string; adult: boolean; consent: boolean;
}
const EMPTY: Draft = {
  name: '', gender: '', age: '', city: '', country: 'United Kingdom', maritalStatus: '', maritalOther: '', sect: '', sectOther: '', religiosity: '', family: '', bio: '',
  prefMin: '', prefMax: '', prefSect: [], prefReligiosity: [], prefMarital: [],
  plan: 'Comprehensive', slot: '', email: '', phone: '', password: '', confirm: '', adult: false, consent: false,
};
const DRAFT_KEY = 'zc-application-draft';
const DONE_KEY = 'zc-application-done';
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const OTHER_MAX = 10;
const otherError = (v: string) => (!v.trim() ? 'Please describe it in a few words.' : words(v) > OTHER_MAX ? `Please use ${OTHER_MAX} words or fewer.` : null);
const withOther = (v: string, other: string, label = v) => (v === 'Other' && other.trim() ? `Other: ${other.trim()}` : label);

function loadDraft(): Draft {
  try { const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); if (d) return { ...EMPTY, ...d.draft, password: '', confirm: '' }; } catch { /* none */ }
  return EMPTY;
}
function loadStep(): number {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')?.step ?? 0; } catch { return 0; }
}

// ---------------------------------------------------------------- small controls
const Choice: React.FC<{ on: boolean; onClick: () => void; title: string; note?: string; multi?: boolean }> = ({ on, onClick, title, note, multi }) => (
  <button type="button" role={multi ? undefined : 'radio'} aria-checked={multi ? undefined : on} aria-pressed={multi ? on : undefined} className="choice" onClick={onClick}>
    <span className={`flex-none mt-1 w-5 h-5 border border-soft ${multi ? 'rounded-[3px] grid place-items-center' : 'rounded-full'} ${on ? (multi ? 'bg-deep border-deep text-on-deep' : 'border-[6px] border-deep') : ''}`}>
      {multi && on && <svg viewBox="0 0 12 12" className="w-3 h-3"><path d="M2 6.5l2.5 2.5L10 3.5" stroke="currentColor" strokeWidth="1.8" fill="none" /></svg>}
    </span>
    <span><span className="block font-normal text-[17px]">{title}</span>{note && <span className="block text-soft text-[15px] leading-snug mt-0.5">{note}</span>}</span>
  </button>
);
const OtherField: React.FC<{ id: string; label: string; value: string; onChange: (v: string) => void }> = ({ id, label, value, onChange }) => (
  <div className="mt-1">
    <label className="label" htmlFor={id}>{label}</label>
    <input id={id} className="field" value={value} maxLength={120} autoFocus onChange={(e) => onChange(e.target.value)} />
    <p className={`text-[14px] mt-1.5 ${words(value) > OTHER_MAX ? 'text-danger' : 'text-soft'}`}>{words(value)} of {OTHER_MAX} words</p>
  </div>
);
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

// ---------------------------------------------------------------- calendar
const Calendar: React.FC<{ value: string; onChange: (iso: string) => void }> = ({ value, onChange }) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [month, setMonth] = useState(() => (value ? new Date(value) : today));
  const [day, setDay] = useState<Date | null>(() => (value ? new Date(new Date(value).setHours(0, 0, 0, 0)) : null));
  const [booked, setBooked] = useState<Set<string>>(new Set());
  useEffect(() => { fetch('/api/slots').then((r) => (r.ok ? r.json() : { slots: [] })).then((d) => setBooked(new Set(d.slots))).catch(() => {}); }, []);
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday first
  const max = today.getTime() + 170 * 86400000;
  const slots = useMemo(() => {
    if (!day) return [];
    const earliest = Date.now() + 3600000;
    return CONSULTATION_TIMES.map((t) => ({ t, iso: ukDateTimeToUtc(day.getFullYear(), day.getMonth(), day.getDate(), t).toISOString() }))
      .filter((s) => new Date(s.iso).getTime() >= earliest && !booked.has(s.iso));
  }, [day, booked]);
  const canPrev = month.getFullYear() > today.getFullYear() || month.getMonth() > today.getMonth();
  return (
    <div className="bg-card border border-line p-5 sm:p-6">
      <div className="flex justify-between items-center mb-4">
        <button type="button" className="btn-quiet disabled:opacity-30" disabled={!canPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Previous month">←</button>
        <span className="font-display text-[24px]">{month.toLocaleString('en-GB', { month: 'long', year: 'numeric' })}</span>
        <button type="button" className="btn-quiet" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Next month">→</button>
      </div>
      <div className="grid grid-cols-7 text-center text-[13px] text-soft mb-2">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = new Date(month.getFullYear(), month.getMonth(), i + 1);
          const off = d < today || d.getTime() > max;
          const on = day?.getTime() === d.getTime();
          return (
            <button key={i} type="button" disabled={off} onClick={() => setDay(d)} aria-pressed={on}
              className={`h-10 rounded-full text-[16px] ${off ? 'text-line cursor-default' : on ? 'bg-deep text-on-deep' : 'hover:bg-paper2 cursor-pointer'}`}>{i + 1}</button>
          );
        })}
      </div>
      {day && (
        <div className="border-t border-line mt-5 pt-5">
          <p className="text-[15px] mb-3">{day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} <span className="text-soft">· UK time</span></p>
          {slots.length === 0 ? <p className="text-soft text-[15px]">No times left on this day. Please choose another.</p> : (
            <div className="flex flex-wrap gap-2">
              {slots.map((s) => (
                <button key={s.iso} type="button" aria-pressed={value === s.iso} onClick={() => onChange(s.iso)}
                  className={`px-5 py-2.5 border rounded-[2px] text-[16px] cursor-pointer ${value === s.iso ? 'bg-deep text-on-deep border-deep' : 'border-line hover:border-soft'}`}>{s.t}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- steps
type StepDef = { id: string; stage: string; title: (d: Draft) => string; sub?: string; check: (d: Draft) => string | null; body: (d: Draft, set: (p: Partial<Draft>) => void, extra: Extra) => React.ReactNode };
type Extra = { aiBio: boolean };
const STAGES = ['About you', 'Your faith', 'Your family', 'In your own words', 'What you hope for', 'Your service', 'Your details'];

const STEPS: StepDef[] = [
  { id: 'name', stage: 'About you', title: () => 'First, what is your name?', sub: 'Your full name stays private. We use your first name when we speak with you.',
    check: (d) => (d.name.trim().length < 2 ? 'Please enter your name.' : null),
    body: (d, set) => <input id="name" className="field" autoComplete="name" value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder="Full name" autoFocus /> },
  { id: 'about', stage: 'About you', title: (d) => `Thank you, ${d.name.trim().split(/\s+/)[0] || 'and welcome'}. A little about you.`,
    check: (d) => (!d.gender ? 'Please choose one.' : !(+d.age >= 18 && +d.age <= 99) ? 'You must be 18 or over to apply.' : null),
    body: (d, set) => (
      <div className="space-y-6">
        <div role="radiogroup" aria-label="I am a" className="grid grid-cols-2 gap-3">
          <Choice on={d.gender === 'Female'} onClick={() => set({ gender: 'Female' })} title="A woman" />
          <Choice on={d.gender === 'Male'} onClick={() => set({ gender: 'Male' })} title="A man" />
        </div>
        <div><label className="label" htmlFor="age">Your age</label>
          <input id="age" className="field max-w-[140px]" inputMode="numeric" value={d.age} onChange={(e) => set({ age: e.target.value.replace(/\D/g, '').slice(0, 2) })} /></div>
      </div>) },
  { id: 'home', stage: 'About you', title: () => 'Where do you live?', sub: 'This helps us think about families within reach of each other.',
    check: (d) => (!d.city.trim() || !d.country.trim() ? 'Please enter your town or city and country.' : null),
    body: (d, set) => (
      <div className="space-y-5">
        <div><label className="label" htmlFor="city">Town or city</label><input id="city" className="field" autoComplete="address-level2" value={d.city} onChange={(e) => set({ city: e.target.value })} /></div>
        <div><label className="label" htmlFor="country">Country</label><input id="country" className="field" autoComplete="country-name" value={d.country} onChange={(e) => set({ country: e.target.value })} /></div>
      </div>) },
  { id: 'marital', stage: 'About you', title: () => 'What is your marital status?',
    check: (d) => (!d.maritalStatus ? 'Please choose one.' : d.maritalStatus === 'Other' ? otherError(d.maritalOther) : null),
    body: (d, set) => (
      <div className="space-y-4">
        <div role="radiogroup" className="grid gap-3">{MARITAL.map(([v, l]) => <Choice key={v} on={d.maritalStatus === v} onClick={() => set({ maritalStatus: v })} title={l} />)}</div>
        {d.maritalStatus === 'Other' && <OtherField id="marital-other" label="Please describe, in up to 10 words" value={d.maritalOther} onChange={(v) => set({ maritalOther: v })} />}
      </div>) },
  { id: 'sect', stage: 'Your faith', title: () => 'Which tradition do you follow?',
    check: (d) => (!d.sect ? 'Please choose one.' : d.sect === 'Other' ? otherError(d.sectOther) : null),
    body: (d, set) => (
      <div className="space-y-4">
        <div role="radiogroup" className="grid gap-3">{SECTS.map((v) => <Choice key={v} on={d.sect === v} onClick={() => set({ sect: v })} title={v} />)}</div>
        {d.sect === 'Other' && <OtherField id="sect-other" label="Which tradition? Up to 10 words" value={d.sectOther} onChange={(v) => set({ sectOther: v })} />}
      </div>) },
  { id: 'practice', stage: 'Your faith', title: () => 'How would you describe your practice?', sub: 'There is no right answer. This helps us find someone who shares your path.',
    check: (d) => (!d.religiosity ? 'Please choose one.' : null),
    body: (d, set) => <div role="radiogroup" className="grid gap-3">{PRACTICE.map(([v, n]) => <Choice key={v} on={d.religiosity === v} onClick={() => set({ religiosity: v })} title={PRACTICE_LABEL[v]} note={n} />)}</div> },
  { id: 'family', stage: 'Your family', title: () => 'Who would you like involved in your introductions?', sub: 'We will always follow your wishes, and you can change this at any time.',
    check: (d) => (!d.family ? 'Please choose one.' : null),
    body: (d, set) => (
      <div role="radiogroup" className="grid gap-3">
        {FAMILY_OPTIONS.map((v) => (
          <Choice key={v} on={d.family === v} onClick={() => set({ family: v })} title={FAMILY_LABELS[v]}
            note={{ parents: 'We will include them in your consultation and introductions.', wali: 'A family member or trusted person who represents you.', self: 'Family can join later, before any meeting.' }[v]} />
        ))}
      </div>) },
  { id: 'bio', stage: 'In your own words', title: () => 'Tell us about yourself.', sub: 'A short introduction of 20 to 70 words: your character, your faith, your family and what you hope for. We read every word, and it is never shown publicly.',
    check: (d) => (words(d.bio) < 20 || words(d.bio) > 70 ? `Please write between 20 and 70 words (you have ${words(d.bio)}).` : null),
    body: (d, set, x) => <BioField d={d} set={set} aiBio={x.aiBio} /> },
  { id: 'age-range', stage: 'What you hope for', title: () => 'What age range would you consider for a spouse?',
    check: (d) => (!(+d.prefMin >= 18) || !(+d.prefMax <= 99) || +d.prefMin > +d.prefMax ? 'Please enter a range between 18 and 99.' : null),
    body: (d, set) => (
      <div className="flex items-end gap-4">
        <div><label className="label" htmlFor="min">From</label><input id="min" className="field w-28" inputMode="numeric" value={d.prefMin} onChange={(e) => set({ prefMin: e.target.value.replace(/\D/g, '').slice(0, 2) })} /></div>
        <span className="pb-4 text-soft">to</span>
        <div><label className="label" htmlFor="max">To</label><input id="max" className="field w-28" inputMode="numeric" value={d.prefMax} onChange={(e) => set({ prefMax: e.target.value.replace(/\D/g, '').slice(0, 2) })} /></div>
      </div>) },
  { id: 'pref-faith', stage: 'What you hope for', title: () => 'In a spouse, what would you be open to?', sub: 'Choose all that apply.',
    check: (d) => (!d.prefSect.length || !d.prefReligiosity.length ? 'Please choose at least one of each.' : null),
    body: (d, set) => (
      <div className="space-y-7">
        <fieldset><legend className="label">Tradition</legend><div className="grid gap-3 sm:grid-cols-3">
          {SECTS.map((v) => <Choice multi key={v} on={d.prefSect.includes(v)} onClick={() => set({ prefSect: toggle(d.prefSect, v) })} title={v} />)}</div></fieldset>
        <fieldset><legend className="label">Practice</legend><div className="grid gap-3 sm:grid-cols-2">
          {PRACTICE.map(([v]) => <Choice multi key={v} on={d.prefReligiosity.includes(v)} onClick={() => set({ prefReligiosity: toggle(d.prefReligiosity, v) })} title={PRACTICE_LABEL[v]} />)}</div></fieldset>
      </div>) },
  { id: 'pref-marital', stage: 'What you hope for', title: () => 'And their marital history?', sub: 'Choose all that apply.',
    check: (d) => (!d.prefMarital.length ? 'Please choose at least one.' : null),
    body: (d, set) => <div className="grid gap-3">{MARITAL.map(([v, l]) => <Choice multi key={v} on={d.prefMarital.includes(v)} onClick={() => set({ prefMarital: toggle(d.prefMarital, v) })} title={l} />)}</div> },
  { id: 'plan', stage: 'Your service', title: () => 'How would you like us to support you?', sub: 'Choose a starting point. Nothing is payable today: we confirm everything together after your consultation.',
    check: (d) => (!d.plan ? 'Please choose one.' : null),
    body: (d, set) => (
      <div role="radiogroup" className="border-t border-line">
        {PLANS.map((p) => (
          <button key={p.title} type="button" role="radio" aria-checked={d.plan === p.title} onClick={() => set({ plan: p.title })}
            className={`relative w-full text-left grid grid-cols-[1fr_auto] gap-x-4 py-5 border-b border-line cursor-pointer ${d.plan === p.title ? 'before:absolute before:-left-4 before:top-5 before:bottom-5 before:w-0.5 before:bg-brass' : ''}`}>
            <span className="font-display text-[28px] font-medium flex items-center gap-3">
              <span className={`w-4 h-4 rounded-full border border-soft ${d.plan === p.title ? 'border-[5px] border-deep' : ''}`} />{p.title}</span>
            <span className="font-display text-[28px]">£{p.price}</span>
            <span className="col-span-2 text-soft text-[16px] pl-7">{p.description}</span>
            {p.popular && <span className="col-span-2 kicker pl-7 mt-1">Most chosen</span>}
          </button>
        ))}
      </div>) },
  { id: 'consultation', stage: 'Your service', title: () => 'Choose a time for your consultation.', sub: 'A private video call of about 45 minutes with our matchmaker. Your parents or wali are welcome to join.',
    check: (d) => (!d.slot ? 'Please choose a date and time.' : new Date(d.slot).getTime() < Date.now() + 3600000 ? 'That time has passed. Please choose another.' : null),
    body: (d, set) => <Calendar value={d.slot} onChange={(slot) => set({ slot })} /> },
  { id: 'contact', stage: 'Your details', title: () => 'How can we reach you?', sub: 'We will email your confirmation and the link for your call.',
    check: (d) => (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()) ? 'Please enter a valid email address.'
      : d.phone.trim() && !/^[+\d][\d\s()-]{6,24}$/.test(d.phone.trim()) ? 'Please check your phone number.'
      : d.password.length < 8 ? 'Please choose a password of at least 8 characters.' : d.password !== d.confirm ? 'The passwords do not match.' : null),
    body: (d, set) => (
      <div className="space-y-5">
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="field" autoComplete="email" value={d.email} onChange={(e) => set({ email: e.target.value })} /></div>
        <div><label className="label" htmlFor="phone">Phone <span className="text-soft">(optional)</span></label><input id="phone" type="tel" className="field" autoComplete="tel" value={d.phone} onChange={(e) => set({ phone: e.target.value })} /></div>
        <div className="grid sm:grid-cols-2 gap-5">
          <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" className="field" autoComplete="new-password" value={d.password} onChange={(e) => set({ password: e.target.value })} /></div>
          <div><label className="label" htmlFor="pw2">Confirm password</label><input id="pw2" type="password" className="field" autoComplete="new-password" value={d.confirm} onChange={(e) => set({ confirm: e.target.value })} /></div>
        </div>
        <p className="text-soft text-[14px]">Your password keeps your application secure. We store it only in a protected, one-way form.</p>
      </div>) },
  { id: 'consent', stage: 'Your details', title: () => 'Before you send your application.',
    check: (d) => (!d.adult || !d.consent ? 'Please confirm both to continue.' : null),
    body: (d, set) => (
      <div className="space-y-4 text-[16px]">
        <label className="choice"><input type="checkbox" className="mt-1.5 w-4 h-4 accent-[var(--color-deep)]" checked={d.adult} onChange={(e) => set({ adult: e.target.checked })} />
          <span>I am 18 or over and seeking marriage.</span></label>
        <label className="choice"><input type="checkbox" className="mt-1.5 w-4 h-4 accent-[var(--color-deep)]" checked={d.consent} onChange={(e) => set({ consent: e.target.checked })} />
          <span>I consent to {SITE.name} keeping and using my details, including my religious beliefs, to provide this service, as described in the{' '}
            <a href="/privacy" target="_blank" rel="noopener" className="link">privacy notice</a>. I can withdraw consent and ask for my details to be deleted at any time.</span></label>
      </div>) },
];

const BioField: React.FC<{ d: Draft; set: (p: Partial<Draft>) => void; aiBio: boolean }> = ({ d, set, aiBio }) => {
  const [kw, setKw] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const n = words(d.bio);
  const inspire = async () => {
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/generate-bio', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ keywords: kw }) });
      if (!r.ok) throw new Error();
      set({ bio: (await r.json()).bio });
    } catch { setErr('Sorry, that did not work. Please try again or write your own.'); } finally { setBusy(false); }
  };
  return (
    <div>
      <textarea id="bio" className="field min-h-[200px] leading-relaxed" value={d.bio} onChange={(e) => set({ bio: e.target.value })} />
      <p className={`text-right text-[14px] mt-1 ${n > 70 ? 'text-danger' : 'text-soft'}`}>{n} / 70 words</p>
      {aiBio && (
        <details className="mt-4 border-l border-brass pl-4">
          <summary className="cursor-pointer text-[15px]">Need inspiration?</summary>
          <p className="text-soft text-[15px] mt-2">Do use your own words. If you do choose to use AI as a tool to inspire you, please read its output and write as yourself. Your keywords are sent to Google to create the draft.</p>
          <div className="flex flex-col sm:flex-row gap-2 mt-3">
            <input className="field" value={kw} onChange={(e) => setKw(e.target.value)} placeholder="e.g. kind, family-minded, teacher, loves the outdoors" />
            <button type="button" className="btn shrink-0" disabled={!kw.trim() || busy} onClick={inspire}>{busy ? 'Writing…' : 'Draft'}</button>
          </div>
          {err && <p className="text-danger text-[14px] mt-2">{err}</p>}
        </details>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- review
function Review({ d, edit }: { d: Draft; edit: (id: string) => void }) {
  const fam = d.family ? FAMILY_LABELS[d.family] : '';
  const rows: [string, string, string][] = [
    ['name', 'Name', d.name],
    ['about', 'About you', `${d.gender === 'Female' ? 'Woman' : 'Man'}, ${d.age}`],
    ['home', 'Lives in', `${d.city}, ${d.country}`],
    ['marital', 'Marital status', withOther(d.maritalStatus, d.maritalOther, MARITAL_LABEL[d.maritalStatus] ?? '')],
    ['sect', 'Faith', `${withOther(d.sect, d.sectOther)}, ${PRACTICE_LABEL[d.religiosity]?.toLowerCase() ?? ''}`],
    ['family', 'Family involved', fam],
    ['bio', 'In your words', d.bio],
    ['age-range', 'Spouse aged', `${d.prefMin} to ${d.prefMax}`],
    ['pref-faith', 'Open to', `${d.prefSect.join(', ')}; ${d.prefReligiosity.map((v) => PRACTICE_LABEL[v].toLowerCase()).join(', ')}`],
    ['pref-marital', 'Open to (marital history)', d.prefMarital.map((v) => MARITAL_LABEL[v]).join(', ')],
    ['plan', 'Service', `${d.plan} (£${PLANS.find((p) => p.title === d.plan)?.price}), payable after your consultation`],
    ['consultation', 'Consultation', d.slot ? formatUk(d.slot) : ''],
    ['contact', 'Contact', [d.email, d.phone].filter(Boolean).join(' · ')],
  ];
  return (
    <dl className="border-t border-line">
      {rows.map(([id, k, v]) => (
        <div key={id + k} className="grid grid-cols-[1fr_auto] sm:grid-cols-[180px_1fr_auto] gap-x-4 gap-y-1 py-4 border-b border-line">
          <dt className="text-soft text-[15px]">{k}</dt>
          <dd className="col-span-2 sm:col-span-1 order-3 sm:order-none text-[16px] whitespace-pre-line">{v}</dd>
          <button type="button" className="text-[14px] text-brass hover:underline justify-self-end cursor-pointer" onClick={() => edit(id)}>Change</button>
        </div>
      ))}
    </dl>
  );
}

// ---------------------------------------------------------------- confirmation
interface Done { name: string; email: string; slot: string; plan: string; family: string }

function icsFor(done: Done) {
  const t = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = new Date(new Date(done.slot).getTime() + 45 * 60000).toISOString();
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Zawaj Connect//EN', 'BEGIN:VEVENT', `UID:${t(done.slot)}-${done.email}`, `DTSTAMP:${t(new Date().toISOString())}`,
    `DTSTART:${t(done.slot)}`, `DTEND:${t(end)}`, 'SUMMARY:Zawaj Connect consultation', 'DESCRIPTION:Private video call with your matchmaker. We will email the link beforehand.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
}

const Confirmation: React.FC<{ done: Done; onNew: () => void }> = ({ done, onNew }) => (
  <div className="max-w-[640px] mx-auto px-6 py-14 text-center">
    <Ornament className="w-16 h-3.5 mx-auto mb-6 text-brass" />
    <h1 className="text-[clamp(38px,6vw,54px)] mb-4">JazakAllahu khairan, {done.name.split(/\s+/)[0]}.</h1>
    <p className="text-soft text-[18px] mb-10">Your application has been received in confidence. We look forward to speaking with you{done.family !== 'self' ? ' and your family' : ''}.</p>
    <div className="bg-card border border-line p-7 text-left mb-10">
      <p className="kicker mb-2">Your consultation</p>
      <p className="font-display text-[28px] leading-tight mb-1">{formatUk(done.slot)}</p>
      <p className="text-soft text-[16px] mb-5">Private video call · about 45 minutes · {done.plan} service</p>
      <a className="link" href={icsFor(done)} download="zawaj-connect-consultation.ics">Add to calendar</a>
    </div>
    <h2 className="text-[30px] mb-5">What happens next</h2>
    <ol className="text-left space-y-4 mb-12">
      {[
        ['Before your call', `We will email ${done.email} with a link to join, and any questions to think about beforehand.`],
        ['Your consultation', 'We get to know you and what you hope for. Your parents or wali are welcome to join you.'],
        ['After your call', 'If you would like to go ahead, we send a private invoice and begin looking for suitable families.'],
      ].map(([t, d], i) => (
        <li key={t} className="grid grid-cols-[40px_1fr] gap-3"><span className="font-display text-[28px] text-brass leading-none">{['I', 'II', 'III'][i]}</span>
          <span><span className="block font-normal">{t}</span><span className="text-soft text-[16px]">{d}</span></span></li>
      ))}
    </ol>
    <p className="text-soft text-[15px]">Need to change your time? Email <a className="link" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
    <button type="button" className="btn-quiet mt-8" onClick={onNew}>Return to the home page</button>
  </div>
);

// ---------------------------------------------------------------- wizard
const Apply: React.FC = () => {
  const [d, setD] = useState<Draft>(loadDraft);
  const [step, setStep] = useState(() => Math.min(loadStep(), STEPS.length));
  const [err, setErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [aiBio, setAiBio] = useState(false);
  const [returnToReview, setReturnToReview] = useState(false);
  const [done, setDone] = useState<Done | null>(() => { try { return JSON.parse(sessionStorage.getItem(DONE_KEY) || 'null'); } catch { return null; } });
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { fetch('/api/config').then((r) => r.json()).then((c) => setAiBio(!!c.aiBio)).catch(() => {}); }, []);
  useEffect(() => {
    const { password, confirm, ...rest } = d;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ draft: rest, step: Math.min(step, STEPS.length - 2) })); } catch { /* ignore */ }
  }, [d, step]);
  useEffect(() => { window.scrollTo(0, 0); headRef.current?.focus({ preventScroll: true }); setErr(null); }, [step]);

  const set = (p: Partial<Draft>) => { setD((prev) => ({ ...prev, ...p })); setErr(null); };
  const reviewIndex = STEPS.length;
  const isReview = step === reviewIndex;
  const cur = STEPS[step];
  const stageIdx = isReview ? STAGES.length : STAGES.indexOf(cur.stage);

  const next = () => {
    const problem = cur.check(d);
    if (problem) { setErr(problem); return; }
    setStep(returnToReview ? reviewIndex : step + 1);
    if (returnToReview) setReturnToReview(false);
  };
  const back = () => (step === 0 ? go('/') : setStep(step - 1));
  const edit = (id: string) => { setReturnToReview(true); setStep(STEPS.findIndex((s) => s.id === id)); };

  // Sensible defaults for the "hopes" screens, based on earlier answers.
  useEffect(() => {
    if (cur?.id === 'age-range' && !d.prefMin && +d.age >= 18) {
      const a = +d.age; set(d.gender === 'Female' ? { prefMin: String(Math.max(18, a - 2)), prefMax: String(a + 8) } : { prefMin: String(Math.max(18, a - 8)), prefMax: String(a + 2) });
    }
    if (cur?.id === 'pref-faith' && !d.prefSect.length && d.sect) set({ prefSect: [d.sect], prefReligiosity: d.religiosity ? [d.religiosity] : [] });
    if (cur?.id === 'pref-marital' && !d.prefMarital.length) set({ prefMarital: ['Single'] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur?.id]);

  const submit = async () => {
    for (const s of STEPS) { const p = s.check(d); if (p) { setReturnToReview(true); setStep(STEPS.indexOf(s)); setTimeout(() => setErr(p)); return; } }
    setSending(true); setErr(null);
    try {
      const r = await fetch('/api/applications', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          consent: d.consent && d.adult, password: d.password, plan: d.plan, slot: d.slot,
          profile: {
            name: d.name.trim(), age: +d.age, gender: d.gender, email: d.email.trim(), phone: d.phone.trim(), city: d.city.trim(), country: d.country.trim(),
            family: d.family, sect: d.sect, religiosity: d.religiosity, maritalStatus: d.maritalStatus, bio: d.bio.trim(),
            maritalOther: d.maritalStatus === 'Other' ? d.maritalOther.trim() : undefined, sectOther: d.sect === 'Other' ? d.sectOther.trim() : undefined,
            preferences: { ageRange: { min: +d.prefMin, max: +d.prefMax }, sect: d.prefSect, religiosity: d.prefReligiosity, maritalStatus: d.prefMarital },
          },
        }),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) {
        const msg = body.error || 'Sorry, something went wrong. Please try again.';
        if (/consultation time|booked/i.test(msg)) { setReturnToReview(true); setStep(STEPS.findIndex((s) => s.id === 'consultation')); set({ slot: '' }); setTimeout(() => setErr(msg)); return; }
        setErr(msg); return;
      }
      const result: Done = { name: d.name.trim(), email: d.email.trim(), slot: d.slot, plan: d.plan, family: d.family };
      try { sessionStorage.setItem(DONE_KEY, JSON.stringify(result)); localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      setDone(result);
      window.scrollTo(0, 0);
    } catch { setErr('We could not reach the server. Please check your connection and try again.'); } finally { setSending(false); }
  };

  if (done) {
    return (<><TopBar /><Confirmation done={done} onNew={() => { try { sessionStorage.removeItem(DONE_KEY); } catch {} setD(EMPTY); setStep(0); setDone(null); go('/'); }} /></>);
  }

  return (
    <>
      <TopBar onExit={() => go('/')} saved={step > 0} />
      <div className="flex gap-1.5 px-6 -mt-px" aria-hidden="true">
        {STAGES.map((s, i) => <i key={s} className={`flex-1 h-0.5 ${i < stageIdx || isReview ? 'bg-brass' : i === stageIdx ? 'bg-brass/60' : 'bg-line'}`} />)}
      </div>
      <main className="max-w-[600px] mx-auto px-6 pt-10 pb-16">
        <p className="kicker">{isReview ? 'Review' : `${cur.stage} · ${stageIdx + 1} of ${STAGES.length}`}</p>
        <h1 ref={headRef} tabIndex={-1} className="text-[clamp(32px,5vw,40px)] mt-2 mb-3 outline-none">{isReview ? 'Please check your application.' : cur.title(d)}</h1>
        {!isReview && cur.sub && <p className="text-soft mb-7">{cur.sub}</p>}
        {isReview && <p className="text-soft mb-7">Everything is kept in confidence. You can change any answer before sending.</p>}

        <form onSubmit={(e) => { e.preventDefault(); isReview ? submit() : next(); }} noValidate>
          {isReview ? <Review d={d} edit={edit} /> : cur.body(d, set, { aiBio })}
          {err && <p role="alert" className="mt-5 text-danger text-[15px] border-l-2 border-danger pl-3">{err}</p>}
          <div className="flex justify-between items-center mt-9">
            <button type="button" className="btn-quiet" onClick={back}>← Back</button>
            <button type="submit" className="btn" disabled={sending}>
              {isReview ? (sending ? 'Sending…' : 'Send application') : returnToReview ? 'Back to review' : 'Continue'}
            </button>
          </div>
        </form>
      </main>
    </>
  );
};

const TopBar: React.FC<{ onExit?: () => void; saved?: boolean }> = ({ onExit, saved }) => (
  <header className="flex justify-between items-center px-6 py-5 border-b border-line">
    <Logo size="sm" />
    {onExit && <button type="button" className="btn-quiet text-[14px]" onClick={onExit}>{saved ? 'Exit · progress kept' : 'Exit'}</button>}
  </header>
);

export default Apply;
