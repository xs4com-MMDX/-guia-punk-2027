// Utilidades compartidas por las funciones de Cloudflare Pages.
export const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Comparación de contraseñas sin atajos de tiempo; si falla, espera un poco para frenar ataques de fuerza bruta.
export async function checkPassword(given, expected) {
  if (!expected) return { ok: false, error: 'La contraseña aún no está configurada en Cloudflare.' };
  const [a, b] = await Promise.all([sha256(String(given || '')), sha256(String(expected))]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  if (diff !== 0) {
    await new Promise(r => setTimeout(r, 800));
    return { ok: false, error: 'Contraseña incorrecta.' };
  }
  return { ok: true };
}

export async function readBody(request) {
  try { return await request.json(); } catch { return {}; }
}

// Acceso al repositorio de GitHub con el token guardado como secreto en Cloudflare.
export function github(env) {
  const repo = env.GITHUB_REPO || 'xs4com-MMDX/-guia-punk-2027';
  const branch = env.GITHUB_BRANCH || 'main';
  const call = async (path, method = 'GET', body) => {
    if (!env.GITHUB_TOKEN) throw new Error('Falta el secreto GITHUB_TOKEN en Cloudflare.');
    const url = `https://api.github.com/repos/${repo}/contents/${path}` + (method === 'GET' ? `?ref=${encodeURIComponent(branch)}` : '');
    const r = await fetch(url, {
      method,
      headers: {
        Authorization: 'Bearer ' + env.GITHUB_TOKEN,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'guia-punk-2027',
        ...(body ? { 'content-type': 'application/json' } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const text = await r.text();
    if (!r.ok) { const e = new Error(`GitHub ${r.status}: ${text.slice(0, 200)}`); e.status = r.status; throw e; }
    return JSON.parse(text);
  };
  return { call, branch };
}

export const b64encode = str => {
  const bytes = new TextEncoder().encode(str);
  let bin = ''; for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
export const b64decode = b64 => {
  const bin = atob(b64.replace(/\n/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
};
