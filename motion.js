/* Keep galleries and project cards usable while original screenshots are recovered. */
(function () {
  var unavailable = 'media-unavailable';
  var gallery = '.cs-shot-figure, .cs-shot-grid > div, .competitor-artifact';
  var device = '.mockup-window, .mockup-phone';

  function hideUnavailableImage(img) {
    if (img.tagName !== 'IMG' || !img.getAttribute('src')) return;
    var stage = img.closest('.mockup-stage');
    if (stage && img.closest('.mockup-primary')) {
      stage.classList.add(unavailable);
      stage.closest('.project-card').classList.add('project-card-text-only');
      return;
    }

    var item = img.closest(device) || img.closest(gallery);
    if (item) item.classList.add(unavailable);
  }

  document.addEventListener('error', function (event) {
    hideUnavailableImage(event.target);
  }, true);

  document.querySelectorAll('img').forEach(function (img) {
    if (img.complete && !img.naturalWidth) hideUnavailableImage(img);
  });
})();

/* Marvellous portfolio — scroll motion system
   Adds .is-visible to any [data-reveal] element as it enters the viewport,
   with optional stagger via [data-reveal-group] siblings. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;

  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  // Stagger children within the same reveal group
  var groups = {};
  targets.forEach(function (el) {
    var group = el.getAttribute('data-reveal-group') || '__none__';
    groups[group] = groups[group] || [];
    groups[group].push(el);
  });
  Object.keys(groups).forEach(function (key) {
    if (key === '__none__') return;
    groups[key].forEach(function (el, i) {
      el.style.setProperty('--reveal-delay', Math.min(i * 0.08, 0.4) + 's');
    });
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  targets.forEach(function (el) { observer.observe(el); });
})();

/* Theme controls work independently of reveal animation. */
(function () {
  function initTheme() {
    var navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    var toggle = document.createElement('button');
    toggle.className = 'theme-toggle';
    toggle.type = 'button';
    toggle.innerHTML = '<span class="sun">☀️</span><span class="moon">🌙</span>';
    navLinks.prepend(toggle);

    var saved;
    try { saved = localStorage.getItem('marve-theme'); } catch (_) {}
    if (saved === 'light' || saved === 'dark') document.documentElement.setAttribute('data-theme', saved);

    var system = window.matchMedia('(prefers-color-scheme: dark)');
    function isDark() {
      var current = document.documentElement.getAttribute('data-theme');
      return current === 'dark' || (!current && system.matches);
    }
    function updateLabel() {
      toggle.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme');
    }
    system.addEventListener('change', updateLabel);
    updateLabel();

    toggle.addEventListener('click', function() {
      var next = isDark() ? 'light' : 'dark';
      
      document.documentElement.setAttribute('data-theme', next);
      updateLabel();
      try { localStorage.setItem('marve-theme', next); } catch (_) {}
    });
  }
  
  initTheme();
})();

/* Contact dropdown — WhatsApp / Email menu on the nav "Contact me" button */
(function () {
  var wraps = document.querySelectorAll('[data-contact-dropdown]');
  if (!wraps.length) return;

  wraps.forEach(function (wrap) {
    var btn = wrap.querySelector('.nav-contact');
    if (!btn) return;

    function close() {
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }
    function open() {
      wraps.forEach(function (w) { if (w !== wrap) w.classList.remove('is-open'); });
      wrap.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (wrap.classList.contains('is-open')) close(); else open();
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) close();
    });

    wrap.addEventListener('focusout', function (e) {
      if (!wrap.contains(e.relatedTarget)) close();
    });
    wrap.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !wrap.classList.contains('is-open')) return;
      e.preventDefault();
      close();
      btn.focus();
    });
  });
})();

/* Repeat one measured set far enough to cover the viewport throughout the loop. */
(function () {
  var reel = document.querySelector('.work-reel');
  if (!reel || !('ResizeObserver' in window)) return;

  var track = reel.querySelector('.work-reel-track');
  var original = track.firstElementChild;
  var toggle = document.querySelector('.work-reel-toggle');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function updateReel() {
    var distance = original.getBoundingClientRect().width;
    var copies = reduced.matches || !distance ? 0 : Math.ceil(reel.clientWidth / distance);

    while (track.children.length > copies + 1) track.lastElementChild.remove();
    while (track.children.length < copies + 1) {
      var copy = original.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    }

    if (copies && !reel.classList.contains('is-looping')) reel.scrollLeft = 0;
    track.style.setProperty('--reel-offset', -distance + 'px');
    track.style.setProperty('--reel-duration', (distance / 44) + 's');
    reel.classList.toggle('is-looping', copies > 0);
    toggle.hidden = !copies;
  }

  toggle.addEventListener('click', function () {
    var paused = reel.classList.toggle('is-paused');
    toggle.textContent = paused ? 'Play reel' : 'Pause reel';
  });

  var observer = new ResizeObserver(updateReel);
  observer.observe(reel);
  observer.observe(original);
  reduced.addEventListener('change', updateReel);
  updateReel();
})();

/* Small depth shifts on pointer devices. Reset as soon as the pointer leaves. */
(function () {
  if (!document.querySelector('.home-hero')) return;
  var enabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  var active;
  var frame;

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!active) return;
    active.style.removeProperty('--preview-x');
    active.style.removeProperty('--preview-y');
    active = null;
  }

  document.addEventListener('pointermove', function (event) {
    if (!enabled.matches || event.pointerType !== 'mouse') return;
    var preview = event.target.closest('[data-preview-motion]');
    if (preview !== active) reset();
    if (!preview || frame) return;

    active = preview;
    frame = requestAnimationFrame(function () {
      frame = 0;
      var bounds = preview.getBoundingClientRect();
      preview.style.setProperty('--preview-x', ((event.clientX - bounds.left) / bounds.width - 0.5) * 12 + 'px');
      preview.style.setProperty('--preview-y', ((event.clientY - bounds.top) / bounds.height - 0.5) * 10 + 'px');
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', reset);
  enabled.addEventListener('change', reset);
})();
