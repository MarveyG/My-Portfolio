/* Scroll-aware entrances, device depth, and reading progress. */
(function () {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var root = document.documentElement;
  var nav = document.querySelector('.nav');
  var entranceSelector = [
    '.editorial-intro h1', '.case-masthead h1', '.home-kicker', '.case-masthead .case-kicker',
    '.editorial-copy > *', '.case-lead > *', '.editorial-collage .editorial-frame',
    '.case-cover-frame', '.marves-stage', '.profile-portrait', '.profile-statement',
    '.profile-copy > *', '.profile-form', '.home-section-head', '.project-card', '.project-body > *',
    '.editorial-gallery .editorial-frame', '.home-invitation h2', '.home-invitation .editorial-button',
    '.cs-section .cs-body > h2', '.cs-section .cs-label', '.cs-shot-figure',
    '.cs-shot-grid > div', '.marves-editorial h2', '.marves-boards figure',
    '.case-flow > h2', '.cs-nextprev .np-card', '.case-brief h2', '.case-brief-grid > div',
    '.case-decisions h2', '.case-decision', '.case-outcome-grid > div'
  ].join(',');
  var depthSelector = [
    '.editorial-hero', '.case-editorial', '.editorial-collage .editorial-frame',
    '.editorial-gallery .editorial-frame', '.case-cover-frame',
    '.project-media.mockup-stage', '.marves-stage'
  ].join(',');
  var depth = new Set();
  var seen = new WeakSet();
  var animations = new Set();
  var frame = 0;
  var hovered = null;
  var pendingPointer = null;
  var enabled = false;
  var sharedTitleTransition = false;

  var progress = document.createElement('span');
  progress.className = 'motion-progress';
  progress.setAttribute('aria-hidden', 'true');
  if (nav) nav.append(progress);

  function animateEntrance(element, delay) {
    if (seen.has(element) || reduced.matches) return;
    seen.add(element);
    var title = element.matches('h1');
    if (title && sharedTitleTransition) return;
    var visual = element.matches('.editorial-frame, .case-cover-frame, .marves-stage, .cs-shot-figure, .cs-shot-grid > div, .marves-boards figure, .profile-portrait');
    var frames = title
      ? [{ opacity: .25, clipPath: 'inset(0 0 85% 0)', translate: '0 32px' }, { opacity: 1, clipPath: 'inset(0 -5% -12% -5%)', translate: '0 0' }]
      : visual
        ? [{ opacity: .38, translate: '0 42px', scale: '.96' }, { opacity: 1, translate: '0 0', scale: '1' }]
        : [{ opacity: .4, translate: '0 28px' }, { opacity: 1, translate: '0 0' }];
    var animation = element.animate(frames, {
      duration: title ? 1050 : visual ? 850 : 650,
      delay: delay,
      easing: 'cubic-bezier(.16,.84,.3,1)',
      fill: 'backwards'
    });
    animations.add(animation);
    animation.finished.catch(function () {}).finally(function () { animations.delete(animation); });
  }

  var entrances = new IntersectionObserver(function (entries) {
    var visible = entries.filter(function (entry) { return entry.isIntersecting; });
    visible.forEach(function (entry, index) {
      animateEntrance(entry.target, Math.min(index * 65, 260));
      entrances.unobserve(entry.target);
    });
  }, { threshold: .08 });

  var scenes = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) depth.add(entry.target);
      else {
        depth.delete(entry.target);
        entry.target.style.removeProperty('--scene-y');
        entry.target.style.removeProperty('--stage-enter');
      }
    });
    schedule();
  }, { rootMargin: '72px 0px' });

  function register(scope) {
    if (!enabled || !(scope instanceof Element || scope instanceof Document)) return;
    var matches = function (selector) {
      var results = Array.from(scope.querySelectorAll(selector));
      if (scope instanceof Element && scope.matches(selector)) results.unshift(scope);
      return results;
    };
    matches(entranceSelector).forEach(function (element) {
      if (!seen.has(element)) entrances.observe(element);
    });
    matches(depthSelector).forEach(function (element) {
      element.classList.add('motion-depth');
      scenes.observe(element);
    });
  }

  function resetPointer() {
    if (!hovered) return;
    ['--mouse-x', '--mouse-y', '--tilt-x', '--tilt-y'].forEach(function (name) {
      hovered.style.removeProperty(name);
    });
    hovered = null;
  }

  function render() {
    frame = 0;
    if (!enabled) return;
    var height = window.innerHeight;
    var maxScroll = document.documentElement.scrollHeight - height;
    var readingProgress = maxScroll > 1 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 1;
    progress.style.setProperty('--reading-progress', readingProgress);
    depth.forEach(function (element) {
      var rect = element.getBoundingClientRect();
      var offset = (height / 2 - (rect.top + rect.height / 2)) / height;
      element.style.setProperty('--scene-y', Math.max(-15, Math.min(15, offset * 24)) + 'px');
      if (element.closest('.home-work, .home-gallery, .editorial-collage')) {
        // 1 at the bottom edge, 0 once the artwork has reached the viewing area.
        var entry = Math.min(1, Math.max(0, (rect.top - height * .42) / (height * .58)));
        element.style.setProperty('--stage-enter', entry);
      }
    });
    if (hovered && pendingPointer) {
      var bounds = hovered.getBoundingClientRect();
      var x = (pendingPointer.x - bounds.left) / Math.max(1, bounds.width) - .5;
      var y = (pendingPointer.y - bounds.top) / Math.max(1, bounds.height) - .5;
      hovered.style.setProperty('--mouse-x', x * 16 + 'px');
      hovered.style.setProperty('--mouse-y', y * 12 + 'px');
      hovered.style.setProperty('--tilt-x', -y * 4 + 'deg');
      hovered.style.setProperty('--tilt-y', x * 5 + 'deg');
      pendingPointer = null;
    }
  }

  function schedule() {
    if (enabled && !frame) frame = requestAnimationFrame(render);
  }

  function syncPreference() {
    enabled = !reduced.matches;
    root.classList.toggle('motion-ready', enabled);
    progress.hidden = !enabled;
    if (enabled) {
      register(document);
      schedule();
    } else {
      entrances.disconnect();
      scenes.disconnect();
      animations.forEach(function (animation) { animation.cancel(); });
      depth.forEach(function (element) {
        element.style.removeProperty('--scene-y');
        element.style.removeProperty('--stage-enter');
      });
      depth.clear();
      resetPointer();
      pendingPointer = null;
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  document.addEventListener('pointermove', function (event) {
    if (!enabled || !pointer.matches || event.pointerType !== 'mouse') return;
    var stage = event.target.closest('.motion-depth');
    if (stage !== hovered) resetPointer();
    hovered = stage;
    pendingPointer = stage ? { x: event.clientX, y: event.clientY } : null;
    schedule();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', resetPointer);
  pointer.addEventListener('change', resetPointer);
  function handleTransitionSkip(event) {
    if (!event.viewTransition) return;
    // A native navigation transition can be skipped by the browser (for example, a deep link).
    event.viewTransition.ready.catch(function () {});
    event.viewTransition.finished.catch(function () {});
    event.viewTransition.updateCallbackDone.catch(function () {});
  }

  window.addEventListener('pageswap', handleTransitionSkip);
  window.addEventListener('pagereveal', function (event) {
    handleTransitionSkip(event);
    if (!event.viewTransition || !document.querySelector('.case-masthead')) return;
    if (location.hash) return;
    sharedTitleTransition = true;
    // The browser is already animating the title from its outgoing snapshot.
    var title = document.querySelector('.case-masthead h1');
    title.getAnimations().forEach(function (animation) {
      if (animations.has(animation)) animation.cancel();
    });
  });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('load', schedule, { once: true });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  reduced.addEventListener('change', syncPreference);

  /* The selected-work cards are populated asynchronously. */
  var projects = document.querySelector('.projects');
  if (projects) {
    new MutationObserver(function (records) {
      records.forEach(function (record) { record.addedNodes.forEach(register); });
      schedule();
    }).observe(projects, { childList: true, subtree: true });
  }
  syncPreference();
})();

/* Preserve ordinary links, including opening in new tabs. On supporting browsers
   the old and new documents share the selected project's title. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var nativeTransition = 'onpageswap' in window && 'onpagereveal' in window;
  var activeTitle = null;
  var navigationTimer = 0;
  var directNavigationStyle = null;

  function reset() {
    clearTimeout(navigationTimer);
    navigationTimer = 0;
    if (directNavigationStyle) directNavigationStyle.remove();
    directNavigationStyle = null;
    document.documentElement.classList.remove('case-navigation-out');
    if (activeTitle) activeTitle.style.removeProperty('view-transition-name');
    activeTitle = null;
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || reduced.matches || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    var destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || !/\/case-study-(marves|xparience|mindshift|vetlep)\.html$/.test(destination.pathname)) return;
    if (destination.pathname === location.pathname) return;

    if (nativeTransition && !destination.hash) {
      var title = link.closest('.project-card')?.querySelector('.project-body h3') || link.querySelector('.project-body h3');
      if (title) {
        if (activeTitle) activeTitle.style.removeProperty('view-transition-name');
        activeTitle = title;
        activeTitle.style.viewTransitionName = 'case-project-title';
      }
      return;
    }

    if (navigationTimer) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    // Direct links use the short page fade so the browser can land at the demo immediately.
    if (nativeTransition && destination.hash) {
      directNavigationStyle = document.createElement('style');
      directNavigationStyle.textContent = '@view-transition { navigation: none; }';
      document.head.append(directNavigationStyle);
    }
    document.documentElement.classList.add('case-navigation-out');
    navigationTimer = setTimeout(function () {
      navigationTimer = 0;
      location.assign(destination.href);
    }, 210);
  });

  // A cached homepage should never retain an outgoing fade or a shared title.
  window.addEventListener('pageshow', reset);
  reduced.addEventListener('change', function () {
    if (!reduced.matches || !navigationTimer) return;
    // Finish the already requested navigation without interrupting it.
    document.documentElement.classList.remove('case-navigation-out');
  });
})();
