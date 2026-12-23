// Public connection details. The key only allows what supabase/schema.sql lets visitors do.
const DB = { url: 'https://mwdgqgekuorxvslokizr.supabase.co', key: 'sb_publishable_ETkuT2WnAkkn_z8f_oNpyw_82Fr2yeX' };
DB.call = async (path, { method = 'GET', body, token, ms = 10000, prefer, keep } = {}) => {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    const h = { apikey: DB.key, 'Content-Type': 'application/json' };
    if (token) h.Authorization = 'Bearer ' + token;
    if (prefer) h.Prefer = prefer;
    const r = await fetch(DB.url + path, { method, headers: h, body: body && JSON.stringify(body), signal: c.signal, cache: 'no-store', keepalive: !!keep });
    const text = await r.text(), j = text ? JSON.parse(text) : null;
    if (!r.ok) throw Object.assign(new Error(j?.message || j?.msg || r.status), { status: r.status, code: j?.code || j?.error_code });
    return j;
  } finally { clearTimeout(t); }
};
