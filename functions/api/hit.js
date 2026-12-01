// POST /api/hit  → cuenta una visita. Guarda solo totales agregados por día, país y ciudad (sin IPs).
// Visitante único = huella diaria (hash de IP + navegador + día) que caduca a las 48 h.
import { json, sha256 } from '../../lib/api.js';

export async function onRequestPost({ request, env }) {
  if (!env.VISITS) return json({ ok: false, error: 'Contador no configurado.' }, 503);
  const ua = request.headers.get('User-Agent') || '';
  if (/bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(ua)) return json({ ok: true, ignored: true });

  const day = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get('CF-Connecting-IP') || '';
  const uk = `u:${day}:${(await sha256(ip + '|' + ua + '|' + day)).slice(0, 20)}`;
  const isNew = !(await env.VISITS.get(uk));

  const cf = request.cf || {};
  const country = cf.country || '??';
  const city = cf.city ? `${cf.city} (${country})` : country;
  const dk = `d:${day}`;
  const d = JSON.parse((await env.VISITS.get(dk)) || '{"v":0,"u":0,"c":{},"city":{}}');
  d.v += 1;
  d.c[country] = (d.c[country] || 0) + 1;
  d.city[city] = (d.city[city] || 0) + 1;
  if (isNew) {
    d.u += 1;
    await env.VISITS.put(uk, '1', { expirationTtl: 172800 });
  }
  await env.VISITS.put(dk, JSON.stringify(d));
  return json({ ok: true });
}
