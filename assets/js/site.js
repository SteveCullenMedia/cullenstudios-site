/* Cullen Studios home page: motion and the email form. Everything here is optional polish: the page reads fine without it. */
(function (w, d) {
  'use strict';
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = w.SITE || {};

  /* The game was renamed: old #sentience-protocol links go to its new section. */
  if (w.location.hash === '#sentience-protocol') {
    try { w.history.replaceState(null, '', '#x47-unbound'); } catch (e) {}
    var moved = d.getElementById('x47-unbound'); if (moved) moved.scrollIntoView();
  }

  /* Analytics + Kit (shared Cullen Studios stack; off until config.js fills it in) */
  var stack = w.DemoStack ? w.DemoStack.config(S).start({ visits: false }) : null;
  function track(n, p) { try { if (stack) stack.track(n, p); } catch (e) {} }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-ev]');
    if (a) track(a.getAttribute('data-ev'), { game: a.getAttribute('data-game') || '' });
  });

  /* game_read: someone actually looked at a game, at most once per game per visit. Its clip played 3+ seconds while on screen, or they scrolled/swiped its screenshot strip. */
  var read = {};
  function gameRead(el, how) {
    var sec = el && el.closest && el.closest('section.game'), g = sec && sec.id;
    if (!g || read[g]) return;
    read[g] = 1; track('game_read', { game: g, how: how });
  }

  /* Hero: the games orbit the studio mark along the swoosh's angle. Front worlds pass over the mark, back ones under it.
     They start (and, with reduced motion, stay) where no name hides another or goes far under the mark.
     They keep an equal distance along the ring (not an equal angle, which crowds the ring's two ends), and get smaller as the studio makes more of them. */
  var orbit = d.getElementById('orbit');
  if (orbit) {
    var worlds = [].slice.call(orbit.querySelectorAll('.world')), n = worlds.length, spin = -.24, speed = reduce ? 0 : .11, hover = false;
    orbit.style.setProperty('--many', Math.min(1, Math.sqrt(7 / n)).toFixed(3));
    orbit.addEventListener('pointerenter', function () { hover = true; });
    orbit.addEventListener('pointerleave', function () { hover = false; });
    orbit.addEventListener('focusin', function () { hover = true; });
    orbit.addEventListener('focusout', function () { hover = false; });
    var tilt = -0.42, cos = Math.cos(tilt), sin = Math.sin(tilt), last = 0, ring = { W: 0, H: 0 }, STEPS = 360;
    /* The ring for this size of stage: at[i] is how far along it (0 to 1) the angle i/STEPS of a turn lies. */
    var measure = function (W, H) {
      var small = W < 520 && w.innerWidth <= 860, rx = W * (small ? .4 : .47), ry = small ? H * .4 : Math.min(H * .32, W * .3), at = [0], i, a, b;
      for (i = 1; i <= STEPS; i++) { a = (i - 1) / STEPS * Math.PI * 2; b = i / STEPS * Math.PI * 2; at[i] = at[i - 1] + Math.hypot((Math.cos(b) - Math.cos(a)) * rx, (Math.sin(b) - Math.sin(a)) * ry); }
      for (i = 0, b = at[STEPS] || 1; i <= STEPS; i++) at[i] /= b;
      ring = { W: W, H: H, rx: rx, ry: ry, at: at };
    };
    var angle = function (u) {
      u -= Math.floor(u); var lo = 0, hi = STEPS, mid;
      while (hi - lo > 1) { mid = (lo + hi) >> 1; if (ring.at[mid] <= u) lo = mid; else hi = mid; }
      return (lo + (u - ring.at[lo]) / ((ring.at[hi] - ring.at[lo]) || 1)) / STEPS * Math.PI * 2;
    };
    var place = function (now) {
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      var target = hover ? speed * .12 : speed; place.v = (place.v || speed) + (target - (place.v || speed)) * Math.min(1, dt * 4); spin += place.v * dt;
      var W = orbit.clientWidth, H = orbit.clientHeight; if (W !== ring.W || H !== ring.H) measure(W, H);
      for (var i = 0; i < n; i++) {
        var a = angle(spin / (Math.PI * 2) + i / n), ex = Math.cos(a) * ring.rx, ey = Math.sin(a) * ring.ry;
        var x = W / 2 + ex * cos - ey * sin, y = H / 2 + ex * sin + ey * cos, depth = (Math.sin(a) + 1) / 2;   // 0 back, 1 front
        var s = .62 + depth * .5, el = worlds[i];
        el.style.transform = 'translate(' + (x).toFixed(1) + 'px,' + (y).toFixed(1) + 'px) translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
        el.style.zIndex = depth > .5 ? 6 : 2;
        el.style.filter = depth > .75 ? '' : 'brightness(' + (.6 + depth * .53).toFixed(2) + ')';   // back worlds sit in shadow, not see-through
        el.style.setProperty('--ls', Math.min(1.4, .95 / s).toFixed(3));   // keep every name readable at any depth
      }
      if (!reduce) w.requestAnimationFrame(place);
    };
    w.requestAnimationFrame(place);
    if (reduce) w.addEventListener('resize', function () { place(0); });
  }

  /* Reveal sections as they arrive, and lean the key art toward the pointer */
  if (!reduce && 'IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    d.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else d.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });

  if (!reduce && w.matchMedia('(hover: hover)').matches) {
    d.querySelectorAll('.tilt').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        el.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg'); el.style.setProperty('--ry', (px * 10).toFixed(2) + 'deg');
        el.style.setProperty('--gx', ((px + .5) * 100).toFixed(1) + '%'); el.style.setProperty('--gy', ((py + .5) * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  /* Gameplay clips: play muted while on screen, pause when not. With reduced motion they wait for a tap. */
  d.querySelectorAll('.clip video').forEach(function (v) {
    var lt = 0, got = 0;   // seconds actually played (the loop restarting or a seek does not count)
    v.addEventListener('timeupdate', function () { var dt = v.currentTime - lt; lt = v.currentTime; if (!v.paused && dt > 0 && dt < 1) got += dt; if (got >= 3) gameRead(v, 'clip'); });
    if (reduce || !('IntersectionObserver' in w)) { v.controls = true; v.preload = 'metadata'; return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); } else v.pause(); });
    }, { threshold: .35 }).observe(v);
  });

  /* Screenshot strips: arrows scroll the native scroller */
  d.querySelectorAll('.shots').forEach(function (box) {
    var strip = box.querySelector('.strip');
    strip.addEventListener('scroll', function () { if (strip.scrollLeft > 8) gameRead(strip, 'shots'); }, { passive: true });
    box.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () { strip.scrollBy({ left: strip.clientWidth * .8 * +b.getAttribute('data-dir'), behavior: reduce ? 'auto' : 'smooth' }); });
    });
  });

  /* The title ribbon only runs while it's on screen: smoother scrolling (Safari) and less battery */
  var rib = d.querySelector('.ribbon');
  if (rib) {   // the names are in it twice, for the loop: the same pace however many there are, and once each where it stands still
    var names = rib.querySelectorAll('a'), half = names.length / 2; rib.querySelector('.run').style.animationDuration = (half * 5.7).toFixed(1) + 's';
    for (var ri = half; ri < names.length; ri++) { names[ri].setAttribute('aria-hidden', 'true'); names[ri].tabIndex = -1; if (reduce) names[ri].style.display = 'none'; }
  }
  if (rib && 'IntersectionObserver' in w) new IntersectionObserver(function (es) { rib.classList.toggle('off', !es[0].isIntersecting); }).observe(rib);

  /* Sticky header turns solid after the hero */
  var head = d.querySelector('.top');
  if (head) { var onS = function () { head.classList.toggle('solid', w.scrollY > 40); }; w.addEventListener('scroll', onS, { passive: true }); onS(); }

  /* Email sign-up (Kit). Kit's reply cannot be read from another site, so a request that went out counts as sent. */
  var form = d.getElementById('signup');
  if (form) {
    var msg = form.querySelector('.msg'), btn = form.querySelector('button');
    if (!(stack && stack.kitOn())) { form.querySelector('.r').hidden = true; msg.textContent = 'Sign-ups open soon. Meanwhile, write to support@thecullenstudios.com and we’ll add you by hand.'; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.querySelector('.hp').value) return;   // bots fill the hidden field
      var em = form.querySelector('input[type=email]').value.trim();
      if (!w.DemoStack.validEmail(em)) { msg.textContent = 'That email address doesn’t look right. Try again?'; return; }
      btn.disabled = true; msg.textContent = 'Sending…';
      stack.kitSubmit(em).then(function () { form.classList.add('done'); msg.textContent = 'You’re on the list. Check your inbox to confirm.'; },
        function () { btn.disabled = false; msg.textContent = 'That didn’t go through. Please try again in a moment.'; });
    });
  }

  if (w.Scenes) w.Scenes.start();
  var y = d.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
})(window, document);
