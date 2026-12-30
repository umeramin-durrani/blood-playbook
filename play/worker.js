// The Cloudflare Worker behind the live game. It serves the files of this folder straight from
// the main branch, so a push updates the game within a few minutes. Nothing else is reachable.
const REPO = 'https://raw.githubusercontent.com/umeramin-durrani/blood-playbook/main/'
const FILES = {
  '/': ['play/index.html', 'text/html; charset=utf-8'],
  '/levels.js': ['play/levels.js', 'text/javascript; charset=utf-8'],
  '/login-wasm.js': ['play/login-wasm.js', 'text/javascript; charset=utf-8'],
  '/game.js': ['play/game.js', 'text/javascript; charset=utf-8'],
  '/NOTICES.txt': ['play/NOTICES.txt', 'text/plain; charset=utf-8'],
  '/hero.jpg': ['assets/hero.jpg', 'image/jpeg'],
}

export default {
  async fetch(request) {
    const { pathname, origin } = new URL(request.url)
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 })
    if (pathname === '/index.html') return Response.redirect(origin + '/', 301)
    if (!Object.hasOwn(FILES, pathname)) return new Response('Not found', { status: 404 })
    const [file, type] = FILES[pathname]
    const source = await fetch(REPO + file, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '300-599': 0 } } })
    if (!source.ok) return new Response('The game is taking a short break. Please try again in a minute.', { status: 503, headers: { 'Retry-After': '60' } })
    return new Response(request.method === 'HEAD' ? null : source.body, {
      headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' },
    })
  },
}
