// The studio home page's counter events, end to end: node qa/stats_rig.js
// Serves this folder under the live host name (thecullenstudios.com) on this machine and catches every message to
// pulse.thecullenstudios.com (and the other analytics hosts), so nothing reaches a real service.
// Checks: page_view on load (flags, g=cullen-studios), a click event (g = the game), game_read once per game
// (by scrolling a screenshot strip: how=shots; by a clip playing 3+ seconds on screen: how=clip, if this Chromium can play the clips),
// no cookies, and nothing sent from another host. Prints PASS/FAIL lines; exits 1 on any FAIL.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), HOST = 'thecullenstudios.com', PORT = 8900 + Math.floor(Math.random() * 90);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.mp4': 'video/mp4', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(root, u); if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); }
    const t = MIME[path.extname(f)] || 'application/octet-stream';
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');   // video needs ranges
    if (m) { const a = +m[1], b = m[2] ? +m[2] : d.length - 1; r.writeHead(206, { 'content-type': t, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${d.length}`, 'content-length': b - a + 1 }); return r.end(d.slice(a, b + 1)); }
    r.writeHead(200, { 'content-type': t, 'accept-ranges': 'bytes' }); r.end(d); });
}).listen(PORT);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', `--host-resolver-rules=MAP ${HOST} 127.0.0.1, MAP www.${HOST} 127.0.0.1`] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const pg = await ctx.newPage(); const base = `http://${HOST}:${PORT}`;
  const pulse = [], other = [], errs = [], A = [];
  const chk = (ok, what, got) => A.push((ok ? 'PASS ' : 'FAIL ') + what + (ok ? '' : '  got: ' + JSON.stringify(got)));
  pg.on('pageerror', e => errs.push(e.message));
  await ctx.route(/pulse\.thecullenstudios\.com\//, r => { let d; try { d = JSON.parse(r.request().postData() || ''); } catch (e) { d = { bad: 1 }; } pulse.push({ ...d, _ct: r.request().headers()['content-type'] || '' }); r.fulfill({ status: 204, body: '' }); });
  await ctx.route(/umami\.(is|dev)|cloudflareinsights\.com|kit\.com/, r => { other.push(new URL(r.request().url()).host); r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
  await pg.goto(base + '/?utm_source=rigtest'); await pg.waitForTimeout(2500);
  const pv = pulse.filter(e => e.n === 'page_view');
  chk(pv.length === 1 && pv[0].g === 'cullen-studios' && pv[0].h === HOST && pv[0].p === '/' && pv[0].fv === 1 && pv[0].fd === 1 && pv[0].fe === 1 && pv[0].u === 'rigtest' && pv[0].r === '' && /^text\/plain/.test(pv[0]._ct), 'page_view on load: g=cullen-studios, h, p, fv=fd=fe=1, u=rigtest, text/plain', pv);
  // a click event: stop the navigation so the page stays
  const slug = await pg.evaluate(() => { const a = document.querySelector('a[data-ev="play_web"]'); return a && a.getAttribute('data-game'); });
  chk(!!slug, 'page has a play_web link with a game', slug);
  await pg.evaluate(() => document.addEventListener('click', e => { if (e.target.closest('a[data-ev]')) e.preventDefault(); }, true));
  await pg.evaluate(s => document.querySelector(`a[data-ev="play_web"][data-game="${s}"]`).click(), slug); await pg.waitForTimeout(500);
  const ck = pulse.filter(e => e.n === 'play_web');
  chk(ck.length === 1 && ck[0].g === slug && ck[0].fv === 1 && ck[0].x.game === slug, 'play_web click: g = the game, fv=1', ck);
  // a second click on the same game: fv flips to 0
  await pg.evaluate(s => document.querySelector(`a[data-ev="play_web"][data-game="${s}"]`).click(), slug); await pg.waitForTimeout(400);
  const ck2 = pulse.filter(e => e.n === 'play_web');
  chk(ck2.length === 2 && ck2[1].fv === 0 && ck2[1].fd === 0, 'second click on the same game: fv=0, fd=0', ck2.map(e => [e.fv, e.fd]));
  // game_read by scrolling each game's strip (once per game, however many times)
  const games = await pg.evaluate(() => [...document.querySelectorAll('section.game')].filter(s => s.querySelector('.strip')).map(s => s.id));
  chk(games.length >= 2, 'at least two games have a screenshot strip', games);
  const before = pulse.filter(e => e.n === 'game_read').length;
  for (const g of games.slice(0, 2)) {
    for (let k = 0; k < 3; k++) { await pg.evaluate(g => { const s = document.querySelector(`#${g} .strip`); s.scrollBy({ left: 150, behavior: 'instant' }); }, g); await pg.waitForTimeout(250); }
  }
  const gr = pulse.filter(e => e.n === 'game_read');
  chk(gr.length - before === 2 && gr.every(e => e.x.how === 'shots' && e.g === e.x.game && games.includes(e.g)) && new Set(gr.map(e => e.g)).size === gr.length, 'game_read how=shots: once per game (3 scrolls each, 1 message each)', gr);
  // an untouched strip sends nothing
  chk(!gr.some(e => e.g === games[2]), 'a strip nobody touched sent no game_read', gr.map(e => e.g));
  // game_read by clip: needs a browser that can play the mp4; otherwise reported as skipped
  const clipGame = await pg.evaluate(() => { const v = [...document.querySelectorAll('.clip video')].pop(); return v ? v.closest('section.game').id : null; });
  let clipNote = 'SKIP clip test: no clip on the page';
  if (clipGame && !gr.some(e => e.g === clipGame)) {
    const can = await pg.evaluate(() => { const v = document.createElement('video'); return v.canPlayType('video/mp4; codecs="avc1.42E01E"'); });
    if (!can) clipNote = 'SKIP clip test: this Chromium cannot play H.264 (the clip is covered by the shots path and by reading the code)';
    else {
      await pg.evaluate(g => document.getElementById(g).scrollIntoView({ block: 'center' }), clipGame); await pg.waitForTimeout(6000);
      const cr = pulse.filter(e => e.n === 'game_read' && e.g === clipGame);
      chk(cr.length === 1 && cr[0].x.how === 'clip', 'game_read how=clip after 3+ seconds of the clip on screen', cr); clipNote = '';
    }
  } else if (clipGame) clipNote = 'SKIP clip test: that game was already counted by its strip';
  // no cookies, and only the expected hosts
  chk((await ctx.cookies()).length === 0, 'no cookies set', await ctx.cookies());
  chk(pulse.every(e => !('id' in e) && JSON.stringify(e).length < 600), 'messages are small and carry no id', 0);
  chk(errs.length === 0, 'no page errors', errs);
  // not on the live host: nothing is sent
  const pg2 = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const n0 = pulse.length;
  await pg2.context().route(/pulse\.thecullenstudios\.com\//, r => { pulse.push({ n: 'OFFHOST' }); r.fulfill({ status: 204, body: '' }); });
  await pg2.goto(`http://127.0.0.1:${PORT}/`); await pg2.waitForTimeout(1500);
  chk(pulse.length === n0, 'on a host that is not thecullenstudios.com nothing is sent', pulse.slice(n0));
  console.log(A.join('\n')); if (clipNote) console.log(clipNote); console.log('messages caught:', pulse.length, pulse.map(e => e.n).join(' '));
  await b.close(); srv.close(); if (A.some(l => l.startsWith('FAIL'))) process.exitCode = 1;
})();
