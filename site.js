/* Flat design runtime — shared by index.html and the flat case-study pages.
   Zero dependencies. Every feature guards on its own DOM hooks, so a page
   only gets what its markup asks for. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');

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
     Lerped wheel scrolling on mouse/trackpad devices only. Touch keeps
     native momentum; reduced-motion keeps native everything. Keyboard,
     scrollbar drags and find-in-page re-sync the target instead of
     fighting it. */
  var head = document.querySelector('.site-head');
  var scroller = { target: window.scrollY, current: window.scrollY, running: false };
  var smoothOn = finePointer && !reduce;

  function maxScroll() { return document.documentElement.scrollHeight - window.innerHeight; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function step() {
    scroller.current += (scroller.target - scroller.current) * 0.1;
    if (Math.abs(scroller.target - scroller.current) < 0.5) {
      scroller.current = scroller.target;
      scroller.running = false;
    }
    window.scrollTo(0, scroller.current);
    if (scroller.running) requestAnimationFrame(step);
  }
  function scrollToY(y) {
    scroller.target = clamp(y, 0, maxScroll());
    if (!smoothOn) { window.scrollTo({ top: scroller.target, behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (!scroller.running) {
      scroller.current = window.scrollY;
      scroller.running = true;
      requestAnimationFrame(step);
    }
  }
  function resync() {
    scroller.running = false;
    scroller.target = scroller.current = window.scrollY;
  }

  if (smoothOn) {
    root.classList.add('smooth');
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;              // pinch-zoom
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;      // sideways swipe
      if (e.target.closest && e.target.closest('[data-native-scroll], iframe')) return;
      e.preventDefault();
      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= window.innerHeight;
      if (!scroller.running) scroller.target = window.scrollY;
      scrollToY(scroller.target + dy);
    }, { passive: false });
    window.addEventListener('keydown', resync);
    window.addEventListener('pointerdown', resync);
    window.addEventListener('resize', function () { scroller.target = clamp(scroller.target, 0, maxScroll()); });
  }

  // In-page anchors go through the same scroller and land under the header
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id ? document.getElementById(id) : null;
    if (!el && id !== 'top') return;
    e.preventDefault();
    var offset = head ? head.offsetHeight + 16 : 0;
    var y = el ? el.getBoundingClientRect().top + window.scrollY - offset : 0;
    scrollToY(y);
    if (history.replaceState) history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id);
    if (el) {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    }
  });

  /* ── Header: hairline once scrolled, tuck away on the way down ───────── */
  if (head) {
    var lastY = window.scrollY;
    var ticking = false;
    var onScroll = function () {
      var y = window.scrollY;
      head.classList.toggle('is-scrolled', y > 8);
      var down = y > lastY + 2, up = y < lastY - 2;
      if (down && y > window.innerHeight * 0.6 && !head.contains(document.activeElement)) head.classList.add('is-hidden');
      else if (up || y < 80) head.classList.remove('is-hidden');
      lastY = y;
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    head.addEventListener('focusin', function () { head.classList.remove('is-hidden'); });
    onScroll();
  }

  /* ── Active nav link ───────────────────────────────────────────────── */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
        var link = byId[en.target.id];
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  /* ── Name: letters rise in on load ───────────────────────────────────
     Splits each .line into per-letter spans; the h1 keeps an aria-label so
     screen readers hear the name, not a spelled-out list. */
  var name = document.querySelector('.name');
  if (name) {
    name.setAttribute('aria-label', name.textContent.replace(/\s+/g, ' ').trim());
    var n = 0;
    Array.prototype.forEach.call(name.querySelectorAll('.line'), function (line) {
      line.setAttribute('aria-hidden', 'true');
      var walk = function (node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            c.textContent.split('').forEach(function (ch) {
              if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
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
    var go = function () { requestAnimationFrame(function () { name.classList.add('is-in'); }); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
  }

  /* ── Scroll reveal ─────────────────────────────────────────────────── */
  // data-reveal="2" staggers that element two steps behind its siblings
  var reveals = document.querySelectorAll('[data-reveal]');
  Array.prototype.forEach.call(reveals, function (el) {
    if (el.dataset.reveal) el.style.setProperty('--i', el.dataset.reveal);
  });
  if (reveals.length) {
    if (!('IntersectionObserver' in window) || reduce) {
      Array.prototype.forEach.call(reveals, function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
    }
  }

  /* ── Experience accordion ──────────────────────────────────────────── */
  Array.prototype.forEach.call(document.querySelectorAll('.xp-btn'), function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  });

  /* ── Work list: cursor-following preview (fine pointers only) ──────── */
  var preview = document.getElementById('preview');
  var rows = document.querySelectorAll('.work-row[data-img]');
  if (preview && rows.length && finePointer && !reduce) {
    var pImg = preview.querySelector('img');
    var pos = { x: 0, y: 0, tx: 0, ty: 0, s: 0.6 };
    var active = false, raf = 0;
    var tick = function () {
      pos.x += (pos.tx - pos.x) * 0.14;
      pos.y += (pos.ty - pos.y) * 0.14;
      pos.s += ((active ? 1 : 0.6) - pos.s) * 0.16;
      var w = preview.offsetWidth, h = preview.offsetHeight;
      // Sit right of the cursor; flip left near the edge; stay inside the viewport vertically
      var x = pos.x + 28 + w > window.innerWidth - 16 ? pos.x - 28 - w : pos.x + 28;
      var y = clamp(pos.y - h / 2, 16, window.innerHeight - h - 16);
      var tilt = clamp((pos.tx - pos.x) * 0.04, -6, 6);
      preview.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + tilt + 'deg) scale(' + pos.s + ')';
      var moving = Math.abs(pos.tx - pos.x) > 0.5 || Math.abs(pos.ty - pos.y) > 0.5 || Math.abs((active ? 1 : 0.6) - pos.s) > 0.01;
      raf = (active || moving) ? requestAnimationFrame(tick) : 0;
    };
    // Warm the cache so the first hover isn't blank
    Array.prototype.forEach.call(rows, function (r) { var i = new Image(); i.src = r.dataset.img; });
    Array.prototype.forEach.call(rows, function (r) {
      r.addEventListener('mouseenter', function (e) {
        if (pImg.getAttribute('src') !== r.dataset.img) pImg.src = r.dataset.img;
        preview.style.setProperty('--ratio', r.dataset.ratio || '4 / 3');
        if (!active) { pos.x = pos.tx = e.clientX; pos.y = pos.ty = e.clientY; }
        active = true;
        preview.classList.add('is-on');
        if (!raf) raf = requestAnimationFrame(tick);
      });
      r.addEventListener('mouseleave', function () {
        active = false;
        preview.classList.remove('is-on');
        if (!raf) raf = requestAnimationFrame(tick);
      });
    });
    window.addEventListener('mousemove', function (e) { pos.tx = e.clientX; pos.ty = e.clientY; }, { passive: true });
    window.addEventListener('scroll', function () {
      if (active) { active = false; preview.classList.remove('is-on'); }
    }, { passive: true });
  }

  /* ── Magnetic pull on primary buttons ──────────────────────────────── */
  if (finePointer && !reduce) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-magnetic]'), function (el) {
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

  /* ── Copy email ────────────────────────────────────────────────────── */
  var copyBtns = document.querySelectorAll('[data-copy]');
  var hint = document.getElementById('copyHint');
  Array.prototype.forEach.call(copyBtns, function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function (ok) {
        if (!hint) return;
        hint.innerHTML = ok ? '<b>Copied.</b> Paste it anywhere.' : 'Copy blocked by the browser. Address: <b>' + text + '</b>';
        clearTimeout(btn._t);
        btn._t = setTimeout(function () { hint.textContent = hint.dataset.idle || ''; }, 2600);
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
  if (portrait) {
    var pi = portrait.querySelector('img');
    if (pi) {
      var ok = function () { portrait.classList.add('has-img'); };
      if (pi.complete && pi.naturalWidth) ok();
      else {
        pi.addEventListener('load', ok);
        pi.addEventListener('error', function () { pi.remove(); });
      }
      // Gentle parallax inside the frame
      if (!reduce) {
        var para = function () {
          var r = portrait.getBoundingClientRect();
          var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
          if (pi.isConnected) pi.style.transform = 'scale(1.12) translateY(' + (p * -6) + '%)';
        };
        window.addEventListener('scroll', function () { requestAnimationFrame(para); }, { passive: true });
        para();
      }
    }
  }

  /* ── Footer year ───────────────────────────────────────────────────── */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
