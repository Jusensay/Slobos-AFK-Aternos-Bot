/* دبیرستان سمپاد شهید بهشتی بهشهر — interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------- intro */
  function initIntro() {
    var intro = $('[data-intro]');
    var ready = function () { document.body.classList.add('is-ready'); };
    if (!intro) { ready(); return; }
    var key = 'sampad-intro-seen';
    var seen = false;
    try { seen = sessionStorage.getItem(key) === '1'; } catch (e) { seen = false; }
    if (seen || reduceMotion) {
      intro.remove();
      ready();
      return;
    }
    var done = false;
    var finish = function () {
      if (done) return;
      done = true;
      try { sessionStorage.setItem(key, '1'); } catch (e) {}
      intro.classList.add('is-done');
      setTimeout(function () { intro.remove(); }, 700);
    };
    setTimeout(finish, 1750);
    var skip = $('[data-intro-skip]', intro);
    if (skip) skip.addEventListener('click', finish);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') finish();
    });
    window.setTimeout(ready, 900);
  }

  /* ------------------------------------------------------------ header */
  function initHeader() {
    var header = $('[data-header]');
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle('is-solid', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var progress = $('[data-scroll-progress]');
    if (progress) {
      var updateProgress = function () {
        var height = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = height > 0 ? Math.min(1, window.scrollY / height) : 0;
        progress.style.transform = 'scaleX(' + ratio + ')';
      };
      updateProgress();
      window.addEventListener('scroll', updateProgress, { passive: true });
      window.addEventListener('resize', updateProgress);
    }

    var top = $('[data-back-to-top]');
    if (top) {
      window.addEventListener('scroll', function () {
        top.classList.toggle('is-visible', window.scrollY > 700);
      }, { passive: true });
      top.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }
  }

  /* ------------------------------------------------------- mobile menu */
  function initMobileMenu() {
    var menu = $('[data-mobile-menu]');
    var openBtn = $('[data-menu-open]');
    if (!menu || !openBtn) return;
    var closeBtn = $('[data-menu-close]', menu);
    var open = function () {
      menu.hidden = false;
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };
    var close = function () {
      menu.hidden = true;
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ------------------------------------------------------------- theme */
  function initTheme() {
    var btn = $('[data-theme-toggle]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var root = document.documentElement;
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.style.transition = 'filter .28s ease';
      root.style.filter = 'blur(6px)';
      window.setTimeout(function () {
        root.setAttribute('data-theme', next);
        root.style.filter = '';
        try { localStorage.setItem('sampad-theme', next); } catch (e) {}
      }, 180);
    });
  }

  /* ------------------------------------------------------------ reveal */
  function initReveal() {
    var items = $$('[data-reveal]');
    if (!items.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------------------------- counters */
  function initCounters() {
    var counters = $$('[data-counter]');
    if (!counters.length) return;
    var fa = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[Number(d)]; }); };
    var run = function (el) {
      var target = Number(el.getAttribute('data-counter')) || 0;
      if (reduceMotion) return;
      var start = performance.now();
      var suffix = el.textContent.replace(/[۰-۹0-9,]/g, '');
      var tick = function (now) {
        var p = Math.min(1, (now - start) / 1200);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fa(Math.round(target * eased)) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* --------------------------------------------------------- hero motion */
  function initHero() {
    var hero = $('[data-hero]');
    if (!hero) return;
    if (reduceMotion) return;
    var stage = $('[data-hero-stage]', hero);
    if (!stage) return;
    var target = { x: 0, y: 0 };
    var current = { x: 0, y: 0 };
    var scrollY = 0;
    var raf = null;

    var loop = function () {
      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;
      stage.style.setProperty('--mx', current.x.toFixed(3));
      stage.style.setProperty('--my', current.y.toFixed(3));
      stage.style.transform =
        'rotateY(' + (current.x * 2.2).toFixed(2) + 'deg) rotateX(' + (-current.y * 1.4).toFixed(2) +
        'deg) scale(1.04) translateY(' + Math.min(scrollY * 0.08, 40).toFixed(1) + 'px)';
      if (Math.abs(target.x - current.x) > 0.001 || Math.abs(target.y - current.y) > 0.001) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    };

    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      target.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    hero.addEventListener('mouseleave', function () {
      target.x = 0; target.y = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    window.addEventListener('scroll', function () { scrollY = window.scrollY; }, { passive: true });
  }

  /* --------------------------------------------------------- hero slides */
  function initHeroSlides() {
    var dots = $$('.hero__dot');
    var photo = $('.hero__photo');
    if (dots.length < 2 || !photo) return;
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var image = dot.getAttribute('data-image');
        if (!image) return;
        dots.forEach(function (d) { d.classList.remove('is-active'); });
        dot.classList.add('is-active');
        photo.style.transition = 'opacity .45s ease';
        photo.style.opacity = '0';
        setTimeout(function () {
          photo.style.backgroundImage = 'url("' + image + '")';
          photo.style.opacity = '';
        }, 240);
      });
    });
  }

  /* --------------------------------------------------------------- tilt */
  function initTilt() {
    if (reduceMotion || window.matchMedia('(hover: none)').matches) return;
    $$('[data-tilt]').forEach(function (card) {
      var inner = card.querySelector('a, .staff-card, .facility-card') || card;
      var rect = null;
      card.addEventListener('mouseenter', function () { rect = card.getBoundingClientRect(); });
      card.addEventListener('mousemove', function (e) {
        if (!rect) rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        inner.style.setProperty('--ry', (px * 5).toFixed(2) + 'deg');
        inner.style.setProperty('--rx', (-py * 5).toFixed(2) + 'deg');
        inner.style.setProperty('--ty', '-4px');
      });
      card.addEventListener('mouseleave', function () {
        inner.style.setProperty('--ry', '0deg');
        inner.style.setProperty('--rx', '0deg');
        inner.style.setProperty('--ty', '0px');
        rect = null;
      });
    });
  }

  /* ----------------------------------------------------------- magnetic */
  function initMagnetic() {
    if (reduceMotion || window.matchMedia('(hover: none)').matches) return;
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = (e.clientX - rect.left - rect.width / 2) * 0.14;
        var y = (e.clientY - rect.top - rect.height / 2) * 0.24;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y - 2).toFixed(1) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------- search */
  function initSearch() {
    var overlay = $('[data-search-overlay]');
    if (!overlay) return;
    var input = $('[data-search-input]', overlay);
    var results = $('[data-search-results]', overlay);
    var openers = $$('[data-search-open]');
    var closers = $$('[data-search-close]', overlay);
    var timer = null;
    var activeIndex = -1;

    var open = function () {
      overlay.hidden = false;
      document.body.style.overflow = 'hidden';
      setTimeout(function () { input.focus(); }, 60);
    };
    var close = function () {
      overlay.hidden = true;
      document.body.style.overflow = '';
    };
    openers.forEach(function (b) { b.addEventListener('click', open); });
    closers.forEach(function (b) { b.addEventListener('click', close); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !overlay.hidden) close();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    });

    var safe = function (value) {
      return String(value == null ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var render = function (items, q) {
      activeIndex = -1;
      if (!q) { results.innerHTML = '<p class="search-results__empty">برای جستجو تایپ کنید…</p>'; return; }
      if (!items.length) {
        results.innerHTML = '<p class="search-results__empty">نتیجه‌ای برای «' + safe(q) + '» یافت نشد.</p>';
        return;
      }
      var groups = {};
      items.forEach(function (item) { (groups[item.group] = groups[item.group] || []).push(item); });
      var html = '';
      Object.keys(groups).forEach(function (group) {
        html += '<p class="search-results__group">' + safe(group) + '</p>';
        groups[group].forEach(function (item) {
          html += '<a href="' + safe(item.url) + '"><span class="search-results__title">' + safe(item.title) +
            '</span><span class="search-results__text">' + safe(item.text || '') + '</span></a>';
        });
      });
      results.innerHTML = html;
    };

    input.addEventListener('input', function () {
      var q = input.value.trim();
      clearTimeout(timer);
      if (!q) { render([], ''); return; }
      timer = setTimeout(function () {
        fetch('/api/search?q=' + encodeURIComponent(q))
          .then(function (r) { return r.json(); })
          .then(function (data) { render(data.results || [], q); })
          .catch(function () { results.innerHTML = '<p class="search-results__empty">جستجو در دسترس نیست.</p>'; });
      }, 220);
    });

    input.addEventListener('keydown', function (e) {
      var links = $$('a', results);
      if (!links.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = e.key === 'ArrowDown'
          ? (activeIndex + 1) % links.length
          : (activeIndex - 1 + links.length) % links.length;
        links.forEach(function (l, i) { l.classList.toggle('is-active', i === activeIndex); });
        links[activeIndex].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter' && activeIndex >= 0) {
        e.preventDefault();
        window.location.href = links[activeIndex].getAttribute('href');
      }
    });
  }

  /* ----------------------------------------------------------- lightbox */
  function initLightbox() {
    var modal = $('[data-lightbox-modal]');
    if (!modal) return;
    var img = $('[data-lightbox-img]', modal);
    var caption = $('[data-lightbox-caption]', modal);
    var items = $$('[data-lightbox-open]');
    var index = 0;
    var show = function (i) {
      if (!items.length) return;
      index = (i + items.length) % items.length;
      var item = items[index];
      img.src = item.getAttribute('data-lightbox-open');
      img.alt = item.getAttribute('data-lightbox-caption') || '';
      caption.textContent = item.getAttribute('data-lightbox-caption') || '';
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    };
    var close = function () {
      modal.hidden = true;
      document.body.style.overflow = '';
    };
    items.forEach(function (item, i) {
      item.addEventListener('click', function () { show(i); });
    });
    $('[data-lightbox-close]', modal).addEventListener('click', close);
    $('[data-lightbox-prev]', modal).addEventListener('click', function () { show(index - 1); });
    $('[data-lightbox-next]', modal).addEventListener('click', function () { show(index + 1); });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(index - 1);
      if (e.key === 'ArrowLeft') show(index + 1);
    });
  }

  /* --------------------------------------------------------------- tour */
  function initTour() {
    var rail = $('[data-tour-rail]');
    if (!rail) return;
    var step = function (dir) {
      var item = $('[data-tour-item]', rail);
      var width = item ? item.getBoundingClientRect().width + 20 : 320;
      rail.scrollBy({ left: dir * width, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    var prev = $('[data-tour-prev]');
    var next = $('[data-tour-next]');
    if (prev) prev.addEventListener('click', function () { step(1); });
    if (next) next.addEventListener('click', function () { step(-1); });
  }

  /* ------------------------------------------------------------ filters */
  function initFilters() {
    $$('[data-filter-group]').forEach(function (bar) {
      var target = bar.getAttribute('data-filter-group');
      var list = $('[data-filter-list="' + target + '"]');
      if (!list) return;
      bar.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-filter]');
        if (!chip) return;
        $$('.chip', bar).forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        var value = chip.getAttribute('data-filter');
        $$('[data-cat]', list).forEach(function (item) {
          var match = value === 'all' || item.getAttribute('data-cat') === value;
          item.style.display = match ? '' : 'none';
        });
      });
    });

    var panel = $('[data-resource-filters]');
    var rows = $('[data-resource-list]');
    if (panel && rows) {
      var searchInput = $('[data-filter-search]', panel);
      var selects = $$('[data-filter-select]', panel);
      var empty = $('[data-resource-empty]');
      var apply = function () {
        var visible = 0;
        $$('.resource-row', rows).forEach(function (row) {
          var ok = selects.every(function (sel) {
            var key = sel.getAttribute('data-filter-select');
            var value = sel.value;
            return value === 'all' || row.getAttribute('data-' + key) === value;
          });
          if (ok && searchInput && searchInput.value.trim()) {
            ok = row.textContent.indexOf(searchInput.value.trim()) !== -1;
          }
          row.style.display = ok ? '' : 'none';
          if (ok) visible += 1;
        });
        if (empty) empty.hidden = visible !== 0;
      };
      selects.forEach(function (sel) { sel.addEventListener('change', apply); });
      if (searchInput) searchInput.addEventListener('input', apply);
    }
  }

  /* -------------------------------------------------------- contact form */
  function initContactForms() {
    $$('[data-contact-form]').forEach(function (form) {
      var status = $('[data-form-status]', form);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {};
        new FormData(form).forEach(function (value, key) { data[key] = value; });
        var submit = form.querySelector('button[type="submit"]');
        if (submit) submit.disabled = true;
        if (status) { status.textContent = 'در حال ارسال…'; status.className = 'form-status'; }
        fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
          .then(function (r) { return r.json().then(function (body) { return { ok: r.ok, body: body }; }); })
          .then(function (res) {
            if (res.ok) {
              if (status) { status.textContent = res.body.message || 'پیام شما ثبت شد.'; status.className = 'form-status is-ok'; }
              form.reset();
            } else {
              if (status) { status.textContent = res.body.error || 'ارسال پیام انجام نشد.'; status.className = 'form-status is-error'; }
            }
          })
          .catch(function () {
            if (status) { status.textContent = 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.'; status.className = 'form-status is-error'; }
          })
          .finally(function () { if (submit) submit.disabled = false; });
      });
    });
  }

  /* --------------------------------------------------------- copy/share */
  function initCopy() {
    $$('[data-copy-link]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var url = window.location.origin + btn.getAttribute('data-copy-link');
        var done = function () {
          var old = btn.getAttribute('aria-label');
          btn.setAttribute('aria-label', 'نشانی کپی شد');
          setTimeout(function () { btn.setAttribute('aria-label', old); }, 1600);
        };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done).catch(function () {});
      });
    });
  }

  /* ------------------------------------------------------- page curtain */
  function initPageVeil() {
    var veil = $('[data-page-veil]');
    if (!veil || reduceMotion) return;
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link) return;
      var href = link.getAttribute('href');
      if (!href || link.target === '_blank' || link.hasAttribute('download')) return;
      if (href.charAt(0) !== '/' || href.indexOf('#') === 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      veil.classList.add('is-active');
      setTimeout(function () { window.location.href = href; }, 220);
    });
    window.addEventListener('pageshow', function () { veil.classList.remove('is-active'); });
  }

  /* ---------------------------------------------------------------- boot */
  document.addEventListener('DOMContentLoaded', function () {
    initIntro();
    initHeader();
    initMobileMenu();
    initTheme();
    initReveal();
    initCounters();
    initHero();
    initHeroSlides();
    initTilt();
    initMagnetic();
    initSearch();
    initLightbox();
    initTour();
    initFilters();
    initContactForms();
    initCopy();
    initPageVeil();
    if (!document.body.classList.contains('is-ready')) document.body.classList.add('is-ready');
  });
})();
