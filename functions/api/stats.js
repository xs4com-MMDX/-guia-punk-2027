// POST /api/stats  {password}  → estadísticas de visitas (protegidas con STATS_PASSWORD).
import { json, checkPassword, readBody } from '../../lib/api.js';

export async function onRequestPost({ request, env }) {
  const body = await readBody(request);
  const auth = await checkPassword(body.password, env.STATS_PASSWORD);
  if (!auth.ok) return json({ ok: false, error: auth.error }, 401);
  if (!env.VISITS) return json({ ok: false, error: 'Contador no configurado (falta el KV VISITS).' }, 503);

  const keys = [];
  let cursor;
  do {
    const page = await env.VISITS.list({ prefix: 'd:', cursor });
    keys.push(...page.keys.map(k => k.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);

  const days = [];
  for (const name of keys.sort().slice(-400)) {
    const raw = await env.VISITS.get(name);
    if (raw) days.push({ day: name.slice(2), ...JSON.parse(raw) });
  }
  return json({ ok: true, days });
}
