import { PLANS, CONSULTATION_TIMES, FAMILY_OPTIONS, STATUSES } from '../shared/plans';

export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  ADMIN_TOKEN?: string;
  GEMINI_API_KEY?: string;
}

const SECTS = ['Sunni', 'Shia', 'Other', 'No Preference'];
const RELIGIOSITY = ['Very Practicing', 'Practicing', 'Somewhat Practicing', 'Not Practicing'];
const MARITAL = ['Single', 'Married', 'Divorced', 'Widowed', 'Other'];
const GENDERS = ['Male', 'Female'];
const PBKDF2_ITERATIONS = 100_000; // Workers' maximum for PBKDF2

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
const fail = (status: number, error: string) => json({ error }, status);

const toHex = (buf: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function hashPassword(password: string, saltHex: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const salt = new Uint8Array(saltHex.match(/../g)!.map((h) => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS }, key, 256);
  return toHex(bits);
}

function timingSafeEqual(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

const str = (v: unknown, max: number) => (typeof v === 'string' && v.trim().length > 0 && v.length <= max ? v.trim() : null);
const listOf = (v: unknown, allowed: string[]) =>
  Array.isArray(v) && v.length <= allowed.length && v.every((x) => allowed.includes(x)) ? (v as string[]) : null;
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** UK wall-clock time ("HH:MM") of an instant. */
function ukTime(d: Date) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
}

type Validated = { profile: Record<string, unknown>; email: string; password: string; plan: string; slot: string };

export function validateApplication(body: any, now = new Date()): Validated | string {
  if (!body || typeof body !== 'object') return 'Invalid request.';
  const p = body.profile ?? {};
  if (body.consent !== true) return 'Please give your consent so we can process your details.';
  const name = str(p.name, 80);
  const email = str(p.email, 254)?.toLowerCase();
  const city = str(p.city, 80);
  const country = str(p.country, 80);
  const bio = str(p.bio, 1000);
  const age = Number(p.age);
  if (!name) return 'Please enter your name.';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email address.';
  if (!Number.isInteger(age) || age < 18 || age > 99) return 'You must be 18 or over to apply.';
  if (!city || !country) return 'Please enter your city and country.';
  if (!GENDERS.includes(p.gender)) return 'Please choose a gender.';
  if (!(FAMILY_OPTIONS as readonly string[]).includes(p.family)) return 'Please tell us who you would like involved.';
  let phone: string | null = null;
  if (p.phone !== undefined && p.phone !== null && p.phone !== '') {
    phone = typeof p.phone === 'string' && /^[+\d][\d\s()-]{6,24}$/.test(p.phone.trim()) ? p.phone.trim() : null;
    if (!phone) return 'Please check your phone number.';
  }
  if (!SECTS.includes(p.sect) || !RELIGIOSITY.includes(p.religiosity) || !MARITAL.includes(p.maritalStatus))
    return 'Please complete your faith and marital details.';
  const other = (chosen: string, v: unknown) => {
    if (chosen !== 'Other') return null;
    const t = typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '';
    return t && t.length <= 120 && words(t) <= 10 ? t : false;
  };
  const maritalOther = other(p.maritalStatus, p.maritalOther), sectOther = other(p.sect, p.sectOther);
  if (maritalOther === false) return 'Please describe your marital status in up to 10 words.';
  if (sectOther === false) return 'Please describe your tradition in up to 10 words.';
  if (!bio || words(bio) < 20 || words(bio) > 70) return 'Your bio must be between 20 and 70 words.';
  const prefs = p.preferences ?? {};
  const min = Number(prefs.ageRange?.min), max = Number(prefs.ageRange?.max);
  const sect = listOf(prefs.sect, SECTS), rel = listOf(prefs.religiosity, RELIGIOSITY), mar = listOf(prefs.maritalStatus, MARITAL);
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 18 || max > 99 || min > max) return 'Please check your preferred age range.';
  if (!sect || !rel || !mar) return 'Please check your partner preferences.';
  const password = typeof body.password === 'string' ? body.password : '';
  if (password.length < 8 || password.length > 200) return 'Password must be at least 8 characters long.';
  const plan = PLANS.find((x) => x.title === body.plan)?.title;
  if (!plan) return 'Please choose a plan.';
  const slotDate = new Date(body.slot);
  if (typeof body.slot !== 'string' || isNaN(slotDate.getTime())) return 'Please choose a consultation time.';
  if (slotDate.getTime() < now.getTime() + 60 * 60 * 1000) return 'Please choose a consultation time at least an hour from now.';
  if (slotDate.getTime() > now.getTime() + 180 * 24 * 3600 * 1000) return 'Please choose a time within the next 6 months.';
  if (!CONSULTATION_TIMES.includes(ukTime(slotDate))) return 'That consultation time is not available.';
  return {
    email,
    password,
    plan,
    slot: slotDate.toISOString(),
    profile: {
      name, age, gender: p.gender, email, phone, city, country, family: p.family,
      sect: p.sect, religiosity: p.religiosity, maritalStatus: p.maritalStatus, maritalOther, sectOther, bio,
      preferences: { ageRange: { min, max }, sect, religiosity: rel, maritalStatus: mar },
    },
  };
}

async function createApplication(req: Request, env: Env) {
  let body: unknown;
  try { body = await req.json(); } catch { return fail(400, 'Invalid request.'); }
  const v = validateApplication(body);
  if (typeof v === 'string') return fail(400, v);

  const exists = await env.DB.prepare('SELECT 1 FROM applications WHERE email = ?').bind(v.email).first();
  if (exists) return fail(409, 'An application with this email already exists.');
  const taken = await env.DB.prepare('SELECT 1 FROM applications WHERE consultation_slot = ?').bind(v.slot).first();
  if (taken) return fail(409, 'Sorry, that consultation time has just been booked. Please choose another.');

  const id = crypto.randomUUID();
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await hashPassword(v.password, salt);
  const now = new Date().toISOString();
  try {
    await env.DB.prepare(
      'INSERT INTO applications (id, email, password_hash, salt, profile, plan, consultation_slot, consent_at, created_at) VALUES (?,?,?,?,?,?,?,?,?)',
    ).bind(id, v.email, hash, salt, JSON.stringify(v.profile), v.plan, v.slot, now, now).run();
  } catch (e) {
    // Lost a race on email or slot uniqueness.
    return fail(409, 'That email or consultation time was just taken. Please try again.');
  }
  return json({ id, profile: { ...v.profile, selectedPlanTitle: v.plan, consultationSlot: v.slot } }, 201);
}

async function bookedSlots(env: Env) {
  const { results } = await env.DB.prepare('SELECT consultation_slot AS s FROM applications WHERE consultation_slot >= ?')
    .bind(new Date().toISOString()).all<{ s: string }>();
  return json({ slots: results.map((r) => r.s) });
}

async function generateBio(req: Request, env: Env) {
  if (!env.GEMINI_API_KEY) return fail(404, 'Not available.');
  let keywords: string | null = null;
  try { keywords = str(((await req.json()) as any)?.keywords, 300); } catch { /* fallthrough */ }
  if (!keywords) return fail(400, 'Keywords are required.');
  const prompt = `You help people write a profile bio for a Muslim marriage service called Zawaj Connect. Write a warm, sincere, respectful first-person bio of 40 to 60 words in a single paragraph, based only on these keywords from the person: "${keywords}". Focus on faith, family values, personality and what they hope for in a spouse. Do not invent details the keywords do not imply. No lists.`;
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  if (!r.ok) return fail(502, 'Failed to generate bio.');
  const data: any = await r.json();
  const bio = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? '').join('').trim();
  return bio ? json({ bio }) : fail(502, 'Failed to generate bio.');
}

function isAdmin(req: Request, env: Env) {
  const auth = req.headers.get('authorization') ?? '';
  return !!env.ADMIN_TOKEN && env.ADMIN_TOKEN.length >= 16 && timingSafeEqual(auth, `Bearer ${env.ADMIN_TOKEN}`);
}

async function listApplications(env: Env) {
  const { results } = await env.DB.prepare(
    'SELECT id, email, profile, plan, consultation_slot, status, notes, consent_at, created_at FROM applications ORDER BY consultation_slot',
  ).all<any>();
  return json({ applications: results.map((r) => ({ ...r, profile: JSON.parse(r.profile) })) });
}

async function updateApplication(req: Request, env: Env, id: string) {
  let body: any;
  try { body = await req.json(); } catch { return fail(400, 'Invalid request.'); }
  const sets: string[] = [], vals: unknown[] = [];
  if (body?.status !== undefined) {
    if (!(STATUSES as readonly string[]).includes(body.status)) return fail(400, 'Unknown status.');
    sets.push('status = ?'); vals.push(body.status);
  }
  if (body?.notes !== undefined) {
    if (typeof body.notes !== 'string' || body.notes.length > 5000) return fail(400, 'Notes are too long.');
    sets.push('notes = ?'); vals.push(body.notes);
  }
  if (!sets.length) return fail(400, 'Nothing to update.');
  const r = await env.DB.prepare(`UPDATE applications SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id).run();
  return r.meta.changes ? json({ ok: true }) : fail(404, 'Not found.');
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;
    const m = req.method;
    try {
      if (path === '/api/config' && m === 'GET') return json({ aiBio: !!env.GEMINI_API_KEY });
      if (path === '/api/slots' && m === 'GET') return bookedSlots(env);
      if (path === '/api/applications' && m === 'POST') return createApplication(req, env);
      if (path === '/api/generate-bio' && m === 'POST') return generateBio(req, env);
      if (path.startsWith('/api/admin/')) {
        if (!isAdmin(req, env)) return fail(401, 'Not authorised.');
        if (path === '/api/admin/applications' && m === 'GET') return listApplications(env);
        const del = path.match(/^\/api\/admin\/applications\/([0-9a-f-]{36})$/);
        if (del && m === 'PATCH') return updateApplication(req, env, del[1]);
        if (del && m === 'DELETE') {
          const r = await env.DB.prepare('DELETE FROM applications WHERE id = ?').bind(del[1]).run();
          return r.meta.changes ? json({ ok: true }) : fail(404, 'Not found.');
        }
      }
      if (path.startsWith('/api/')) return fail(404, 'Not found.');
      return env.ASSETS ? env.ASSETS.fetch(req) : new Response('Not found', { status: 404 });
    } catch (e) {
      console.error(e);
      return fail(500, 'Something went wrong. Please try again.');
    }
  },
} satisfies ExportedHandler<Env>;
