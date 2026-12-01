// POST /api/save  {password, sha, data, message, image?: {name, b64}}
// Guarda data.json (y opcionalmente una foto en img/) en el repositorio. Si alguien cambió data.json
// mientras tanto (sha distinto), GitHub responde 409 y el navegador vuelve a leer y reintenta.
import { json, checkPassword, readBody, github, b64encode } from '../../lib/api.js';

export async function onRequestPost({ request, env }) {
  const body = await readBody(request);
  const auth = await checkPassword(body.password, env.EDIT_PASSWORD);
  if (!auth.ok) return json({ ok: false, error: auth.error }, 401);
  if (!body.data || !Array.isArray(body.data.bands) || !body.sha) return json({ ok: false, error: 'Datos incompletos.' }, 400);

  const gh = github(env);
  const message = String(body.message || 'Edición desde la web').slice(0, 200);
  try {
    let photo = null;
    if (body.image && body.image.b64) {
      const name = String(body.image.name || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (!name) return json({ ok: false, error: 'Nombre de foto no válido.' }, 400);
      if (body.image.b64.length > 3_000_000) return json({ ok: false, error: 'La foto es demasiado grande.' }, 413);
      const path = `img/${name}.jpg`;
      let sha;
      try { sha = (await gh.call(path)).sha; } catch (e) { if (e.status !== 404) throw e; }
      await gh.call(path, 'PUT', { message: 'Foto: ' + name, content: body.image.b64, branch: gh.branch, ...(sha ? { sha } : {}) });
      photo = path;
    }
    const res = await gh.call('data.json', 'PUT', {
      message,
      content: b64encode(JSON.stringify(body.data, null, 2) + '\n'),
      sha: body.sha,
      branch: gh.branch
    });
    return json({ ok: true, sha: res.content.sha, photo });
  } catch (e) {
    const status = e.status === 409 || e.status === 422 ? 409 : 502;
    return json({ ok: false, error: status === 409 ? 'Los datos cambiaron mientras editabas. Reintentando…' : e.message }, status);
  }
}
