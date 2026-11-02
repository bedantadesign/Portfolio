/* Flat design runtime — shared by index.html and the flat case-study pages.
   Zero dependencies. Every feature guards on its own DOM hooks, so a page
   only gets what its markup asks for. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
  root.classList.add('js');

  /* ── Scroll reveal ─────────────────────────────────────────────────────
     First, so content shows even if a later feature throws. data-reveal="2"
     staggers an element two steps behind its siblings. Setting __flat tells
     the head script's 3s safety net that reveals are wired. */
  var reveals = document.querySelectorAll('[data-reveal]');
  each(reveals, function (el) {
    if (el.dataset.reveal) el.style.setProperty('--i', el.dataset.reveal);
  });
  if (!('IntersectionObserver' in window) || reduce) {
    each(reveals, function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    each(reveals, function (el) { io.observe(el); });
  }
  window.__flat = true;

  /* ── Theme ─────────────────────────────────────────────────────────────
     The inline head script already applied a saved choice before paint;
     this only wires the button. No saved choice = follow the OS. */
  var THEME_KEY = 'flat-theme';
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    var syncLabel = function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      themeBtn.setAttribute('aria-label', 'Switch to ' + next + ' mode');
    };
    syncLabel();
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      syncLabel();
    });
  }

  /* ── Smooth scroll ─────────────────────────────────────────────────────
     Eases notched mouse wheels only. Trackpads and touch already have OS
     momentum, so they stay native; so does everything under reduced motion.
     Any scroll this code didn't write (keyboard, scrollbar, find-in-page,
     focus, screen readers, scrollTo from elsewhere) cancels the animation
     instead of being dragged back. */
  var head = document.querySelector('.site-head');
  var smoothOn = finePointer && !reduce;
  var sc = { target: 0, current: 0, written: -1, running: false, last: 0 };

  function maxScroll() { return document.documentElement.scrollHeight - window.innerHeight; }
  function stop() { sc.running = false; }
  function frame(now) {
    if (!sc.running) return;
    if (Math.abs(window.scrollY - sc.written) > 2) { stop(); return; }  // someone else scrolled
    var dt = Math.min(64, now - (sc.last || now - 16.7));
    sc.last = now;
    sc.current += (sc.target - sc.current) * (1 - Math.pow(0.88, dt / 16.7));
    if (Math.abs(sc.target - sc.current) < 0.5) { sc.current = sc.target; sc.running = false; }
    window.scrollTo(0, sc.current);
    sc.written = window.scrollY;
    if (sc.running) requestAnimationFrame(frame);
  }
  function animateTo(y) {
    sc.target = clamp(y, 0, maxScroll());
    if (!sc.running) {
      sc.current = sc.written = window.scrollY;
      sc.last = 0;
      sc.running = true;
      requestAnimationFrame(frame);
    }
  }
  function scrollToY(y) {
    if (smoothOn) animateTo(y);
    else window.scrollTo({ top: clamp(y, 0, maxScroll()), behavior: reduce ? 'auto' : 'smooth' });
  }
  // True if something between the target and <body> can still scroll that way
  function innerScrollable(el, dy) {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (el.hasAttribute && el.hasAttribute('data-native-scroll')) return true;
      var oy = getComputedStyle(el).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight) {
        if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
      }
    }
    return false;
  }
  function isNotched(e) {
    if (e.deltaMode === 1) return true;                    // Firefox line mode
    var w = e.wheelDeltaY;                                 // Chromium/WebKit: mouse notches are multiples of 120
    return typeof w === 'number' && w !== 0 && w % 120 === 0 && Math.abs(e.deltaY) >= 50;
  }

  if (smoothOn) {
    root.classList.add('smooth');
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;              // pinch-zoom
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;      // sideways swipe
      if (!isNotched(e)) { stop(); return; }                    // trackpad: native momentum
      if (innerScrollable(e.target, e.deltaY)) return;
      e.preventDefault();
      var dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      animateTo((sc.running ? sc.target : window.scrollY) + dy);
    }, { passive: false });
    window.addEventListener('resize', function () { sc.target = clamp(sc.target, 0, maxScroll()); });
  }

  // In-page anchors go through the same scroller and land under the header
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    var offset = id === 'top' ? 0 : (head ? head.offsetHeight + 16 : 0);
    var y = id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - offset;
    scrollToY(y);
    if (history.replaceState) history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });

  /* ── Header: hairline once scrolled, tuck away on the way down ───────── */
  if (head) {
    var lastY = window.scrollY;
    var headTick = false;
    var onScroll = function () {
      var y = window.scrollY;
      head.classList.toggle('is-scrolled', y > 8);
      var down = y > lastY + 2, up = y < lastY - 2;
      if (down && y > window.innerHeight * 0.6 && !head.contains(document.activeElement)) head.classList.add('is-hidden');
      else if (up || y < 80) head.classList.remove('is-hidden');
      lastY = y;
      headTick = false;
    };
    window.addEventListener('scroll', function () {
      if (!headTick) { headTick = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    head.addEventListener('focusin', function () { head.classList.remove('is-hidden'); });
    onScroll();
  }

  /* ── Active nav link (index only: links that point at #sections) ─────── */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
        var link = byId[en.target.id];               // #top has no link, so it clears them all
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).concat('top').forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  /* ── Name: letters rise in on load ───────────────────────────────────
     Each .line is split into per-letter spans and hidden from assistive
     tech; one .sr-only copy carries the readable name. Waits for fonts at
     most 600ms so the largest element on the page isn't held back. */
  var name = document.querySelector('.name');
  if (name) {
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = name.textContent.replace(/\s+/g, ' ').trim();
    var n = 0;
    each(name.querySelectorAll('.line'), function (line) {
      line.setAttribute('aria-hidden', 'true');
      var walk = function (node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            c.textContent.split('').forEach(function (ch) {
              if (/\s/.test(ch)) { frag.appendChild(document.createTextNode(ch)); return; }
              var s = document.createElement('span');
              s.className = 'ch';
              s.style.setProperty('--i', n++);
              s.textContent = ch;
              frag.appendChild(s);
            });
            c.parentNode.replaceChild(frag, c);
          } else if (c.nodeType === 1) {
            walk(c);
          }
        });
      };
      walk(line);
    });
    name.insertBefore(sr, name.firstChild);
    var started = false;
    var go = function () {
      if (started) return;
      started = true;
      requestAnimationFrame(function () { name.classList.add('is-in'); });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 600);
  }

  /* ── Work list: cursor-following preview (fine pointers only) ──────────
     The side is picked once per hover (opposite half of the viewport from
     the cursor) so the card never jumps across the row mid-hover. */
  var preview = document.getElementById('preview');
  var list = document.querySelector('.work-list');
  var rows = document.querySelectorAll('.work-row[data-img]');
  if (preview && list && rows.length && finePointer && !reduce) {
    var pImg = preview.querySelector('img');
    var pos = { x: 0, y: 0, tx: 0, ty: 0, s: 0.6 };
    var size = { w: 0, h: 0 };
    var side = 1, active = false, raf = 0, preloaded = false, hovered = null;
    var tick = function () {
      pos.x += (pos.tx - pos.x) * 0.14;
      pos.y += (pos.ty - pos.y) * 0.14;
      pos.s += ((active ? 1 : 0.6) - pos.s) * 0.16;
      var x = side > 0 ? pos.x + 32 : pos.x - 32 - size.w;
      x = clamp(x, 16, window.innerWidth - size.w - 16);
      var y = clamp(pos.y - size.h / 2, 16, window.innerHeight - size.h - 16);
      var tilt = clamp((pos.tx - pos.x) * 0.04, -6, 6);
      preview.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + tilt + 'deg) scale(' + pos.s + ')';
      var moving = Math.abs(pos.tx - pos.x) > 0.5 || Math.abs(pos.ty - pos.y) > 0.5 || Math.abs((active ? 1 : 0.6) - pos.s) > 0.01;
      raf = (active || moving) ? requestAnimationFrame(tick) : 0;
    };
    var measure = function () { size.w = preview.offsetWidth; size.h = preview.offsetHeight; };
    var show = function (r, cx, cy) {
      hovered = r;
      if (pImg.getAttribute('src') !== r.dataset.img) pImg.src = r.dataset.img;
      preview.style.setProperty('--ratio', r.dataset.ratio || '4 / 3');
      if (!active) {
        pos.x = pos.tx = cx; pos.y = pos.ty = cy;
        side = cx < window.innerWidth / 2 ? 1 : -1;
      }
      active = true;
      preview.classList.add('is-on');
      measure();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    var hide = function () {
      hovered = null;
      active = false;
      preview.classList.remove('is-on');
      if (!raf) raf = requestAnimationFrame(tick);
    };
    pImg.addEventListener('load', measure);
    list.addEventListener('mouseenter', function () {
      if (preloaded) return;
      preloaded = true;
      each(rows, function (r) { var i = new Image(); i.src = r.dataset.img; });
    });
    each(rows, function (r) {
      r.addEventListener('mouseenter', function (e) { show(r, e.clientX, e.clientY); });
      r.addEventListener('mouseleave', hide);
    });
    window.addEventListener('mousemove', function (e) {
      pos.tx = e.clientX; pos.ty = e.clientY;
      if (!active) {
        var r = e.target.closest && e.target.closest('.work-row[data-img]');
        if (r) show(r, e.clientX, e.clientY);
      }
    }, { passive: true });
    // Scrolling moves rows under a still cursor: hide now, the next mousemove re-shows
    window.addEventListener('scroll', function () { if (active) hide(); }, { passive: true });
  }

  /* ── Magnetic pull on primary buttons ──────────────────────────────── */
  if (finePointer && !reduce) {
    each(document.querySelectorAll('[data-magnetic]'), function (el) {
      // Where the cursor crosses the edge sets the origin of the fill.
      function origin(e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }
      el.addEventListener('mouseenter', origin);
      el.addEventListener('mouseleave', origin);
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
        el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1), color 0.5s, border-color 0.18s';
        el.style.transform = '';
        setTimeout(function () { el.style.transition = ''; }, 500);
      });
    });
  }

  /* ── Copy to clipboard ─────────────────────────────────────────────── */
  var hint = document.getElementById('copyHint');
  each(document.querySelectorAll('[data-copy]'), function (btn) {
    var idleLabel = btn.textContent;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function (ok) {
        btn.textContent = ok ? 'Copied' : idleLabel;
        if (hint) hint.textContent = ok ? 'Copied to your clipboard.' : 'Copy was blocked. The address is ' + text + '.';
        clearTimeout(btn._t);
        btn._t = setTimeout(function () {
          btn.textContent = idleLabel;
          if (hint) hint.textContent = hint.dataset.idle || '';
        }, 2600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  });

  /* ── Local time in Bangalore ───────────────────────────────────────── */
  var clock = document.getElementById('clock');
  if (clock && window.Intl) {
    var fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
    var paint = function () { clock.textContent = 'Bangalore ' + fmt.format(new Date()); };
    paint();
    setInterval(paint, 15000);
  }

  /* ── Portrait: show the photo once it actually loads ───────────────── */
  var portrait = document.querySelector('.portrait');
  var pi = portrait && portrait.querySelector('img');
  if (pi) {
    var ok = function () {
      portrait.classList.add('has-img');
      if (reduce) return;
      // Gentle parallax inside the frame, only once there is a photo to move
      var paraTick = false;
      var para = function () {
        var r = portrait.getBoundingClientRect();
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        pi.style.transform = 'scale(1.12) translateY(' + (p * -6) + '%)';
        var dc = portrait.querySelector('.portrait-dither');
        if (dc) dc.style.transform = pi.style.transform;
        paraTick = false;
      };
      window.addEventListener('scroll', function () {
        if (!paraTick) { paraTick = true; requestAnimationFrame(para); }
      }, { passive: true });
      para();
      dither();
    };

    /* Dither veil (fine pointers only). The photo rests as a quiet 1-bit
       ordered dither in ink on paper; the cursor opens a soft, dithered
       window onto the colour photo underneath. Redraws only while the
       window is moving, and only while the portrait is on screen. */
    var dither = function () {
      if (!finePointer || reduce) return;
      var cv = document.createElement('canvas');
      cv.className = 'portrait-dither';
      cv.setAttribute('aria-hidden', 'true');
      portrait.appendChild(cv);
      var ctx = cv.getContext('2d');
      var CELL = 4, gw = 0, gh = 0, lum = null, img = null;
      var B = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
      var ink = [0, 0, 0], paper = [255, 255, 255], darkPaper = false;
      var rgb = function (v) {
        var m = v.trim().match(/^#?([0-9a-f]{6})$/i);
        return m ? [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)] : null;
      };
      var readColors = function () {
        var cs = getComputedStyle(root);
        // Dots in the decorative ink (--ink-3): the veil is a tertiary detail
        ink = rgb(cs.getPropertyValue('--ink-3')) || ink;
        paper = rgb(cs.getPropertyValue('--paper')) || paper;
        darkPaper = (paper[0] + paper[1] + paper[2]) / 3 < 128;
      };
      var sp = { x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0 };
      var raf = 0, visible = false;
      var build = function () {
        var w = portrait.clientWidth, h = portrait.clientHeight;
        if (!w || !h) return;
        gw = Math.ceil(w / CELL); gh = Math.ceil(h / CELL);
        cv.width = gw; cv.height = gh;
        var off = document.createElement('canvas');
        off.width = gw; off.height = gh;
        var o = off.getContext('2d');
        o.drawImage(pi, 0, 0, gw, gh);
        var d = o.getImageData(0, 0, gw, gh).data;
        lum = new Float32Array(gw * gh);
        for (var i = 0; i < gw * gh; i++) {
          lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
        }
        // Stretch this photo's own 5th-95th percentile to 0-1, so any portrait
        // (not just this one) keeps a readable silhouette in two tones
        var sorted = Array.prototype.slice.call(lum).sort(function (a, b) { return a - b; });
        var lo = sorted[Math.floor(sorted.length * 0.05)], hi = sorted[Math.floor(sorted.length * 0.95)];
        var span = Math.max(0.05, hi - lo);
        for (i = 0; i < lum.length; i++) lum[i] = Math.min(1, Math.max(0, (lum[i] - lo) / span));
        img = ctx.createImageData(gw, gh);
        draw();
      };
      var draw = function () {
        if (!lum) return;
        var D = img.data, R = sp.r / CELL, cx = sp.x / CELL, cy = sp.y / CELL;
        for (var y = 0; y < gh; y++) for (var x = 0; x < gw; x++) {
          var i = y * gw + x, o = i * 4, t = B[((y & 7) << 3) | (x & 7)] / 64 + 1 / 128;
          if (R > 0) {
            var dd = Math.hypot(x - cx, y - cy) / R;
            if (dd < 1) {
              var f = 1 - dd; f = f * f * (3 - 2 * f);
              if (f > t) { D[o + 3] = 0; continue; } // open: the photo shows through
            }
          }
          // Dot density follows how much "ink" a pixel carries: shadows on light
          // paper, highlights on dark paper, so dark mode isn't a negative. The
          // curve keeps midtones light and caps the darkest areas at about half
          // ink, so the silhouette reads but the veil stays mostly paper.
          var tone = darkPaper ? lum[i] : 1 - lum[i];
          var c = Math.pow(tone, 1.6) * 0.6 > t ? ink : paper;
          D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
      };
      var tick = function () {
        sp.x += (sp.tx - sp.x) * 0.18; sp.y += (sp.ty - sp.y) * 0.18; sp.r += (sp.tr - sp.r) * 0.14;
        draw();
        var moving = Math.abs(sp.tx - sp.x) > 0.5 || Math.abs(sp.ty - sp.y) > 0.5 || Math.abs(sp.tr - sp.r) > 0.5;
        raf = moving && visible ? requestAnimationFrame(tick) : 0;
      };
      var kick = function () { if (!raf && visible) raf = requestAnimationFrame(tick); };
      portrait.addEventListener('pointermove', function (e) {
        var r = cv.getBoundingClientRect(), k = portrait.clientWidth / r.width; // undo the parallax scale
        sp.tx = (e.clientX - r.left) * k; sp.ty = (e.clientY - r.top) * k;
        if (sp.tr === 0) { sp.x = sp.tx; sp.y = sp.ty; }
        sp.tr = Math.max(90, portrait.clientWidth * 0.32);
        kick();
      });
      portrait.addEventListener('pointerleave', function () { sp.tr = 0; kick(); });
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) kick(); }).observe(portrait);
      new MutationObserver(function () { readColors(); draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { readColors(); draw(); });
      var rT;
      window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(build, 150); });
      readColors();
      build();
      portrait.classList.add('is-dithered');
    };
    if (pi.complete && pi.naturalWidth) ok();
    else {
      pi.addEventListener('load', ok);
      pi.addEventListener('error', function () {
        pi.remove();
        // Visitors never see an empty frame; draft mode keeps it as a reminder
        if (!root.classList.contains('draft')) portrait.parentNode.classList.add('no-photo');
      });
    }
  }

  /* ── Case-study prototype: poster first, live app on demand ────────────
     .cs-proto-frame[data-proto-src] ships a poster image. Small screens get
     a "Tap to try" button; wider screens swap the iframe in once the page is
     idle after load, so a heavy prototype never competes with first paint.
     The frame's size is fixed in CSS, so the swap can't shift layout. */
  each(document.querySelectorAll('.cs-proto-frame[data-proto-src]'), function (frame) {
    var btn = frame.querySelector('.cs-proto-load');
    var small = window.matchMedia('screen and (max-width: 820px)');
    var started = false;
    var load = function (focusAfter) {
      if (started) return;
      started = true;
      if (btn) { btn.textContent = 'Loading…'; btn.setAttribute('aria-busy', 'true'); }
      var f = document.createElement('iframe');
      f.title = frame.getAttribute('data-proto-title') || 'Interactive prototype';
      f.addEventListener('load', function () {
        frame.classList.add('is-live');
        if (focusAfter) f.focus();
      });
      f.src = frame.getAttribute('data-proto-src');
      frame.appendChild(f);
    };
    if (btn) btn.addEventListener('click', function () { load(true); });
    var whenIdle = function () {
      var run = function () { if (!small.matches) load(false); };
      if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 });
      else setTimeout(run, 1200);
    };
    if (small.matches) {
      // Widening past the breakpoint hides the button, so load it for them
      if (small.addEventListener) small.addEventListener('change', function (e) { if (!e.matches) whenIdle(); });
      return;
    }
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle);
  });

  /* ── Footer year ───────────────────────────────────────────────────── */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
