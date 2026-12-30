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
    .map(function (a) { var h = a.getAttribute('href') || ''; return h.charAt(0) === '#' ? doc.querySelector(h) : null; })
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

  /* ---------- Фон: пыль, снег и салюты ---------- */
  var canvas = doc.getElementById('dust');
  var burst = function () {}; // задаётся ниже, когда холст готов
  var snowBoost = function () {};
  if (canvas && canvas.getContext && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = 0, h = 0, dots = [], snow = [], fx = [];
    var snowMul = 1;
    var snowSeason = (function () { var m = new Date().getMonth(); return m === 11 || m === 0; })();
    var palette = ['255,255,255', '255,179,71', '111,227,161', '90,209,230', '127,156,255'];
    var fxColors = ['#ff6b5a', '#ffb347', '#ffe066', '#6fe3a1', '#5ad1e6', '#7f9cff', '#b58cff', '#ffffff'];

    function initSnow() {
      snow = [];
      if (!snowSeason) return;
      var count = Math.min(110, Math.round(w * h / 20000));
      for (var i = 0; i < count; i++) {
        snow.push({
          x: Math.random() * w, y: Math.random() * h,
          r: 0.8 + Math.random() * 2.1,
          vy: 0.25 + Math.random() * 0.6,
          ph: Math.random() * Math.PI * 2,
          sw: 0.4 + Math.random() * 0.7,
          a: 0.28 + Math.random() * 0.42
        });
      }
    }

    burst = function (x, y, opts) {
      opts = opts || {};
      var n = opts.count || 60;
      var cols = opts.colors || fxColors;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = (opts.power || 6) * (0.25 + Math.random() * 0.95);
        fx.push({
          x: x, y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - (opts.lift == null ? 1.2 : opts.lift),
          r: 1.1 + Math.random() * (opts.size || 3),
          c: cols[Math.floor(Math.random() * cols.length)],
          life: 1,
          decay: 0.011 + Math.random() * 0.018
        });
      }
    };
    snowBoost = function () { snowMul = 3; };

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
      initSnow();
    }
    window.addEventListener('resize', resize);
    resize();

    // Курсор: к точкам рядом с ним тянутся тонкие лучи.
    var ptr = { x: -1e4, y: -1e4, on: false };
    window.addEventListener('pointermove', function (ev) {
      ptr.x = ev.clientX; ptr.y = ev.clientY; ptr.on = true;
    }, { passive: true });
    doc.addEventListener('mouseleave', function () { ptr.on = false; });

    var last = 0;
    function frame(ts) {
      window.requestAnimationFrame(frame);
      if (ts - last < 33) return; // ~30 fps: фон неторопливый
      last = ts;
      ctx.clearRect(0, 0, w, h);
      var i, d;
      for (i = 0; i < dots.length; i++) {
        d = dots[i];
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
      if (ptr.on) {
        var R = 170;
        for (i = 0; i < dots.length; i++) {
          d = dots[i];
          var ddx = d.x - ptr.x, ddy = d.y - ptr.y;
          var dist2 = ddx * ddx + ddy * ddy;
          if (dist2 < R * R) {
            var dist = Math.sqrt(dist2);
            var k = 1 - dist / R;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(ptr.x, ptr.y);
            ctx.strokeStyle = 'rgba(160,190,255,' + (k * 0.22).toFixed(3) + ')';
            ctx.lineWidth = 0.6;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r * (1 + k * 0.8), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(' + d.c + ',' + Math.min(1, d.a + k * 0.25).toFixed(3) + ')';
            ctx.fill();
          }
        }
      }
      if (snow.length) {
        snowMul += (1 - snowMul) * 0.006;
        for (i = 0; i < snow.length; i++) {
          d = snow[i];
          d.y += d.vy * snowMul;
          d.x += Math.sin(ts / 1000 * d.sw + d.ph) * 0.3;
          if (d.y > h + 8) { d.y = -8; d.x = Math.random() * w; }
          if (d.x < -8) d.x = w + 8;
          if (d.x > w + 8) d.x = -8;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,' + d.a + ')';
          ctx.fill();
        }
      }
      for (i = fx.length - 1; i >= 0; i--) {
        var p = fx[i];
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.12;
        p.x += p.vx; p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) { fx.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.6 + p.life * 0.6), 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    window.requestAnimationFrame(frame);
  }

  /* ---------- Новогоднее: гирлянда, тост и пасхалки ---------- */
  var toastEl = doc.getElementById('nyToast');
  var toastTimer = null;
  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2800);
  }

  // Гирлянды (hero и подвал): лампочки расставляются вдоль провода
  var garlands = Array.prototype.slice.call(doc.querySelectorAll('.garland'));
  var bulbColors = ['#ff6b5a', '#ffb347', '#ffe066', '#6fe3a1', '#5ad1e6', '#7f9cff', '#b58cff'];
  function buildGarland() {
    garlands.forEach(function (g) {
      var wire = g.querySelector('.garland-wire');
      if (!wire) return;
      Array.prototype.slice.call(g.querySelectorAll('.bulb')).forEach(function (b) { b.remove(); });
      var W = g.clientWidth, H = g.clientHeight;
      if (!W || !H) return;
      var len = wire.getTotalLength();
      var n = Math.max(5, Math.min(26, Math.round(W / 62)));
      for (var i = 0; i < n; i++) {
        var pt = wire.getPointAtLength(len * (i + 0.5) / n);
        var b = doc.createElement('span');
        b.className = 'bulb';
        b.style.left = (pt.x * (W / 1000)).toFixed(1) + 'px';
        b.style.top = (pt.y * H / 62).toFixed(1) + 'px';
        b.style.setProperty('--bc', bulbColors[i % bulbColors.length]);
        b.style.animationDelay = (-i * 0.37).toFixed(2) + 's';
        g.appendChild(b);
      }
    });
  }
  buildGarland();
  window.addEventListener('resize', buildGarland);

  // Пасхалка 1: пять кликов по ромбу-логотипу в шапке
  var brand = doc.querySelector('.nav__brand');
  if (brand) {
    var brandClicks = 0, brandTimer = null;
    brand.addEventListener('click', function (ev) {
      brandClicks++;
      clearTimeout(brandTimer);
      brandTimer = setTimeout(function () { brandClicks = 0; }, 2600);
      if (brandClicks >= 5) {
        brandClicks = 0;
        var svg = brand.querySelector('svg');
        if (svg) {
          svg.classList.remove('is-spin'); void svg.offsetWidth; svg.classList.add('is-spin');
          var r = svg.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, { count: 70, power: 6.5, lift: 0.4, size: 2.6 });
        }
        showToast('С Новым годом! 🎄');
        ev.preventDefault();
      }
    });
  }

  // Пасхалка 2: клик по большому «100%»
  var zeroEl = doc.querySelector('.inside__zero .zero');
  if (zeroEl) {
    zeroEl.addEventListener('click', function () {
      var r = zeroEl.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, { count: 90, power: 8, size: 3.4 });
      zeroEl.classList.remove('is-pop'); void zeroEl.offsetWidth; zeroEl.classList.add('is-pop');
      showToast('100% новогоднего настроения ❄');
    });
  }

  // Пасхалка 3: набрать «2027» на клавиатуре — салют и метель
  var seq = '', seqTimer = null;
  doc.addEventListener('keydown', function (ev) {
    if (!ev.key || ev.key.length !== 1 || ev.key < '0' || ev.key > '9') return;
    var tag = (ev.target && ev.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    seq = (seq + ev.key).slice(-4);
    clearTimeout(seqTimer);
    seqTimer = setTimeout(function () { seq = ''; }, 1600);
    if (seq === '2027') {
      seq = '';
      snowBoost();
      showToast('С Новым годом! 🎆');
      for (var i = 0; i < 7; i++) {
        (function (k) {
          setTimeout(function () {
            burst(window.innerWidth * (0.12 + Math.random() * 0.76), window.innerHeight * (0.12 + Math.random() * 0.45),
              { count: 80, power: 7.5, size: 3.2, lift: 1.4 });
          }, k * 260);
        })(i);
      }
    }
  });

  // Клик по снежинке «С Новым годом!» в шапке hero
  var nyTag = doc.querySelector('.eyebrow__ny');
  if (nyTag) {
    nyTag.addEventListener('click', function () {
      snowBoost();
      var r = nyTag.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, { count: 36, power: 4.5, lift: 0.6, size: 2.2, colors: ['#ffffff', '#5ad1e6', '#7f9cff', '#b58cff'] });
      showToast('❄ С Новым годом!');
    });
  }

  // Отсчёт до релиза: 1 января 2027, 12:00 МСК
  var cdClock = doc.getElementById('countdown');
  if (cdClock) {
    var cdTarget = Date.parse('2027-01-01T12:00:00+03:00');
    var cdBox = cdClock.closest('.countdown__inner') || cdClock.parentNode;
    var cdTitle = doc.getElementById('cdTitle');
    var cdNote = doc.getElementById('cdNote');
    var cdTimer = null;
    var cdPlural = function (n, one, few, many) {
      var m10 = n % 10, m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return one;
      if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
      return many;
    };
    var cdPad = function (n) { return (n < 10 ? '0' : '') + n; };
    var cdTick = function () {
      var ms = cdTarget - Date.now();
      if (ms <= 0) {
        cdBox.classList.add('is-done');
        if (cdTitle) cdTitle.textContent = 'Релиз вышел!';
        if (cdNote) cdNote.innerHTML = 'Релиз уже на сайте – <a href="/download">скачать</a>.';
        if (cdTimer) clearInterval(cdTimer);
        return;
      }
      var s = Math.floor(ms / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      doc.getElementById('cdDays').textContent = String(d);
      doc.getElementById('cdDaysWord').textContent = cdPlural(d, 'день', 'дня', 'дней');
      doc.getElementById('cdHours').textContent = cdPad(h);
      doc.getElementById('cdHoursWord').textContent = cdPlural(h, 'час', 'часа', 'часов');
      doc.getElementById('cdMinutes').textContent = cdPad(m);
      doc.getElementById('cdMinutesWord').textContent = cdPlural(m, 'минута', 'минуты', 'минут');
      doc.getElementById('cdSeconds').textContent = cdPad(s);
      doc.getElementById('cdSecondsWord').textContent = cdPlural(s, 'секунда', 'секунды', 'секунд');
    };
    cdTick();
    cdTimer = setInterval(cdTick, 1000);
  }

  // Цель Метрики «download»: клик по кнопке скачивания архива
  doc.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="releases/download/"]') : null;
    if (!a) return;
    if (typeof window.ym === 'function') {
      window.ym(116142527, 'reachGoal', 'download');
    }
  });

  /* ---------- Интерактив: блик за курсором, магнитные кнопки, рябь, наклон карточек ---------- */
  if (!reduceMotion) {
    // Мягкий блик, который следует за курсором по всей странице.
    var cursorGlow = doc.createElement('div');
    cursorGlow.className = 'cursor-glow';
    cursorGlow.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(cursorGlow);
    var glowRaf = null, glowPos = null;
    window.addEventListener('pointermove', function (ev) {
      if (ev.pointerType === 'touch') return;
      glowPos = { x: ev.clientX, y: ev.clientY };
      if (!glowRaf) {
        glowRaf = window.requestAnimationFrame(function () {
          glowRaf = null;
          if (!glowPos) return;
          cursorGlow.style.transform = 'translate3d(' + (glowPos.x - 300) + 'px,' + (glowPos.y - 300) + 'px,0)';
          cursorGlow.classList.add('is-on');
        });
      }
    }, { passive: true });

    // Магнитные кнопки: чуть тянутся к курсору (свойство translate не спорит с hover-трансформом).
    doc.querySelectorAll('.btn').forEach(function (btn) {
      btn.addEventListener('pointermove', function (ev) {
        var r = btn.getBoundingClientRect();
        var dx = (ev.clientX - (r.left + r.width / 2)) / (r.width / 2);
        var dy = (ev.clientY - (r.top + r.height / 2)) / (r.height / 2);
        btn.style.translate = (dx * 4).toFixed(1) + 'px ' + (dy * 3).toFixed(1) + 'px';
      });
      btn.addEventListener('pointerleave', function () { btn.style.translate = ''; });
    });

    // Рябь по нажатию на кнопку.
    doc.addEventListener('pointerdown', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.btn') : null;
      if (!btn) return;
      var r = btn.getBoundingClientRect();
      var size = Math.max(r.width, r.height) * 1.5;
      var ripple = doc.createElement('i');
      ripple.className = 'ripple';
      ripple.style.left = (ev.clientX - r.left) + 'px';
      ripple.style.top = (ev.clientY - r.top) + 'px';
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      btn.appendChild(ripple);
      setTimeout(function () { if (ripple.parentNode) ripple.parentNode.removeChild(ripple); }, 650);
    });

    // Параллакс фоновой призмы в hero за курсором.
    var prismArt = doc.querySelector('.prism-art');
    if (prismArt) {
      var pRaf = null, pPos = null;
      window.addEventListener('pointermove', function (ev) {
        if (ev.pointerType === 'touch') return;
        pPos = { x: ev.clientX / window.innerWidth - 0.5, y: ev.clientY / window.innerHeight - 0.5 };
        if (!pRaf) {
          pRaf = window.requestAnimationFrame(function () {
            pRaf = null;
            if (!pPos) return;
            prismArt.style.transform = 'translate3d(' + (pPos.x * -26).toFixed(1) + 'px,' + (pPos.y * -16).toFixed(1) + 'px,0)';
          });
        }
      }, { passive: true });
    }

    // Лёгкий 3D-наклон карточек «Возможностей» (вместе с подъёмом при наведении).
    doc.querySelectorAll('.card').forEach(function (card) {
      var cRaf = null, cPend = null;
      card.addEventListener('pointermove', function (ev) {
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;
        var y = (ev.clientY - r.top) / r.height - 0.5;
        cPend = { x: Math.max(-1, Math.min(1, x * 2)), y: Math.max(-1, Math.min(1, y * 2)) };
        if (!cRaf) {
          cRaf = window.requestAnimationFrame(function () {
            cRaf = null;
            if (!cPend) return;
            card.style.transform = 'translateY(-3px) rotateX(' + (cPend.y * -2).toFixed(2) + 'deg) rotateY(' + (cPend.x * 2).toFixed(2) + 'deg)';
          });
        }
      });
      card.addEventListener('pointerleave', function () { cPend = null; card.style.transform = ''; });
    });

    // «Пять режимов»: по очереди подсвечиваем строку; наведение на карточку останавливает.
    var modeRows = Array.prototype.slice.call(doc.querySelectorAll('.modes li'));
    if (modeRows.length > 1) {
      var modeIdx = 0, modeTimer = null;
      var hotMode = function () {
        modeRows.forEach(function (li, i) { li.classList.toggle('is-hot', i === modeIdx); });
        modeIdx = (modeIdx + 1) % modeRows.length;
      };
      hotMode();
      modeTimer = setInterval(function () { if (!doc.hidden) hotMode(); }, 2600);
      var modesCard = modeRows[0].closest('.card');
      if (modesCard) {
        modesCard.addEventListener('mouseenter', function () { if (modeTimer) { clearInterval(modeTimer); modeTimer = null; } });
        modesCard.addEventListener('mouseleave', function () { if (!modeTimer) modeTimer = setInterval(hotMode, 2600); });
      }
    }
  }

  window.__prismSiteReady = true;
})();

