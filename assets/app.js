/* Prism Agent – сайт-презентация: движение, галерея, мелочи интерфейса. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document;
  var root = doc.documentElement;

  /* ---------- Прелоадер ---------- */
  function hidePreloader() {
    doc.body.classList.remove('is-loading');
  }
  var started = Date.now();
  function finishPreload() {
    var left = Math.max(0, 650 - (Date.now() - started));
    setTimeout(hidePreloader, left);
  }
  if (doc.readyState === 'complete') finishPreload();
  else window.addEventListener('load', finishPreload);
  setTimeout(hidePreloader, 2800); // страховка: не держим экран дольше

  /* ---------- Прогресс скролла, шапка, кнопка «наверх» ---------- */
  var progress = doc.getElementById('scrollProgress');
  var nav = doc.getElementById('nav');
  var toTop = doc.getElementById('toTop');

  function onScroll() {
    var top = window.scrollY || root.scrollTop;
    var docH = root.scrollHeight - window.innerHeight;
    var p = docH > 0 ? Math.min(1, top / docH) : 0;
    if (progress) progress.style.width = (p * 100).toFixed(2) + '%';
    if (nav) nav.classList.toggle('scrolled', top > 12);
    if (toTop) toTop.classList.toggle('is-visible', top > 640);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Появление блоков ---------- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Активный пункт меню ---------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav__links a'));
  var sections = navLinks
    .map(function (a) { return doc.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  function markCurrentSection() {
    if (!navLinks.length) return;
    var line = (window.scrollY || root.scrollTop) + window.innerHeight * 0.35;
    var currentId = null;
    sections.forEach(function (s) { if (s.offsetTop <= line) currentId = s.id; });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-current', currentId !== null && a.getAttribute('href') === '#' + currentId);
    });
  }
  window.addEventListener('scroll', markCurrentSection, { passive: true });
  markCurrentSection();

  /* ---------- Счётчики ---------- */
  var counters = Array.prototype.slice.call(doc.querySelectorAll('[data-count]'));
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion || target === 0) { el.textContent = String(target) + suffix; return; }
    var t0 = null, dur = 900;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(target * eased)) + suffix;
      if (k < 1) window.requestAnimationFrame(step);
      else el.textContent = String(target) + suffix;
    }
    window.requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- 3D-наклон карточек ---------- */
  function attachTilt(el, maxDeg) {
    if (reduceMotion || !el) return;
    var target = el.querySelector('.shot-frame') || el.querySelector('.gallery__frame') || el;
    var raf = null, pending = null;
    function apply() {
      raf = null;
      if (!pending) return;
      var deg = maxDeg || 6;
      target.style.transform =
        'rotateX(' + (pending.y * -deg).toFixed(2) + 'deg) rotateY(' + (pending.x * deg).toFixed(2) + 'deg)';
    }
    el.addEventListener('pointermove', function (ev) {
      var r = el.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width - 0.5;
      var y = (ev.clientY - r.top) / r.height - 0.5;
      pending = { x: Math.max(-1, Math.min(1, x * 2)), y: Math.max(-1, Math.min(1, y * 2)) };
      if (!raf) raf = window.requestAnimationFrame(apply);
    });
    el.addEventListener('pointerleave', function () {
      pending = null;
      target.style.transform = '';
    });
  }
  attachTilt(doc.getElementById('heroShot'), 5);
  var galleryFrame = doc.querySelector('.gallery__frame');
  if (galleryFrame && galleryFrame.parentElement !== null) attachTilt(galleryFrame, 2.2);

  /* ---------- Свечение под курсором на карточках ---------- */
  if (!reduceMotion) {
    doc.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (ev) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((ev.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        card.style.setProperty('--my', ((ev.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    });
  }

  /* ---------- Бегущая строка провайдеров ---------- */
  var track = doc.getElementById('marqueeTrack');
  if (track) {
    // Удваиваем содержимое: лента сдвигается на -50% и стыкуется без разрыва.
    track.innerHTML += track.innerHTML;
  }

  /* ---------- Галерея экранов ---------- */
  var galleryImage = doc.getElementById('galleryImage');
  var galleryName = doc.getElementById('galleryName');
  var galleryNum = doc.getElementById('galleryNum');
  var thumbs = Array.prototype.slice.call(doc.querySelectorAll('.thumb'));
  var galleryState = { index: 0, timer: null, busy: false };

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function showSlide(index, animate) {
    if (!galleryImage || !thumbs.length) return;
    var total = thumbs.length;
    var next = ((index % total) + total) % total;
    if (next === galleryState.index && animate !== false) return;
    var thumb = thumbs[next];
    var src = thumb.getAttribute('data-src');
    var name = thumb.getAttribute('data-name') || '';

    function swap() {
      galleryImage.src = src;
      galleryImage.alt = 'Prism Agent – ' + name;
      if (galleryImage.nextElementSibling) galleryImage.style.aspectRatio = '';
      if (galleryName) galleryName.textContent = name;
      if (galleryNum) galleryNum.textContent = pad(next + 1);
      galleryImage.classList.remove('is-switching');
    }

    if (animate === false || reduceMotion) {
      swap();
    } else {
      galleryImage.classList.add('is-switching');
      setTimeout(swap, 180);
    }

    thumbs.forEach(function (t, i) {
      t.classList.toggle('is-active', i === next);
      t.setAttribute('aria-selected', i === next ? 'true' : 'false');
    });
    galleryState.index = next;
  }

  function step(delta) { showSlide(galleryState.index + delta, true); }
  function startAuto() {
    if (reduceMotion) return;
    stopAuto();
    galleryState.timer = setInterval(function () {
      if (!doc.hidden) step(1);
    }, 5200);
  }
  function stopAuto() {
    if (galleryState.timer) { clearInterval(galleryState.timer); galleryState.timer = null; }
  }

  thumbs.forEach(function (t, i) {
    t.addEventListener('click', function () {
      showSlide(i, true);
      startAuto();
    });
  });
  var prev = doc.getElementById('galleryPrev');
  var next = doc.getElementById('galleryNext');
  if (prev) prev.addEventListener('click', function () { step(-1); startAuto(); });
  if (next) next.addEventListener('click', function () { step(1); startAuto(); });

  var gallery = doc.getElementById('gallery');
  if (gallery) {
    gallery.addEventListener('mouseenter', stopAuto);
    gallery.addEventListener('mouseleave', startAuto);
    gallery.addEventListener('focusin', stopAuto);
    gallery.addEventListener('focusout', startAuto);
  }
  doc.addEventListener('keydown', function (ev) {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    var tag = (ev.target && ev.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    step(ev.key === 'ArrowRight' ? 1 : -1);
  });
  startAuto();

  /* ---------- Кнопка «Скопировать» у команд ---------- */
  doc.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var block = btn.closest('.codeblock');
      var codeEl = block ? block.querySelector('code') : null;
      var text = codeEl ? codeEl.textContent : '';
      function done(ok) {
        btn.textContent = ok ? 'Скопировано' : 'Не удалось';
        setTimeout(function () { btn.textContent = 'Скопировать'; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = doc.createElement('textarea');
        ta.value = text;
        doc.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
        doc.body.removeChild(ta);
        done(ok);
      }
    });
  });

  /* ---------- Пыль на фоне ---------- */
  var canvas = doc.getElementById('dust');
  if (canvas && canvas.getContext && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = 0, h = 0, dots = [];
    var palette = ['255,255,255', '255,179,71', '111,227,161', '90,209,230', '127,156,255'];

    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(90, Math.round(w * h / 22000));
      dots = [];
      for (var i = 0; i < count; i++) {
        dots.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.6 + Math.random() * 1.6,
          a: 0.05 + Math.random() * 0.16,
          vx: (Math.random() - 0.5) * 0.12,
          vy: (Math.random() - 0.5) * 0.12,
          c: palette[Math.floor(Math.random() * palette.length)]
        });
      }
    }
    window.addEventListener('resize', resize);
    resize();

    var last = 0;
    function frame(ts) {
      window.requestAnimationFrame(frame);
      if (ts - last < 33) return; // ~30 fps: фон неторопливый
      last = ts;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.x += d.vx; d.y += d.vy;
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10;
        if (d.y > h + 10) d.y = -10;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + d.c + ',' + d.a + ')';
        ctx.fill();
      }
    }
    if (!doc.hidden) window.requestAnimationFrame(frame);
  }
  window.__prismSiteReady = true;
})();

