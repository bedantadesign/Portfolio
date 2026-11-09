/* Red Thread — a small pixel platformer that lives behind the footer's Play
   button. site.js loads this file only when Play is pressed. No assets: every
   sprite, background and sound is generated here, so the whole game is this
   one file. Original characters, story and music. */
(function () {
  'use strict';
  if (window.RedThread) return;

  var W = 320, H = 180, T = 16, ROWS = 12, GY = 9 * T;
  var DEBUG = /rtdebug/.test(location.search);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;

  /* ── Utilities ─────────────────────────────────────────────────────── */
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var rng = function (seed) {
    var s = (seed >>> 0) || 1;
    return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
  };
  var R = Math.random;
  var BAY = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  var bay = function (x, y) { return (BAY[(y & 7) * 8 + (x & 7)] + 0.5) / 64; };
  var mk = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  var hex = function (c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; };
  var toHex = function (a) { return '#' + a.map(function (v) { return clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'); }).join(''); };
  var mix = function (a, b, t) { var A = hex(a), B = hex(b); return toHex(A.map(function (v, i) { return lerp(v, B[i], t); })); };
  var overlap = function (a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; };

  /* ── Sprites ───────────────────────────────────────────────────────── */
  var spr = function (rows, pal) {
    var w = 0; rows.forEach(function (r) { w = Math.max(w, r.length); });
    var c = mk(w, rows.length), x = c.getContext('2d');
    rows.forEach(function (r, y) {
      for (var i = 0; i < r.length; i++) {
        var ch = r.charAt(i);
        if (ch !== '.' && pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, y, 1, 1); }
      }
    });
    return c;
  };
  var flipC = function (c) { var f = mk(c.width, c.height), x = f.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return f; };
  var pair = function (rows, pal) { var a = spr(rows, pal); return [a, flipC(a)]; };
  var whiteC = function (c) { var f = mk(c.width, c.height), x = f.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return f; };
  // The ink's grey: a cool, slightly dim copy of a colour layer
  var greyC = function (c) {
    var g = mk(c.width, c.height), x = g.getContext('2d');
    x.drawImage(c, 0, 0);
    var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (var i = 0; i < p.length; i += 4) {
      var l = p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11;
      l = l * 0.7 + 34; p[i] = l; p[i + 1] = l; p[i + 2] = l + 4;
    }
    x.putImageData(d, 0, 0);
    return g;
  };

  // Pip, keeper of the last red thread
  var HP = { k: '#1b1626', c: '#4a5a80', C: '#323d5c', f: '#f3d7b4', e: '#1b1626', r: '#e2433a', R: '#a8282a', b: '#6b4a35' };
  var HEAD = ['....kkkk....', '...kcccck...', '..kcccccck..', '..kcfffffk..', '..kcfefefk..', '..kcfffffk..'];
  var BLINK = ['....kkkk....', '...kcccck...', '..kcccccck..', '..kcfffffk..', '..kcfffffk..', '..kcfffffk..'];
  var TORSO_A = ['.rrrrrrrrk..', 'rRrkcccck...', 'R.kcccccck..', '..kcCccCck..', '..kcccccck..'];
  var TORSO_B = ['rrrrrrrrrk..', 'RR.kcccck...', '..kcccccck..', '..kcCccCck..', '..kcccccck..'];
  var TORSO_UP = ['Rrrrrrrrrk..', '.r.kcccck...', '..kcccccck..', '..kcCccCck..', '..kcccccck..'];
  var LEGS = {
    idle: ['...kcckcck..', '...kbbkbbk..', '...kkk.kkk..'],
    a: ['...kcck.kck.', '..kbbk..kbk.', '..kkk...kk..'],
    b: ['...kcccck...', '....kbbk....', '....kkkk....'],
    c: ['..kck.kcck..', '..kbk..kbbk.', '..kk...kkk..'],
    jump: ['..kcck.kcck.', '..kbk...kbk.', '............']
  };
  var hero = {};
  var heroFrame = function (name, head, torso, legs) { hero[name] = pair(head.concat(torso, LEGS[legs]), HP); hero[name + 'W'] = [whiteC(hero[name][0]), whiteC(hero[name][1])]; };

  // The guides: the six animals from the Experience section
  var EYE = '#2b2523';
  var ALLY = {
    rhino: { name: 'Old Tusk', pal: { s: '#a89d95', S: '#7b7069', h: '#d9c48c', p: '#e8a0a8', k: EYE },
      rows: ['..sssss.......', '.sssssSs.s....', 'ssssssSssss..h', 'ssssssSssskshh', 'ssssssSsssssss', '.sssssSsssssp.', '.sssssSssssss.', '.SS.SS..SS.SS.'] },
    fox: { name: 'Ember', pal: { o: '#ef7d2d', O: '#b4521a', w: '#ece0cc', N: '#3b2f2a', k: EYE },
      rows: ['........O...O', '........oo.oo', 'ww......ooooo', 'oo......okoko', 'ooo.....wwkww', '.ooooooooowww', '.oooooooooo..', '.N.N....N.N..'] },
    bunny: { name: 'Clover', pal: { n: '#c8946a', N: '#9c6c48', p: '#f2a5b4', c: '#f3e6d3', k: EYE },
      rows: ['.....n.n.', '.....npnp', '.....npnp', '....nnnnn', '....nnknp', 'Nc.nnnnnn', 'cNnnnnnn.', '.nNnnnNn.', '.nn..nn..'] },
    frog: { name: 'Moss', pal: { g: '#66bb4a', G: '#3a8a2c', y: '#d4e157', w: '#fbf7ee', k: EYE },
      rows: ['.gg....gg.', 'gwkg..gwkg', 'gggggggggg', 'gGGGGGGGGg', '.gyyyyyyg.', 'ggyyyyyygg', 'GG.G..G.GG'] },
    parrot: { name: 'Kiri', pal: { g: '#4f9f3f', G: '#2f7230', t: '#3b8fae', y: '#e0a93a', r: '#e2433a', k: EYE },
      rows: ['....ggg..', '...ggggg.', '...ggkgrr', '...gggg.r', '...kkgg..', '..gGGgg..', '..gGGgg..', '.tGGggg..', 't..ggg...', '...y.y...'] },
    cat: { name: 'Sable', pal: { o: '#9aa0a8', O: '#686e77', p: '#f29fb0', k: EYE },
      rows: ['........o...o', '........oo.oo', 'o.......ooooo', 'o.......okoko', 'o.......oopoo', '.oOoOoOoooooo', '.ooooooooooo.', '.o.o....o.o..'] }
  };
  Object.keys(ALLY).forEach(function (k) { var a = ALLY[k]; a.img = pair(a.rows, a.pal); });

  var INK = { i: '#2b2340', I: '#4b3f6b', w: '#e9e4f5', k: '#2a2036', r: '#ff5a4a' };
  var BLOB = [
    pair(['....iiii....', '..iiIIiiii..', '.iiIiiiiiii.', '.iiiwiiwiii.', 'iiiiwiiwiiii', 'iiiiiiiiiiii', 'iiiiiiiiiiii', '.iiiiiiiiii.', '..i..i...i..'], INK),
    pair(['............', '...iiiiii...', '.iiIIiiiiii.', 'iiIiwiiwiiii', 'iiiiwiiwiiii', 'iiiiiiiiiiii', 'iiiiiiiiiiii', 'iiiiiiiiiiii', '.i..i..i..i.'], INK)
  ];
  var BAT = [
    pair(['k..........k', 'kk........kk', 'kkk......kkk', 'kkkk.kk.kkkk', '.kkkkkkkkkk.', '...kkrkrk...', '....kkkk....', '............'], INK),
    pair(['............', '............', '.....kk.....', '....kkkk....', '.kkkkkkkkkk.', 'kkkkkrkrkkkk', 'kk..kkkk..kk', 'k..........k'], INK)
  ];
  var KN = { k: '#16121f', a: '#3a3550', A: '#5d5780', e: '#ff5a4a', p: '#7a5ab0', s: '#2a2540', S: '#8a7cc0' };
  var KTOP = ['.....pp.....', '....ppp.....', '...kkkkk....', '..kAaaaak...', '..kaeeeek...', '..kaaaaak...', '...kkkkk....', '..kAaaaakss.', '.kAaaaaaksSs', '.kaaaaaaksSs', '.kaaaaaaksSs', '..kaaaaakss.', '..kakkkak...'];
  var KNIGHT = [
    pair(KTOP.concat(['..ka...ak...', '.kka...akk..', '.kkk...kkk..']), KN),
    pair(KTOP.concat(['...ka.ak....', '..kka.akk...', '..kkk.kkk...']), KN)
  ];
  var SHARD_PAL = [
    { a: '#e8f4ff', b: '#5aa9ff', c: '#2f6bd1' }, { a: '#eaffea', b: '#62d36e', c: '#2f8f43' },
    { a: '#fff6d6', b: '#ffc94a', c: '#d38a1e' }, { a: '#ffe8f1', b: '#ff7fb0', c: '#d1457e' }
  ];
  var SHARD = SHARD_PAL.map(function (p) { return spr(['...a...', '..abb..', '.abbbc.', 'abbbbcc', '.bbbcc.', '..bcc..', '...c...'], p); });
  var HEART = spr(['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#e2433a', w: '#ffb3a8' });
  var HEART0 = spr(['.kk.kk.', 'k..k..k', 'k.....k', '.k...k.', '..k.k..', '...k...'], { k: '#6b6478' });
  var FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', x: '000101010101000', '/': '001001010100100' };

  // The brush slash: three frames of a crescent, accent edge, white core
  var SLASH = [0, 1, 2].map(function (f) {
    var c = mk(22, 22), x = c.getContext('2d');
    for (var py = 0; py < 22; py++) for (var px = 0; px < 22; px++) {
      var dx = px - 4, dy = py - 11, d = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
      var r0 = 8 + f * 0.5, r1 = 12 + f;
      if (d < r0 || d > r1 || Math.abs(a) > 1.25 - f * 0.12) continue;
      var edge = (d - r0) / (r1 - r0);
      if (f === 2 && bay(px, py) > 0.55) continue;
      x.fillStyle = edge > 0.6 ? '#ffffff' : edge > 0.25 ? '#ffb3a8' : '#e2433a';
      x.fillRect(px, py, 1, 1);
    }
    return [c, flipC(c)];
  });

  /* ── Worlds ────────────────────────────────────────────────────────── */
  var THEMES = [
    { name: 'The Blue Ruins', seed: 11,
      sky: ['#1c2350', '#2c3f86', '#4f74c4', '#8fb0e3', '#cddcf2'],
      clouds: { base: '#8193d3', light: '#c3d0f3', shade: '#5260a6', y0: 18, y1: 92, n: 10 },
      far: { c: '#5d4c9c', kind: 'domes' }, mid: { c: '#2f2a60', hi: '#463f84', kind: 'ruins', vine: '#4f8a5c' },
      near: '#1a1838', birds: '#1d1b3d', motes: '#cfe0ff',
      tiles: { top: '#6f84b3', hi: '#a6b9dd', body: '#424c7c', dark: '#2a3158', moss: '#5f9a6a', mossHi: '#8cc48a' },
      music: { root: 57, mode: 'dorian', prog: [0, 5, 3, 4], tempo: 100, seed: 3 } },
    { name: 'The Ember Wastes', seed: 23,
      sky: ['#3a1424', '#8a2a2a', '#d9572e', '#f29a3e', '#ffd88a'],
      sun: { x: 236, y: 112, r: 32, c: '#fff1b8', glow: '#ffc56a' },
      clouds: { base: '#e98a44', light: '#ffc887', shade: '#a8422e', y0: 14, y1: 100, n: 11 },
      far: { c: '#a2452f', kind: 'towers' }, mid: { c: '#4c1f19', hi: '#6e2e22', kind: 'rubble' },
      near: '#26110d', birds: '#3a1410', embers: true,
      tiles: { top: '#c98a4e', hi: '#f0b878', body: '#7a4630', dark: '#4e2a1e', moss: '#b07a3e', mossHi: '#e2a868' },
      music: { root: 52, mode: 'phrygian', prog: [0, 1, 3, 1], tempo: 108, seed: 9 } },
    { name: 'The Ink Keep', seed: 37,
      sky: ['#0e0b1e', '#221a40', '#3e285e', '#6a3a6c', '#a9566a'],
      moon: { x: 66, y: 40, r: 13, c: '#f3e9d2', glow: '#8b6aa3' }, stars: true,
      clouds: { base: '#3b2d5c', light: '#5f4b82', shade: '#22183a', y0: 34, y1: 112, n: 7 },
      far: { c: '#2d2249', kind: 'castle', roof: '#7a2638', win: '#ffcf6a' }, mid: { c: '#1b1531', hi: '#2c2350', kind: 'walls', banner: '#9a2a36' },
      near: '#0e0b19', torches: true,
      tiles: { top: '#5d5b7d', hi: '#8a89ab', body: '#35344c', dark: '#221f34', moss: '#4c3d6e', mossHi: '#6f5c99' },
      music: { root: 50, mode: 'minor', prog: [0, 5, 3, 6], tempo: 90, seed: 17 } }
  ];

  // Sky: banded gradient, ordered-dithered between bands, plus sun or moon
  var paintSky = function (th) {
    var c = mk(W, H), x = c.getContext('2d'), d = x.createImageData(W, H), p = d.data, r = rng(th.seed);
    var st = th.sky.map(hex), N = 12, cols = [];
    for (var i = 0; i < N; i++) {
      var t = i / (N - 1) * (st.length - 1), a = Math.floor(t), f = t - a, A = st[a], B = st[Math.min(st.length - 1, a + 1)];
      cols.push(A.map(function (v, j) { return v + (B[j] - v) * f; }));
    }
    var put = function (px, py, col) { var o = (py * W + px) * 4; p[o] = col[0]; p[o + 1] = col[1]; p[o + 2] = col[2]; p[o + 3] = 255; };
    for (var y = 0; y < H; y++) {
      var fy = y / (H - 1) * (N - 1), iy = Math.floor(fy), fr = fy - iy;
      for (var xx = 0; xx < W; xx++) put(xx, y, fr > bay(xx, y) && iy < N - 1 ? cols[iy + 1] : cols[iy]);
    }
    var orb = th.sun || th.moon;
    if (orb) {
      var oc = hex(orb.c), gc = hex(orb.glow);
      for (var yy = Math.max(0, orb.y - orb.r * 3); yy < Math.min(H, orb.y + orb.r * 3); yy++) {
        for (var x2 = Math.max(0, orb.x - orb.r * 3); x2 < Math.min(W, orb.x + orb.r * 3); x2++) {
          var dd = Math.hypot(x2 - orb.x, yy - orb.y);
          if (dd < orb.r) {
            var band = th.sun ? (yy - orb.y + orb.r) / (orb.r * 2) : 0;
            var col = oc;
            if (th.sun && band > 0.55 && ((yy >> 1) % 3 === 0)) col = gc;       // heat lines across the low sun
            if (th.moon && r() < 0.06) col = gc;                                 // craters
            put(x2, yy, col);
          } else {
            var g = 1 - (dd - orb.r) / (orb.r * 2);
            if (g > 0 && g * 0.75 > bay(x2, yy)) {
              var o = (yy * W + x2) * 4;
              put(x2, yy, [lerp(p[o], gc[0], 0.55), lerp(p[o + 1], gc[1], 0.55), lerp(p[o + 2], gc[2], 0.55)]);
            }
          }
        }
      }
    }
    if (th.stars) {
      for (var s = 0; s < 90; s++) {
        var sx = Math.floor(r() * W), sy = Math.floor(r() * r() * 110);
        put(sx, sy, r() < 0.2 ? [255, 236, 200] : [210, 200, 235]);
      }
    }
    x.putImageData(d, 0, 0);
    return c;
  };

  // Clouds: puffs merged into one field, lit from above, flat-bottomed
  var paintClouds = function (th) {
    var CW = 640, c = mk(CW, H), x = c.getContext('2d'), d = x.createImageData(CW, H), p = d.data, r = rng(th.seed + 5);
    var cl = th.clouds, base = hex(cl.base), light = hex(cl.light), shade = hex(cl.shade);
    for (var n = 0; n < cl.n; n++) {
      var cx = r() * CW, cy = lerp(cl.y0, cl.y1, r()), k = 4 + Math.floor(r() * 5), puffs = [];
      var spread = 10 + r() * 6;
      for (var i = 0; i < k; i++) puffs.push({ x: cx + (i - k / 2) * spread + r() * 6, y: cy - r() * 10 - (i > 0 && i < k - 1 ? 4 : 0), r: 8 + r() * 14 });
      var bottom = cy + 6;
      var minx = cx - k * spread - 30, maxx = cx + k * spread + 30;
      for (var py = Math.floor(cy - 40); py < bottom; py++) {
        if (py < 0 || py >= H) continue;
        for (var px = Math.floor(minx); px < maxx; px++) {
          var best = 0, rel = 0;
          for (var j = 0; j < puffs.length; j++) {
            var q = puffs[j], f = 1 - Math.hypot(px - q.x, py - q.y) / q.r;
            if (f > best) { best = f; rel = (py - q.y) / q.r; }
          }
          if (best <= 0) continue;
          var wx = ((px % CW) + CW) % CW;
          if (best < 0.14 && bay(wx, py) > best / 0.14) continue;
          var tone = rel + (bay(wx, py) - 0.5) * 0.35;
          if (py > bottom - 4) tone += 0.6;
          var col = tone < -0.32 ? light : tone > 0.3 ? shade : base;
          var o = (py * CW + wx) * 4;
          p[o] = col[0]; p[o + 1] = col[1]; p[o + 2] = col[2]; p[o + 3] = 255;
        }
      }
    }
    x.putImageData(d, 0, 0);
    return c;
  };

  // Distant skyline
  var paintFar = function (th) {
    var CW = 640, c = mk(CW, H), x = c.getContext('2d'), r = rng(th.seed + 9), f = th.far, base = 132;
    var lit = mix(f.c, th.sky[3], 0.25);
    x.fillStyle = f.c;
    var rect = function (a, b, w, h) { x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
    var dome = function (cx, cy, rad) { for (var yy = 0; yy <= rad; yy++) { var hw = Math.round(Math.sqrt(rad * rad - yy * yy)); rect(cx - hw, cy - yy, hw * 2, 1); } };
    var px = -10;
    while (px < CW + 10) {
      var w = 14 + r() * 26, h = 20 + r() * 50, k = r();
      x.fillStyle = f.c;
      if (f.kind === 'domes') {
        rect(px, base - h, w, h + 60);
        if (k < 0.45) { dome(px + w / 2, base - h, w / 2); rect(px + w / 2 - 1, base - h - w / 2 - 8, 2, 8); }
        else if (k < 0.75) { for (var s = 0; s < 6; s++) rect(px + w / 2 - (6 - s) * w / 14, base - h - s * 3 - 3, (6 - s) * w / 7, 3); rect(px + w / 2 - 1, base - h - 26, 2, 8); }
        x.fillStyle = lit; rect(px, base - h, 1, h);
      } else if (f.kind === 'towers') {
        var lean = (r() - 0.5) * 0.4;
        for (var yy = 0; yy < h; yy++) rect(px + lean * yy, base - yy, w, 1);
        // broken top
        for (var b = 0; b < w; b += 3) rect(px + lean * h + b, base - h - r() * 6, 3, 6);
        x.globalCompositeOperation = 'destination-out';
        for (var wy = base - h + 8; wy < base - 6; wy += 9) for (var wx = 3; wx < w - 4; wx += 7) if (r() < 0.55) rect(px + wx + lean * (base - wy), wy, 3, 4);
        x.globalCompositeOperation = 'source-over';
      } else {
        // castle: towers with conical roofs, walls with battlements, warm windows
        rect(px, base - h * 0.5, w + 8, h);
        for (var bx = 0; bx < w + 8; bx += 4) rect(px + bx, base - h * 0.5 - 3, 2, 3);
        if (k < 0.6) {
          var tw = 8 + r() * 6, th2 = h + 20, tx = px + r() * w;
          rect(tx, base - th2, tw, th2);
          x.fillStyle = f.roof;
          for (var ry = 0; ry < tw + 4; ry++) rect(tx - 2 + ry / 2, base - th2 - ry, tw + 4 - ry, 1);
          x.fillStyle = f.win;
          if (r() < 0.8) rect(tx + tw / 2 - 1, base - th2 + 8, 2, 3);
          if (r() < 0.5) rect(tx + tw / 2 - 1, base - th2 + 18, 2, 3);
        }
        x.fillStyle = f.win;
        if (r() < 0.5) rect(px + 4 + r() * w, base - h * 0.3, 2, 2);
      }
      px += w + (f.kind === 'castle' ? 0 : r() * 8);
    }
    // a soft haze where the skyline meets the ground
    var hz = hex(th.sky[3]), d = x.getImageData(0, 0, CW, H), p = d.data;
    for (var y2 = base - 30; y2 < H; y2++) for (var x2 = 0; x2 < CW; x2++) {
      var o = (y2 * CW + x2) * 4; if (!p[o + 3]) continue;
      var t = (y2 - (base - 30)) / 60;
      if (t * 0.6 > bay(x2, y2)) { p[o] = lerp(p[o], hz[0], 0.35); p[o + 1] = lerp(p[o + 1], hz[1], 0.35); p[o + 2] = lerp(p[o + 2], hz[2], 0.35); }
    }
    x.putImageData(d, 0, 0);
    return c;
  };

  // Middle distance: ruins, rubble or castle walls
  var paintMid = function (th) {
    var CW = 640, c = mk(CW, H), x = c.getContext('2d'), r = rng(th.seed + 13), m = th.mid, base = 150;
    var rect = function (a, b, w, h, col) { x.fillStyle = col || m.c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
    rect(0, base - 6, CW, 40);
    var px = 4;
    while (px < CW - 20) {
      var k = r();
      if (m.kind === 'ruins') {
        if (k < 0.45) {       // column, maybe broken
          var h = 40 + r() * 46, broken = r() < 0.5;
          rect(px - 3, base - 8, 14, 8); rect(px, base - h, 8, h);
          rect(px - 2, base - h - 4, 12, 4); rect(px, base - h, 1, h, m.hi);
          if (broken) for (var b = 0; b < 8; b += 2) rect(px + b, base - h - 4 - r() * 6, 2, 6, r() < 0.5 ? m.c : m.hi);
          if (r() < 0.6) for (var v = 0; v < 3; v++) rect(px + 2 + v * 2, base - h + 2, 1, 6 + r() * 18, m.vine);
          px += 20 + r() * 20;
        } else if (k < 0.75) { // arch
          var aw = 34 + r() * 16, ah = 50 + r() * 20;
          rect(px, base - ah, 7, ah); rect(px + aw - 7, base - ah, 7, ah);
          for (var a = 0; a <= aw / 2; a++) { var yy = Math.round(Math.sqrt((aw / 2) * (aw / 2) - a * a) * 0.7); rect(px + aw / 2 - a, base - ah - yy - 6, 1, 8); rect(px + aw / 2 + a, base - ah - yy - 6, 1, 8); }
          rect(px, base - ah, 1, ah, m.hi);
          px += aw + 14 + r() * 20;
        } else {               // broken wall
          var ww = 24 + r() * 30, wh = 16 + r() * 22;
          for (var s = 0; s < ww; s += 2) rect(px + s, base - wh - r() * 8, 2, wh + 8);
          px += ww + 10 + r() * 24;
        }
      } else if (m.kind === 'rubble') {
        if (k < 0.4) {         // leaning ruin
          var lh = 40 + r() * 50, lw = 14 + r() * 12, lean = (r() - 0.5) * 0.7;
          for (var ly = 0; ly < lh; ly++) rect(px + lean * ly, base - ly, lw, 1);
          for (var bb = 0; bb < lw; bb += 2) rect(px + lean * lh + bb, base - lh - r() * 8, 2, 8);
          x.globalCompositeOperation = 'destination-out';
          for (var wy = 10; wy < lh - 8; wy += 12) rect(px + lean * wy + lw / 2 - 2, base - wy - 6, 4, 6);
          x.globalCompositeOperation = 'source-over';
          px += lw + 18 + r() * 30;
        } else if (k < 0.7) {  // dead tree
          var th2 = 26 + r() * 22, tx = px + 4;
          rect(tx, base - th2, 3, th2);
          var branch = function (bx, by, len, dir, depth) {
            for (var i = 0; i < len; i++) rect(bx + i * dir, by - i * 0.8, 2, 2);
            if (depth > 0) { branch(bx + len * dir, by - len * 0.8, len * 0.6, dir, depth - 1); branch(bx + len * dir * 0.5, by - len * 0.4, len * 0.5, -dir, depth - 1); }
          };
          branch(tx + 1, base - th2 + 4, 10, 1, 2); branch(tx + 1, base - th2 + 10, 8, -1, 1);
          px += 26 + r() * 20;
        } else {               // rubble mound
          var mw = 20 + r() * 30;
          for (var mx2 = 0; mx2 < mw; mx2++) { var mh = Math.sin(mx2 / mw * Math.PI) * (8 + r() * 3); rect(px + mx2, base - 6 - mh, 1, mh + 6); }
          px += mw + 8;
        }
      } else {                 // castle walls: battlements, arched windows, banners
        var cw = 60 + r() * 50, chh = 44 + r() * 30;
        rect(px, base - chh, cw, chh);
        for (var cb = 0; cb < cw; cb += 6) rect(px + cb, base - chh - 5, 3, 5);
        rect(px, base - chh, cw, 1, m.hi);
        x.globalCompositeOperation = 'destination-out';
        for (var aw2 = 10; aw2 < cw - 12; aw2 += 22) { rect(px + aw2, base - chh + 12, 6, 12); rect(px + aw2 + 1, base - chh + 10, 4, 2); }
        x.globalCompositeOperation = 'source-over';
        if (r() < 0.7) { var bx2 = px + cw / 2 - 4; rect(bx2, base - chh + 4, 8, 22, m.banner); rect(bx2, base - chh + 26, 3, 3, m.banner); rect(bx2 + 5, base - chh + 26, 3, 3, m.banner); rect(bx2 + 3, base - chh + 10, 2, 6, '#d9a83a'); }
        px += cw + 16 + r() * 30;
      }
    }
    return c;
  };

  // Foreground silhouettes just behind the ground line
  var paintNear = function (th) {
    var CW = 640, c = mk(CW, H), x = c.getContext('2d'), r = rng(th.seed + 21);
    x.fillStyle = th.near;
    for (var px = 0; px < CW; px++) {
      var h = 4 + Math.sin(px * 0.05) * 3 + Math.sin(px * 0.13) * 2 + (r() < 0.2 ? r() * 4 : 0);
      x.fillRect(px, 146 - h, 1, h + 40);
      if (r() < 0.05) x.fillRect(px, 146 - h - 4 - r() * 6, 1, 6);   // grass blades
    }
    return c;
  };

  // Torchlight: a soft dithered pool of warm pixels
  var GLOW = (function () {
    var c = mk(30, 30), x = c.getContext('2d');
    for (var y = 0; y < 30; y++) for (var px = 0; px < 30; px++) {
      var d = Math.hypot(px - 15.5, y - 14) / 14;
      if (d < 1 && (1 - d) * 0.55 > bay(px, y)) { x.fillStyle = d < 0.4 ? 'rgba(255,190,110,0.32)' : 'rgba(255,140,70,0.18)'; x.fillRect(px, y, 1, 1); }
    }
    return c;
  })();

  // A vignette that settles the frame
  var VIGNETTE = (function () {
    var c = mk(W, H), x = c.getContext('2d'), g = x.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, 'rgba(5,4,10,0)'); g.addColorStop(1, 'rgba(5,4,10,0.42)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    return c;
  })();

  // Tiles for a world: mossy tops, bricks with bevels, ledges, spikes
  var paintTiles = function (th) {
    var t = th.tiles, r = rng(th.seed + 31);
    var brick = function (top) {
      var c = mk(T, T), x = c.getContext('2d');
      x.fillStyle = t.body; x.fillRect(0, 0, T, T);
      for (var row = 0; row < 2; row++) {
        var off = row % 2 ? 0 : 8;
        for (var bx = -8; bx < T; bx += 8) {
          var X = bx + off, Y = row * 8;
          x.fillStyle = t.dark; x.fillRect(X, Y, 8, 1); x.fillRect(X, Y, 1, 8);
          x.fillStyle = mix(t.body, t.hi, 0.35); x.fillRect(X + 1, Y + 1, 6, 1); x.fillRect(X + 1, Y + 1, 1, 5);
          x.fillStyle = mix(t.body, t.dark, 0.5); x.fillRect(X + 1, Y + 7, 7, 1);
        }
      }
      for (var i = 0; i < 10; i++) { x.fillStyle = r() < 0.5 ? t.dark : mix(t.body, t.hi, 0.2); x.fillRect(Math.floor(r() * T), Math.floor(r() * T), 1, 1); }
      if (top) {
        x.fillStyle = t.moss; x.fillRect(0, 0, T, 3);
        x.fillStyle = t.mossHi; x.fillRect(0, 0, T, 1);
        for (var m = 0; m < T; m++) {
          var drip = r() < 0.35 ? 1 + Math.floor(r() * 3) : 0;
          x.fillStyle = t.moss; x.fillRect(m, 3, 1, drip);
          if (r() < 0.25) { x.fillStyle = t.mossHi; x.fillRect(m, 1, 1, 1); }
        }
      }
      return c;
    };
    var ledge = (function () {
      var c = mk(T, T), x = c.getContext('2d');
      x.fillStyle = t.dark; x.fillRect(0, 0, T, 6);
      x.fillStyle = t.top; x.fillRect(0, 0, T, 4);
      x.fillStyle = t.hi; x.fillRect(0, 0, T, 1);
      x.fillStyle = t.dark; x.fillRect(3, 6, 2, 3); x.fillRect(11, 6, 2, 3);
      return c;
    })();
    var spike = (function () {
      var c = mk(T, T), x = c.getContext('2d');
      for (var s = 0; s < 3; s++) for (var y = 0; y < 8; y++) {
        var hw = Math.floor(y / 2.3), cx = s * 5 + 3;
        x.fillStyle = '#7a7f92'; x.fillRect(cx - hw, 8 + y, hw * 2 + 1, 1);
        x.fillStyle = '#d5d8e2'; x.fillRect(cx - hw, 8 + y, 1, 1);
      }
      x.fillStyle = '#3a3d4a'; x.fillRect(0, 15, T, 1);
      return c;
    })();
    var crumble = (function () {
      var c = brick(true), x = c.getContext('2d');
      x.fillStyle = t.dark;
      [[3, 4], [4, 5], [5, 6], [5, 7], [10, 3], [10, 4], [11, 5], [12, 6], [7, 10], [8, 11], [8, 12]].forEach(function (q) { x.fillRect(q[0], q[1], 1, 1); });
      return c;
    })();
    return { top: brick(true), mid: brick(false), ledge: ledge, spike: spike, crumble: crumble };
  };

  /* ── Levels ────────────────────────────────────────────────────────── */
  var Level = function (w) {
    this.w = w; this.g = []; this.ents = []; this.deco = []; this.allies = []; this.start = { x: 2, y: 8 };
    for (var y = 0; y < ROWS; y++) { var row = []; for (var x = 0; x < w; x++) row.push('.'); this.g.push(row); }
  };
  Level.prototype = {
    set: function (x, y, c) { if (x >= 0 && x < this.w && y >= 0 && y < ROWS) this.g[y][x] = c; },
    ground: function (a, b, top) { for (var x = a; x <= b; x++) for (var y = top; y < ROWS; y++) this.set(x, y, '#'); return this; },
    block: function (x0, y0, w, h) { for (var x = x0; x < x0 + w; x++) for (var y = y0; y < y0 + h; y++) this.set(x, y, '#'); return this; },
    plat: function (x, y, len) { for (var i = 0; i < len; i++) this.set(x + i, y, '='); return this; },
    spikes: function (a, b, y) { for (var x = a; x <= b; x++) this.set(x, y, '^'); return this; },
    crumble: function (x, y, len) { for (var i = 0; i < len; i++) this.set(x + i, y, 'c'); return this; },
    shard: function (x, y) { this.ents.push({ type: 'shard', x: x * T + 4, y: y * T + 3 }); return this; },
    foe: function (type, x, y) { this.ents.push({ type: type, x: x * T, y: y * T }); return this; },
    mover: function (x, y, len, dx, dy, range, speed) { this.ents.push({ type: 'mover', x: x * T, y: y * T, len: len, dx: dx, dy: dy, range: range * T, speed: speed || 0.02 }); return this; },
    ally: function (sp, x, lines) { this.allies.push({ sp: sp, x: x * T, lines: lines }); return this; },
    torch: function (x, y) { this.deco.push({ k: 'torch', x: x * T + 6, y: y * T + 2 }); return this; },
    col: function (x, top) { this.deco.push({ k: 'col', x: x * T, y: top }); return this; },
    arena: function (a, b, boss) { this.arenaA = a; this.arenaB = b; this.boss = boss; this.block(b + 1, 0, 1, ROWS); return this; }
  };

  var LEVELS = [
    function () {
      var L = new Level(172);
      L.ground(0, 14, 9).ally('rhino', 6, [
        'Oh. A red thread. I haven\'t seen red since the spill.',
        coarse ? 'Walk with the arrow buttons. Jump with ▲, and once more in mid-air. Swing your brush with ✦, or fling a spark of colour with ●.' : 'Walk with ← → or A D. Jump with Space, and once more in mid-air. Swing your brush with X, or fling a spark of colour with C.',
        'Shards glow where colour fell. Every one you carry back, the world remembers a little more.'
      ]).col(10, 6);
      L.shard(16, 6).ground(18, 30, 9).foe('blob', 25, 8).col(22, 5);
      L.ground(31, 40, 8).shard(36, 6).foe('blob', 38, 7);
      L.plat(41, 5, 3).shard(42, 3);
      L.ground(44, 60, 9).foe('bat', 52, 4).spikes(55, 56, 8).shard(55, 5).col(47, 6);
      L.mover(61, 8, 2, 1, 0, 2, 0.025);
      L.ground(65, 80, 9).ally('fox', 67, [
        'The Colossus kept the great library here. The ink got into its stones, and now it guards nothing.',
        'When it leaps, jump the shockwave. When it staggers, strike. Breaking things sometimes mends them.'
      ]).foe('blob', 73, 8).foe('blob', 78, 8);
      L.ground(81, 100, 10).spikes(85, 93, 9).plat(84, 8, 2).plat(88, 7, 2).plat(92, 8, 2).shard(88, 5);
      L.ground(101, 115, 9).foe('bat', 108, 3).foe('blob', 112, 8).col(104, 6);
      L.crumble(117, 8, 2).crumble(120, 8, 1);
      L.ground(122, 140, 9).foe('blob', 128, 8).foe('bat', 133, 4).shard(130, 6);
      L.ground(141, 166, 9).plat(146, 6, 3).plat(159, 6, 3).arena(141, 166, 'golem');
      return L;
    },
    function () {
      var L = new Level(178);
      L.ground(0, 12, 9).ally('bunny', 5, [
        'You came through the ruins? Then the Colossus is resting at last. Good.',
        'Out here the wisps remember fire and want to share it. Strike them, or stay out of their sight.',
        'The sand swallows whatever falls. Hop quick, hop light.'
      ]);
      L.shard(14, 6).ground(16, 26, 9).foe('wisp', 22, 5);
      L.ground(27, 34, 7).foe('blob', 31, 6);
      L.mover(35, 7, 2, 1, 0, 2, 0.025);
      L.ground(39, 52, 8).foe('bat', 45, 3).spikes(47, 48, 7).shard(47, 4);
      L.ground(53, 60, 9).foe('wisp', 58, 4).plat(62, 7, 2);
      L.ground(67, 84, 9).ally('frog', 69, [
        'The Wyrm was a lantern-serpent once. It lit the caravans home across this desert.',
        'Now it only burns. It dives before it rests. When its head is on the sand, that\'s your moment.'
      ]).foe('blob', 75, 8).foe('blob', 81, 8).shard(78, 6);
      L.ground(85, 104, 9).block(88, 7, 2, 2).block(91, 5, 2, 4).block(95, 7, 2, 2).spikes(97, 100, 8).foe('wisp', 93, 2).shard(92, 3);
      L.ground(105, 120, 9).foe('knight', 112, 7).foe('bat', 117, 3);
      L.mover(121, 8, 2, 0, -1, 3, 0.02);
      L.ground(125, 138, 6).foe('wisp', 132, 3).shard(130, 3);
      L.ground(139, 146, 9).foe('blob', 143, 8);
      L.ground(147, 176, 9).plat(151, 6, 3).plat(160, 4, 3).plat(169, 6, 3).arena(147, 176, 'wyrm');
      return L;
    },
    function () {
      var L = new Level(182);
      L.ground(0, 12, 9).ally('parrot', 5, [
        'Kraa. Quiet now. This is his keep. The knights were people once, mostly clerks. He gave them armour and took their names.',
        'Three good strikes and they remember who they were. Then they go home.'
      ]).torch(3, 7).torch(11, 7);
      L.ground(16, 30, 9).foe('knight', 24, 7).torch(20, 7);
      L.ground(31, 36, 7).foe('bat', 34, 3);
      L.crumble(38, 7, 2).crumble(41, 6, 2).crumble(44, 7, 1);
      L.ground(45, 58, 8).foe('wisp', 52, 4).foe('knight', 56, 6).torch(48, 6);
      L.ground(59, 72, 9).spikes(63, 65, 8).plat(63, 6, 3).shard(64, 4).foe('blob', 69, 8);
      L.mover(73, 8, 2, 1, 0, 2, 0.025);
      L.ground(78, 92, 9).ally('cat', 80, [
        'He\'s at the top of the keep, beside his inkwell. He\'ll tell you grey is calmer. Don\'t listen.',
        'When the ink rises, get high. When he sinks down tired, strike. And Pip, bring the colour home.'
      ]).foe('knight', 88, 7).torch(84, 7);
      L.ground(93, 118, 9).block(96, 7, 3, 2).block(100, 5, 3, 4).block(104, 3, 3, 6).block(108, 5, 3, 4).block(112, 7, 3, 2);
      L.spikes(99, 99, 8).spikes(111, 111, 8).plat(103, 6, 1).plat(107, 6, 1).foe('wisp', 101, 2).shard(105, 1);
      L.ground(119, 134, 9).foe('knight', 124, 7).foe('knight', 130, 7).foe('bat', 128, 3).torch(121, 7);
      L.crumble(136, 8, 2);
      L.ground(139, 150, 9).foe('wisp', 145, 5).foe('blob', 148, 8).shard(144, 6);
      L.ground(151, 180, 9).plat(155, 6, 3).plat(163, 4, 3).plat(172, 6, 3).arena(151, 180, 'king').torch(153, 7).torch(178, 7);
      return L;
    }
  ];

  var STORY = {
    intro: [
      { k: 'Lumen, before', t: 'A valley that kept its colours', b: 'In Lumen, colour was passed hand to hand like a song: the blue of the river, the green of the hills, the red of a lantern left in a window.' },
      { k: 'The spill', t: 'Then the Ink King emptied his inkwell', b: 'Murk wanted the world quiet. He emptied his great inkwell into the sky, and colour ran out of everything. The towns went grey. The rivers forgot their names.' },
      { k: 'You', t: 'One thread was missed', b: 'A single red thread, tied around the neck of a small keeper called Pip. Gather the shards of colour Murk scattered. Climb to his keep. Break the inkwell.' }
    ],
    levels: [
      { k: 'Chapter I', t: 'The Blue Ruins', b: 'The old capital still dreams in blue. Something heavy walks its halls.' },
      { k: 'Chapter II', t: 'The Ember Wastes', b: 'Past the ruins, the land burns low and orange and never quite goes out.' },
      { k: 'Chapter III', t: 'The Ink Keep', b: 'Murk\'s castle drinks the light. At the top of it, the inkwell.' }
    ],
    bosses: {
      golem: { n: 'The Grey Colossus', s: 'keeper of a library no one reads', win: ['The Colossus kneels. Moss, faintly green, creeps back over its shoulders.', 'Somewhere inside it, a thousand books remember their covers.'] },
      wyrm: { n: 'The Cinder Wyrm', s: 'lantern of the lost caravans', win: ['The Wyrm\'s fire turns gold, then white, then gentle.', 'Far across the dunes, a caravan lamp flickers on.'] },
      king: { n: 'Murk, the Ink King', s: 'who wanted the world quiet', pre: ['Colour is noise, little thread. Grey is rest.', 'Lie down. Let it be quiet.'], win: ['It was all... so loud...'] }
    },
    ending: [
      { k: 'The inkwell', t: 'It cracks down the middle', b: 'Colour runs out of it like a held breath let go.' },
      { k: 'Lumen, after', t: 'Everything finds its way home', b: 'Blue finds the rivers. Green finds the hills. Red stays where it always was, tied around a small neck.' },
      { k: 'The end', t: 'Lumen is loud again', b: 'Thank you for playing. Made by hand, pixel by pixel, by Bedanta Mandal.' }
    ]
  };

  /* ── Sound: tiny synth, made on the fly ────────────────────────────── */
  var AU = { ctx: null, out: null, muted: false, timer: 0, noiseBuf: null };
  try { AU.muted = localStorage.getItem('rt-muted') === '1'; } catch (e) { /* storage off */ }
  var audioInit = function () {
    if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    AU.ctx = new C(); AU.out = AU.ctx.createGain(); AU.out.gain.value = AU.muted ? 0 : 0.6; AU.out.connect(AU.ctx.destination);
    var n = AU.ctx.sampleRate, b = AU.ctx.createBuffer(1, n, n), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    AU.noiseBuf = b;
  };
  var tone = function (f, d, type, v, f2, delay) {
    if (!AU.ctx) return;
    var t = AU.ctx.currentTime + (delay || 0), o = AU.ctx.createOscillator(), g = AU.ctx.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(AU.out); o.start(t); o.stop(t + d + 0.03);
  };
  var noise = function (d, v, freq, delay) {
    if (!AU.ctx) return;
    var t = AU.ctx.currentTime + (delay || 0), s = AU.ctx.createBufferSource(), f = AU.ctx.createBiquadFilter(), g = AU.ctx.createGain();
    s.buffer = AU.noiseBuf; f.type = 'lowpass'; f.frequency.value = freq || 1200;
    g.gain.setValueAtTime(v || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(AU.out); s.start(t); s.stop(t + d + 0.03);
  };
  var SFX = {
    jump: function () { tone(330, 0.11, 'square', 0.04, 620); },
    air: function () { tone(500, 0.1, 'square', 0.035, 980); },
    slash: function () { noise(0.07, 0.06, 3200); tone(880, 0.05, 'triangle', 0.025, 420); },
    spark: function () { tone(720, 0.09, 'triangle', 0.04, 1480); noise(0.04, 0.03, 4000); },
    hit: function () { tone(220, 0.08, 'square', 0.05, 110); noise(0.05, 0.05, 1800); },
    hurt: function () { tone(180, 0.28, 'sawtooth', 0.06, 60); },
    shard: function () { tone(988, 0.08, 'triangle', 0.05); tone(1319, 0.1, 'triangle', 0.05, null, 0.07); tone(1976, 0.16, 'triangle', 0.035, null, 0.14); },
    boom: function () { noise(0.6, 0.16, 260); tone(90, 0.4, 'sawtooth', 0.05, 40); },
    stomp: function () { tone(150, 0.1, 'square', 0.05, 80); },
    talk: function () { tone(520 + Math.random() * 160, 0.025, 'square', 0.012); },
    crumble: function () { noise(0.25, 0.05, 500); },
    fire: function () { noise(0.18, 0.05, 900); tone(240, 0.15, 'sawtooth', 0.02, 120); },
    heal: function () { tone(660, 0.1, 'triangle', 0.04); tone(990, 0.14, 'triangle', 0.04, null, 0.08); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.05, null, i * 0.12); }); },
    die: function () { tone(400, 0.6, 'triangle', 0.05, 80); }
  };
  var SCALES = { dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11] };
  var midi = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  var stopMusic = function () { if (AU.timer) { clearInterval(AU.timer); AU.timer = 0; } };
  // Each tune is generated from a seed: chord progression, bass, arpeggio, a melody over chord tones
  var playMusic = function (cfg) {
    stopMusic();
    if (!AU.ctx) return;
    var r = rng(cfg.seed), sc = SCALES[cfg.mode], steps = [];
    var note = function (deg, oct) { var o = Math.floor(deg / 7); return cfg.root + 12 * (oct + o) + sc[((deg % 7) + 7) % 7]; };
    var last = 2;
    for (var bar = 0; bar < 8; bar++) {
      var ch = cfg.prog[bar % 4];
      for (var s = 0; s < 8; s++) {
        var st = {};
        if (s % 4 === 0) st.bass = note(ch, -1);
        if (s % 2 === 1 || cfg.busy) st.arp = note(ch + [0, 2, 4, 2][(s >> 1) % 4], 1);
        if (r() > (s % 2 ? 0.55 : 0.3)) { var opts = [ch, ch + 2, ch + 4, ch + 7]; last = opts[Math.floor(r() * opts.length)]; st.lead = note(last, 1); st.len = r() < 0.3 ? 0.36 : 0.18; }
        steps.push(st);
      }
    }
    var dur = 60 / cfg.tempo / 2, next = AU.ctx.currentTime + 0.08, i = 0;
    AU.timer = setInterval(function () {
      if (!AU.ctx) return;
      while (next < AU.ctx.currentTime + 0.25) {
        var st = steps[i % steps.length], dl = next - AU.ctx.currentTime;
        if (st.bass) tone(midi(st.bass), dur * 3.2, 'triangle', 0.05, null, dl);
        if (st.arp) tone(midi(st.arp), dur * 0.8, 'square', 0.011, null, dl);
        if (st.lead) tone(midi(st.lead), st.len * (120 / cfg.tempo) * 2, 'square', 0.022, null, dl);
        next += dur; i++;
      }
    }, 60);
  };

  /* ── DOM: the modal, its overlays and controls ─────────────────────── */
  var dom = {}, opener = null;
  var el = function (tag, cls, parent, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
  var build = function () {
    var m = el('div', 'rt-modal');
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Red Thread, a small game');
    m.setAttribute('data-native-scroll', ''); m.hidden = true;
    var f = el('div', 'rt-frame', m); f.tabIndex = -1;
    var cv = el('canvas', 'rt-canvas', f); cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
    var ui = el('div', 'rt-ui', f);
    var bar = el('div', 'rt-bar', ui);
    dom.pauseBtn = el('button', 'rt-icon rt-pausebtn', bar, '<span aria-hidden="true">II</span>'); dom.pauseBtn.type = 'button'; dom.pauseBtn.setAttribute('aria-label', 'Pause');
    dom.mute = el('button', 'rt-icon', bar); dom.mute.type = 'button';
    dom.close = el('button', 'rt-icon', bar, '<span aria-hidden="true">✕</span>'); dom.close.type = 'button'; dom.close.setAttribute('aria-label', 'Close game');
    dom.title = el('div', 'rt-title', ui);
    dom.card = el('div', 'rt-card', ui); dom.card.hidden = true;
    dom.talk = el('div', 'rt-talk', ui); dom.talk.hidden = true;
    dom.boss = el('div', 'rt-boss', ui); dom.boss.hidden = true;
    dom.banner = el('div', 'rt-banner', ui); dom.banner.hidden = true;
    dom.pause = el('div', 'rt-pause', ui); dom.pause.hidden = true;
    dom.touch = el('div', 'rt-touch', ui); dom.touch.hidden = true;
    dom.rotate = el('p', 'rt-rotate', m, '<span aria-hidden="true">↻</span> Turn your phone sideways to play');
    dom.live = el('p', 'rt-sr', ui); dom.live.setAttribute('aria-live', 'polite');
    document.body.appendChild(m);
    dom.modal = m; dom.frame = f; dom.cv = cv; dom.ctx = cv.getContext('2d');
    dom.ctx.imageSmoothingEnabled = false;
    setMute(AU.muted);
    dom.mute.addEventListener('click', function () { setMute(!AU.muted); });
    dom.close.addEventListener('click', close);
    dom.pauseBtn.addEventListener('click', function () { if (mode === 'play') setPause(true); else if (mode === 'pause') setPause(false); });
    m.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    buildTouch();
  };
  var setMute = function (v) {
    AU.muted = v;
    try { localStorage.setItem('rt-muted', v ? '1' : '0'); } catch (e) { /* storage off */ }
    if (AU.out) AU.out.gain.value = v ? 0 : 0.6;
    dom.mute.innerHTML = '<span aria-hidden="true">' + (v ? '♪̸' : '♪') + '</span>';
    dom.mute.setAttribute('aria-label', v ? 'Sound off. Turn sound on' : 'Sound on. Turn sound off');
    dom.mute.setAttribute('aria-pressed', v ? 'true' : 'false');
  };

  /* ── Input ─────────────────────────────────────────────────────────── */
  var keys = {}, pressed = {};
  var KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down',
    Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump', KeyC: 'shoot', KeyK: 'shoot',
    KeyX: 'attack', KeyJ: 'attack', KeyL: 'attack', Enter: 'ok', Escape: 'pause', KeyP: 'pause', KeyM: 'mute'
  };
  var onKey = function (e) {
    if (dom.modal.hidden) return;
    if (e.key === 'Tab') { trapFocus(e); return; }
    var a = KEYMAP[e.code];
    if (!a) return;
    var onButton = document.activeElement && document.activeElement.tagName === 'BUTTON' && (e.code === 'Enter' || e.code === 'Space');
    if (onButton && mode !== 'play') return;     // let a focused button do its own click
    e.preventDefault();
    if (e.type === 'keydown') {
      if (!keys[a]) pressed[a] = true;
      keys[a] = true;
      if (a === 'mute' && !e.repeat) setMute(!AU.muted);
      if ((a === 'jump' || a === 'attack') && !e.repeat) pressed.ok = true;
    } else keys[a] = false;
  };
  var trapFocus = function (e) {
    var f = Array.prototype.filter.call(dom.modal.querySelectorAll('button'), function (b) { return b.offsetParent !== null; });
    if (!f.length) return;
    var i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  };
  // Touch: each finger maps to whichever button it is over, so a thumb can slide from one to the next
  var buildTouch = function () {
    var fingers = {};
    var mkb = function (cls, label, act) {
      var b = el('button', 'rt-tb ' + cls, dom.touch, '<span aria-hidden="true">' + label + '</span>');
      b.type = 'button'; b.setAttribute('aria-label', act); b.tabIndex = -1; b.dataset.act = act;
    };
    mkb('rt-tl', '◀', 'left'); mkb('rt-tr', '▶', 'right'); mkb('rt-tj', '▲', 'jump'); mkb('rt-ta', '✦', 'attack'); mkb('rt-ts', '●', 'shoot');
    var sync = function () {
      ['left', 'right', 'jump', 'attack', 'shoot'].forEach(function (a) {
        var on = Object.keys(fingers).some(function (k) { return fingers[k] === a; });
        if (on && !keys[a]) { pressed[a] = true; if (a === 'jump' || a === 'attack') pressed.ok = true; }
        keys[a] = on;
      });
    };
    var at = function (e) { var t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest && t.closest('.rt-tb'); return b ? b.dataset.act : null; };
    dom.touch.addEventListener('pointerdown', function (e) { e.preventDefault(); fingers[e.pointerId] = at(e); sync(); });
    dom.touch.addEventListener('pointermove', function (e) { if (e.pointerId in fingers) { var a = at(e); if (a !== fingers[e.pointerId]) { fingers[e.pointerId] = a; sync(); } } });
    var lift = function (e) { delete fingers[e.pointerId]; sync(); };
    dom.touch.addEventListener('pointerup', lift); dom.touch.addEventListener('pointercancel', lift);
  };

  /* ── World state ───────────────────────────────────────────────────── */
  var mode = 'title', li = 0, L = null, TH = null, ART = null, tiles = null;
  var P = null, ents = [], parts = [], movers = [], crum = {}, boss = null, arena = null;
  var cam = { x: 0, y: 0 }, shake = 0, ink = 0.7, tick = 0;
  var stats = { shards: 0, total: 0, deaths: 0, frames: 0 };
  var save = { level: 0 };
  try { save = JSON.parse(localStorage.getItem('rt-save')) || save; } catch (e) { /* storage off */ }
  save.level = clamp(Math.floor(+save.level) || 0, 0, 2);
  var store = function () { try { localStorage.setItem('rt-save', JSON.stringify(save)); } catch (e) { /* storage off */ } };

  var artCache = {};
  var worldArt = function (i) {
    if (artCache[i]) return artCache[i];
    var th = THEMES[i], a = { sky: paintSky(th), clouds: paintClouds(th), far: paintFar(th), mid: paintMid(th), near: paintNear(th) };
    Object.keys(a).forEach(function (k) { a[k] = [a[k], greyC(a[k])]; });
    a.tiles = paintTiles(th);
    artCache[i] = a;
    return a;
  };

  var solidAt = function (px, py) {
    var tx = Math.floor(px / T), ty = Math.floor(py / T);
    if (tx < 0 || tx >= L.w) return true;
    if (ty < 0 || ty >= ROWS) return false;
    var c = L.g[ty][tx];
    if (c === '#') return true;
    if (c === 'c') { var s = crum[ty * L.w + tx]; return !(s && s.gone); }
    return false;
  };
  var tileAt = function (px, py) { var tx = Math.floor(px / T), ty = Math.floor(py / T); return (tx < 0 || tx >= L.w || ty < 0 || ty >= ROWS) ? '.' : L.g[ty][tx]; };

  // Bake the static tiles (and their grey twin) into one strip per level
  var bakeLevel = function () {
    var c = mk(L.w * T, ROWS * T), x = c.getContext('2d'), r = rng(li * 7 + 3);
    L.deco.forEach(function (d) {
      if (d.k !== 'col') return;
      var t = TH.tiles, h = (9 - d.y) * T;
      x.fillStyle = t.dark; x.fillRect(d.x + 2, d.y * T, 12, h);
      x.fillStyle = t.body; x.fillRect(d.x + 3, d.y * T, 9, h);
      x.fillStyle = t.hi; x.fillRect(d.x + 3, d.y * T, 1, h);
      x.fillStyle = t.dark; for (var b = 0; b < 12; b += 2) x.fillRect(d.x + 2 + b, d.y * T - 2 - Math.floor(r() * 4), 2, 4);
    });
    for (var ty = 0; ty < ROWS; ty++) for (var tx = 0; tx < L.w; tx++) {
      var ch = L.g[ty][tx], X = tx * T, Y = ty * T;
      if (ch === '#') {
        var open = ty === 0 || L.g[ty - 1][tx] !== '#';
        x.drawImage(open ? tiles.top : tiles.mid, X, Y);
        x.fillStyle = TH.tiles.dark;
        if (tx > 0 && L.g[ty][tx - 1] !== '#') x.fillRect(X, Y, 1, T);
        if (tx < L.w - 1 && L.g[ty][tx + 1] !== '#') x.fillRect(X + T - 1, Y, 1, T);
        if (open && r() < 0.3) { x.fillStyle = TH.tiles.mossHi; var gx = X + Math.floor(r() * 12); x.fillRect(gx, Y - 2, 1, 2); x.fillRect(gx + 2, Y - 3, 1, 3); x.fillRect(gx + 4, Y - 1, 1, 1); }
      } else if (ch === '=') x.drawImage(tiles.ledge, X, Y);
      else if (ch === '^') x.drawImage(tiles.spike, X, Y);
    }
    return [c, greyC(c)];
  };

  var spawn = function (e) {
    var o = { type: e.type, x: e.x, y: e.y, vx: 0, vy: 0, t: Math.floor(R() * 60), dir: -1, hp: 1, flash: 0, dead: false };
    if (e.type === 'blob') { o.w = 12; o.h = 9; o.y += T - 9; o.hp = 2; o.harm = 1; o.stomp = true; o.vx = -0.4; }
    else if (e.type === 'bat') { o.w = 12; o.h = 8; o.hx = e.x; o.hy = e.y; o.hp = 1; o.harm = 1; o.stomp = true; o.awake = false; }
    else if (e.type === 'knight') { o.w = 10; o.h = 16; o.y += 2 * T - 16; o.hp = 3; o.harm = 1; o.st = 'walk'; o.vx = -0.3; }
    else if (e.type === 'wisp') { o.w = 10; o.h = 10; o.hx = e.x; o.hy = e.y; o.hp = 1; o.harm = 1; o.stomp = true; }
    else if (e.type === 'shard') { o.w = 7; o.h = 7; o.c = Math.floor(R() * 4); o.hy = e.y; }
    return o;
  };

  var loadLevel = function (i, resume) {
    li = i; TH = THEMES[i]; ART = worldArt(i); tiles = ART.tiles;
    L = LEVELS[i](); L.baked = bakeLevel();
    ents = []; parts = []; crum = {}; boss = null; arena = null;
    if (dom.boss) { updateBossBar(); dom.banner.hidden = true; }
    movers = [];
    var shards = 0;
    L.ents.forEach(function (e) {
      if (e.type === 'mover') movers.push({ x: e.x, y: e.y, ox: e.x, oy: e.y, w: e.len * T, h: 6, dx: e.dx, dy: e.dy, range: e.range, speed: e.speed, t: 0, vx: 0, vy: 0 });
      else { ents.push(spawn(e)); if (e.type === 'shard') shards++; }
    });
    L.shardCount = shards; L.got = 0;
    L.allies.forEach(function (a) { a.met = false; });
    ink = 0.72;
    P = { x: L.start.x * T, y: L.start.y * T + 3, w: 8, h: 13, vx: 0, vy: 0, dir: 1, ground: false, coyote: 0, buffer: 0, air: 1, hp: 5, max: 5, inv: 0, atk: 0, cd: 0, scd: 0, cast: 0, hit: [], drop: 0, on: null, dead: 0, anim: 0, safe: null, cp: { x: L.start.x * T, y: L.start.y * T + 3 }, land: 0 };
    cam.x = 0; cam.y = ROWS * T - H;
    if (!resume) playMusic(TH.music);
  };

  /* ── Effects ───────────────────────────────────────────────────────── */
  var puff = function (x, y, n, col, spd, g, life) {
    for (var i = 0; i < n; i++) {
      var a = R() * Math.PI * 2, s = (spd || 1) * (0.4 + R());
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (g ? 0.6 : 0), g: g || 0, life: (life || 24) + R() * 12, c: Array.isArray(col) ? col[Math.floor(R() * col.length)] : col, s: R() < 0.3 ? 2 : 1 });
    }
  };
  var shakeBy = function (n) { if (!reduce) shake = Math.max(shake, n); };
  var say = function (t) { dom.live.textContent = t; };

  /* ── Player ────────────────────────────────────────────────────────── */
  var hurt = function (fromX, dmg) {
    if (P.inv > 0 || P.dead) return false;
    P.hp -= dmg || 1; P.inv = 80; P.vx = (P.x < fromX ? -1 : 1) * 2.4; P.vy = -3.2; P.knock = 14;
    SFX.hurt(); shakeBy(6); puff(P.x + 4, P.y + 6, 8, ['#e2433a', '#ffb3a8'], 1.4);
    if (P.hp <= 0) die();
    return true;
  };
  var die = function () {
    P.dead = 70; stats.deaths++; SFX.die();
    puff(P.x + 4, P.y + 6, 26, ['#e2433a', '#a8282a', '#f3d7b4', '#4a5a80'], 2, 0.08, 40);
  };
  var respawn = function () {
    P.dead = 0; P.hp = P.max; P.inv = 90; P.vx = P.vy = 0;
    P.x = P.cp.x; P.y = P.cp.y;
    if (arena && arena.locked) resetArena();
    ents = ents.filter(function (e) { return !e.proj; });
  };
  var updatePlayer = function () {
    if (P.dead) { if (--P.dead <= 0) respawn(); return; }
    var left = keys.left, right = keys.right, dx = (right ? 1 : 0) - (left ? 1 : 0);
    if (P.on) { P.x += P.on.vx; P.y = P.on.y - P.h; }
    if (P.knock) P.knock--;
    if (!P.knock) {
      if (dx) { P.vx += dx * (P.ground ? 0.38 : 0.28); P.dir = dx; }
      else P.vx *= P.ground ? 0.66 : 0.9;
      if (Math.abs(P.vx) < 0.05) P.vx = 0;
      P.vx = clamp(P.vx, -1.9, 1.9);
    }
    if (P.ground) { P.coyote = 6; P.air = 1; } else if (P.coyote > 0) P.coyote--;
    if (pressed.jump) P.buffer = 7; else if (P.buffer > 0) P.buffer--;
    if (P.buffer > 0) {
      if (keys.down && P.ground && tileAt(P.x + 4, P.y + P.h + 1) === '=') { P.drop = 10; P.buffer = 0; P.ground = false; }
      else if (P.coyote > 0) { P.vy = -5.1; P.coyote = 0; P.buffer = 0; P.on = null; SFX.jump(); puff(P.x + 4, P.y + P.h, 4, '#cfc6b8', 0.5, 0, 12); }
      else if (P.air > 0) { P.vy = -4.6; P.air--; P.buffer = 0; SFX.air(); puff(P.x + 4, P.y + P.h, 6, ['#e2433a', '#ffffff'], 0.8, 0, 14); }
    }
    if (!keys.jump && P.vy < 0) P.vy += 0.32;
    P.vy = Math.min(P.vy + 0.3, 6);
    if (P.drop) P.drop--;
    // horizontal
    P.x += P.vx;
    var top = P.y, bot = P.y + P.h - 1, mid = (top + bot) / 2;
    if (P.vx > 0 && (solidAt(P.x + P.w - 1, top) || solidAt(P.x + P.w - 1, bot) || solidAt(P.x + P.w - 1, mid))) { P.x = Math.floor((P.x + P.w - 1) / T) * T - P.w; P.vx = 0; }
    else if (P.vx < 0 && (solidAt(P.x, top) || solidAt(P.x, bot) || solidAt(P.x, mid))) { P.x = (Math.floor(P.x / T) + 1) * T; P.vx = 0; }
    // vertical
    var prevBot = P.y + P.h, wasGround = P.ground;
    P.y += P.vy; P.ground = false; P.on = null;
    var l = P.x + 1, r = P.x + P.w - 2;
    if (P.vy >= 0) {
      var ey = P.y + P.h - 1;
      var one = function (px) { var ty = Math.floor(ey / T); return !P.drop && tileAt(px, ey) === '=' && prevBot <= ty * T + 1; };
      if (solidAt(l, ey) || solidAt(r, ey) || one(l) || one(r)) { P.y = Math.floor(ey / T) * T - P.h; P.vy = 0; P.ground = true; }
      else {
        for (var i = 0; i < movers.length; i++) {
          var m = movers[i];
          if (P.x + P.w > m.x + 1 && P.x < m.x + m.w - 1 && prevBot <= m.y + 1 && P.y + P.h >= m.y) { P.y = m.y - P.h; P.vy = 0; P.ground = true; P.on = m; break; }
        }
      }
    } else if (solidAt(l, P.y) || solidAt(r, P.y)) { P.y = (Math.floor(P.y / T) + 1) * T; P.vy = 0; }
    if (P.ground && !wasGround) { P.land = 6; if (prevBot - P.y > 0) puff(P.x + 4, P.y + P.h, 3, '#cfc6b8', 0.4, 0, 10); }
    if (P.land) P.land--;
    // standing on solid, steady ground: remember it for pits
    if (P.ground && !P.on && solidAt(P.x, P.y + P.h + 1) && solidAt(P.x + P.w - 1, P.y + P.h + 1) && tileAt(P.x, P.y + P.h + 1) === '#') P.safe = { x: P.x, y: P.y };
    // crumbling tiles under the feet
    if (P.ground) [P.x + 1, P.x + P.w - 2].forEach(function (px) {
      var tx = Math.floor(px / T), ty = Math.floor((P.y + P.h + 1) / T), k = ty * L.w + tx;
      if (tileAt(px, P.y + P.h + 1) === 'c' && !crum[k]) { crum[k] = { t: 0, gone: false, x: tx, y: ty }; SFX.crumble(); }
    });
    // spikes
    var sp = function (px, py) { return tileAt(px, py) === '^' && (py % T) > 8; };
    if (sp(P.x + 2, P.y + P.h - 1) || sp(P.x + P.w - 3, P.y + P.h - 1)) { if (hurt(P.x + 4 - P.dir * 4)) P.vy = -4.2; }
    // pits
    if (P.y > ROWS * T + 24) {
      P.hp -= 1;
      if (P.hp <= 0) { P.hp = 0; die(); P.y = ROWS * T; return; }
      var s = P.safe || P.cp; P.x = s.x; P.y = s.y; P.vx = P.vy = 0; P.inv = 60; SFX.hurt(); shakeBy(4);
    }
    // brush
    if (pressed.attack && P.cd <= 0) { P.atk = 14; P.cd = 22; P.hit = []; SFX.slash(); }
    if (pressed.shoot && P.scd <= 0 && ents.filter(function (e) { return e.type === 'bolt'; }).length < 3) {
      ents.push({ type: 'bolt', x: P.dir > 0 ? P.x + P.w : P.x - 6, y: P.y + 5, w: 6, h: 4, vx: P.dir * 4.2, vy: 0, dir: P.dir, life: 46, c: Math.floor(R() * 4), t: 0 });
      P.scd = 18; P.cast = 8; SFX.spark();
      puff(P.dir > 0 ? P.x + P.w + 1 : P.x - 2, P.y + 6, 3, ['#ffffff', '#ffb3a8'], 0.6, 0, 8);
    }
    if (P.scd > 0) P.scd--;
    if (P.cast) P.cast--;
    if (P.atk) P.atk--;
    if (P.cd) P.cd--;
    if (P.inv) P.inv--;
    if (P.atk > 4) {
      var hb = { x: P.dir > 0 ? P.x + P.w - 2 : P.x - 16, y: P.y - 4, w: 18, h: 20 };
      ents.forEach(function (e) {
        if (e.dead || !e.hp || e.type === 'shard' || e.type === 'bolt' || e.proj || P.hit.indexOf(e) >= 0) return;
        if (overlap(hb, e)) { P.hit.push(e); damage(e, 1, P.dir); }
      });
      if (boss && boss.hurtable && P.hit.indexOf(boss) < 0 && overlap(hb, boss.box())) { P.hit.push(boss); hitBoss(1); }
    }
    P.anim++;
  };

  var damage = function (e, n, dir) {
    e.hp -= n; e.flash = 10; SFX.hit();
    puff(e.x + e.w / 2, e.y + e.h / 2, 5, ['#ffffff', '#b9a6ff', '#4b3f6b'], 1.2);
    if (e.type === 'knight' || e.type === 'blob') { e.vx = (dir || 1) * 2.2; e.knock = 8; }
    if (e.hp <= 0) {
      e.dead = true;
      puff(e.x + e.w / 2, e.y + e.h / 2, 14, ['#2b2340', '#4b3f6b', '#e9e4f5', '#8f7fc0'], 1.6, 0.06, 30);
      // released ink becomes a little colour
      if (e.type === 'knight') puff(e.x + e.w / 2, e.y + 4, 10, ['#5aa9ff', '#62d36e', '#ffc94a', '#ff7fb0'], 1.4, -0.02, 40);
      if (R() < 0.2 && P.hp < P.max) ents.push({ type: 'heart', x: e.x + e.w / 2 - 3, y: e.y, w: 7, h: 6, vy: -2, t: 0 });
    }
  };

  /* ── Enemies, pickups, projectiles ─────────────────────────────────── */
  var walk = function (e) {
    e.x += e.vx;
    var top = e.y + 1, bot = e.y + e.h - 1;
    if (e.vx > 0 && (solidAt(e.x + e.w, top) || solidAt(e.x + e.w, bot))) { e.x = Math.floor((e.x + e.w) / T) * T - e.w - 0.01; e.vx = -Math.abs(e.vx); e.dir = -1; }
    else if (e.vx < 0 && (solidAt(e.x - 1, top) || solidAt(e.x - 1, bot))) { e.x = (Math.floor((e.x - 1) / T) + 1) * T; e.vx = Math.abs(e.vx); e.dir = 1; }
    e.vy = Math.min(e.vy + 0.3, 6); e.y += e.vy;
    if (solidAt(e.x + 1, e.y + e.h) || solidAt(e.x + e.w - 1, e.y + e.h)) { e.y = Math.floor((e.y + e.h) / T) * T - e.h; e.vy = 0; e.ground = true; } else e.ground = false;
    if (e.y > ROWS * T + 40) e.dead = true;
  };
  var turnAtEdges = function (e) {
    if (!e.ground || e.knock) return;
    var ahead = e.vx > 0 ? e.x + e.w + 1 : e.x - 1;
    if (!solidAt(ahead, e.y + e.h + 2)) { e.vx = -e.vx; }
  };
  var fire = function (x, y, tx, ty, spd, kind) {
    var a = Math.atan2(ty - y, tx - x);
    ents.push({ type: 'fireball', proj: true, x: x - 3, y: y - 3, w: 6, h: 6, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 240, kind: kind || 'fire', harm: 1 });
  };
  var updateEnt = function (e) {
    e.t++;
    if (e.flash) e.flash--;
    if (e.knock) { e.knock--; if (!e.knock && e.vx) e.vx = Math.sign(e.vx) * (e.type === 'knight' ? 0.3 : 0.4) * -1; }
    var dxp = P.x - e.x, dyp = P.y - e.y, near = Math.abs(dxp) < 170 && Math.abs(dyp) < 100;
    switch (e.type) {
      case 'blob':
        turnAtEdges(e); walk(e);
        if (!e.knock) e.dir = e.vx > 0 ? 1 : -1;
        if (e.ground && e.t % 140 === 0 && near) e.vy = -3;
        break;
      case 'bat':
        if (!e.awake && Math.abs(dxp) < 110 && Math.abs(dyp) < 90) e.awake = true;
        if (e.awake) {
          e.vx = lerp(e.vx, Math.sign(dxp) * 0.9, 0.03); e.x += e.vx;
          e.y = lerp(e.y, P.y - 6 + Math.sin(e.t * 0.08) * 22, 0.025);
          e.dir = e.vx > 0 ? 1 : -1;
        } else e.y = e.hy + Math.sin(e.t * 0.05) * 3;
        break;
      case 'knight':
        if (e.st === 'walk') {
          turnAtEdges(e); walk(e); if (!e.knock) e.dir = e.vx > 0 ? 1 : -1;
          if (Math.abs(dxp) < 72 && Math.abs(dyp) < 24 && e.ground && !e.knock && e.t > 60) { e.st = 'wind'; e.t = 0; e.vx = 0; e.dir = dxp > 0 ? 1 : -1; }
        } else if (e.st === 'wind') { walk(e); if (e.t > 26) { e.st = 'lunge'; e.t = 0; e.vx = e.dir * 2.6; SFX.slash(); } }
        else { walk(e); e.vx *= 0.95; if (e.t > 28) { e.st = 'walk'; e.t = 0; e.vx = e.dir * 0.3; } }
        break;
      case 'wisp':
        e.x = e.hx + Math.sin(e.t * 0.03) * 10; e.y = e.hy + Math.sin(e.t * 0.06) * 6;
        e.dir = dxp > 0 ? 1 : -1;
        if (near && e.t % 150 === 0) { fire(e.x + 5, e.y + 5, P.x + 4, P.y + 6, 1.3, li === 2 ? 'ink' : 'fire'); SFX.fire(); }
        if (e.t % 4 === 0) parts.push({ x: e.x + 3 + R() * 4, y: e.y + 6, vx: (R() - 0.5) * 0.3, vy: -0.4 - R() * 0.4, g: 0, life: 18, c: li === 2 ? (R() < 0.5 ? '#8f7fc0' : '#4b3f6b') : (R() < 0.5 ? '#ffc94a' : '#ff7a3a'), s: 1 });
        break;
      case 'shard':
        e.y = e.hy + Math.sin(e.t * 0.07) * 2;
        if (e.t % 20 === 0) parts.push({ x: e.x + 3, y: e.y + 3, vx: (R() - 0.5) * 0.6, vy: -0.3, g: 0, life: 20, c: SHARD_PAL[e.c].a, s: 1 });
        if (overlap(e, P)) {
          e.dead = true; L.got++; stats.shards++; SFX.shard();
          ink = Math.max(0.18, ink - 0.5 / Math.max(1, L.shardCount));
          puff(e.x + 3, e.y + 3, 12, [SHARD_PAL[e.c].a, SHARD_PAL[e.c].b], 1.3, 0, 26);
          say('Colour shard ' + L.got + ' of ' + L.shardCount);
        }
        break;
      case 'bolt': {
        e.x += e.vx; e.life--;
        if (e.t % 2 === 0) parts.push({ x: e.x + (e.vx > 0 ? 0 : 6), y: e.y + 1 + R() * 2, vx: -e.vx * 0.08, vy: (R() - 0.5) * 0.3, g: 0, life: 10, c: SHARD_PAL[e.c].b, s: 1 });
        var pop = function () { e.dead = true; puff(e.x + 3, e.y + 2, 6, [SHARD_PAL[e.c].a, SHARD_PAL[e.c].b], 0.9, 0, 14); };
        if (e.life <= 0 || solidAt(e.x + (e.vx > 0 ? 6 : 0), e.y + 2)) { pop(); break; }
        for (var bi = 0; bi < ents.length && !e.dead; bi++) {
          var o = ents[bi];
          if (o === e || o.dead || !overlap(e, o)) continue;
          if (o.proj && o.type !== 'wave' && o.type !== 'quake') { o.dead = true; pop(); SFX.hit(); }   // sparks shoot down fireballs, orbs, rocks
          else if (o.hp > 0 && !o.proj && o.type !== 'shard' && o.type !== 'bolt' && o.type !== 'heart') { damage(o, 1, e.dir); pop(); }
        }
        if (!e.dead && boss && boss.hurtable && overlap(e, boss.box())) { hitBoss(1); pop(); }
        break;
      }
      case 'heart':
        e.vy = Math.min(e.vy + 0.2, 3); e.y += e.vy;
        if (solidAt(e.x + 3, e.y + e.h)) { e.y = Math.floor((e.y + e.h) / T) * T - e.h; e.vy = 0; }
        if (overlap(e, P) && P.hp < P.max) { e.dead = true; P.hp++; SFX.heal(); puff(e.x + 3, e.y + 3, 8, '#e2433a', 1); }
        if (e.t > 600) e.dead = true;
        break;
      case 'fireball':
        e.x += e.vx; e.y += e.vy; e.life--;
        if (e.t % 2 === 0) parts.push({ x: e.x + 3, y: e.y + 3, vx: 0, vy: 0, g: 0, life: 10, c: e.kind === 'ink' ? '#8f7fc0' : '#ff9a3a', s: 1 });
        if (e.life <= 0 || solidAt(e.x + 3, e.y + 3)) { e.dead = true; puff(e.x + 3, e.y + 3, 5, e.kind === 'ink' ? '#4b3f6b' : '#ffc94a', 0.8); }
        break;
      case 'orb':
        e.vy += 0.16; e.x += e.vx; e.y += e.vy; e.life--;
        if (solidAt(e.x + 4, e.y + e.h)) { e.y = Math.floor((e.y + e.h) / T) * T - e.h; e.vy = -Math.abs(e.vy) * 0.7; e.bounce++; puff(e.x + 4, e.y + 8, 4, '#4b3f6b', 0.6); if (e.bounce > 2) e.dead = true; }
        if (solidAt(e.x + (e.vx > 0 ? 8 : 0), e.y + 4)) e.vx = -e.vx;
        if (e.life <= 0) e.dead = true;
        break;
      case 'wave':
        e.x += e.vx; e.life--;
        if (e.t % 2 === 0) parts.push({ x: e.x + (e.vx > 0 ? 0 : e.w), y: e.y + R() * e.h, vx: -e.vx * 0.3, vy: -0.6 - R(), g: 0.08, life: 18, c: R() < 0.5 ? '#4b3f6b' : '#e9e4f5', s: 1 });
        if (e.life <= 0 || e.x < arena.x0 - 40 || e.x > arena.x1 + 40) e.dead = true;
        break;
      case 'rock':
        if (e.warn > 0) e.warn--;
        else { e.vy = Math.min(e.vy + 0.35, 7); e.y += e.vy; }
        if (e.y + e.h >= GY) { e.dead = true; shakeBy(3); SFX.stomp(); puff(e.x + 6, GY - 2, 10, ['#7d7f8f', '#a6a8b8', '#4e5060'], 1.4, 0.15, 24); }
        break;
      case 'quake':
        e.x += e.vx; e.life--;
        if (e.t % 3 === 0) puff(e.x + 5, GY - 2, 2, ['#a6a8b8', '#6aa066'], 0.6, 0.1, 14);
        if (e.life <= 0 || solidAt(e.x + (e.vx > 0 ? e.w : 0), GY - 4)) e.dead = true;
        break;
    }
    // contact with Pip
    if (!e.dead && e.harm && !P.dead && overlap(e, P)) {
      if (e.stomp && P.vy > 0.5 && P.y + P.h - P.vy <= e.y + 4) { damage(e, e.hp, P.dir); P.vy = -4.4; P.air = 1; SFX.stomp(); }
      else { hurt(e.x + e.w / 2); if (e.proj) e.dead = true; }
    }
  };

  /* ── Bosses ────────────────────────────────────────────────────────── */
  var stone = function (w, h, base, hi, dark, moss, seed) {
    var c = mk(w, h), x = c.getContext('2d'), r = rng(seed);
    x.fillStyle = dark; x.fillRect(0, 0, w, h);
    x.fillStyle = base; x.fillRect(1, 1, w - 2, h - 2);
    x.fillStyle = hi; x.fillRect(1, 1, w - 2, 1); x.fillRect(1, 1, 1, h - 2);
    for (var i = 0; i < w * h / 10; i++) { x.fillStyle = r() < 0.5 ? dark : hi; x.fillRect(1 + Math.floor(r() * (w - 2)), 1 + Math.floor(r() * (h - 2)), 1, 1); }
    x.fillStyle = dark; var cx = Math.floor(r() * w), cy = 1; for (var k = 0; k < h / 2; k++) { x.fillRect(cx, cy, 1, 1); cx += r() < 0.5 ? 1 : -1; cy++; }
    if (moss) { x.fillStyle = moss; for (var m = 0; m < w; m++) if (r() < 0.6) x.fillRect(m, 0, 1, 1 + Math.floor(r() * 3)); }
    return c;
  };
  var GOLEM = {
    torso: stone(24, 16, '#7d7f8f', '#a6a8b8', '#4e5060', '#6aa066', 4),
    head: stone(12, 10, '#7d7f8f', '#a6a8b8', '#4e5060', '#6aa066', 8),
    arm: stone(8, 16, '#6e7080', '#9698a8', '#45475a', null, 12),
    leg: stone(8, 8, '#6e7080', '#9698a8', '#45475a', null, 16)
  };
  var WYRM = (function () {
    var seg = mk(13, 13), x = seg.getContext('2d');
    for (var y = 0; y < 13; y++) for (var px = 0; px < 13; px++) {
      var d = Math.hypot(px - 6, y - 6); if (d > 6.2) continue;
      x.fillStyle = d > 5.2 ? '#5a160f' : y > 8 ? '#ff9a4a' : y < 4 ? '#8e2a1c' : (px * 3 + y) % 7 === 0 ? '#e0603a' : '#c2412b';
      x.fillRect(px, y, 1, 1);
    }
    var head = spr([
      '......yy..........',
      '.....yyk..........',
      '...kkkkkkk........',
      '..krrrrrrrkk......',
      '.krrrrrrrrrrkk....',
      'krrrrwkrrrrrrrk...',
      'krrrrkkrrrrrrrrk..',
      'kRRrrrrrrrrrrrrrk.',
      '.kRRRRrrrrrrrooook',
      '..kkRRRRRRrroooook',
      '....kkkkkkkoooook.',
      '...........kkkkk..'
    ], { k: '#4a1410', r: '#c2412b', R: '#ff9a4a', w: '#fff1b8', y: '#ffd36b', o: '#ffd36b' });
    return { seg: seg, head: [head, flipC(head)], headW: [whiteC(head), whiteC(flipC(head))] };
  })();
  var MURK = (function () {
    var c = mk(22, 34), x = c.getContext('2d');
    var px = function (a, b, w, h, col) { x.fillStyle = col; x.fillRect(a, b, w, h); };
    // robe
    for (var y = 10; y < 34; y++) { var hw = Math.floor(4 + (y - 10) * 0.32); px(11 - hw, y, hw * 2, 1, '#1d1630'); px(11 - hw, y, 1, 1, '#4b3a78'); px(11 + hw - 1, y, 1, 1, '#2c2350'); }
    px(9, 10, 4, 24, '#2a2046');
    // mask and crown
    px(6, 3, 10, 9, '#1d1630'); px(7, 4, 8, 7, '#e8e2f0'); px(8, 6, 2, 2, '#1d1630'); px(12, 6, 2, 2, '#1d1630'); px(10, 9, 2, 1, '#9a92ad');
    px(6, 0, 10, 3, '#d9a83a'); px(6, -1, 1, 2, '#d9a83a'); px(10, 0, 2, 1, '#9a2a36'); px(7, 0, 1, 1, '#f3d47a');
    x.clearRect(8, 0, 1, 1); x.clearRect(13, 0, 1, 1);
    // collar
    px(4, 11, 14, 2, '#4b3a78');
    return { body: [c, flipC(c)], white: [whiteC(c), whiteC(flipC(c))] };
  })();

  var makeBoss = function (kind) {
    var b = { kind: kind, t: 0, st: 'intro', flash: 0, hurtable: false, dir: -1, vx: 0, vy: 0 };
    var A = arena;
    if (kind === 'golem') {
      b.max = b.hp = 20; b.w = 30; b.h = 34; b.x = A.x1 - 70; b.y = GY - 34;
      b.box = function () { return { x: b.x, y: b.y, w: b.w, h: b.h }; };
    } else if (kind === 'wyrm') {
      b.max = b.hp = 20; b.w = 16; b.h = 12; b.x = A.x1 - 40; b.y = 40; b.hist = []; b.base = 0;
      b.box = function () { return { x: b.x - 8, y: b.y - 6, w: 18, h: 12 }; };
    } else {
      b.max = b.hp = 28; b.w = 18; b.h = 30; b.x = A.x0 + 300; b.y = GY - 44; b.alpha = 0; b.spot = 2;
      b.spots = [A.x0 + 56, A.x0 + 196, A.x0 + 336];
      b.box = function () { return { x: b.x + 2, y: b.y + 2, w: 18, h: 30 }; };
    }
    return b;
  };

  var hitBoss = function (n) {
    if (!boss || boss.st === 'dying') return;
    var dmg = n * (boss.kind === 'golem' && boss.st === 'dazed' ? 2 : boss.kind === 'wyrm' && boss.st === 'rest' ? 2 : boss.kind === 'king' && boss.st === 'tired' ? 2 : 1);
    boss.hp -= dmg; boss.flash = 8; SFX.hit(); shakeBy(2);
    var bx = boss.box();
    puff(bx.x + bx.w / 2, bx.y + bx.h / 2, 8, ['#ffffff', '#e2433a', '#ffd36b'], 1.6);
    if (boss.hp <= 0) { boss.hp = 0; boss.st = 'dying'; boss.t = 0; boss.hurtable = false; ents = ents.filter(function (e) { return !e.proj && e.type !== 'blob'; }); stopMusic(); }
    updateBossBar();
  };

  var updateBoss = function () {
    var b = boss, A = arena;
    b.t++; if (b.flash) b.flash--;
    if (b.st === 'intro') { if (b.t > 140) { b.st = b.kind === 'king' ? 'appear' : b.kind === 'wyrm' ? 'fly' : 'walk'; b.t = 0; b.hurtable = true; } if (b.kind === 'wyrm') wyrmPath(b, true); return; }
    if (b.st === 'dying') {
      if (b.t % 5 === 0) { var bx = b.box(); puff(bx.x + R() * bx.w, bx.y + R() * bx.h, 6, ['#ffffff', '#ffd36b', '#e2433a', '#5aa9ff', '#62d36e'], 1.8, 0, 30); SFX.boom(); shakeBy(4); }
      if (b.t > 110) bossDefeated();
      return;
    }
    var enraged = b.hp <= b.max / 2;
    if (b.kind === 'golem') {
      var sp = enraged ? 1.35 : 1;
      if (b.st === 'walk') {
        b.dir = P.x < b.x + b.w / 2 ? -1 : 1; b.vx = b.dir * 0.55 * sp;
        if (b.t > 110 / sp) { b.st = R() < 0.6 ? 'crouch' : 'raise'; b.t = 0; b.vx = 0; }
      } else if (b.st === 'crouch') {
        if (b.t > 26) { b.st = 'leap'; b.t = 0; b.vy = -6.4; var tx = clamp(P.x - 11, A.x0 + 20, A.x1 - b.w - 20); b.vx = (tx - b.x) / 42; SFX.jump(); }
      } else if (b.st === 'leap') {
        if (b.ground && b.t > 4) {
          b.vx = 0; shakeBy(12); SFX.boom(); puff(b.x + 15, GY - 2, 20, ['#a6a8b8', '#7d7f8f', '#6aa066'], 1.8, 0.12, 30);
          [-1, 1].forEach(function (d) { ents.push({ type: 'quake', proj: true, x: b.x + 10 + d * 12, y: GY - 10, w: 10, h: 10, vx: d * (enraged ? 2.8 : 2.3), life: 160, harm: 1, t: 0 }); });
          b.st = 'dazed'; b.t = 0;
        }
      } else if (b.st === 'dazed') {
        if (b.t > (enraged ? 56 : 80)) { b.st = 'walk'; b.t = 0; }
      } else if (b.st === 'raise') {
        if (b.t === 34) {
          var n = enraged ? 6 : 4;
          for (var i = 0; i < n; i++) { var rx = i === 0 ? P.x - 2 : A.x0 + 24 + R() * (A.x1 - A.x0 - 60); ents.push({ type: 'rock', proj: true, x: rx, y: -20 - R() * 20, w: 12, h: 12, vy: 0, warn: 40 + i * 8, harm: 1, t: 0 }); }
          SFX.crumble();
        }
        if (b.t > 80) { b.st = 'walk'; b.t = 0; }
      }
      b.vy = Math.min(b.vy + 0.3, 7);
      b.x += b.vx;
      if (b.x < A.x0 + 2) { b.x = A.x0 + 2; b.vx = 0; } if (b.x + b.w > A.x1 - 2) { b.x = A.x1 - 2 - b.w; b.vx = 0; }
      b.y += b.vy; b.ground = false;
      if (b.y + b.h >= GY) { b.y = GY - b.h; b.vy = 0; b.ground = true; }
      if (b.st !== 'dazed' && overlap(b.box(), P)) hurt(b.x + b.w / 2);
    } else if (b.kind === 'wyrm') {
      if (b.st === 'fly') {
        wyrmPath(b, false);
        var every = enraged ? 55 : 80;
        if (b.t % every === 0) { fire(b.x, b.y, P.x + 4, P.y + 6, 1.7); if (enraged) { fire(b.x, b.y, P.x - 30, P.y + 6, 1.7); fire(b.x, b.y, P.x + 38, P.y + 6, 1.7); } SFX.fire(); }
        if (b.t > 300) { b.st = 'wind'; b.t = 0; b.side = P.x < (A.x0 + A.x1) / 2 ? 1 : -1; }
      } else if (b.st === 'wind') {
        var hx = b.side > 0 ? A.x1 - 30 : A.x0 + 30;
        b.x = lerp(b.x, hx, 0.05); b.y = lerp(b.y, 34, 0.05); b.dir = -b.side;
        if (b.t > 50) { b.st = 'dive'; b.t = 0; b.sx = b.x; b.sy = b.y; b.ex = b.side > 0 ? A.x0 + 40 : A.x1 - 40; SFX.fire(); }
      } else if (b.st === 'dive') {
        var u = Math.min(1, b.t / 70);
        b.x = lerp(b.sx, b.ex, u); b.y = lerp(b.sy, GY - 8, u * u); b.dir = b.ex > b.sx ? 1 : -1;
        if (u >= 1) { b.st = 'rest'; b.t = 0; shakeBy(10); SFX.boom(); puff(b.x, GY - 2, 18, ['#ffd36b', '#ff9a4a', '#c98a4e'], 1.6, 0.12, 30); }
      } else if (b.st === 'rest') {
        b.y = GY - 8 + Math.sin(b.t * 0.2) * 0.8;
        if (b.t % 8 === 0) parts.push({ x: b.x + b.dir * 8, y: b.y - 2, vx: b.dir * 0.3, vy: -0.6, g: 0, life: 20, c: '#9a9a9a', s: 1 });
        if (b.t > (enraged ? 90 : 120)) { b.st = 'rise'; b.t = 0; }
      } else if (b.st === 'rise') {
        b.y = lerp(b.y, 50, 0.06); b.x = lerp(b.x, (A.x0 + A.x1) / 2, 0.03);
        if (b.t > 50) { b.st = 'fly'; b.t = 1; b.blend = 60; }
      }
      b.hist.unshift({ x: b.x, y: b.y }); if (b.hist.length > 120) b.hist.pop();
      if (b.st !== 'rest' && overlap(b.box(), P)) hurt(b.x);
      if (b.st !== 'rest') for (var s = 1; s <= 10; s++) { var q = b.hist[s * 7]; if (q && overlap({ x: q.x - 5, y: q.y - 5, w: 10, h: 10 }, P)) { hurt(q.x); break; } }
    } else {
      b.y += Math.sin(b.t * 0.08) * 0.25;
      b.dir = P.x < b.x + 11 ? -1 : 1;
      b.hurtable = b.alpha > 0.6;
      if (b.st === 'appear') { b.alpha = Math.min(1, b.alpha + 0.05); if (b.t > 30) { b.st = enraged && R() < 0.5 ? 'flood' : 'cast'; b.t = 0; } }
      else if (b.st === 'cast') {
        if (b.t === 20 || b.t === 42 || (enraged && b.t === 64)) {
          var vx = clamp((P.x - b.x) / 60, -2.4, 2.4);
          ents.push({ type: 'orb', proj: true, x: b.x + 7, y: b.y + 12, w: 8, h: 8, vx: vx, vy: -3.2, bounce: 0, life: 300, harm: 1, t: 0 }); SFX.fire();
        }
        if (b.t > 100) { b.t = 0; var blobs = ents.filter(function (e) { return e.type === 'blob' && !e.dead; }).length; var rr = R(); b.st = blobs < 2 && rr < 0.35 ? 'summon' : rr < 0.7 ? 'tired' : 'vanish'; }
      } else if (b.st === 'summon') {
        if (b.t === 30) { [-40, 40].forEach(function (o) { var e = spawn({ type: 'blob', x: clamp(b.x + o, A.x0 + 20, A.x1 - 30), y: GY - T }); e.vy = -2; ents.push(e); puff(e.x + 6, e.y + 4, 10, ['#2b2340', '#8f7fc0'], 1.2); }); }
        if (b.t > 60) { b.st = 'vanish'; b.t = 0; }
      } else if (b.st === 'vanish') {
        b.alpha = Math.max(0, b.alpha - 0.06);
        if (b.alpha <= 0) { var ns; do { ns = Math.floor(R() * 3); } while (ns === b.spot); b.spot = ns; b.x = b.spots[ns]; b.y = GY - 44; b.st = 'appear'; b.t = 0; }
      } else if (b.st === 'flood') {
        b.y = lerp(b.y, 26, 0.08);
        if (b.t === 10) b.from = P.x < (A.x0 + A.x1) / 2 ? 1 : -1;
        if (b.t > 10 && b.t < 40) {      // the wave is coming: ink bubbles and a rumble at its edge
          var ex2 = b.from > 0 ? Math.min(A.x1 - 6, cam.x + W - 6) : Math.max(A.x0 + 6, cam.x + 6);
          if (b.t % 3 === 0) parts.push({ x: ex2 + (R() - 0.5) * 8, y: GY - 2, vx: 0, vy: -1 - R(), g: 0.06, life: 18, c: R() < 0.5 ? '#8f7fc0' : '#16121f', s: 2 });
          shakeBy(1.5);
        }
        if (b.t === 40) { var from = b.from; ents.push({ type: 'wave', proj: true, x: from > 0 ? A.x1 - 10 : A.x0 - 20, y: GY - 14, w: 30, h: 14, vx: -from * 2.1, life: 400, harm: 1, t: 0 }); SFX.boom(); }
        if (b.t > 150) { b.st = 'tired'; b.t = 0; }
      } else if (b.st === 'tired') {
        b.y = lerp(b.y, GY - 34, 0.08);
        if (b.t % 10 === 0) parts.push({ x: b.x + 4 + R() * 14, y: b.y + 30, vx: 0, vy: 0.4, g: 0.05, life: 26, c: '#2b2340', s: 1 });
        if (b.t > 110) { b.st = 'vanish'; b.t = 0; }
      }
      if (b.alpha > 0.6 && b.st !== 'tired' && overlap(b.box(), P)) hurt(b.x + 11);
    }
  };
  var wyrmPath = function (b, intro) {
    var A = arena, cx = (A.x0 + A.x1) / 2, t = b.t + (intro ? 0 : 140);
    var nx = cx + Math.sin(t * 0.017) * 150, ny = 44 + Math.sin(t * 0.041) * 16;
    b.dir = nx > b.x ? 1 : -1;
    if (b.blend > 0) { b.blend--; b.x = lerp(b.x, nx, 0.1); b.y = lerp(b.y, ny, 0.1); } else { b.x = nx; b.y = ny; }
    if (intro) { b.hist.unshift({ x: b.x, y: b.y }); if (b.hist.length > 120) b.hist.pop(); }
  };

  var updateBossBar = function () {
    if (!boss) { dom.boss.hidden = true; return; }
    dom.boss.hidden = false;
    dom.bossFill.style.width = (boss.hp / boss.max * 100) + '%';
  };

  var enterArena = function () {
    var A = arena;
    A.locked = true;
    for (var y = 0; y < 9; y++) L.g[y][L.arenaA] = '#';
    L.baked = bakeLevel();
    P.cp = { x: A.x0 + 24, y: GY - P.h };
    boss = makeBoss(L.boss);
    var info = STORY.bosses[L.boss];
    dom.boss.innerHTML = '<span class="rt-boss-n">' + info.n + '</span><span class="rt-boss-bar"><i></i></span>';
    dom.bossFill = dom.boss.querySelector('i');
    var go = function () {
      playMusic({ root: TH.music.root, mode: TH.music.mode, prog: [0, 1, 0, 6], tempo: TH.music.tempo + 34, seed: TH.music.seed + 50, busy: true });
      banner(info.n, info.s); updateBossBar(); say(info.n + ', ' + info.s);
    };
    if (info.pre) { boss.st = 'intro'; talk({ name: 'Murk', murk: true }, info.pre, go); }
    else go();
  };
  var resetArena = function () {
    boss = makeBoss(L.boss); boss.st = 'intro'; boss.t = 70;
    ents = ents.filter(function (e) { return !e.proj && !(e.type === 'blob' && e.x > arena.x0); });
    updateBossBar();
  };
  var bossDefeated = function () {
    var info = STORY.bosses[L.boss];
    boss = null; updateBossBar(); SFX.win();
    if (L.boss === 'king') { L.wellBroken = true; shakeBy(8); SFX.boom(); }
    mode = 'restore'; restoreT = 0; say(info.n + ' is free.');
    var next = function () {
      if (li < LEVELS.length - 1) {
        save.level = Math.max(save.level, li + 1); store();
        cards([STORY.levels[li + 1]], function () { loadLevel(li + 1); mode = 'play'; });
      } else {
        save.level = 0; store();
        playMusic({ root: 60, mode: 'major', prog: [0, 4, 5, 3], tempo: 84, seed: 99 });
        cards(STORY.ending, showEnd);
      }
    };
    later(function () { talk(L.boss === 'king' ? { name: 'Murk', murk: true } : null, info.win, next); }, 2400);
  };
  var restoreT = 0;
  // Every open, close and return to the title starts a new session; timers from an old one do nothing
  var session = 0;
  var later = function (fn, ms) { var s0 = session; return setTimeout(function () { if (s0 === session) fn(); }, ms); };

  /* ── Overlays: title, story cards, dialogue, banner, pause, end ───── */
  var showTitle = function () {
    session++; cardQ = []; talkQ = []; cardDone = null; talkDone = null;
    mode = 'title';
    loadLevel(0, true); stopMusic(); ink = 0.25;
    hideAll();
    var cont = save.level > 0;
    dom.title.hidden = false;
    dom.title.innerHTML =
      '<p class="rt-kick">A small game</p>' +
      '<h2 class="rt-h">Red <em>Thread</em></h2>' +
      '<p class="rt-sub">Ink has drained the colour from Lumen. Carry the last red thread through three worlds and mend the sky.</p>' +
      '<div class="rt-actions">' +
        '<button type="button" class="rt-cta" data-act="new">' + (cont ? 'New journey' : 'Begin') + '</button>' +
        (cont ? '<button type="button" class="rt-cta rt-ghost" data-act="cont">Continue: Chapter ' + ['I', 'II', 'III'][save.level] + '</button>' : '') +
      '</div>' +
      '<p class="rt-keys"><button type="button" class="rt-sound" data-act="sound" aria-pressed="' + (!AU.muted) + '">Sound ' + (AU.muted ? 'off' : 'on') + '</button></p>' +
      '<p class="rt-keys">' + (coarse ? 'Use the on-screen buttons' : '<b>← →</b> move · <b>Space</b> jump, twice · <b>X</b> brush · <b>C</b> spark · <b>Esc</b> pause · <b>M</b> sound') + '</p>';
    dom.title.querySelector('[data-act="new"]').addEventListener('click', function () { audioInit(); stats = { shards: 0, total: 0, deaths: 0, frames: 0 }; startStory(0, true); });
    var snd = dom.title.querySelector('[data-act="sound"]');
    snd.addEventListener('click', function () { setMute(!AU.muted); snd.textContent = 'Sound ' + (AU.muted ? 'off' : 'on'); snd.setAttribute('aria-pressed', String(!AU.muted)); });
    var c = dom.title.querySelector('[data-act="cont"]');
    if (c) c.addEventListener('click', function () { audioInit(); stats = { shards: 0, total: 0, deaths: 0, frames: 0 }; startStory(save.level, false); });
    later(function () { var b = dom.title.querySelector('button'); if (b) b.focus(); }, 30);
  };
  var startStory = function (lvl, intro) {
    if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume();
    dom.title.hidden = true;
    playMusic({ root: 57, mode: 'dorian', prog: [0, 3, 4, 0], tempo: 76, seed: 41 });
    var seq = (intro ? STORY.intro : []).concat([STORY.levels[lvl]]);
    cards(seq, function () { loadLevel(lvl); mode = 'play'; dom.touch.hidden = !coarse; dom.frame.focus(); });
  };
  var cardQ = [], cardDone = null;
  var cards = function (list, done) {
    mode = 'card'; cardQ = list.slice(); cardDone = done; dom.touch.hidden = true; nextCard();
  };
  var nextCard = function () {
    var c = cardQ.shift();
    if (!c) { dom.card.hidden = true; var d = cardDone; cardDone = null; if (d) d(); return; }
    dom.card.hidden = false;
    dom.card.innerHTML = '<div class="rt-card-in"><p class="rt-kick">' + c.k + '</p><h2 class="rt-h rt-h-card">' + c.t + '</h2><p class="rt-body">' + c.b + '</p>' +
      '<p class="rt-hint">' + (coarse ? 'Tap to continue' : 'Press Enter to continue') + '</p></div>' +
      '<button type="button" class="rt-skip">Skip</button>';
    say(c.t + '. ' + c.b);
    dom.card.querySelector('.rt-skip').addEventListener('click', function (e) { e.stopPropagation(); cardQ = []; nextCard(); });
    dom.card.onclick = function () { nextCard(); };
  };
  var talkQ = [], talkDone = null, talkFull = '', talkShown = 0, talkWho = null;
  var talk = function (who, lines, done) {
    mode = 'talk'; talkQ = lines.slice(); talkDone = done; talkWho = who; dom.touch.hidden = true; nextLine();
  };
  var nextLine = function () {
    var line = talkQ.shift();
    if (line == null) { dom.talk.hidden = true; mode = 'play'; dom.touch.hidden = !coarse; var d = talkDone; talkDone = null; if (d) d(); return; }
    dom.talk.hidden = false;
    talkFull = line; talkShown = 0;
    var name = talkWho ? talkWho.name : '';
    dom.talk.innerHTML = (talkWho ? '<canvas class="rt-face" width="16" height="16" aria-hidden="true"></canvas>' : '') +
      '<div class="rt-talk-in">' + (name ? '<p class="rt-name">' + name + '</p>' : '') + '<p class="rt-line"></p><span class="rt-more" aria-hidden="true">▼</span></div>';
    dom.talk.classList.toggle('rt-narr', !talkWho);
    dom.line = dom.talk.querySelector('.rt-line');
    say((name ? name + ': ' : '') + line);
    if (talkWho) {
      var fc = dom.talk.querySelector('.rt-face'), fx = fc.getContext('2d'), img = talkWho.murk ? MURK.body[0] : talkWho.img[0];
      fc.width = img.width + 4; fc.height = img.height + 4;
      fx.drawImage(img, 2, 2);
    }
    dom.talk.onclick = advanceTalk;
  };
  var advanceTalk = function () { if (talkShown < talkFull.length) talkShown = talkFull.length; else nextLine(); };
  var banner = function (n, s) {
    dom.banner.hidden = false;
    dom.banner.innerHTML = '<p class="rt-banner-n">' + n + '</p><p class="rt-banner-s">' + s + '</p>';
    dom.banner.classList.remove('is-out');
    clearTimeout(banner.t1); clearTimeout(banner.t2);
    banner.t1 = later(function () { dom.banner.classList.add('is-out'); }, 2200);
    banner.t2 = later(function () { dom.banner.hidden = true; }, 2900);
  };
  var setPause = function (on) {
    if (on) {
      if (mode !== 'play') return;
      mode = 'pause'; dom.pause.hidden = false; dom.touch.hidden = true;
      if (AU.ctx && AU.ctx.state === 'running') AU.ctx.suspend();
      dom.pause.innerHTML = '<p class="rt-kick">Paused</p><h2 class="rt-h rt-h-card">' + TH.name + '</h2>' +
        '<div class="rt-actions rt-col"><button type="button" class="rt-cta" data-act="resume">Resume</button>' +
        '<button type="button" class="rt-cta rt-ghost" data-act="restart">Restart chapter</button>' +
        '<button type="button" class="rt-cta rt-ghost" data-act="quit">Back to title</button></div>';
      dom.pause.querySelector('[data-act="resume"]').addEventListener('click', function () { setPause(false); });
      dom.pause.querySelector('[data-act="restart"]').addEventListener('click', function () { dom.pause.hidden = true; loadLevel(li); mode = 'play'; dom.touch.hidden = !coarse; dom.frame.focus(); });
      dom.pause.querySelector('[data-act="quit"]').addEventListener('click', function () { showTitle(); });
      dom.pause.querySelector('button').focus();
    } else { mode = 'play'; dom.pause.hidden = true; dom.touch.hidden = !coarse; dom.frame.focus(); if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume(); }
  };
  var showEnd = function () {
    mode = 'end'; hideAll();
    var secs = Math.round(stats.frames / 60), mm = Math.floor(secs / 60), ss = ('0' + (secs % 60)).slice(-2);
    dom.title.hidden = false;
    dom.title.innerHTML = '<p class="rt-kick">The sky is mended</p><h2 class="rt-h">Red <em>Thread</em></h2>' +
      '<p class="rt-stats"><span><b>' + stats.shards + '</b> shards</span><span><b>' + mm + ':' + ss + '</b> time</span><span><b>' + stats.deaths + '</b> falls</span></p>' +
      '<p class="rt-sub">Thanks for playing. Designed and built by Bedanta Mandal, with no images at all: every pixel and note is made by code when you press Play.</p>' +
      '<div class="rt-actions"><button type="button" class="rt-cta" data-act="again">Play again</button><button type="button" class="rt-cta rt-ghost" data-act="close">Close</button></div>';
    dom.title.querySelector('[data-act="again"]').addEventListener('click', function () { showTitle(); });
    dom.title.querySelector('[data-act="close"]').addEventListener('click', close);
    dom.title.querySelector('button').focus();
  };
  var hideAll = function () { ['title', 'card', 'talk', 'boss', 'banner', 'pause', 'touch'].forEach(function (k) { dom[k].hidden = true; }); };

  /* ── Update ────────────────────────────────────────────────────────── */
  var update = function () {
    tick++;
    if (pressed.pause) { if (mode === 'play') setPause(true); else if (mode === 'pause') setPause(false); else { close(); pressed = {}; return; } }
    if (mode === 'card' && (pressed.ok)) nextCard();
    if (mode === 'talk') {
      if (pressed.ok) advanceTalk();
      if (talkShown < talkFull.length) { talkShown = Math.min(talkFull.length, talkShown + 1.2); dom.line.textContent = talkFull.slice(0, Math.floor(talkShown)); if (tick % 4 === 0 && talkFull.charAt(Math.floor(talkShown)) !== ' ') SFX.talk(); dom.talk.classList.toggle('is-done', talkShown >= talkFull.length); }
    }
    if (mode === 'title') { cam.x = (Math.sin(tick * 0.0016) * 0.5 + 0.5) * 700; }
    if (mode === 'restore') { restoreT++; ink = Math.max(0, ink - 0.012); if (restoreT % 6 === 0) puff(cam.x + R() * W, cam.y + R() * H * 0.7, 2, ['#5aa9ff', '#62d36e', '#ffc94a', '#ff7fb0'], 0.5, -0.01, 50); }
    if (mode === 'play') {
      stats.frames++;
      movers.forEach(function (m) {
        m.t++; var u = (1 - Math.cos(m.t * m.speed)) / 2, nx = m.ox + m.dx * m.range * u, ny = m.oy + m.dy * m.range * u;
        m.vx = nx - m.x; m.vy = ny - m.y; m.x = nx; m.y = ny;
      });
      updatePlayer();
      ents.forEach(updateEnt);
      ents = ents.filter(function (e) { return !e.dead; });
      Object.keys(crum).forEach(function (k) {
        var c = crum[k]; c.t++;
        if (c.t === 30) { c.gone = true; puff(c.x * T + 8, c.y * T + 6, 10, [TH.tiles.top, TH.tiles.body, TH.tiles.dark], 1, 0.15, 26); }
        if (c.t > 260 && !overlap(P, { x: c.x * T, y: c.y * T, w: T, h: T })) delete crum[k];
      });
      // the guides
      L.allies.forEach(function (a) {
        if (!a.met && Math.abs(P.x - a.x) < 26 && !P.dead) {
          a.met = true; P.cp = { x: a.x, y: GY - 40 }; P.hp = P.max;
          var gy = a.x; for (var yy = 0; yy < ROWS; yy++) if (solidAt(gy + 4, yy * T)) { P.cp.y = yy * T - P.h; break; }
          SFX.heal(); puff(a.x + 6, P.cp.y, 12, ['#e2433a', '#ffffff'], 1, -0.02, 30);
          talk(ALLY[a.sp], a.lines, null);
        }
      });
      if (L.boss && !arena) arena = { x0: L.arenaA * T, x1: (L.arenaB + 1) * T, locked: false };
      if (arena && !arena.locked && P.x > arena.x0 + 36) enterArena();
      if (boss) updateBoss();
    }
    parts.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life--; });
    parts = parts.filter(function (p) { return p.life > 0; });
    if (parts.length > 500) parts.splice(0, parts.length - 500);
    // camera
    if (mode !== 'title' && P) {
      var tx = P.x + 4 - W / 2 + P.dir * 22, minX = 0, maxX = L.w * T - W;
      if (arena && arena.locked) { minX = arena.x0; maxX = arena.x1 - W; }
      cam.x = lerp(cam.x, clamp(tx, minX, maxX), 0.09);
      cam.x = clamp(cam.x, minX, maxX);
      cam.y = lerp(cam.y, clamp(P.y - H / 2, 0, ROWS * T - H), 0.1);
    }
    if (shake > 0) shake *= 0.86; if (shake < 0.3) shake = 0;
    pressed = {};
  };

  /* ── Render ────────────────────────────────────────────────────────── */
  var ctx = null;
  var layer = function (pairArr, f, yoff) {
    var w = pairArr[0].width, ox = -((cam.x * f) % w) - (cam.x * f < 0 ? w : 0), y = Math.round(yoff || 0);
    ox = Math.round(ox);
    for (var k = 0; k < 2; k++) {
      ctx.drawImage(pairArr[0], ox + k * w, y);
      if (ink > 0.01) { ctx.globalAlpha = ink; ctx.drawImage(pairArr[1], ox + k * w, y); ctx.globalAlpha = 1; }
    }
  };
  var draw = function (img, x, y) { ctx.drawImage(img, Math.round(x - cam.x), Math.round(y - cam.y)); };
  var digits = function (s, x, y, col) {
    ctx.fillStyle = col;
    for (var i = 0; i < s.length; i++) {
      var g = FONT[s.charAt(i)]; if (!g) continue;
      for (var b = 0; b < 15; b++) if (g.charAt(b) === '1') ctx.fillRect(x + i * 4 + (b % 3), y + Math.floor(b / 3), 1, 1);
    }
  };
  var render = function () {
    var sx = shake ? (R() - 0.5) * shake : 0, sy = shake ? (R() - 0.5) * shake : 0;
    ctx.setTransform(1, 0, 0, 1, Math.round(sx), Math.round(sy));
    var A = ART;
    // sky (fixed), clouds drift, then parallax layers
    ctx.drawImage(A.sky[0], 0, 0);
    if (ink > 0.01) { ctx.globalAlpha = ink; ctx.drawImage(A.sky[1], 0, 0); ctx.globalAlpha = 1; }
    var camSave = cam.x;
    cam.x = camSave + (reduce ? 0 : tick * 0.08 / 0.1);
    layer(A.clouds, 0.1, 0);
    cam.x = camSave;
    // birds
    if (TH.birds) {
      ctx.fillStyle = TH.birds;
      for (var bi = 0; bi < 7; bi++) {
        var bx = ((bi * 97 + tick * (0.25 + bi * 0.03) - cam.x * 0.2) % 420 + 420) % 420 - 50, by = 20 + bi * 9 + Math.sin(tick * 0.02 + bi) * 4, wing = Math.floor(tick / 8 + bi) % 2;
        ctx.fillRect(Math.round(bx), Math.round(by), 1, 1); ctx.fillRect(Math.round(bx) - 1, Math.round(by) - wing, 1, 1); ctx.fillRect(Math.round(bx) + 1, Math.round(by) - wing, 1, 1); ctx.fillRect(Math.round(bx) - 2, Math.round(by) - wing * 2 + 1, 1, 1); ctx.fillRect(Math.round(bx) + 2, Math.round(by) - wing * 2 + 1, 1, 1);
      }
    }
    var yoff = -(cam.y);
    layer(A.far, 0.22, yoff * 0.2);
    layer(A.mid, 0.45, yoff * 0.45);
    layer(A.near, 0.7, yoff * 0.7);
    var nb = Math.round(H + yoff * 0.7); if (nb < H) { ctx.fillStyle = TH.near; ctx.fillRect(0, nb - 1, W, H - nb + 1); }
    // ambient: motes, embers, stars twinkling
    var at2 = reduce ? 0 : tick;
    if (TH.embers) for (var ei = 0; ei < 26; ei++) { var ex = ((ei * 53 - cam.x * 0.6 + Math.sin(at2 * 0.01 + ei) * 20) % 340 + 340) % 340 - 10, ey = H - ((at2 * (0.3 + (ei % 5) * 0.08) + ei * 41) % (H + 20)); ctx.fillStyle = ei % 3 ? '#ffb347' : '#ffe08a'; ctx.fillRect(Math.round(ex), Math.round(ey), 1, ei % 4 ? 1 : 2); }
    if (TH.motes) for (var mi = 0; mi < 16; mi++) { var mx = ((mi * 71 - cam.x * 0.5 + Math.sin(at2 * 0.013 + mi) * 14) % 340 + 340) % 340 - 10, my = 40 + ((mi * 37 + Math.sin(at2 * 0.02 + mi * 2) * 10) % 100); if ((tick + mi * 13) % 90 < 60) { ctx.fillStyle = TH.motes; ctx.fillRect(Math.round(mx), Math.round(my), 1, 1); } }
    if (TH.stars) for (var si = 0; si < 10; si++) { if ((tick + si * 37) % 120 < 8) { ctx.fillStyle = '#fff4d6'; var tx2 = (si * 131) % W, ty2 = (si * 17) % 70; ctx.fillRect(tx2 - 1, ty2, 3, 1); ctx.fillRect(tx2, ty2 - 1, 1, 3); } }
    // tiles
    var cx = Math.round(cam.x), cy = Math.round(cam.y);
    ctx.drawImage(L.baked[0], cx, cy, W, H, 0, 0, W, H);
    if (ink > 0.01) { ctx.globalAlpha = ink; ctx.drawImage(L.baked[1], cx, cy, W, H, 0, 0, W, H); ctx.globalAlpha = 1; }
    // crumbling tiles, live
    for (var ty = 0; ty < ROWS; ty++) for (var tx = Math.floor(cx / T); tx <= Math.floor((cx + W) / T); tx++) {
      if (tx < 0 || tx >= L.w || L.g[ty][tx] !== 'c') continue;
      var cs = crum[ty * L.w + tx];
      if (cs && cs.gone) continue;
      var jig = cs ? (R() - 0.5) * 2 : 0;
      draw(tiles.crumble, tx * T + jig, ty * T);
    }
    // movers
    movers.forEach(function (m) { for (var i = 0; i < m.w / T; i++) draw(tiles.ledge, m.x + i * T, m.y); });
    // torches
    L.deco.forEach(function (d) {
      if (d.k !== 'torch' || d.x < cam.x - 20 || d.x > cam.x + W + 20) return;
      var X = Math.round(d.x - cam.x), Y = Math.round(d.y - cam.y);
      ctx.fillStyle = '#3a2a22'; ctx.fillRect(X, Y + 6, 3, 6); ctx.fillStyle = '#6b4a35'; ctx.fillRect(X - 1, Y + 5, 5, 2);
      var fl = Math.floor(tick / 5) % 3;
      ctx.fillStyle = '#ff7a3a'; ctx.fillRect(X, Y + 1 - fl % 2, 3, 4); ctx.fillStyle = '#ffd36b'; ctx.fillRect(X + 1, Y + 2, 1, 2 + (fl === 2 ? 1 : 0));
      ctx.drawImage(GLOW, X - 14, Y - 11 + (fl === 1 ? 1 : 0));
    });
    if (L.boss === 'king') drawWell();
    // guides
    L.allies.forEach(function (a) {
      var img = ALLY[a.sp].img, gy = GY;
      for (var yy = 0; yy < ROWS; yy++) if (solidAt(a.x + 6, yy * T)) { gy = yy * T; break; }
      var face = P && P.x < a.x ? 1 : 0;
      draw(img[face], a.x, gy - img[0].height);
      if (!a.met && mode === 'play') { var bob = Math.floor(tick / 15) % 2; ctx.fillStyle = '#e2433a'; ctx.fillRect(Math.round(a.x + 5 - cam.x), Math.round(gy - img[0].height - 9 - bob - cam.y), 2, 4); ctx.fillRect(Math.round(a.x + 5 - cam.x), Math.round(gy - img[0].height - 4 - bob - cam.y), 2, 1); }
    });
    // entities
    ents.forEach(function (e) {
      if (e.x < cam.x - 40 || e.x > cam.x + W + 40) return;
      var blink = e.flash && e.flash % 4 < 2, f = e.dir > 0 ? 1 : 0;
      switch (e.type) {
        case 'blob': draw(BLOB[Math.floor(e.t / 14) % 2][f ? 0 : 1], e.x, e.y); if (blink) { ctx.globalCompositeOperation = 'lighter'; draw(BLOB[0][0], e.x, e.y); ctx.globalCompositeOperation = 'source-over'; } break;
        case 'bat': draw(BAT[Math.floor(e.t / 6) % 2][0], e.x, e.y); break;
        case 'knight': {
          var kf = e.st === 'walk' ? Math.floor(e.t / 12) % 2 : 0, ko = e.st === 'wind' ? (e.t % 4 < 2 ? 1 : -1) : 0;
          draw(KNIGHT[kf][f ? 0 : 1], e.x - 1 + ko, e.y);
          if (e.st === 'lunge' || e.st === 'wind') { ctx.fillStyle = e.st === 'wind' ? '#ff5a4a' : '#d5d8e2'; ctx.fillRect(Math.round(e.x + (f ? 11 : -6) - cam.x), Math.round(e.y + 9 - cam.y), 6, 1); }
          if (blink) { ctx.globalAlpha = 0.6; ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(e.x - cam.x), Math.round(e.y - cam.y), e.w, e.h); ctx.globalAlpha = 1; }
          break;
        }
        case 'wisp': {
          var X = Math.round(e.x - cam.x), Y = Math.round(e.y - cam.y), ink2 = li === 2, fl = Math.floor(e.t / 4) % 3;
          ctx.fillStyle = ink2 ? '#4b3f6b' : '#c2412b'; ctx.fillRect(X + 1, Y + 3, 8, 7); ctx.fillRect(X + 2, Y + 1 - fl % 2, 6, 3); ctx.fillRect(X + 4, Y - 1 - fl, 2, 2);
          ctx.fillStyle = ink2 ? '#8f7fc0' : '#ff9a3a'; ctx.fillRect(X + 2, Y + 4, 6, 5); ctx.fillRect(X + 3, Y + 2, 4, 2);
          ctx.fillStyle = ink2 ? '#e9e4f5' : '#ffe08a'; ctx.fillRect(X + 3, Y + 5, 4, 3);
          ctx.fillStyle = '#1b1626'; ctx.fillRect(X + (e.dir > 0 ? 5 : 3), Y + 5, 1, 2); ctx.fillRect(X + (e.dir > 0 ? 7 : 5), Y + 5, 1, 2);
          break;
        }
        case 'shard': draw(SHARD[e.c], e.x, e.y); if (Math.floor((e.t + e.c * 9) / 10) % 6 === 0) { ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(e.x + 3 - cam.x), Math.round(e.y - 2 - cam.y), 1, 1); } break;
        case 'heart': draw(HEART, e.x, e.y); break;
        case 'bolt': {
          var bx2 = Math.round(e.x - cam.x), by2 = Math.round(e.y - cam.y), sp2 = SHARD_PAL[e.c];
          ctx.fillStyle = sp2.c; ctx.fillRect(bx2, by2 + 1, 6, 2); ctx.fillStyle = sp2.b; ctx.fillRect(bx2 + 1, by2, 4, 4);
          ctx.fillStyle = sp2.a; ctx.fillRect(bx2 + (e.vx > 0 ? 3 : 1), by2 + 1, 2, 2);
          break;
        }
        case 'fireball': {
          var fx = Math.round(e.x - cam.x), fy = Math.round(e.y - cam.y), ik = e.kind === 'ink';
          ctx.fillStyle = ik ? '#4b3f6b' : '#c2412b'; ctx.fillRect(fx, fy + 1, 6, 4); ctx.fillRect(fx + 1, fy, 4, 6);
          ctx.fillStyle = ik ? '#b9a6ff' : '#ffd36b'; ctx.fillRect(fx + 1, fy + 1, 4, 4); ctx.fillStyle = '#fff'; ctx.fillRect(fx + 2, fy + 2, 2, 2);
          break;
        }
        case 'orb': { var ox = Math.round(e.x - cam.x), oy = Math.round(e.y - cam.y); ctx.fillStyle = '#16121f'; ctx.fillRect(ox + 1, oy, 6, 8); ctx.fillRect(ox, oy + 1, 8, 6); ctx.fillStyle = '#4b3f6b'; ctx.fillRect(ox + 2, oy + 2, 3, 3); ctx.fillStyle = '#b9a6ff'; ctx.fillRect(ox + 2, oy + 2, 1, 1); break; }
        case 'wave': {
          var wx = Math.round(e.x - cam.x), wy = Math.round(e.y - cam.y);
          for (var i = 0; i < e.w; i++) { var hgt = Math.round(e.h * (0.55 + 0.45 * Math.sin((i + tick * 0.6) * 0.4)) * Math.sin(i / e.w * Math.PI)); ctx.fillStyle = '#16121f'; ctx.fillRect(wx + i, wy + e.h - hgt, 1, hgt); ctx.fillStyle = '#8f7fc0'; ctx.fillRect(wx + i, wy + e.h - hgt, 1, 1); }
          break;
        }
        case 'rock': {
          if (e.warn > 0) { if (e.warn % 8 < 5) { ctx.fillStyle = 'rgba(20,16,30,0.55)'; ctx.fillRect(Math.round(e.x - cam.x), Math.round(GY - 3 - cam.y), 12, 2); ctx.fillStyle = '#e2433a'; ctx.fillRect(Math.round(e.x + 5 - cam.x), Math.round(GY - 5 - cam.y), 2, 1); } }
          else draw(GOLEM.leg, e.x + 2, e.y + 2);
          break;
        }
        case 'quake': { var qx = Math.round(e.x - cam.x), qy = Math.round(e.y - cam.y); ctx.fillStyle = '#a6a8b8'; ctx.fillRect(qx, qy + 4, 10, 6); ctx.fillRect(qx + 2, qy, 6, 4); ctx.fillStyle = '#6aa066'; ctx.fillRect(qx + 3, qy + 1, 4, 2); ctx.fillStyle = '#4e5060'; ctx.fillRect(qx, qy + 9, 10, 1); break; }
      }
    });
    // boss
    if (boss) drawBoss();
    // Pip
    if (P && mode !== 'title' && !(P.dead)) {
      if (!(P.inv && Math.floor(P.inv / 3) % 2 === 0 && P.inv < 78)) {
        var fr;
        if (!P.ground) fr = P.vy < 0 ? 'jump' : 'fall';
        else if (Math.abs(P.vx) > 0.25) fr = ['runA', 'runB', 'runC', 'runB'][Math.floor(P.anim / 6) % 4];
        else fr = Math.floor(tick / 8) % 40 === 0 ? 'blink' : 'idle';
        if (P.atk > 8 || P.cast) fr = 'runB';
        var dir = P.dir > 0 ? 0 : 1, sq = P.land > 3 ? 1 : 0;
        draw(hero[fr][dir], P.x - 2, P.y - 1 + sq);
        if (P.atk > 2) { var sf = P.atk > 10 ? 0 : P.atk > 6 ? 1 : 2; draw(SLASH[sf][dir], P.dir > 0 ? P.x + P.w - 4 : P.x - 18 + 4, P.y - 5); }
      }
    }
    // particles
    parts.forEach(function (p) { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x - cam.x), Math.round(p.y - cam.y), p.s, p.s); });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(VIGNETTE, 0, 0);
    // HUD
    if (P && mode !== 'title' && mode !== 'card' && mode !== 'end') {
      var hn = Math.min(P.max, 10);
      for (var h = 0; h < hn; h++) ctx.drawImage(h < P.hp ? HEART : HEART0, 8 + h * 9, 8);
      var sx2 = 14 + hn * 9;
      ctx.drawImage(SHARD[(Math.floor(tick / 30)) % 4], sx2, 7);
      digits(L.got + '/' + L.shardCount, sx2 + 10, 8, '#f3eee6');
    }
    if (mode === 'title' || mode === 'card' || mode === 'end') { ctx.fillStyle = 'rgba(8,6,14,0.45)'; ctx.fillRect(0, 0, W, H); }
  };
  var drawWell = function () {
    var X = Math.round((L.arenaB - 4) * T - cam.x), Y = Math.round(GY - cam.y);
    if (X < -40 || X > W + 10) return;
    var px = function (a, b, w, h, c) { ctx.fillStyle = c; ctx.fillRect(X + a, Y + b, w, h); };
    px(2, -4, 28, 4, '#2c2350');                         // plinth
    px(5, -26, 22, 22, '#16121f'); px(3, -22, 26, 14, '#16121f');
    px(4, -21, 1, 10, '#4b3a78'); px(6, -25, 1, 18, '#3a2c5c');
    px(9, -32, 14, 6, '#16121f'); px(8, -33, 16, 2, '#4b3a78');   // neck and rim
    if (!L.wellBroken) {
      px(10, -32, 12, 1, '#8f7fc0');                     // ink brimming at the lip
      var d = Math.floor(tick / 6) % 12; px(22, -30 + d, 1, 2, '#16121f');
    } else {
      [[15, -31], [16, -29], [15, -27], [17, -25], [16, -23], [18, -21], [17, -19], [19, -17], [18, -15], [19, -13], [20, -11]].forEach(function (q) { px(q[0], q[1], 1, 2, '#ffd36b'); });
      if (tick % 4 === 0) parts.push({ x: X + cam.x + 18, y: Y + cam.y - 16, vx: (R() - 0.3) * 0.8, vy: -0.6 - R() * 0.6, g: 0.02, life: 40, c: ['#5aa9ff', '#62d36e', '#ffc94a', '#ff7fb0', '#e2433a'][Math.floor(R() * 5)], s: 1 });
    }
  };
  var drawBoss = function () {
    var b = boss, f = b.dir > 0 ? 0 : 1, wht = b.flash && b.flash % 4 < 2;
    if (b.kind === 'golem') {
      var X = b.x, Y = b.y + (b.st === 'crouch' ? 3 : 0), sw = b.st === 'walk' ? Math.sin(b.t * 0.15) * 2 : 0, up = b.st === 'raise' ? -14 : 0;
      draw(GOLEM.leg, X + 4, Y + 26 + (sw > 0 ? -1 : 0)); draw(GOLEM.leg, X + 18, Y + 26 + (sw < 0 ? -1 : 0));
      draw(GOLEM.torso, X + 3, Y + 10);
      draw(GOLEM.arm, X - 4, Y + 10 + sw + up); draw(GOLEM.arm, X + 26, Y + 10 - sw + up);
      draw(GOLEM.head, X + 9 + (b.dir > 0 ? 2 : -2), Y + 1);
      var ec = b.st === 'dazed' ? '#5a5a6a' : b.st === 'crouch' || b.st === 'raise' ? '#ff5a4a' : '#b98aff';
      ctx.fillStyle = ec;
      var hx = Math.round(X + 9 + (b.dir > 0 ? 2 : -2) - cam.x), hy = Math.round(Y + 5 - cam.y);
      ctx.fillRect(hx + 2, hy, 3, 2); ctx.fillRect(hx + 7, hy, 3, 2);
      if (b.st === 'dazed') for (var s = 0; s < 3; s++) { var a = b.t * 0.12 + s * 2.1; ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(X + 15 + Math.cos(a) * 10 - cam.x), Math.round(Y - 4 + Math.sin(a) * 3 - cam.y), 1, 1); }
      if (wht) { ctx.globalAlpha = 0.55; ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(X - 4 - cam.x), Math.round(Y - cam.y), 38, 34); ctx.globalAlpha = 1; }
    } else if (b.kind === 'wyrm') {
      for (var i = 10; i >= 1; i--) {
        var q = b.hist[i * 7]; if (!q) continue;
        var sc = i === 10 ? 0.6 : 1;
        if (sc < 1) { ctx.fillStyle = '#7a2018'; ctx.fillRect(Math.round(q.x - 3 - cam.x), Math.round(q.y - 3 - cam.y), 6, 6); ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(q.x - 1 - cam.x), Math.round(q.y - 1 - cam.y), 2, 2); }
        else draw(WYRM.seg, q.x - 6, q.y - 6);
      }
      var hd = wht ? WYRM.headW : WYRM.head;
      draw(hd[f], b.x - 9, b.y - 7);
      if (b.st === 'wind' && b.t % 6 < 3) { ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(b.x + (b.dir > 0 ? 8 : -10) - cam.x), Math.round(b.y - cam.y), 2, 2); }
    } else {
      if (b.alpha <= 0) return;
      ctx.globalAlpha = b.alpha;
      draw((wht ? MURK.white : MURK.body)[b.dir > 0 ? 0 : 1], b.x, b.y);
      var eyes = b.st === 'tired' ? '#5a5a6a' : '#ff5a4a';
      ctx.fillStyle = eyes; ctx.fillRect(Math.round(b.x + 8 - cam.x), Math.round(b.y + 6 - cam.y), 2, 1); ctx.fillRect(Math.round(b.x + 12 - cam.x), Math.round(b.y + 6 - cam.y), 2, 1);
      // drips
      ctx.fillStyle = '#16121f';
      for (var d = 0; d < 4; d++) { var dl = (b.t * 0.3 + d * 7) % 10; ctx.fillRect(Math.round(b.x + 4 + d * 4 - cam.x), Math.round(b.y + 33 + dl - cam.y), 1, 2); }
      if (b.st === 'cast' || b.st === 'summon' || b.st === 'flood') { ctx.fillStyle = '#8f7fc0'; var hx2 = b.x + (b.dir > 0 ? 20 : 0); ctx.fillRect(Math.round(hx2 - cam.x), Math.round(b.y + 14 + Math.sin(b.t * 0.3) - cam.y), 3, 3); }
      ctx.globalAlpha = 1;
    }
  };

  /* ── Loop and lifecycle ────────────────────────────────────────────── */
  var raf = 0, last = 0, acc = 0, STEP = 1000 / 60;
  var loop = function (t) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(100, t - (last || t)); last = t; acc += dt;
    var n = 0;
    while (acc >= STEP && n < 5) { update(); acc -= STEP; n++; }
    if (n) render();
  };
  var startLoop = function () { if (!raf) { last = 0; acc = 0; raf = requestAnimationFrame(loop); } };
  var stopLoop = function () { cancelAnimationFrame(raf); raf = 0; };

  var open = function (from) {
    opener = from || document.activeElement;
    if (!dom.modal) {
      build();
      ctx = dom.ctx;
      heroFrame('idle', HEAD, TORSO_A, 'idle'); heroFrame('blink', BLINK, TORSO_A, 'idle');
      heroFrame('runA', HEAD, TORSO_A, 'a'); heroFrame('runB', HEAD, TORSO_B, 'b'); heroFrame('runC', HEAD, TORSO_A, 'c');
      heroFrame('jump', HEAD, TORSO_B, 'jump'); heroFrame('fall', HEAD, TORSO_UP, 'jump');
      document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden || dom.modal.hidden) return;
        if (mode === 'play') setPause(true); else if (AU.ctx && AU.ctx.state === 'running') AU.ctx.suspend();
      });
    }
    dom.modal.hidden = false;
    document.documentElement.classList.add('rt-open');
    keys = {}; pressed = {};
    showTitle();
    startLoop();
  };
  var close = function () {
    if (!dom.modal || dom.modal.hidden) return;
    dom.modal.hidden = true; session++;
    document.documentElement.classList.remove('rt-open');
    stopLoop(); stopMusic();
    if (AU.ctx && AU.ctx.state === 'running') AU.ctx.suspend();
    if (opener && opener.focus) opener.focus();
  };

  window.RedThread = { open: open, close: close };
  if (DEBUG) window.RedThread.debug = {
    go: function (i, toBoss) { audioInit(); hideAll(); loadLevel(i); mode = 'play'; if (toBoss) { P.x = (L.arenaA - 2) * T; P.y = GY - P.h - 1; P.cp = { x: P.x, y: P.y }; } },
    state: function () { return { mode: mode, level: li, hp: P && P.hp, x: P && P.x, boss: boss && { kind: boss.kind, hp: boss.hp, st: boss.st }, ents: ents.length, bolts: ents.filter(function (e) { return e.type === 'bolt'; }).length, shards: L && L.got }; },
    hurtBoss: function (n) { if (boss) { boss.hurtable = true; hitBoss(n || 1); } },
    god: function () { P.max = 99; P.hp = 99; },
    place: function (tx, ty) { P.x = tx * T + 4; P.y = ty * T - P.h; P.vx = P.vy = 0; },
    ui: function () { return { boss: !dom.boss.hidden, talk: !dom.talk.hidden, card: !dom.card.hidden, title: !dom.title.hidden, open: !dom.modal.hidden }; }
  };
})();
