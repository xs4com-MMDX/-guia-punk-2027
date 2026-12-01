// POST /api/data  {password}  → devuelve data.json actual del repositorio (con su sha) para editarlo.
import { json, checkPassword, readBody, github, b64decode } from '../../lib/api.js';

export async function onRequestPost({ request, env }) {
  const body = await readBody(request);
  const auth = await checkPassword(body.password, env.EDIT_PASSWORD);
  if (!auth.ok) return json({ ok: false, error: auth.error }, 401);
  try {
    const f = await github(env).call('data.json');
    return json({ ok: true, sha: f.sha, data: JSON.parse(b64decode(f.content)) });
  } catch (e) {
    return json({ ok: false, error: e.message }, 502);
  }
}
