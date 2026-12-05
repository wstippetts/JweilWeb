(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  doc.classList.add('js');

  /* Header: shrink on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('is-open', open);
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }

  /* Submenus: disclosure buttons next to the Products and Who We Serve links */
  var subItems = Array.prototype.slice.call(document.querySelectorAll('.has-sub'));
  function setSub(li, open) {
    var btn = li.querySelector('.sub-toggle');
    li.classList.toggle('is-open', open);
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeSubs(except) {
    subItems.forEach(function (li) { if (li !== except) setSub(li, false); });
  }
  subItems.forEach(function (li) {
    var btn = li.querySelector('.sub-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = !li.classList.contains('is-open');
      closeSubs(li);
      setSub(li, open);
    });
    li.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !li.contains(e.relatedTarget)) setSub(li, false);
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-sub')) closeSubs(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openLi = document.querySelector('.has-sub.is-open');
    if (openLi) {
      var focusInside = openLi.contains(document.activeElement);
      setSub(openLi, false);
      if (focusInside) openLi.querySelector('.sub-toggle').focus();
      return;
    }
    if (toggle && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  /* Reveals, count-up */
  var counters = document.querySelectorAll('[data-count-to]');
  function runCount(el) {
    var to = parseInt(el.getAttribute('data-count-to'), 10);
    var from = parseInt(el.getAttribute('data-count-from') || '0', 10);
    var start = null, dur = 1400;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduce && hasIO) {
    doc.classList.add('js-reveal');
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          revealer.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) { revealer.observe(el); });

    var counted = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); counted.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(counters, function (el) {
      el.textContent = el.getAttribute('data-count-from') || '0';
      counted.observe(el);
    });
  }

  /* Subtle hero parallax and route drawing */
  var heroImg = document.querySelector('.hero-img');
  var mapEl = document.querySelector('.map');
  if (!reduce && (heroImg || mapEl)) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight;
      if (heroImg && y < vh * 1.2) heroImg.parentNode.style.setProperty('--py', Math.min(60, Math.round(y * 0.1)) + 'px');
      if (mapEl) {
        var r = mapEl.getBoundingClientRect();
        var p = (vh * 0.85 - r.top) / (vh * 0.6);
        mapEl.style.setProperty('--route-p', Math.max(0, Math.min(1, p)).toFixed(3));
      }
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Item list filter (progressive enhancement; the markup is hidden without JS) */
  Array.prototype.forEach.call(document.querySelectorAll('.item-list'), function (list) {
    var input = list.querySelector('.item-filter-input');
    if (!input) return;
    var statusEl = list.querySelector('.item-filter-status');
    var clearBtn = list.querySelector('.item-filter-clear');
    var groups = Array.prototype.slice.call(list.querySelectorAll('.item-group'));
    var rows = Array.prototype.slice.call(list.querySelectorAll('.item-group tbody tr'));
    var wasOpen = groups.map(function (g) { return g.open; });
    var filtering = false;
    function apply() {
      var q = input.value.trim().toLowerCase();
      var terms = q ? q.split(/\s+/) : [];
      var shown = 0;
      if (terms.length && !filtering) { wasOpen = groups.map(function (g) { return g.open; }); }
      filtering = terms.length > 0;
      rows.forEach(function (r) {
        var txt = r.textContent.toLowerCase();
        var ok = terms.every(function (t) { return txt.indexOf(t) !== -1; });
        r.hidden = !ok;
        if (ok) shown++;
      });
      groups.forEach(function (g, i) {
        var any = g.querySelector('tbody tr:not([hidden])');
        g.hidden = !any;
        if (filtering) g.open = !!any; else g.open = wasOpen[i];
      });
      if (clearBtn) clearBtn.hidden = !terms.length;
      if (statusEl) statusEl.textContent = terms.length ? (shown + ' of ' + rows.length + ' items shown') : '';
    }
    input.addEventListener('input', apply);
    if (clearBtn) clearBtn.addEventListener('click', function () { input.value = ''; apply(); input.focus(); });
  });

  /* Print: open every accordion so the whole list prints */
  window.addEventListener('beforeprint', function () {
    Array.prototype.forEach.call(document.querySelectorAll('details'), function (d) { d.open = true; });
  });

  /* Contact form (lives on /become-a-customer/; URLs come from data attributes so relative paths work at any depth) */
  var form = document.getElementById('contact-form');
  if (!form) return;
  var banner = document.getElementById('form-error');
  var status = document.getElementById('form-status');
  var tsField = form.elements.ts;
  var tokenUrl = form.getAttribute('data-token-url') || 'contact.php?token=1';
  var thankYouUrl = form.getAttribute('data-thank-you-url') || 'thank-you.html';

  if (/[?&]error=1(&|$)/.test(location.search) && banner) banner.hidden = false;

  fetch(tokenUrl, { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' })
    .then(function (r) { return r.json(); })
    .then(function (d) { if (d && d.ts && tsField) tsField.value = d.ts; })
    .catch(function () {});
  function clearErrors() {
    Array.prototype.forEach.call(form.querySelectorAll('.field-error'), function (p) { p.textContent = ''; });
    Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid]'), function (i) { i.removeAttribute('aria-invalid'); });
    if (banner) banner.hidden = true;
  }
  function showErrors(errors) {
    var first = null;
    Object.keys(errors).forEach(function (name) {
      var input = form.elements[name];
      var msg = document.getElementById('e-' + name);
      if (!input || !msg) return;
      msg.textContent = errors[name];
      input.setAttribute('aria-invalid', 'true');
      if (!first) first = input;
    });
    if (first) first.focus();
    return !!first;
  }
  function clientValidate() {
    var errs = {};
    if (!form.elements.name.value.trim()) errs.name = 'Please enter your name.';
    var em = form.elements.email.value.trim();
    if (!em) errs.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) errs.email = 'Please enter a valid email address.';
    if (!form.elements.message.value.trim()) errs.message = 'Please tell us how we can help.';
    return errs;
  }

  form.addEventListener('submit', function (e) {
    if (!window.fetch || !window.FormData) return;
    e.preventDefault();
    clearErrors();
    var errs = clientValidate();
    if (Object.keys(errs).length) { showErrors(errs); status.textContent = 'Please fix the highlighted fields.'; return; }
    status.textContent = 'Sending...';
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'X-Requested-With': 'fetch', 'Accept': 'application/json' },
      credentials: 'same-origin'
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) { window.location.href = thankYouUrl; return; }
      btn.disabled = false;
      status.textContent = '';
      if (d && d.errors && showErrors(d.errors)) { status.textContent = 'Please fix the highlighted fields.'; }
      else if (banner) { banner.hidden = false; }
    }).catch(function () {
      form.submit();
    });
  });
})();
