/* Cullen Studios: animated canvas backgrounds.
   Any <canvas data-scene="NAME" data-colors="#bg,#c1,#c2,#c3"> on the page gets the scene NAME from Scenes.registry.
   A new game can use any existing scene in games.json, or add one here: Scenes.add('name', function (g) { ... }).
   A scene is a function that gets a context object g = {ctx, w, h, t (seconds), dt, c: [colors], rnd (seeded random), state: {}}
   and draws one frame. Scenes run only while on screen, at most 2x pixel density, and draw a single still frame
   for visitors who ask for reduced motion. */
(function (w) {
  'use strict';
  var registry = {}, live = [], reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function seeded(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rgba(hex, a) { hex = hex.replace('#', ''); if (hex.length === 3) hex = hex.replace(/./g, '$&$&'); var n = parseInt(hex, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

  function mount(cv) {
    var name = cv.getAttribute('data-scene'), fn = registry[name] || registry.stars;
    var colors = (cv.getAttribute('data-colors') || '#0b0c18,#ffffff,#8ab4ff,#ff7a3c').split(',');
    var g = { ctx: cv.getContext('2d'), w: 0, h: 0, t: 0, dt: 0, c: colors, rgba: rgba, rnd: seeded(hash(name + colors.join())), state: {}, pointer: { x: .5, y: .5 }, flip: !!cv.closest('.flip') };
    // a mirrored band flips its canvas with CSS; g.text draws words the right way round anyway
    g.text = function (str, tx, ty) { var x = g.ctx; if (!g.flip) { x.fillText(str, tx, ty); return; } x.save(); x.translate(tx, ty); x.scale(-1, 1); x.fillText(str, 0, 0); x.restore(); };
    var item = { cv: cv, g: g, fn: fn, on: false, last: 0 };
    function size() {
      var r = cv.getBoundingClientRect(), d = Math.min(w.devicePixelRatio || 1, 2);
      if (r.width * r.height * d * d > 3.2e6) d = Math.max(1, Math.sqrt(3.2e6 / (r.width * r.height)));   // keep big screens light
      cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
      g.w = r.width; g.h = r.height; g.ctx.setTransform(d, 0, 0, d, 0, 0); g.state = {}; g.rnd = seeded(hash(name + colors.join()));
      if (reduce || !item.on) frame(item, 0, true);
    }
    var ro = new ResizeObserver(size); ro.observe(cv);
    var io = new IntersectionObserver(function (es) { item.on = es[0].isIntersecting; if (item.on) item.last = 0; }, { rootMargin: '120px' });
    io.observe(cv);
    cv.parentNode.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); g.pointer.x = (e.clientX - r.left) / r.width; g.pointer.y = (e.clientY - r.top) / r.height; });
    live.push(item); size();
  }
  function frame(item, now, still) {
    var g = item.g;
    if (still) { g.t = 9; g.dt = 0; } else { g.dt = item.last ? Math.min(.05, (now - item.last) / 1000) : .016; g.t += g.dt; item.last = now; }
    try { item.fn(g); } catch (e) { item.fn = function () {}; }
  }
  function loop(now) { for (var i = 0; i < live.length; i++) if (live[i].on) frame(live[i], now); w.requestAnimationFrame(loop); }

  /* ---------- shared scenes ---------- */
  // Deep-space field with slow parallax stars and the occasional comet: the studio's own sky.
  registry.stars = function (g) {
    var x = g.ctx, s = g.state, c = g.c, i;
    if (!s.stars) { s.stars = []; var n = Math.round(g.w * g.h / 2600); for (i = 0; i < n; i++) s.stars.push({ x: g.rnd() * g.w, y: g.rnd() * g.h, z: .2 + g.rnd() * .8, p: g.rnd() * 6.3 }); s.comets = []; }
    x.fillStyle = c[0]; x.fillRect(0, 0, g.w, g.h);
    var px = (g.pointer.x - .5) * 18, py = (g.pointer.y - .5) * 12;
    for (i = 0; i < s.stars.length; i++) {
      var st = s.stars[i], tw = .55 + .45 * Math.sin(g.t * (1 + st.z * 2) + st.p);
      x.fillStyle = rgba(c[1], tw * st.z);
      var sx = (st.x + px * st.z + g.t * 4 * st.z) % g.w, sy = st.y + py * st.z;
      x.fillRect(sx, sy, st.z * 1.8, st.z * 1.8);
    }
    if (g.rnd() < g.dt * .5 && s.comets.length < 2) s.comets.push({ x: g.rnd() * g.w * .6, y: -20, v: 420 + g.rnd() * 260, a: .52 + g.rnd() * .2, l: 0 });
    for (i = s.comets.length - 1; i >= 0; i--) {
      var k = s.comets[i]; k.l += g.dt; k.x += Math.cos(k.a) * k.v * g.dt * 1.6; k.y += Math.sin(k.a) * k.v * g.dt;
      var tail = x.createLinearGradient(k.x, k.y, k.x - 180, k.y - 110);
      tail.addColorStop(0, rgba(c[2] || c[1], .9)); tail.addColorStop(1, rgba(c[2] || c[1], 0));
      x.strokeStyle = tail; x.lineWidth = 2; x.beginPath(); x.moveTo(k.x, k.y); x.lineTo(k.x - 180, k.y - 110); x.stroke();
      if (k.y > g.h + 40 || k.x > g.w + 200) s.comets.splice(i, 1);
    }
  };

  w.Scenes = {
    registry: registry,
    add: function (name, fn) { registry[name] = fn; },
    start: function () {
      var cs = document.querySelectorAll('canvas[data-scene]');
      for (var i = 0; i < cs.length; i++) mount(cs[i]);
      if (!reduce) w.requestAnimationFrame(loop);
    }
  };
})(window);
