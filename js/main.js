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
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* Active section highlight */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'))
    .filter(function (s) { return document.querySelector('.nav-list a[data-section="' + s.id + '"]'); });
  if (sections.length && hasIO) {
    var setActive = function (id) {
      var links = document.querySelectorAll('.nav-list a[data-section]');
      Array.prototype.forEach.call(links, function (a) {
        if (a.getAttribute('data-section') === id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
    var hero = document.getElementById('hero');
    if (hero) new IntersectionObserver(function (en) { if (en[0].isIntersecting) setActive(''); }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
  }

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

  /* Contact form */
  var form = document.getElementById('contact-form');
  if (!form) return;
  var banner = document.getElementById('form-error');
  var status = document.getElementById('form-status');
  var tsField = form.elements.ts;

  if (/[?&]error=1(&|$)/.test(location.search) && banner) banner.hidden = false;

  fetch('/contact.php?token=1', { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' })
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
      if (d && d.ok) { window.location.href = '/thank-you.html'; return; }
      btn.disabled = false;
      status.textContent = '';
      if (d && d.errors && showErrors(d.errors)) { status.textContent = 'Please fix the highlighted fields.'; }
      else if (banner) { banner.hidden = false; }
    }).catch(function () {
      form.submit();
    });
  });
})();
