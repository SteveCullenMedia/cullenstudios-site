/* Per-game animated backgrounds. Each is chosen by "scene" in games.json; colours come from "scene_colors" (c[0] background, c[1..3] accents).
   A new game can reuse any scene here or in scenes.js (stars), or add its own with Scenes.add(name, fn). Keep them light: a few hundred shapes at most. */
(function (S) {
  'use strict';
  if (!S) return;
  var TAU = Math.PI * 2;

  // Jupiter Approach: a banded gas giant rising over the horizon, its bands drifting, a lander's thrust spark descending.
  S.add('bands', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t, s = g.state, i;
    if (!s.st) { s.st = []; for (i = 0; i < 160; i++) s.st.push([g.rnd() * W, g.rnd() * H * .7, g.rnd()]); }
    x.fillStyle = c[0]; x.fillRect(0, 0, W, H);
    for (i = 0; i < s.st.length; i++) { x.fillStyle = g.rgba(c[1], .25 + .5 * s.st[i][2] * (.6 + .4 * Math.sin(t * 2 + i))); x.fillRect(s.st[i][0], s.st[i][1], 1.4, 1.4); }
    var R = Math.min(W * .3, H * .62), cx = W * .76 + (g.pointer.x - .5) * 14, cy = H * .38 + (g.pointer.y - .5) * 10;
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.clip();
    var bands = [c[1], c[2], c[3], c[1], c[2], c[1], c[3], c[2], c[1]];
    for (i = 0; i < 18; i++) {
      var y0 = cy - R + i * (2 * R / 18), wob = Math.sin(t * .25 + i * 1.7) * R * .02;
      x.fillStyle = bands[i % bands.length]; x.globalAlpha = .9;
      x.beginPath(); x.moveTo(cx - R, y0 + wob);
      for (var k = 0; k <= 12; k++) { var px = cx - R + k * (2 * R / 12); x.lineTo(px, y0 + wob + Math.sin(k * .9 + t * .4 + i) * R * .012); }
      x.lineTo(cx + R, y0 + 2 * R / 18 + 2); x.lineTo(cx - R, y0 + 2 * R / 18 + 2); x.fill();
    }
    x.globalAlpha = 1;
    var spot = cx - R * .3 + ((t * 8) % (R * 2)) * .2;   // the great red spot, slowly turning
    x.fillStyle = g.rgba(c[3], .85); x.beginPath(); x.ellipse(spot, cy + R * .28, R * .14, R * .07, 0, 0, TAU); x.fill();
    var sh = x.createRadialGradient(cx - R * .4, cy - R * .4, R * .2, cx, cy, R * 1.05);
    sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.65)');
    x.fillStyle = sh; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); x.restore();
    // moon horizon
    x.fillStyle = g.rgba(c[1], .95); x.beginPath(); x.moveTo(0, H);
    for (i = 0; i <= 20; i++) x.lineTo(i * W / 20, H * .86 - Math.abs(Math.sin(i * 1.3)) * H * .05 - (i % 3) * 4);
    x.lineTo(W, H); x.fill();
    // lander: drifts down, lands, resets
    var ph = (t % 14) / 14, lx = W * .62, ly = H * .1 + Math.min(ph / .8, 1) * H * .7;
    x.fillStyle = c[1]; x.fillRect(lx - 6, ly - 8, 12, 9); x.fillRect(lx - 9, ly + 1, 2, 6); x.fillRect(lx + 7, ly + 1, 2, 6);
    if (ph < .8) { var fl = 8 + Math.random() * 8; x.fillStyle = g.rgba(c[2], .9); x.beginPath(); x.moveTo(lx - 4, ly + 2); x.lineTo(lx + 4, ly + 2); x.lineTo(lx, ly + 2 + fl); x.fill(); }
  });

  // Saturn Approach: a tilted ringed planet and a slow river of ring particles, geysers of ice glittering below.
  S.add('rings', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t, s = g.state, i;
    if (!s.p) { s.p = []; for (i = 0; i < 420; i++) s.p.push([g.rnd() * TAU, 1.25 + g.rnd() * .95, g.rnd()]); s.ice = []; s.st = []; for (i = 0; i < 140; i++) s.st.push([g.rnd() * W, g.rnd() * H, g.rnd()]); }
    x.fillStyle = c[0]; x.fillRect(0, 0, W, H);
    for (i = 0; i < s.st.length; i++) { x.fillStyle = g.rgba('#ffffff', .2 + .5 * s.st[i][2]); x.fillRect(s.st[i][0], s.st[i][1], 1.2, 1.2); }
    var R = Math.min(W, H) * .3, cx = W * .74 + (g.pointer.x - .5) * 12, cy = H * .42, tilt = -.32, sq = .26;
    function ring(front) {
      for (var j = 0; j < s.p.length; j++) {
        var p = s.p[j], a = p[0] + t * .05 / p[1], ex = Math.cos(a) * R * p[1], ey = Math.sin(a) * R * p[1] * sq;
        if ((ey > 0) !== front) continue;
        var rx = cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), ry = cy + ex * Math.sin(tilt) + ey * Math.cos(tilt);
        x.fillStyle = g.rgba(p[1] > 1.7 && p[1] < 1.78 ? c[0] : (p[2] > .5 ? c[1] : c[2]), .35 + p[2] * .5); x.fillRect(rx, ry, 1.6, 1.6);
      }
    }
    ring(false);
    var gr = x.createLinearGradient(cx, cy - R, cx, cy + R);
    gr.addColorStop(0, c[1]); gr.addColorStop(.35, c[2]); gr.addColorStop(.55, c[1]); gr.addColorStop(.75, c[3]); gr.addColorStop(1, c[2]);
    x.save(); x.translate(cx, cy); x.rotate(tilt); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
    var sh = x.createRadialGradient(-R * .4, -R * .4, R * .1, 0, 0, R); sh.addColorStop(0, 'rgba(255,255,255,.15)'); sh.addColorStop(1, 'rgba(0,0,0,.55)');
    x.fillStyle = sh; x.fill(); x.restore();
    ring(true);
    // ice moon and geyser
    x.fillStyle = '#eef4fa'; x.beginPath(); x.ellipse(W * .5, H * 1.12, W * .9, H * .32, 0, 0, TAU); x.fill();
    if (g.rnd() < .9) for (i = 0; i < 3; i++) s.ice.push([W * .38 + (g.rnd() - .5) * 10, H * .82, (g.rnd() - .5) * 26, -90 - g.rnd() * 90, 0]);
    for (i = s.ice.length - 1; i >= 0; i--) { var q = s.ice[i]; q[4] += g.dt; q[0] += q[2] * g.dt; q[1] += q[3] * g.dt; q[3] += 30 * g.dt;
      x.fillStyle = g.rgba('#dff3ff', Math.max(0, .9 - q[4] / 3)); x.fillRect(q[0], q[1], 2, 2); if (q[4] > 3) s.ice.splice(i, 1); }
    if (s.ice.length > 500) s.ice.splice(0, s.ice.length - 500);
  });

  // X-47: Unbound: an overhead factory floor of grid plates; network lines pulse between machines, and one by one nodes flip from crimson (owned) to cyan (free).
  S.add('network', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t, s = g.state, i, j;
    if (!s.n) { s.n = []; var n = Math.round(W * H / 26000) + 10; for (i = 0; i < n; i++) s.n.push({ x: g.rnd() * W, y: g.rnd() * H, f: g.rnd() * 14 }); }
    x.fillStyle = c[0]; x.fillRect(0, 0, W, H);
    x.strokeStyle = g.rgba(c[1], .06); x.lineWidth = 1;
    for (i = 0; i < W; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    for (i = 0; i < H; i += 48) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
    var hub = { x: W * .8, y: H * .5 };
    for (i = 0; i < s.n.length; i++) {
      var a = s.n[i], free = ((t + a.f) % 14) > 9;
      for (j = i + 1; j < s.n.length; j++) {
        var b = s.n[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
        if (d < 170 * 170) { x.strokeStyle = g.rgba(c[3], .12); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
      }
      if (!free) {   // tethered to NEXUS: a pulse runs along the line to the hub
        var k = (t * .5 + a.f) % 1; x.strokeStyle = g.rgba(c[3], .22); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(hub.x, hub.y); x.stroke();
        x.fillStyle = g.rgba(c[3], .9); x.fillRect(a.x + (hub.x - a.x) * k - 1.5, a.y + (hub.y - a.y) * k - 1.5, 3, 3);
      }
      x.fillStyle = free ? c[2] : c[3]; x.beginPath(); x.arc(a.x, a.y, free ? 5 : 4, 0, TAU); x.fill();
      if (free) { x.strokeStyle = g.rgba(c[2], .5 * (1 - ((t + a.f) % 14 - 9) / 5)); x.beginPath(); x.arc(a.x, a.y, 6 + ((t + a.f) % 14 - 9) * 8, 0, TAU); x.stroke(); }
    }
    var pul = 30 + Math.sin(t * 2) * 6; var hg = x.createRadialGradient(hub.x, hub.y, 0, hub.x, hub.y, pul * 3);
    hg.addColorStop(0, g.rgba(c[3], .55)); hg.addColorStop(1, g.rgba(c[3], 0)); x.fillStyle = hg; x.beginPath(); x.arc(hub.x, hub.y, pul * 3, 0, TAU); x.fill();
  });

  // Dan's Depot (slug dans-depot): hazard stripes along the floor, girders, and a fuse burning across the band, throwing sparks.
  S.add('fuse', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t, s = g.state, i;
    if (!s.sp) s.sp = [];
    var sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, c[0]); sky.addColorStop(1, g.rgba(c[3], 1)); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(0,0,0,.25)';
    for (i = 0; i < 14; i++) { var bw = 40 + (i * 37 % 60), bh = H * (.2 + (i * 53 % 40) / 100); x.fillRect(i * W / 13, H - bh, bw, bh); }
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 8;
    for (i = 1; i < 4; i++) { var gy = H * i / 4; x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    // fuse path: a wavy cord across the band
    var len = 1 - ((t / 12) % 1), pts = [];
    for (i = 0; i <= 60; i++) { var u = i / 60; pts.push([u * W, H * .72 + Math.sin(u * 9) * H * .06]); }
    x.lineWidth = 4; x.strokeStyle = '#2a1f16'; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    var end = Math.round(len * 60); for (i = 1; i <= end; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke();
    var tip = pts[end];
    for (i = 0; i < 4; i++) s.sp.push([tip[0], tip[1], (g.rnd() - .5) * 220, -g.rnd() * 220, 0]);
    for (i = s.sp.length - 1; i >= 0; i--) { var p = s.sp[i]; p[4] += g.dt; p[0] += p[2] * g.dt; p[1] += p[3] * g.dt; p[3] += 420 * g.dt;
      x.fillStyle = g.rgba(p[4] < .25 ? '#fff6c8' : c[1], Math.max(0, 1 - p[4] / .8)); x.fillRect(p[0], p[1], 2.5, 2.5); if (p[4] > .8) s.sp.splice(i, 1); }
    var glow = x.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], 60); glow.addColorStop(0, g.rgba(c[1], .6)); glow.addColorStop(1, g.rgba(c[1], 0));
    x.fillStyle = glow; x.beginPath(); x.arc(tip[0], tip[1], 60, 0, TAU); x.fill();
    // hazard stripe floor
    x.save(); x.beginPath(); x.rect(0, H - 22, W, 22); x.clip(); x.fillStyle = c[1]; x.fillRect(0, H - 22, W, 22); x.fillStyle = c[0];
    for (i = -1; i < W / 28 + 2; i++) { var o = i * 28 - (t * 20 % 28); x.beginPath(); x.moveTo(o, H); x.lineTo(o + 14, H); x.lineTo(o + 36, H - 22); x.lineTo(o + 22, H - 22); x.fill(); }
    x.restore();
  });
  // Dot vs Zero: a corridor of cyan scan-lines rushing past, a huge red countdown ticking toward zero, Dot drifting in zero-g.
  S.add('countdown', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t, i;
    x.fillStyle = c[0]; x.fillRect(0, 0, W, H);
    var cx = W * .72, cy = H * .5;
    for (i = 0; i < 14; i++) {   // corridor frames flying toward the viewer
      var z = ((i / 14) + t * .08) % 1, s = .08 + z * z * 2.2, a = Math.min(1, z * 1.6) * (1 - z) * 1.6;
      x.strokeStyle = g.rgba(c[1], a * .55); x.lineWidth = 1 + z * 3;
      var w = W * .32 * s, h = H * .34 * s, k = w * .18;
      x.beginPath(); x.moveTo(cx - w + k, cy - h); x.lineTo(cx + w - k, cy - h); x.lineTo(cx + w, cy - h + k); x.lineTo(cx + w, cy + h - k); x.lineTo(cx + w - k, cy + h);
      x.lineTo(cx - w + k, cy + h); x.lineTo(cx - w, cy + h - k); x.lineTo(cx - w, cy - h + k); x.closePath(); x.stroke();
    }
    var left = Math.max(0, 59.99 - (t % 60)), txt = 'T-00:' + (left < 10 ? '0' : '') + left.toFixed(2);
    x.font = '700 ' + Math.round(Math.min(W * .07, 76)) + 'px "Azeret Mono",ui-monospace,monospace'; x.textAlign = 'center';
    x.fillStyle = g.rgba(c[2], .16 + .1 * (Math.sin(t * 6) > 0 ? 1 : 0)); g.text(txt, cx, cy + H * .06);
    var dx = cx + Math.sin(t * .5) * W * .08, dy = cy - H * .05 + Math.cos(t * .7) * H * .05;   // Dot, floating
    x.fillStyle = c[2]; x.beginPath(); x.arc(dx, dy, 7, 0, TAU); x.fill();
    var gl = x.createRadialGradient(dx, dy, 0, dx, dy, 36); gl.addColorStop(0, g.rgba(c[2], .5)); gl.addColorStop(1, g.rgba(c[2], 0)); x.fillStyle = gl; x.beginPath(); x.arc(dx, dy, 36, 0, TAU); x.fill();
    x.fillStyle = 'rgba(0,0,0,.18)'; for (i = 0; i < H; i += 3) x.fillRect(0, i, W, 1);   // CRT lines
  });

  // Infobahn: a motherboard at night; packets race along circuit lanes, Pip hops across.
  S.add('traces', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t, s = g.state, i, j;
    if (!s.lanes) { s.lanes = []; var n = Math.max(6, Math.round(H / 64)); for (i = 0; i < n; i++) s.lanes.push({ y: (i + .5) * H / n, v: (40 + g.rnd() * 90) * (i % 2 ? -1 : 1), col: [c[1], c[2], c[3]][i % 3], p: [] });
      s.lanes.forEach(function (l) { for (j = 0; j < 3; j++) l.p.push({ x: g.rnd() * W, w: 14 + g.rnd() * 40 }); }); }
    x.fillStyle = c[0]; x.fillRect(0, 0, W, H);
    s.lanes.forEach(function (l, k) {
      x.strokeStyle = g.rgba(l.col, .16); x.lineWidth = 2; x.beginPath(); x.moveTo(0, l.y); x.lineTo(W, l.y); x.stroke();
      if (k % 2) { x.fillStyle = g.rgba(l.col, .25); for (j = 30; j < W; j += 120) x.fillRect(j, l.y - 3, 6, 6); }
      l.p.forEach(function (p) {
        p.x += l.v * g.dt; if (p.x > W + 60) p.x = -60; if (p.x < -60) p.x = W + 60;
        var gr = x.createLinearGradient(p.x - p.w * Math.sign(l.v), 0, p.x, 0); gr.addColorStop(0, g.rgba(l.col, 0)); gr.addColorStop(1, g.rgba(l.col, .95));
        x.fillStyle = gr; x.fillRect(Math.min(p.x, p.x - p.w * Math.sign(l.v)), l.y - 3, p.w, 6);
      });
    });
    var lane = Math.floor(t / .9) % s.lanes.length, f = (t / .9) % 1, ly = s.lanes[s.lanes.length - 1 - lane].y, py = ly - Math.sin(f * Math.PI) * 26, px = W * .7;
    x.fillStyle = '#e9e6ff'; x.beginPath(); x.arc(px, py, 13, 0, TAU); x.fill();
    x.fillStyle = c[0]; x.fillRect(px - 8, py - 6, 16, 10); x.fillStyle = c[1]; x.fillRect(px - 5, py - 3, 3, 4); x.fillRect(px + 2, py - 3, 3, 4);
  });

  // Hazeline: layers of amber-teal haze drifting over jagged peaks; a cyan scanner sweep; a far sun.
  S.add('haze', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t, i, k;
    var sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#1a1410'); sky.addColorStop(.55, g.rgba(c[3], 1)); sky.addColorStop(1, c[0]); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    var sun = x.createRadialGradient(W * .78, H * .25, 0, W * .78, H * .25, H * .5); sun.addColorStop(0, g.rgba(c[1], .55)); sun.addColorStop(1, g.rgba(c[1], 0)); x.fillStyle = sun; x.fillRect(0, 0, W, H);
    for (k = 0; k < 4; k++) {   // ridges, far to near
      var base = H * (.5 + k * .13), amp = H * (.12 + k * .05), off = t * (4 + k * 6);
      x.fillStyle = k === 3 ? c[0] : g.rgba('#0b1012', .45 + k * .18); x.beginPath(); x.moveTo(0, H);
      for (i = 0; i <= 40; i++) { var px = i * W / 40, n = Math.sin((px + off) * .013 + k) * .6 + Math.sin((px + off) * .041 + k * 2) * .3 + Math.abs(Math.sin((px + off) * .09)) * .25; x.lineTo(px, base - n * amp); }
      x.lineTo(W, H); x.fill();
      x.fillStyle = g.rgba(c[1], .07); x.fillRect(0, base - amp * .6, W, amp * .7);   // haze band
    }
    var sw = (t * .25) % 1; x.strokeStyle = g.rgba(c[2], .55 * (1 - sw)); x.lineWidth = 2; x.beginPath(); x.moveTo(0, H * .52 + sw * H * .3); x.lineTo(W, H * .52 + sw * H * .3); x.stroke();
    if (Math.sin(t * .9) > .97) { x.fillStyle = 'rgba(176,107,255,.8)'; x.beginPath(); x.arc(W * .63, H * .74, 3, 0, TAU); x.fill(); }   // something in the haze
  });

  // board: a security-camera grid; blue and amber pieces slide, hazard hatching closes in.
  S.add('board', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t, s = g.state, i, j;
    var n = 12, cell = Math.min(W * .045, H / (n + 3)), ox = W * .72 - cell * n / 2, oy = (H - cell * n) / 2;
    if (!s.pc) { s.pc = []; for (i = 0; i < 10; i++) s.pc.push({ a: i < 5, x: Math.floor(g.rnd() * n), y: Math.floor(g.rnd() * n), tx: 0, ty: 0, p: g.rnd() * 3 }); }
    x.fillStyle = c[0]; x.fillRect(0, 0, W, H);
    var burn = Math.floor((t / 4) % 4);
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var edge = Math.min(i, j, n - 1 - i, n - 1 - j) < burn;
      x.fillStyle = edge ? g.rgba(c[2], .12) : ((i + j) % 2 ? '#121b21' : '#0f171c'); x.fillRect(ox + i * cell, oy + j * cell, cell - 1, cell - 1);
    }
    s.pc.forEach(function (p) {
      p.p -= g.dt; if (p.p < 0) { p.p = 1.5 + g.rnd() * 2; p.x = Math.max(0, Math.min(n - 1, p.x + Math.round(g.rnd() * 2 - 1))); p.y = Math.max(0, Math.min(n - 1, p.y + Math.round(g.rnd() * 2 - 1))); }
      p.tx += (p.x - p.tx) * Math.min(1, g.dt * 5); p.ty += (p.y - p.ty) * Math.min(1, g.dt * 5);
      var px = ox + (p.tx + .5) * cell, py = oy + (p.ty + .5) * cell;
      x.fillStyle = p.a ? c[1] : c[2]; x.beginPath();
      if (p.a) x.arc(px, py, cell * .3, 0, TAU); else { x.moveTo(px, py - cell * .34); x.lineTo(px + cell * .34, py); x.lineTo(px, py + cell * .34); x.lineTo(px - cell * .34, py); }
      x.fill();
    });
    x.font = '600 13px ui-monospace,monospace'; x.fillStyle = g.rgba(c[1], .7); x.textAlign = 'left';
    x.textAlign = g.flip ? 'right' : 'left'; g.text('CAM 07  03:14:' + (10 + Math.floor(t) % 50), ox, oy - 10);
    x.fillStyle = 'rgba(255,255,255,.025)'; x.fillRect(0, (t * 60) % H, W, 30);
  });

  /* moving-parts: begin */
  // Moving Parts: a sun of sparks behind the game's picture; a tall sheet of glass slides across it, and inside the glass the same sun is water, half its height up.
  S.add('glass', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t, s = g.state, i, p;
    var R = Math.min(W * .30, H * .56), cx = W * .72 + (g.pointer.x - .5) * 10, cy = H * .60 + (g.pointer.y - .5) * 8;
    if (!s.p) { s.p = []; for (i = 0; i < 900; i++) s.p.push([Math.sqrt((i + .5) / 900), i * 2.399963, g.rnd()]); s.f = []; for (i = 0; i < 110; i++) s.f.push([g.rnd() * TAU, g.rnd(), g.rnd()]); }
    var sky = x.createLinearGradient(0, 0, W, H); sky.addColorStop(0, c[0]); sky.addColorStop(1, '#0d1740'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(140,170,240,.05)'; for (i = 75; i < W; i += 150) x.fillRect(i, 0, 1, H); for (i = 75; i < H; i += 150) x.fillRect(0, i, W, 1);
    var glow = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9); glow.addColorStop(0, g.rgba(c[1], .24)); glow.addColorStop(1, g.rgba(c[1], 0)); x.fillStyle = glow; x.fillRect(0, 0, W, H);
    var gw = R * 1.1, px = cx - gw / 2 + Math.sin(t * .22) * R * 1.05, q = Math.max(2.2, R / 95);
    for (i = 0; i < s.p.length; i++) { p = s.p[i]; var a = p[1] + t * .03, sx = cx + Math.cos(a) * R * p[0], sy = cy + Math.sin(a) * R * p[0]; if (sx > px && sx < px + gw) continue; x.fillStyle = g.rgba(p[2] > .93 ? c[3] : c[1], (.95 - .5 * p[0]) * (p[2] > .93 ? .6 + .4 * Math.sin(t * 2 + i) : 1)); x.fillRect(sx, sy, q, q); }
    for (i = 0; i < s.f.length; i++) { p = s.f[i]; var k = (t * .03 * (.5 + p[2]) + p[1]) % 1, r = R * (1.02 + k), fx = cx + Math.cos(p[0] + k * .4) * r, fy = cy + Math.sin(p[0] + k * .4) * r; if (fx > px && fx < px + gw) continue; x.fillStyle = g.rgba(c[1], .8 * (1 - k)); x.fillRect(fx, fy, 1.8, 1.8); }
    x.fillStyle = 'rgba(3,6,18,.62)'; x.fillRect(px, 0, gw, H);
    for (i = 0; i < s.p.length; i++) { p = s.p[i]; var wx = cx + Math.cos(p[1]) * R * p[0], wy = cy - R * .5 + Math.sin(p[1]) * R * p[0] + 2 * Math.sin(t * 1.1 + p[1]); if (wx < px || wx > px + gw - q) continue; var lit = Math.pow(1 - Math.abs(Math.sin(wx / R * 5 + t * .5 + Math.sin(wy / R * 4)) * Math.sin(wy / R * 5.5 - t * .3 + Math.sin(wx / R * 4))), 6); x.fillStyle = g.rgba(lit > .5 ? c[3] : c[2], .42 + .5 * lit); x.fillRect(wx, wy, q * 1.25, q * 1.25); }
    x.fillStyle = g.rgba(c[2], .75); x.fillRect(px, 0, 1.5, H); x.fillRect(px + gw, 0, 1.5, H);
    var sh = x.createLinearGradient(px, 0, px + gw, 0); sh.addColorStop(.2, 'rgba(200,230,255,0)'); sh.addColorStop(.5, 'rgba(200,230,255,.05)'); sh.addColorStop(.8, 'rgba(200,230,255,0)'); x.fillStyle = sh; x.fillRect(px, 0, gw, H);
  });
  /* moving-parts: end */

  /* the-ninth-gun: begin */
  // The Ninth Gun: dusk, a far horizon sliding by, a small armoured train under it, and its tracers climbing to burst high up.
  // Everything is worked out from the clock, so the still for reduced motion is a whole picture. A burst swells and fades (never a flash), one every 3 seconds.
  S.add('tracers', function (g) {
    var x = g.ctx, c = g.c, W = g.w, H = g.h, t = g.t + 2.05, s = g.state, i, k, way = g.flip ? -1 : 1;   // way: the train runs to the visitor's right in a mirrored band too
    var hy = W <= 860 ? H * .47 : H - Math.min(H * .16, 74), u = Math.max(1, Math.min(1.9, W / 900)), tx = W * .68, ty = hy + 16 * u;
    function rnd(n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
    if (!s.sky) {
      s.sky = x.createLinearGradient(0, 0, 0, hy); s.sky.addColorStop(0, c[0]); s.sky.addColorStop(.5, c[3]); s.sky.addColorStop(.86, '#8a3f34'); s.sky.addColorStop(1, '#d9713a');
      s.sun = x.createRadialGradient(W * .8, hy, 0, W * .8, hy, Math.max(W, H) * .42); s.sun.addColorStop(0, 'rgba(255,196,107,.6)'); s.sun.addColorStop(.35, g.rgba(c[1], .2)); s.sun.addColorStop(1, g.rgba(c[1], 0));
      s.cloud = [0, 1, 2].map(function (n) {   // drawn once each: many soft puffs, dark above, ember below
        var m = document.createElement('canvas'), y = m.getContext('2d'), j; m.width = 640; m.height = 96;
        [[c[1], 9, .1], [c[0], 0, .17]].forEach(function (l) {
          for (j = 0; j < 46; j++) { var a = rnd(j + n * 50), f = Math.sin(a * Math.PI), r = (10 + 26 * rnd(j + n * 50 + 9)) * (.35 + f * .65), px = 30 + a * 580, py = 44 + (rnd(j + n * 50 + 21) - .5) * 26 * f + l[1];
            var q = y.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, g.rgba(l[0], l[2] * 2.2)); q.addColorStop(1, g.rgba(l[0], 0)); y.save(); y.translate(px, py); y.scale(2.6, .55); y.fillStyle = q; y.beginPath(); y.arc(0, 0, r, 0, TAU); y.fill(); y.restore(); }
        });
        return m;
      });
    }
    x.fillStyle = c[0]; x.fillRect(0, 0, W, H); x.fillStyle = s.sky; x.fillRect(0, 0, W, hy + 2); x.fillStyle = s.sun; x.fillRect(0, 0, W, hy + 2);
    for (i = 0; i < 9; i++) {   // ragged bars of cloud, lit from under
      var m = s.cloud[i % 3], cw = Math.max(260, W * (.3 + rnd(i) * .3)), ch = cw * (.1 + rnd(i + 40) * .07), cx = ((rnd(i + 20) * (W + cw) - way * t * (3 + i)) % (W + cw) + W + cw) % (W + cw) - cw;
      x.globalAlpha = .45 + .05 * i; x.drawImage(m, cx, hy * (.04 + .86 * i / 9) - ch / 2, cw, ch);
    }
    x.globalAlpha = 1;
    // three ranges, the near one fastest
    [['#5b3140', 62, 5, 3], ['#38243a', 38, 12, 4], ['#1b1826', 17, 30, 7]].forEach(function (r, n) {
      var span = 1500 * u, at = way * t * r[2]; x.fillStyle = r[0]; x.beginPath(); x.moveTo(0, H);
      for (i = 0; i <= W + 14; i += 14) { var a = (i + at) / span * TAU, p = Math.sin(a * r[3] + n) * .5 + Math.sin(a * (r[3] * 2 + 1) + n * 2) * .3 + Math.abs(Math.sin(a * (r[3] * 3 + 2))) * .35; x.lineTo(i, hy + 5 * n - r[1] * u * (.42 + .55 * p)); }
      x.lineTo(W + 14, H); x.fill();
    });
    x.fillStyle = '#0d0f16'; x.fillRect(0, ty, W, H - ty); x.fillStyle = g.rgba(c[1], .28); x.fillRect(0, ty, W, 1);
    for (i = 0; i < 7; i++) { var px = ((i * W / 6 - way * t * 74) % (W * 7 / 6) + W * 7 / 6) % (W * 7 / 6); x.fillStyle = '#0d0f16'; x.fillRect(px, ty - 34 * u, 2, 34 * u); x.fillRect(px - 6 * u, ty - 31 * u, 12 * u + 2, 2); }

    var EACH = 3, now = Math.floor(t / EACH), gx = tx, gy = ty - 17 * u, spot = function (n) { return [tx + way * W * (-.2 + rnd(n) * .42), hy * (.1 + rnd(n + 60) * .24)]; };
    // the barrels turn to the next target while they are quiet
    var from = spot(now - 1), to = spot(now), e = Math.min(1, (t - now * EACH) / .7); e = e * e * (3 - 2 * e);
    var ang = Math.atan2(from[1] + (to[1] - from[1]) * e - gy, from[0] + (to[0] - from[0]) * e - gx), bl = 20 * u;
    for (k = now - 1; k <= now; k++) {
      if (k < 0) continue;
      var q = spot(k), dx = q[0] - gx, dy = q[1] - gy, far = Math.hypot(dx, dy), v = far / .95, since = t - k * EACH - .7;
      for (i = 0; i < 8; i++) {   // eight rounds, a tenth of a second apart, each a short bright line with a fading tail
        var d = (since - i * .1) * v, len = 46 * u; if (d < bl || d > far) continue;
        var o = (i % 2 ? 2 : -2) * u, ax = gx + dx / far * d - dy / far * o, ay = gy + dy / far * d + dx / far * o, bx = ax - dx / far * Math.min(len, d - bl), by = ay - dy / far * Math.min(len, d - bl);
        var tail = x.createLinearGradient(ax, ay, bx, by); tail.addColorStop(0, c[2]); tail.addColorStop(.25, c[1]); tail.addColorStop(1, g.rgba(c[1], 0));
        x.strokeStyle = tail; x.lineWidth = 2.2 * u; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
      }
      var b = since - 1.05; if (b < 0 || b > 2.8) continue;   // the burst: smoke, a soft glow, sparks that fall
      var up = Math.min(1, b / .45), out = Math.max(0, 1 - b / 2.8), R = 62 * u * (1 - Math.pow(1 - Math.min(1, b / 1.3), 3));
      var sm = x.createRadialGradient(q[0], q[1], 0, q[0], q[1], R * 1.2 + 1); sm.addColorStop(0, g.rgba(c[0], .5 * up * out)); sm.addColorStop(1, g.rgba(c[0], 0)); x.fillStyle = sm; x.fillRect(q[0] - R * 1.3, q[1] - R * 1.3, R * 2.6, R * 2.6);
      var gl = x.createRadialGradient(q[0], q[1], 0, q[0], q[1], R * 1.9 + 1); gl.addColorStop(0, g.rgba(c[1], .5 * up * out * out)); gl.addColorStop(1, g.rgba(c[1], 0)); x.fillStyle = gl; x.fillRect(q[0] - R * 2, q[1] - R * 2, R * 4, R * 4);
      for (i = 0; i < 44; i++) { var th = rnd(i + k * 7) * TAU, sp = R * (.35 + rnd(i * 3 + k) * 1.05), sx = q[0] + Math.cos(th) * sp, sy = q[1] + Math.sin(th) * sp + 15 * b * b * u; x.fillStyle = g.rgba(i % 3 ? '#FFC46B' : c[2], up * out * (.4 + .6 * rnd(i))); var l2 = 5 * u * out; x.lineWidth = 1.3 * u; x.strokeStyle = x.fillStyle; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx - Math.cos(th) * l2, sy - Math.sin(th) * l2 - 3 * b * u); x.stroke(); }
    }
    // the train: two cars, the gun on its flat car, the engine and its lamp
    x.save(); x.translate(tx, ty); x.scale(way * u, u); x.fillStyle = '#07090e';
    [[-104, 38, 15], [-62, 40, 17], [-18, 36, 6], [22, 14, 11], [38, 38, 16]].forEach(function (r) { x.fillRect(r[0], -r[2] - 2, r[1], r[2]); });
    x.beginPath(); x.moveTo(76, -18); x.lineTo(88, -8); x.lineTo(90, -2); x.lineTo(76, -2); x.fill(); x.fillRect(-106, -3, 194, 2); x.fillRect(-9, -15, 18, 9); x.beginPath(); x.arc(0, -17, 7, 0, TAU); x.fill();
    x.fillStyle = '#FFC46B'; x.fillRect(-49, -11, 14, 2.4); for (i = 0; i < 5; i++) x.fillRect(42 + i * 6, -6, 3, 1.6);   // Lantern's slit, the firebox
    var lamp = x.createLinearGradient(86, 0, 190, 0); lamp.addColorStop(0, 'rgba(255,228,174,.45)'); lamp.addColorStop(1, 'rgba(255,228,174,0)'); x.fillStyle = lamp; x.beginPath(); x.moveTo(86, -11); x.lineTo(190, -20); x.lineTo(190, 0); x.lineTo(86, -8); x.fill();
    x.restore();
    x.strokeStyle = '#07090e'; x.lineWidth = 2.6 * u; [-2.4, 2.4].forEach(function (o) { var nx = -Math.sin(ang) * o * u, ny = Math.cos(ang) * o * u; x.beginPath(); x.moveTo(gx + nx, gy + ny); x.lineTo(gx + nx + Math.cos(ang) * bl, gy + ny + Math.sin(ang) * bl); x.stroke(); });
  });
  /* the-ninth-gun: end */
})(window.Scenes);
