// Quran Foundation Content API proxy for Ramadan Deeds.
// The client secret lives only in Netlify environment variables (QF_CLIENT_ID, QF_CLIENT_SECRET),
// never in the browser. Responses are cached on Netlify's CDN so the API is called rarely.
import meta from './mushaf-meta.mjs';

const ENV = (process.env.QF_ENV || 'production').toLowerCase();
const AUTH = ENV === 'prelive' ? 'https://prelive-oauth2.quran.foundation/oauth2/token' : 'https://oauth2.quran.foundation/oauth2/token';
const API = (ENV === 'prelive' ? 'https://apis-prelive.quran.foundation' : 'https://apis.quran.foundation') + '/content/api/v4';
const SCOPE = process.env.QF_SCOPE || 'content.quran.read';
// Only read-only content endpoints the app needs.
const ALLOW = /^(chapters|verses|quran|juzs|tafsirs|recitations|chapter_recitations|resources|translations)(\/|$)/;

let tok = null, tokExp = 0, pending = null;
function token() {
  if (tok && Date.now() < tokExp - 60000) return Promise.resolve(tok);
  return pending || (pending = fetchToken().finally(() => { pending = null; }));
}
async function fetchToken() {
  const id = process.env.QF_CLIENT_ID, secret = process.env.QF_CLIENT_SECRET;
  if (!id || !secret) throw new Error('QF_CLIENT_ID / QF_CLIENT_SECRET are not set');
  const r = await fetch(AUTH, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials&scope=' + encodeURIComponent(SCOPE),
  });
  if (!r.ok) throw new Error('token ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  tok = j.access_token; tokExp = Date.now() + (j.expires_in || 3600) * 1000;
  return tok;
}

async function qf(path) {
  for (let i = 0; i < 2; i++) {
    const r = await fetch(API + '/' + path, { headers: { 'x-auth-token': await token(), 'x-client-id': process.env.QF_CLIENT_ID, Accept: 'application/json' } });
    if (r.status === 401 && i === 0) { tok = null; continue; }
    return r;
  }
}

const json = (body, status = 200, days = 0) => new Response(typeof body === 'string' ? body : JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': days ? 'public, max-age=86400' : 'no-store',
    ...(days ? { 'Netlify-CDN-Cache-Control': `public, durable, s-maxage=${days * 86400}, stale-while-revalidate=604800` } : {}),
  },
});

// Whole mushaf in the app's format: {source, pageStarts, juzStarts, surahs:[{n,t,e,v}], text:[[ayah...]...]}
async function mushaf() {
  const [cr, vr] = await Promise.all([qf('chapters?language=en'), qf('quran/verses/uthmani')]);
  if (!cr.ok || !vr.ok) throw new Error('upstream ' + cr.status + '/' + vr.status);
  const chapters = (await cr.json()).chapters, verses = (await vr.json()).verses;
  chapters.sort((a, b) => a.id - b.id);
  const text = chapters.map(c => new Array(c.verses_count));
  for (const v of verses) { const [s, a] = v.verse_key.split(':').map(Number); text[s - 1][a - 1] = v.text_uthmani; }
  const n = verses.length, holes = text.some(t => t.some(x => typeof x !== 'string') || t.includes(undefined));
  if (chapters.length !== 114 || n !== 6236 || holes) throw new Error('unexpected shape ' + chapters.length + '/' + n);
  return {
    source: 'Quran Foundation Content API (quran.foundation), Uthmani script',
    qf: true,
    pageStarts: meta.pageStarts, juzStarts: meta.juzStarts,
    surahs: chapters.map(c => ({ n: c.name_arabic, t: c.name_simple, e: c.translated_name?.name || '', v: c.verses_count })),
    text,
  };
}

export default async (req) => {
  if (req.method !== 'GET') return json({ error: 'GET only' }, 405);
  const url = new URL(req.url);
  const sub = url.pathname.replace(/^\/api\/?/, '');
  try {
    if (sub === 'quran') return json(await mushaf(), 200, 30);
    if (sub === 'health') return json({ ok: true, env: ENV, configured: !!(process.env.QF_CLIENT_ID && process.env.QF_CLIENT_SECRET) });
    const path = sub.replace(/^qf\//, '');
    if (!sub.startsWith('qf/') || !ALLOW.test(path)) return json({ error: 'not allowed' }, 404);
    const r = await qf(path + url.search);
    return json(await r.text(), r.status, r.ok ? 7 : 0);
  } catch (e) {
    console.error(e);
    return json({ error: String(e.message || e) }, 502);
  }
};

export const config = { path: ['/api/quran', '/api/health', '/api/qf/*'] };
