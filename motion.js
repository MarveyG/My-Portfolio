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

/* The mobile navigation is a disclosure, with the desktop links as its content. */
(function () {
  var nav = document.querySelector('.nav:has(.nav-name)');
  if (!nav) return;

  var panel = nav.querySelector('.nav-links');
  var toggle = document.createElement('button');
  var mobile = window.matchMedia('(max-width: 760px)');
  var contact = panel.querySelector('[data-contact-dropdown]');
  var contactToggle = contact.querySelector('.nav-contact');
  panel.id = 'mobile-navigation';
  toggle.type = 'button';
  toggle.className = 'mobile-nav-toggle';
  toggle.setAttribute('aria-label', 'Navigation menu');
  toggle.setAttribute('aria-controls', panel.id);
  toggle.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path class="mobile-nav-lines" d="M4 6h16M4 12h16M4 18h16"/><path class="mobile-nav-close" d="m5 5 14 14M19 5 5 19"/></svg>';
  panel.before(toggle);

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('mobile-nav-open', open);
    if (!open && contact.classList.contains('is-open')) {
      contact.classList.remove('is-open');
      contactToggle.setAttribute('aria-expanded', 'false');
    }
  }

  setOpen(false);
  nav.classList.add('mobile-nav-ready');

  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') === 'false');
  });

  panel.addEventListener('click', function (event) {
    if (mobile.matches && event.target.closest('a[href]')) setOpen(false);
  });

  document.addEventListener('click', function (event) {
    if (mobile.matches && !nav.contains(event.target) && nav.classList.contains('mobile-nav-open')) setOpen(false);
  });

  nav.addEventListener('focusout', function (event) {
    if (mobile.matches && event.relatedTarget && !nav.contains(event.relatedTarget)) setOpen(false);
  });

  nav.addEventListener('keydown', function (event) {
    if (event.defaultPrevented || event.key !== 'Escape' || !nav.classList.contains('mobile-nav-open')) return;
    event.preventDefault();
    toggle.focus();
    setOpen(false);
  });

  mobile.addEventListener('change', function () {
    if (mobile.matches && panel.contains(document.activeElement)) toggle.focus();
    setOpen(false);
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

/* Native swipe, keyboard, and button navigation for the case study walkthroughs. */
(function () {
  var flow = document.querySelector('.case-flow');
  if (!flow) return;

  var viewport = flow.querySelector('.flow-viewport');
  var steps = Array.from(flow.querySelectorAll('.flow-step'));
  var jumps = Array.from(flow.querySelectorAll('[data-flow-step]'));
  var actions = steps.map(function (step) { return step.querySelector('[data-flow-target]'); });
  var previous = flow.querySelector('[data-flow-prev]');
  var next = flow.querySelector('[data-flow-next]');
  var position = flow.querySelector('.flow-position');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var current = -1;
  var frame = 0;
  var announcement;
  var focusStep;

  function update() {
    var index = Math.max(0, Math.min(steps.length - 1, Math.round(viewport.scrollLeft / viewport.clientWidth)));
    if (index === current) return;
    if (current >= 0) {
      steps[current].classList.remove('is-current');
      jumps[current].removeAttribute('aria-current');
      if (actions[current]) actions[current].tabIndex = -1;
    }
    current = index;
    steps[index].classList.add('is-current');
    jumps[index].setAttribute('aria-current', 'step');
    if (actions[index]) actions[index].tabIndex = 0;
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === steps.length - 1));
    clearTimeout(announcement);
    announcement = setTimeout(function () {
      position.textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
      if (focusStep === index) {
        (actions[index] || viewport).focus({ preventScroll: true });
        focusStep = null;
      }
    }, 150);
  }

  function goTo(index, moveFocus) {
    if (index < 0 || index >= steps.length) return;
    focusStep = moveFocus ? index : null;
    viewport.scrollTo({ left: index * viewport.clientWidth, behavior: reduced.matches ? 'auto' : 'smooth' });
  }

  viewport.classList.add('is-interactive');
  flow.querySelector('.flow-jump').hidden = false;
  flow.querySelector('.flow-controls').hidden = false;
  flow.querySelector('.flow-demo-hint').hidden = false;

  actions.forEach(function (action) {
    if (!action) return;
    action.hidden = false;
    action.tabIndex = -1;
    action.addEventListener('click', function (event) {
      goTo(Number(action.dataset.flowTarget), event.detail === 0);
    });
  });

  update();

  jumps.forEach(function (button, index) {
    button.addEventListener('click', function () { goTo(index); });
  });
  previous.addEventListener('click', function () { goTo(current - 1); });
  next.addEventListener('click', function () { goTo(current + 1); });

  viewport.addEventListener('scroll', function () {
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      update();
    });
  }, { passive: true });

  viewport.addEventListener('keydown', function (event) {
    if (event.target !== viewport) return;
    var destination = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: steps.length - 1
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    goTo(destination);
  });
})();
