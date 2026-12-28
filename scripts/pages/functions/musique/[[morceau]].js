// La musique par morceaux (28/12/2026) : Cloudflare Pages ignore l'en-tête Range et rend tout le fichier (200) ; Safari, sur
// iPhone surtout, demande d'abord deux octets et ne joue pas un son qui ne répond pas 206. Fonction de Cloudflare Pages,
// envoyée avec le site par scripts/publie.mjs ; elle ne sert que /musique/ (le reste ne compte pas dans le quota gratuit).
export async function onRequest({ request, env }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const r = await env.ASSETS.fetch(new Request(request.url));
  if (r.status !== 200) return r;
  const h = new Headers({ 'Content-Type': r.headers.get('Content-Type') || 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*', /* (le jeu ouvert ailleurs, l'Artifact d'essai) */ 'Cache-Control': 'public, max-age=2592000', 'X-Content-Type-Options': 'nosniff' });
  const corps = await r.arrayBuffer(), n = corps.byteLength, tete = request.method === 'HEAD';
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (!m || (!m[1] && !m[2])) { h.set('Content-Length', n); return new Response(tete ? null : corps, { headers: h }); }
  const a = m[1] ? +m[1] : Math.max(0, n - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (a >= n || a > b) { h.set('Content-Range', `bytes */${n}`); return new Response(null, { status: 416, headers: h }); }
  h.set('Content-Range', `bytes ${a}-${b}/${n}`); h.set('Content-Length', b - a + 1);
  return new Response(tete ? null : corps.slice(a, b + 1), { status: 206, headers: h });
}
