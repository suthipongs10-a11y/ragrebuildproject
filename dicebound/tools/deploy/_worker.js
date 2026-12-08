const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', wav: 'audio/wav', css: 'text/css', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let key = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    if (key === '') key = 'index.html';
    const body = await env.SITE.get(key, 'arrayBuffer');
    if (!body) return new Response('Not found', { status: 404 });
    const ext = key.split('.').pop();
    const hashed = key.startsWith('assets/');
    return new Response(body, { headers: { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': hashed ? 'public, max-age=31536000, immutable' : 'public, max-age=300' } });
  },
};
