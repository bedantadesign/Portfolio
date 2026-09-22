/* ── Draftsman shared runtime ─────────────────────────────────
   Theme, crosshair, caliper jaw, 3D theme toggle, footer year.
   Loaded with `defer` after three.min.js on every page.
   Exposes window.draftsman = { applyTheme, setJawTo, initJaw, isNavHovered }. */

(function () {
  'use strict';

  /* ── Footer year ── */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Theme ── */
  var root = document.documentElement;
  function applyTheme(mode) {
    if (mode === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
  }
  var saved = null;
  try { saved = localStorage.getItem('draftsman-theme'); } catch (e) {}
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));

  /* ── Crosshair ── */
  var cross = document.getElementById('crosshair');
  if (cross) {
    var hLine = cross.querySelector('.h-line');
    var vLine = cross.querySelector('.v-line');
    var coord = document.getElementById('coord');
    var padNum = function (n) { return String(n).padStart(4, '0'); };
    var raf = null;
    window.addEventListener('mousemove', function (e) {
      var x = e.clientX, y = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        hLine.style.top = y + 'px';
        vLine.style.left = x + 'px';
        coord.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        coord.textContent = 'X:' + padNum(x) + ' Y:' + padNum(y);
        cross.classList.add('active');
        raf = null;
      });
    });
    document.addEventListener('mouseleave', function () { cross.classList.remove('active'); });
  }

  /* ── Caliper jaw ── */
  var caliperNav = document.getElementById('caliperNav');
  var jawSlide = document.getElementById('jawSlide');
  var jawFixed = document.getElementById('jawFixed');
  var jawMmEl = document.getElementById('jawMm');
  var fixedJawX = 0, maxJawX = 0, navHovered = false;

  function getCenter(el) {
    var nr = caliperNav.getBoundingClientRect();
    var er = el.getBoundingClientRect();
    return er.left + er.width / 2 - nr.left;
  }
  function fmtMm(val) {
    var clamped = Math.max(0, Math.min(140, val));
    var s = clamped.toFixed(1).split('.');
    return s[0].padStart(3, '0') + '.' + s[1];
  }
  function setJawTo(el, open) {
    if (!jawSlide) return;
    var x = getCenter(el);
    jawSlide.style.setProperty('--jaw-x', x + 'px');
    jawSlide.classList.toggle('open', open);
    var span = maxJawX - fixedJawX;
    var mm = span > 0 ? ((x - fixedJawX) / span) * 140 : 0;
    jawMmEl.textContent = fmtMm(mm);
  }
  function initJaw() {
    if (!caliperNav || !jawSlide) return;
    var homeEl = document.querySelector('.cal-links a[data-section="home"]');
    var themeEl = document.getElementById('themeToggle');
    if (!homeEl || !themeEl) return;
    fixedJawX = getCenter(homeEl);
    maxJawX = getCenter(themeEl);
    jawFixed.style.left = (fixedJawX - 1) + 'px';
    var activeEl = document.querySelector('.cal-links a.active') || homeEl;
    jawSlide.style.transition = 'none';
    setJawTo(activeEl, false);
    requestAnimationFrame(function () { jawSlide.style.transition = ''; });
  }

  if (caliperNav && jawSlide) {
    Array.prototype.slice.call(document.querySelectorAll('.cal-links a, #themeToggle')).forEach(function (el) {
      el.addEventListener('mouseenter', function () { setJawTo(el, true); });
    });
    caliperNav.addEventListener('mouseenter', function () { navHovered = true; });
    caliperNav.addEventListener('mouseleave', function () {
      navHovered = false;
      var active = document.querySelector('.cal-links a.active');
      if (active) setJawTo(active, false);
      else jawSlide.classList.remove('open');
    });
    initJaw();
    window.addEventListener('resize', initJaw);
  }

  /* ── Mobile nav burger (≤820px) ── */
  var navBurger = document.getElementById('navBurger');
  if (caliperNav && navBurger) {
    function closeBurger() {
      caliperNav.classList.remove('nav-open');
      navBurger.setAttribute('aria-expanded', 'false');
    }
    navBurger.addEventListener('click', function () {
      var open = caliperNav.classList.toggle('nav-open');
      navBurger.setAttribute('aria-expanded', String(open));
    });
    Array.prototype.slice.call(document.querySelectorAll('.cal-links a')).forEach(function (a) {
      a.addEventListener('click', closeBurger);
    });
    document.addEventListener('click', function (e) {
      if (caliperNav.classList.contains('nav-open') && !caliperNav.contains(e.target)) closeBurger();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && caliperNav.classList.contains('nav-open')) closeBurger();
    });
  }

  window.draftsman = {
    applyTheme: applyTheme,
    setJawTo: setJawTo,
    initJaw: initJaw,
    isNavHovered: function () { return navHovered; }
  };

  /* ── Reading progress ──
     Long case studies gave no sense of "how much is left". This fills the
     nav's top rule as the reader descends. No-ops when #readProgress is
     absent (landing page), so it costs nothing there. */
  (function () {
    var bar = document.getElementById('readProgress');
    if (!bar) return;
    var fill = bar.firstElementChild;
    if (!fill) return;
    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - window.innerHeight;
      var pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  })();

  /* ── Chat widget (Ask_Bedanta.AI) ──
     Stage 1: talks to /api/chat (Vercel Edge Function → Claude Haiku).
     Client-side guards here are UX niceties, not real abuse prevention —
     IP rate-limiting / budget kill-switch / CAPTCHA are staged for later. */
  (function () {
    var widget = document.getElementById('chatWidget');
    var fab = document.getElementById('chatFab');
    var panel = document.getElementById('chatPanel');
    var closeBtn = document.getElementById('chatClose');
    var log = document.getElementById('chatLog');
    var form = document.getElementById('chatForm');
    var input = document.getElementById('chatInput');
    var sendBtn = document.getElementById('chatSend');
    if (!widget || !fab || !panel || !log || !form || !input || !sendBtn) return;

    var MAX_TURNS = 20; // soft session cap — reload resets it, this just discourages casual spam
    var history = [];
    var turns = 0;
    var greeted = false;
    var busy = false;

    function scrollToEnd() { log.scrollTop = log.scrollHeight; }

    function addMsg(role, text, cls) {
      var wrap = document.createElement('div');
      wrap.className = 'chat-msg' + (role === 'user' ? ' from-user' : '') + (cls ? ' ' + cls : '');
      var label = document.createElement('div');
      label.className = 'cm-role';
      label.textContent = role === 'user' ? 'You' : 'Bedanta';
      var body = document.createElement('div');
      body.className = 'cm-text';
      body.textContent = text;
      wrap.appendChild(label);
      wrap.appendChild(body);
      log.appendChild(wrap);
      scrollToEnd();
      return wrap;
    }

    function addErrorMsg(text) {
      var wrap = addMsg('assistant', text, 'cm-error');
      var link = document.createElement('a');
      link.href = 'mailto:bedanta.design@gmail.com';
      link.textContent = 'bedanta.design@gmail.com';
      wrap.querySelector('.cm-text').appendChild(document.createTextNode(' '));
      wrap.querySelector('.cm-text').appendChild(link);
      scrollToEnd();
    }

    function setOpen(open) {
      widget.classList.toggle('open', open);
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', String(open));
      if (open) {
        if (!greeted) {
          greeted = true;
          addMsg('assistant', "Hey — I'm Bedanta's AI avatar. Ask me about my work, background, or how to get in touch.");
        }
        input.focus();
      }
    }

    fab.addEventListener('click', function () {
      setOpen(!widget.classList.contains('open'));
    });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('click', function (e) {
      if (widget.classList.contains('open') && !widget.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && widget.classList.contains('open')) setOpen(false);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var text = input.value.trim();
      if (!text) return;

      if (turns >= MAX_TURNS) {
        addErrorMsg("That's a lot of questions! Let's continue over email —");
        return;
      }

      turns++;
      addMsg('user', text);
      history.push({ role: 'user', content: text });
      history = history.slice(-8);
      input.value = '';
      busy = true;
      input.disabled = true;
      sendBtn.disabled = true;
      var pending = addMsg('assistant', 'Thinking…', 'pending');

      fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: history })
      })
        .then(function (res) {
          if (!res.ok) throw new Error('bad status');
          return res.json();
        })
        .then(function (data) {
          if (!data || !data.reply) throw new Error('empty reply');
          pending.remove();
          addMsg('assistant', data.reply);
          history.push({ role: 'assistant', content: data.reply });
          history = history.slice(-8);
        })
        .catch(function () {
          pending.remove();
          addErrorMsg("Couldn't reach me just now — try again, or email directly:");
        })
        .finally(function () {
          busy = false;
          input.disabled = false;
          sendBtn.disabled = false;
          input.focus();
        });
    });
  })();

  /* ── Footer exploded-view (Three.js) ──
     Horizontal exploded-view drawing of the site's own vernier caliper
     (the nav caliper motif, torn apart into its parts) sitting at the
     bottom of the footer title block. Fixed isometric camera, no drag —
     the only interaction is scroll: explode progress is driven by how
     far the footer has entered the viewport, so parts separate as the
     visitor scrolls down and reassemble on the way back up. Renderer is
     created lazily (IntersectionObserver) only once the footer nears the
     viewport, so pages nobody scrolls to the bottom of never pay for a
     live WebGL context. Guards on DOM + THREE existing; no-ops otherwise. */
  (function () {
    var wrap = document.getElementById('footExplode');
    var canvas = document.getElementById('fbCanvas');
    if (!wrap || !canvas) return;

    var started = false;

    function start() {
      if (started || typeof THREE === 'undefined') return;
      started = true;

      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);

      var scene = new THREE.Scene();
      var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);

      var lineMats = [], pointMats = [];
      function wirePart(specs) {
        var g = new THREE.Group();
        specs.forEach(function (s) {
          var geo = s.geo;
          geo.translate(s.pos[0], s.pos[1], s.pos[2]);
          var edges = new THREE.EdgesGeometry(geo);
          var lm = new THREE.LineBasicMaterial({ color: 0x1f2bc4, transparent: true, opacity: 0.9 });
          lineMats.push(lm);
          g.add(new THREE.LineSegments(edges, lm));
          var pm = new THREE.PointsMaterial({ color: 0x1f2bc4, size: 0.05, sizeAttenuation: true });
          pointMats.push(pm);
          g.add(new THREE.Points(geo, pm));
        });
        scene.add(g);
        return g;
      }

      /* Real exploded-view drawings pull every part apart along ONE common
         axis (the order you'd thread them off a shaft), not scatter each
         part in its own direction — that shared axis is what reads as "one
         object coming apart" instead of "random debris". So every part's
         explode offset here is dominantly +/-X, in assembly order, with
         only a hairline Y/Z nudge to keep overlapping silhouettes legible. */
      var parts = [
        { // beam — the long ruler, stays near-put as the backbone
          group: wirePart([{ geo: new THREE.BoxGeometry(3.6, 0.16, 0.12), pos: [0.3, 0, 0] }]),
          from: new THREE.Vector3(0, 0, 0), to: new THREE.Vector3(0.1, 0, 0)
        },
        { // fixed jaw — tooth + base at the beam's left end
          group: wirePart([
            { geo: new THREE.BoxGeometry(0.16, 0.9, 0.14), pos: [-1.5, 0.33, 0] },
            { geo: new THREE.BoxGeometry(0.34, 0.2, 0.16), pos: [-1.5, -0.02, 0] }
          ]),
          from: new THREE.Vector3(0, 0, 0), to: new THREE.Vector3(-1.6, 0.05, 0)
        },
        { // slide carriage — rides the beam, own tooth mirrors the fixed one
          group: wirePart([
            { geo: new THREE.BoxGeometry(0.32, 0.46, 0.2), pos: [-1.05, 0.08, 0] },
            { geo: new THREE.BoxGeometry(0.15, 0.82, 0.12), pos: [-1.05, 0.3, 0] }
          ]),
          from: new THREE.Vector3(0, 0, 0), to: new THREE.Vector3(0.55, 0, 0)
        },
        { // vernier scale plate — flat plate on the carriage's front face
          group: wirePart([{ geo: new THREE.BoxGeometry(0.5, 0.34, 0.03), pos: [-1.05, 0.08, 0.18] }]),
          from: new THREE.Vector3(0, 0, 0), to: new THREE.Vector3(1.15, -0.08, 0.08)
        },
        { // lock screw — small cylinder on top of the carriage
          group: wirePart([{ geo: new THREE.CylinderGeometry(0.07, 0.07, 0.3, 10), pos: [-1.05, 0.62, 0] }]),
          from: new THREE.Vector3(0, 0, 0), to: new THREE.Vector3(1.65, 0.1, 0)
        },
        { // depth rod — thin rod riding the back of the beam, out the right end.
          // Cylinder is authored along Y; rotate the geometry itself (not the
          // group) so its assembled/exploded offsets stay plain X/Y/Z moves.
          group: wirePart([{ geo: new THREE.CylinderGeometry(0.04, 0.04, 1.7, 8).rotateZ(Math.PI / 2), pos: [0.9, -0.08, -0.17] }]),
          from: new THREE.Vector3(0, 0, 0), to: new THREE.Vector3(2.2, -0.06, -0.06)
        }
      ];

      // Explosion-axis guide — a single dashed line running through the
      // whole row (the convention real exploded-view drawings use to show
      // parts came apart along one shaft). Static regardless of scroll
      // progress; excluded from the auto-fit bbox below on purpose so a
      // couple of pixels of overrun at the edges is fine.
      var axisGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.2, 0, 0), new THREE.Vector3(3.6, 0, 0)]);
      var axisMat = new THREE.LineDashedMaterial({ color: 0x1f2bc4, transparent: true, opacity: 0.35, dashSize: 0.08, gapSize: 0.07 });
      var axisLine = new THREE.Line(axisGeo, axisMat);
      axisLine.computeLineDistances();
      scene.add(axisLine);
      lineMats.push(axisMat);

      function syncColors() {
        var v = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
        if (!v) return;
        lineMats.forEach(function (m) { m.color.setStyle(v); });
        pointMats.forEach(function (m) { m.color.setStyle(v); });
      }
      syncColors();
      new MutationObserver(syncColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

      /* Auto-fit the frustum to the assembly's real bounding box (assembled
         AND fully-exploded — a linear lerp between the two never leaves
         their convex hull, so the union of both endpoints' boxes is a safe
         envelope for every point in between) by projecting its corners into
         camera space. Hand-tuning frustum bounds against a rotated iso
         camera doesn't converge; this does, and stays correct if the
         geometry/explode numbers above ever change. */
      var bbox = new THREE.Box3();
      parts.forEach(function (p) {
        p.group.children.forEach(function (child) {
          if (!child.geometry) return;
          child.geometry.computeBoundingBox();
          var b0 = child.geometry.boundingBox.clone();
          var b1 = b0.clone().translate(p.to);
          bbox.union(b0); bbox.union(b1);
        });
      });
      var center = bbox.getCenter(new THREE.Vector3());
      // A symmetric iso angle (equal X/Z offset) makes the camera's "up"
      // vector pick up a big chunk of world X — so a wide horizontal
      // explode inflates the required vertical frustum, not just the
      // horizontal one. Keeping the X offset small (mostly a Z-side view
      // with a hint of corner) keeps horizontal explode mapping to screen
      // width instead of leaking into height.
      var isoDir = new THREE.Vector3(0.22, 0.5, 1).normalize();
      camera.position.copy(center).addScaledVector(isoDir, 10);
      camera.lookAt(center);
      camera.updateMatrixWorld(true);

      var reqHalfW = 0, reqHalfH = 0;
      [bbox.min.x, bbox.max.x].forEach(function (x) {
        [bbox.min.y, bbox.max.y].forEach(function (y) {
          [bbox.min.z, bbox.max.z].forEach(function (z) {
            var local = camera.worldToLocal(new THREE.Vector3(x, y, z));
            reqHalfW = Math.max(reqHalfW, Math.abs(local.x));
            reqHalfH = Math.max(reqHalfH, Math.abs(local.y));
          });
        });
      });
      var PAD = 1.2;
      reqHalfW *= PAD; reqHalfH *= PAD;

      function resize() {
        var w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        var canvasAspect = w / h, neededAspect = reqHalfW / reqHalfH;
        var halfW, halfH;
        if (canvasAspect > neededAspect) { halfH = reqHalfH; halfW = halfH * canvasAspect; }
        else { halfW = reqHalfW; halfH = halfW / canvasAspect; }
        camera.left = -halfW; camera.right = halfW; camera.top = halfH; camera.bottom = -halfH;
        camera.updateProjectionMatrix();
      }
      resize();
      new ResizeObserver(resize).observe(canvas);

      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var progress = 0, current = 0;
      function updateProgress() {
        var rect = wrap.getBoundingClientRect();
        var vh = window.innerHeight || document.documentElement.clientHeight;
        // Normalized against the element's OWN height (0 = top just touching
        // the viewport bottom, 1 = fully scrolled in) rather than against vh —
        // the footer is the last thing on the page, so its top can never
        // reach 0 (there's nothing to scroll past it), and a vh-relative
        // formula would cap progress well under 1 and never fully explode.
        var raw = (vh - rect.top) / rect.height;
        progress = Math.max(0, Math.min(1, raw));
      }
      window.addEventListener('scroll', updateProgress, { passive: true });
      window.addEventListener('resize', updateProgress, { passive: true });
      updateProgress();
      if (reduce) current = progress;

      var tmp = new THREE.Vector3();
      function animate() {
        requestAnimationFrame(animate);
        current += (progress - current) * (reduce ? 1 : 0.08);
        parts.forEach(function (p) {
          tmp.copy(p.from).lerp(p.to, current);
          p.group.position.copy(tmp);
        });
        renderer.render(scene, camera);
      }
      animate();
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { start(); io.disconnect(); } });
      }, { rootMargin: '400px 0px' });
      io.observe(wrap);
    } else {
      start();
    }
  })();

  /* ── 3D theme toggle (Three.js) ──
     Factory so the same widget can run in more than one canvas (nav +
     Interaction Lab demo) while staying in sync — each instance reads
     the shared data-theme attribute as its source of truth instead of
     keeping independent on/off state. */
  function initThemeToggle(canvas) {
  if (!canvas || typeof THREE === 'undefined') return;

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 1.4, 9);
  camera.lookAt(0, 0, 0);

  var ambient = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambient);
  var key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(-4, 7, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1; key.shadow.camera.far = 30;
  key.shadow.camera.left = -8; key.shadow.camera.right = 8;
  key.shadow.camera.top = 8; key.shadow.camera.bottom = -8;
  key.shadow.bias = -0.0004;
  key.shadow.radius = 6;
  scene.add(key);
  var rim = new THREE.DirectionalLight(0xffe6d8, 0.5);
  rim.position.set(5, 2, -4);
  scene.add(rim);
  var glow = new THREE.PointLight(0xff5a2c, 2.2, 7, 2);
  glow.position.set(0, 0, 1.2);
  scene.add(glow);

  function roundedRect(w, h, r) {
    var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  var group = new THREE.Group();
  scene.add(group);

  var TRACK_W = 5.0, TRACK_H = 2.0, TRACK_R = 0.98;
  var trackGeo = new THREE.ExtrudeGeometry(roundedRect(TRACK_W, TRACK_H, TRACK_R), { depth: 0.45, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.16, bevelSegments: 12, curveSegments: 48 });
  trackGeo.center();
  var trackMat = new THREE.MeshStandardMaterial({ color: 0x0d1235, roughness: 0.42, metalness: 0.15 });
  var track = new THREE.Mesh(trackGeo, trackMat);
  track.castShadow = true; track.receiveShadow = true;
  group.add(track);

  var edgePoints = roundedRect(TRACK_W, TRACK_H, TRACK_R).getPoints(160);
  var edgeGeo = new THREE.BufferGeometry().setFromPoints(edgePoints);
  var edgeMat = new THREE.LineBasicMaterial({ color: 0x6d7cff, transparent: true, opacity: 0.55 });
  var edge = new THREE.LineLoop(edgeGeo, edgeMat);
  edge.position.z = 0.31;
  group.add(edge);

  var KNOB_W = 2.45, KNOB_H = 1.74, KNOB_R = 0.85;
  var knobGeo = new THREE.ExtrudeGeometry(roundedRect(KNOB_W, KNOB_H, KNOB_R), { depth: 0.5, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.18, bevelSegments: 14, curveSegments: 48 });
  knobGeo.center();
  var knobMat = new THREE.MeshStandardMaterial({ color: 0x1a2060, roughness: 0.22, metalness: 0.3 });
  var knob = new THREE.Mesh(knobGeo, knobMat);
  knob.castShadow = true; knob.receiveShadow = true;
  knob.position.z = 0.36;
  group.add(knob);

  var sliverGeo = new THREE.ExtrudeGeometry(roundedRect(KNOB_W + 0.18, KNOB_H + 0.18, KNOB_R + 0.09), { depth: 0.1, bevelEnabled: false, curveSegments: 48 });
  sliverGeo.center();
  var sliverMat = new THREE.MeshBasicMaterial({ color: 0xff5a2c, transparent: true, opacity: 0.9 });
  var sliver = new THREE.Mesh(sliverGeo, sliverMat);
  sliver.position.z = 0.16;
  group.add(sliver);

  var LEFT_X = -(TRACK_W / 2 - KNOB_W / 2 - 0.06);
  var RIGHT_X = (TRACK_W / 2 - KNOB_W / 2 - 0.06);

  var C = {
    track: [0x0d1235, 0xd8d8d5],
    knob: [0x1a2060, 0xffffff],
    edge: [0x6d7cff, 0x1f2bc4],
    ambient: [0.55, 0.9],
    glow: [2.2, 1.1]
  };

  function lerpColor(aHex, bHex, t) { return new THREE.Color(aHex).lerp(new THREE.Color(bHex), t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function applyToggleColors(t) {
    trackMat.color.copy(lerpColor(C.track[0], C.track[1], t));
    knobMat.color.copy(lerpColor(C.knob[0], C.knob[1], t));
    edgeMat.color.copy(lerpColor(C.edge[0], C.edge[1], t));
    ambient.intensity = lerp(C.ambient[0], C.ambient[1], t);
    glow.intensity = lerp(C.glow[0], C.glow[1], t);
    glow.color.copy(lerpColor(0xff4a1e, 0xff8a5a, t));
    sliverMat.color.copy(lerpColor(0xff4a1e, 0xff7a4a, t));
  }

  function currentOn() { return root.getAttribute('data-theme') !== 'dark'; }
  var on = currentOn();
  var target = on ? 1 : 0;
  var pos = target;
  var dragging = false, dragMoved = false;

  function setMode(mode) {
    applyTheme(mode);
    try { localStorage.setItem('draftsman-theme', mode); } catch (e) {}
  }
  function doToggle() {
    setMode(currentOn() ? 'dark' : 'light');
  }

  /* Extra canvases (e.g. the Interaction Lab demo) don't get their own
     WebGL context — a handful of shadow-mapped contexts on one page can
     silently exceed a device's GL context budget and go blank. Instead
     each "mirror" gets a plain 2D context that's blitted a copy of the
     single real render every frame, and shares this same interaction
     state so dragging/clicking either canvas drives the one live scene. */
  var els = [canvas];
  var mirrors = [];

  var ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function pointerNDC(e, el) {
    var r = el.getBoundingClientRect();
    ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }
  function hitToggle() {
    ray.setFromCamera(ptr, camera);
    return ray.intersectObjects([track, knob], false).length > 0;
  }

  var tiltX = 0, tiltY = 0;

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (dragMoved) {
      setMode(pos > 0.5 ? 'light' : 'dark');
    } else {
      doToggle();
    }
  }

  function wireInteraction(el) {
    el.addEventListener('pointerdown', function (e) {
      pointerNDC(e, el);
      if (hitToggle()) { dragging = true; dragMoved = false; el.setPointerCapture(e.pointerId); }
    });
    el.addEventListener('pointermove', function (e) {
      pointerNDC(e, el);
      tiltX = ptr.y * 0.18;
      tiltY = ptr.x * 0.28;
      if (dragging) {
        ray.setFromCamera(ptr, camera);
        var p = new THREE.Vector3();
        ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.36), p);
        if (p) {
          var tn = (p.x - LEFT_X) / (RIGHT_X - LEFT_X);
          target = Math.max(0, Math.min(1, tn));
          pos = target;
          dragMoved = true;
        }
      }
    });
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);

    /* Keyboard operation — toggle acts as a switch */
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'switch');
    el.setAttribute('aria-checked', String(on));
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        doToggle();
      }
    });
  }
  wireInteraction(canvas);

  /* Stay in sync with the shared data-theme attribute, whichever toggle
     instance (or future control) changed it. */
  new MutationObserver(function () {
    on = currentOn();
    target = on ? 1 : 0;
    els.forEach(function (el) { el.setAttribute('aria-checked', String(on)); });
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* Render at the largest consumer's size (nav pill is tiny, a mirror
     can be much bigger) — otherwise the mirror's drawImage() upscales a
     small source bitmap and comes out badly blurred. Internal drawing
     buffer grows to fit; each canvas's own CSS width/height (untouched,
     updateStyle:false) still controls how big it actually displays. */
  function resizeToggle() {
    var w = canvas.offsetWidth, h = canvas.offsetHeight;
    mirrors.forEach(function (m) {
      w = Math.max(w, m.el.clientWidth);
      h = Math.max(h, m.el.clientHeight);
    });
    renderer.setSize(w, h, false); // renderer.setPixelRatio() (set above) already scales this internally
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resizeToggle();
  window.addEventListener('resize', resizeToggle);

  function addMirror(mirrorCanvas) {
    if (!mirrorCanvas) return;
    var ctx2d = mirrorCanvas.getContext('2d');
    if (!ctx2d) return;
    els.push(mirrorCanvas);
    mirrors.push({ el: mirrorCanvas, ctx: ctx2d });
    wireInteraction(mirrorCanvas);
    mirrorCanvas.setAttribute('aria-checked', String(on));
    function syncSize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(mirrorCanvas.clientWidth * dpr);
      var h = Math.round(mirrorCanvas.clientHeight * dpr);
      if (w && h && (mirrorCanvas.width !== w || mirrorCanvas.height !== h)) {
        mirrorCanvas.width = w;
        mirrorCanvas.height = h;
      }
      resizeToggle();
    }
    syncSize();
    new ResizeObserver(syncSize).observe(mirrorCanvas);
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var press = 0;

  function animateToggle() {
    requestAnimationFrame(animateToggle);
    if (!dragging) pos += (target - pos) * (reduceMotion ? 1 : 0.16);
    var x = lerp(LEFT_X, RIGHT_X, pos);
    knob.position.x = x;
    sliver.position.x = x;
    glow.position.set(x, 0, 1.3);
    var targetPress = dragging ? 1 : 0;
    press += (targetPress - press) * 0.2;
    knob.scale.set(1 - press * 0.04, 1 - press * 0.04, 1);
    applyToggleColors(pos);
    if (!reduceMotion) {
      group.rotation.x += (tiltX - group.rotation.x) * 0.08;
      group.rotation.y += (tiltY - group.rotation.y) * 0.08;
      group.position.y = Math.sin(performance.now() * 0.0012) * 0.04;
    }
    renderer.render(scene, camera);
    mirrors.forEach(function (m) {
      if (!m.el.width || !m.el.height) return;
      m.ctx.clearRect(0, 0, m.el.width, m.el.height);
      m.ctx.drawImage(canvas, 0, 0, m.el.width, m.el.height);
    });
  }
  animateToggle();

  return { addMirror: addMirror };
  }

  var toggle = initThemeToggle(document.getElementById('themeToggle'));
  window.draftsman.initThemeToggle = function (mirrorCanvas) {
    if (toggle) toggle.addMirror(mirrorCanvas);
  };
})();
