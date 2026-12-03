import { describe, it, expect, beforeEach } from 'vitest';
import worker, { Env, hashPassword, validateApplication } from '../worker/index';
import { createD1 } from './d1-shim';
import { ukDateTimeToUtc } from '../shared/time';

const ADMIN = 'test-admin-token-123456';
let env: Env;
beforeEach(() => { env = { DB: createD1(), ADMIN_TOKEN: ADMIN }; });

const call = (path: string, init: RequestInit = {}) =>
  worker.fetch(new Request(`https://zc.test${path}`, init), env);
const post = (path: string, body: unknown) =>
  call(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

function futureSlot(days = 7, time = '10:00') {
  const d = new Date(Date.now() + days * 86400000);
  return ukDateTimeToUtc(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), time).toISOString();
}

const bio = 'I am a practising Muslim who loves family, reading, volunteering at the local mosque and walking in the countryside. I hope to build a home of kindness, patience and faith together.';
const application = ({ profile: profileOver, ...over }: Record<string, any> = {}) => ({
  profile: {
    name: 'Aisha Khan', age: 29, gender: 'Female', email: 'Aisha@Example.com', phone: '+44 7700 900123', city: 'Manchester', country: 'UK', family: 'parents',
    sect: 'Sunni', religiosity: 'Practicing', maritalStatus: 'Single', bio,
    preferences: { ageRange: { min: 28, max: 36 }, sect: ['Sunni'], religiosity: ['Practicing'], maritalStatus: ['Single'] },
    ...(profileOver ?? {}),
  },
  password: 'correct horse battery', plan: 'Comprehensive', slot: futureSlot(), consent: true,
  ...over,
});

describe('UK time', () => {
  it('handles GMT and BST', () => {
    expect(ukDateTimeToUtc(2027, 0, 15, '10:00').toISOString()).toBe('2027-01-15T10:00:00.000Z');
    expect(ukDateTimeToUtc(2027, 6, 15, '10:00').toISOString()).toBe('2027-07-15T09:00:00.000Z');
  });
});

describe('config', () => {
  it('reports AI bio off without a key, on with one', async () => {
    expect(await (await call('/api/config')).json()).toEqual({ aiBio: false });
    env.GEMINI_API_KEY = 'x';
    expect(await (await call('/api/config')).json()).toEqual({ aiBio: true });
  });
  it('hides generate-bio without a key', async () => {
    expect((await post('/api/generate-bio', { keywords: 'kind' })).status).toBe(404);
  });
});

describe('applications', () => {
  it('creates an application and hashes the password', async () => {
    const r = await post('/api/applications', application());
    expect(r.status).toBe(201);
    const body: any = await r.json();
    expect(body.profile.email).toBe('aisha@example.com');
    expect(body.profile.selectedPlanTitle).toBe('Comprehensive');
    expect(JSON.stringify(body)).not.toContain('correct horse');
    const row: any = await env.DB.prepare('SELECT * FROM applications').first();
    expect(row.password_hash).toBe(await hashPassword('correct horse battery', row.salt));
    expect(row.consent_at).toBeTruthy();
  });

  it('rejects a duplicate email and a double-booked slot', async () => {
    await post('/api/applications', application());
    expect((await post('/api/applications', application({ slot: futureSlot(8) }))).status).toBe(409);
    const other = application({ profile: { email: 'b@example.com' } });
    const r = await post('/api/applications', other);
    expect(r.status).toBe(409);
    expect(((await r.json()) as any).error).toMatch(/just been booked/);
  });

  it('lists booked slots', async () => {
    const a = application();
    await post('/api/applications', a);
    expect(((await (await call('/api/slots')).json()) as any).slots).toEqual([a.slot]);
  });

  it.each([
    ['no consent', { consent: false }, /consent/],
    ['under 18', { profile: { age: 17 } }, /18 or over/],
    ['short bio', { profile: { bio: 'Too short.' } }, /20 and 70/],
    ['bad plan', { plan: 'Free' }, /plan/],
    ['old plan name', { plan: 'Elite' }, /plan/],
    ['no family choice', { profile: { family: undefined } }, /involved/],
    ['bad phone', { profile: { phone: 'call me' } }, /phone/],
    ['past slot', { slot: new Date(Date.now() - 86400000).toISOString() }, /hour from now/],
    ['off-menu time', { slot: futureSlot(7, '03:00') }, /not available/],
    ['other marital without text', { profile: { maritalStatus: 'Other' } }, /marital status in up to 10 words/],
    ['other tradition over 10 words', { profile: { sect: 'Other', sectOther: 'one two three four five six seven eight nine ten eleven' } }, /tradition in up to 10 words/],
    ['short password', { password: 'short' }, /8 characters/],
    ['bad preference', { profile: { preferences: { ageRange: { min: 40, max: 30 }, sect: [], religiosity: [], maritalStatus: [] } } }, /age range/],
  ])('rejects %s', async (_n, over, msg) => {
    const r = await post('/api/applications', application(over));
    expect(r.status).toBe(400);
    expect(((await r.json()) as any).error).toMatch(msg);
  });

  it('allows the phone number to be left out', async () => {
    expect((await post('/api/applications', application({ profile: { phone: '' } }))).status).toBe(201);
  });

  it('accepts Married and Other with a short description', () => {
    const v = validateApplication(application({ profile: { maritalStatus: 'Other', maritalOther: '  Nikah done,  awaiting rukhsati ', sect: 'Other', sectOther: 'Ibadi' } })) as any;
    expect(v.profile.maritalOther).toBe('Nikah done, awaiting rukhsati');
    expect(v.profile.sectOther).toBe('Ibadi');
    const m = validateApplication(application({ profile: { maritalStatus: 'Married', maritalOther: 'ignored' } })) as any;
    expect(m.profile.maritalStatus).toBe('Married');
    expect(m.profile.maritalOther).toBeNull();
  });

  it('drops unexpected profile fields', () => {
    const v = validateApplication(application({ profile: { isAdmin: true } }));
    expect(typeof v).toBe('object');
    expect((v as any).profile.isAdmin).toBeUndefined();
  });
});

describe('organiser API', () => {
  it('requires the admin token', async () => {
    expect((await call('/api/admin/applications')).status).toBe(401);
    expect((await call('/api/admin/applications', { headers: { authorization: 'Bearer wrong' } })).status).toBe(401);
  });

  it('refuses when no ADMIN_TOKEN is configured', async () => {
    env.ADMIN_TOKEN = undefined;
    expect((await call('/api/admin/applications', { headers: { authorization: 'Bearer ' } })).status).toBe(401);
  });

  it('lists and deletes applications', async () => {
    const created: any = await (await post('/api/applications', application())).json();
    const auth = { authorization: `Bearer ${ADMIN}` };
    const list: any = await (await call('/api/admin/applications', { headers: auth })).json();
    expect(list.applications).toHaveLength(1);
    expect(list.applications[0].profile.name).toBe('Aisha Khan');
    expect(list.applications[0].password_hash).toBeUndefined();
    expect(list.applications[0].status).toBe('new');
    expect(list.applications[0].profile.family).toBe('parents');
    const patch = (body: unknown) => call(`/api/admin/applications/${created.id}`, { method: 'PATCH', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    expect((await patch({ status: 'consulted', notes: 'Lovely call; mother joined.' })).status).toBe(200);
    expect((await patch({ status: 'sold' })).status).toBe(400);
    const after: any = await (await call('/api/admin/applications', { headers: auth })).json();
    expect(after.applications[0]).toMatchObject({ status: 'consulted', notes: 'Lovely call; mother joined.' });
    expect((await call(`/api/admin/applications/${created.id}`, { method: 'PATCH', body: '{"status":"closed"}' })).status).toBe(401);
    expect((await call(`/api/admin/applications/${created.id}`, { method: 'DELETE', headers: auth })).status).toBe(200);
    expect((await call(`/api/admin/applications/${created.id}`, { method: 'DELETE', headers: auth })).status).toBe(404);
  });
});

it('returns JSON 404 for unknown API routes', async () => {
  const r = await call('/api/nope');
  expect(r.status).toBe(404);
  expect(r.headers.get('content-type')).toContain('application/json');
});
