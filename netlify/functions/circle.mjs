// Family circles for the public web app: Netlify Functions + Netlify Blobs, no accounts.
// Each device has a random id and a private key; only that device can write its own row.
// Shared per member: nickname, points, streak, lanterns, pages and today's counts. Never which deeds.
import { getStore } from '@netlify/blobs';

const DEMO = 'FAMDEMO';
const CODE = /^[A-Z0-9]{4,8}$/, UID = /^[a-z0-9]{12,40}$/;
const num = (v, max = 1e7) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
const day = v => (/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : '');
const nick = v => String(v || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 24);
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join(''); }

// Sample family so judges can try a circle alone. Their "today" follows the caller's date.
const DEMO_FAM = [
  ['demo-mum', 'Mum', 2140, 21, 22, 512, 148, 5, 22],
  ['demo-yusuf', 'Yusuf', 1630, 9, 17, 388, 45, 3, 0],
  ['demo-sara', 'Sara', 1350, 14, 15, 301, 96, 4, 12],
  ['demo-dad', 'Dad', 1780, 18, 20, 420, 0, 0, 0],
];
const demoRows = today => DEMO_FAM.map(([id, n, pts, streak, lit, pages, tp, tpr, tpg]) => ({ id, n, circle: DEMO, pts, streak, lit, pages, tk: today, tp, tpr, tpg, at: Date.now() }));

async function auth(store, uid, key) {
  if (!UID.test(uid || '') || typeof key !== 'string' || key.length < 16) return false;
  const h = await sha(key), k = 'k/' + uid, have = await store.get(k);
  if (!have) { await store.set(k, h); return true; }
  return have === h;
}

export default async (req) => {
  const store = getStore({ name: 'circles', consistency: 'strong' });
  const url = new URL(req.url);
  try {
    if (req.method === 'GET') {
      if (url.searchParams.has('ping')) return json({ ok: true });
      const circle = String(url.searchParams.get('circle') || '').toUpperCase(), today = day(url.searchParams.get('today'));
      if (!CODE.test(circle)) return json({ error: 'bad circle' }, 400);
      const to = url.searchParams.get('cheersFor');
      if (to) {
        if (!UID.test(to)) return json({ error: 'bad id' }, 400);
        const { blobs } = await store.list({ prefix: `ch/${to}/` });
        const out = (await Promise.all(blobs.map(b => store.get(b.key, { type: 'json' })))).filter(c => c && c.circle === circle);
        if (circle === DEMO) { const j = await store.get(`b/${DEMO}/${to}`, { type: 'json' }); if (j) out.push({ from: 'demo-mum', n: 'Mum', circle: DEMO, m: 0, at: (j.joined || j.at) + 5000 }); }
        return json({ cheers: out });
      }
      const { blobs } = await store.list({ prefix: `b/${circle}/` });
      const rows = (await Promise.all(blobs.map(b => store.get(b.key, { type: 'json' })))).filter(Boolean)
        .filter(r => Date.now() - (r.at || 0) < 60 * 864e5);
      if (circle === DEMO) rows.push(...demoRows(today));
      return json({ rows });
    }
    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    const b = await req.json().catch(() => ({}));
    if (!(await auth(store, b.uid, b.key))) return json({ error: 'not allowed' }, 403);
    const circle = String(b.circle || '').toUpperCase();
    if (!CODE.test(circle)) return json({ error: 'bad circle' }, 400);
    if (b.op === 'row') {
      const r = b.row || {}, k = `b/${circle}/${b.uid}`, old = await store.get(k, { type: 'json' });
      const row = { id: b.uid, n: nick(b.n) || 'Someone', circle, pts: num(r.pts), streak: num(r.streak, 400), lit: num(r.lit, 30), pages: num(r.pages, 1e5), tk: day(r.tk), tp: num(r.tp, 1e5), tpr: num(r.tpr, 5), tpg: num(r.tpg, 604), at: Date.now(), joined: (old && old.joined) || Date.now() };
      if (b.prev && b.prev !== circle && CODE.test(String(b.prev))) await store.delete(`b/${b.prev}/${b.uid}`);
      await store.setJSON(k, row);
      return json({ ok: true });
    }
    if (b.op === 'leave') { await store.delete(`b/${circle}/${b.uid}`); return json({ ok: true }); }
    if (b.op === 'cheer') {
      const to = String(b.to || '');
      if (to.startsWith('demo-')) return json({ ok: true });
      if (!UID.test(to) || !(await store.get(`b/${circle}/${to}`))) return json({ error: 'not in circle' }, 404);
      await store.setJSON(`ch/${to}/${b.uid}`, { from: b.uid, n: nick(b.n) || 'Someone', circle, m: num(b.m, 50), at: Date.now() });
      return json({ ok: true });
    }
    return json({ error: 'unknown op' }, 400);
  } catch (e) { console.error(e); return json({ error: String(e.message || e) }, 500); }
};

export const config = { path: '/api/circle' };
