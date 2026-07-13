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

  window.draftsman = {
    applyTheme: applyTheme,
    setJawTo: setJawTo,
    initJaw: initJaw,
    isNavHovered: function () { return navHovered; }
  };

  /* ── 3D theme toggle (Three.js) ── */
  var canvas = document.getElementById('themeToggle');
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
  var edgeMat = new THREE.LineBasicMaterial({ color: 0x5b6cff, transparent: true, opacity: 0.55 });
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
    edge: [0x5b6cff, 0x1f2bc4],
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

  var on = (saved || (prefersDark ? 'dark' : 'light')) === 'light';
  var target = on ? 1 : 0;
  var pos = target;
  var dragging = false, dragMoved = false;
  applyTheme(on ? 'light' : 'dark');

  function persist() {
    try { localStorage.setItem('draftsman-theme', on ? 'light' : 'dark'); } catch (e) {}
  }
  function doToggle() {
    on = !on;
    target = on ? 1 : 0;
    applyTheme(on ? 'light' : 'dark');
    persist();
  }

  var ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function pointerNDC(e) {
    var r = canvas.getBoundingClientRect();
    ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }
  function hitToggle() {
    ray.setFromCamera(ptr, camera);
    return ray.intersectObjects([track, knob], false).length > 0;
  }

  var tiltX = 0, tiltY = 0;

  canvas.addEventListener('pointerdown', function (e) {
    pointerNDC(e);
    if (hitToggle()) { dragging = true; dragMoved = false; canvas.setPointerCapture(e.pointerId); }
  });
  canvas.addEventListener('pointermove', function (e) {
    pointerNDC(e);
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
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (dragMoved) {
      on = pos > 0.5;
      target = on ? 1 : 0;
      applyTheme(on ? 'light' : 'dark');
      persist();
    } else {
      doToggle();
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  /* Keyboard operation — toggle acts as a switch */
  canvas.setAttribute('tabindex', '0');
  canvas.setAttribute('role', 'switch');
  canvas.setAttribute('aria-checked', String(on));
  canvas.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      doToggle();
      canvas.setAttribute('aria-checked', String(on));
    }
  });

  function resizeToggle() {
    var w = canvas.offsetWidth, h = canvas.offsetHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resizeToggle();
  window.addEventListener('resize', resizeToggle);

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
  }
  animateToggle();
})();
