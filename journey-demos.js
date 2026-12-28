(() => {
  const project = location.pathname.match(/case-study-([a-z]+)(?:\.html)?\/?$/)?.[1];
  const configurations = window.portfolioJourneys?.[project];
  if (!configurations) return;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(text, className, listener) {
    const node = element('button', className, text);
    node.type = 'button';
    node.addEventListener('click', listener);
    return node;
  }

  function readScreens(grid) {
    return [...grid.querySelectorAll('figure')].map(figure => {
      const image = figure.querySelector('img');
      return {
        src: image.getAttribute('src'),
        title: image.alt,
        description: figure.querySelector('figcaption')?.textContent.trim() || image.alt,
        mobile: !!figure.querySelector('.phone-shot'),
        width: Number(image.getAttribute('width')),
        height: Number(image.getAttribute('height'))
      };
    });
  }

  function customScreens(entries) {
    return entries.map(([filename, title, description, mobile = false]) => ({
      src: 'images/' + filename, title, description, mobile
    }));
  }

  function createDemo(container, configuration, screens, id) {
    let current = 0;
    let zoomed = false;
    let zoomPreference = null;
    let finished = false;
    let currentImage;
    let renderVersion = 0;

    const demo = element('section', 'journey-demo');
    demo.setAttribute('aria-label', configuration.title || container.querySelector('summary')?.textContent.trim() || 'Interactive product journey');
    const header = element('div', 'journey-demo-header');
    const heading = element('h3', 'journey-demo-heading', configuration.title || 'Try this journey');
    const hint = element('p', 'journey-demo-hint', 'Tap a highlighted control in the screenshot. Use the screen selector to explore the other parts of the product. All actions are simulated.');
    header.append(heading, hint);

    const chooser = element('div', 'journey-demo-chooser');
    const selectLabel = element('label', '', 'Choose a screen');
    selectLabel.htmlFor = id + '-screen';
    const select = element('select', 'journey-demo-select');
    select.id = selectLabel.htmlFor;
    screens.forEach((screen, index) => {
      const option = element('option', '', (index + 1) + '. ' + screen.title);
      option.value = String(index);
      select.append(option);
    });
    select.addEventListener('change', () => show(Number(select.value), false));
    chooser.append(selectLabel, select);

    const title = element('h4', 'journey-demo-screen-title');
    const description = element('p', 'journey-demo-description');
    const status = element('p', 'journey-demo-status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');

    const stage = element('div', 'desktop-preview journey-demo-stage');
    const frame = element('div', 'macbook');
    const display = element('div', 'macbook-display');
    const viewport = element('div', 'desktop-scroll journey-demo-viewport');
    viewport.tabIndex = 0;
    viewport.setAttribute('role', 'region');
    const imageLayer = element('div', 'journey-image-layer');
    viewport.append(imageLayer);
    display.append(viewport);
    frame.append(display);

    const tools = element('div', 'desktop-preview-actions journey-demo-tools');
    const zoom = button('Zoom in', 'desktop-zoom', () => {
      zoomed = !zoomed;
      zoomPreference = zoomed;
      viewport.classList.toggle('is-zoomed', zoomed);
      zoom.setAttribute('aria-pressed', String(zoomed));
      zoom.textContent = zoomed ? 'Zoom out' : 'Zoom in';
      if (!zoomed) viewport.scrollLeft = 0;
      revealFirstAction();
    });
    zoom.setAttribute('aria-pressed', 'false');
    const full = element('a', '', 'Full image ↗');
    full.target = '_blank';
    full.rel = 'noopener';
    tools.append(zoom, full);
    stage.append(frame, tools);

    const actionList = element('div', 'journey-demo-actions');
    actionList.setAttribute('aria-label', 'Available screen actions');

    const navigation = element('div', 'journey-demo-navigation');
    const previous = button('← Previous screen', '', () => show(current - 1, false));
    const next = button('Next screen →', '', () => show(current + 1, false));
    const restart = button('Restart ↻', 'journey-demo-restart', () => show(0, false));
    navigation.append(previous, next, restart);

    demo.append(header, chooser, title, description, status, stage, actionList, navigation);

    function reveal(hotspot) {
      if (!hotspot || !viewport.clientWidth) return;
      const box = hotspot.getBoundingClientRect();
      const view = viewport.getBoundingClientRect();
      const top = viewport.scrollTop + box.top - view.top;
      const left = viewport.scrollLeft + box.left - view.left;
      const isVisible = box.top >= view.top && box.bottom <= view.bottom &&
        box.left >= view.left && box.right <= view.right;
      if (isVisible) return;
      viewport.scrollTo({
        top: Math.max(0, top - (viewport.clientHeight - box.height) / 2),
        left: Math.max(0, left - (viewport.clientWidth - box.width) / 2),
        behavior: 'auto'
      });
    }

    function revealFirstAction() {
      requestAnimationFrame(() => reveal(imageLayer.querySelector('.journey-hotspot')));
    }

    function follow(action, fromKeyboard = false) {
      if (action.target === 'complete') {
        finished = true;
        status.textContent = 'Demo complete. This preview uses sample data.';
        actionList.replaceChildren(button('Restart this journey', 'journey-demo-action', () => show(0, true)));
        imageLayer.querySelectorAll('.journey-hotspot').forEach(hotspot => hotspot.remove());
        if (fromKeyboard) actionList.querySelector('button')?.focus({preventScroll: true});
        return;
      }
      show(action.target, fromKeyboard);
    }

    function show(index, moveFocus) {
      if (index < 0 || index >= screens.length) return;
      current = index;
      finished = false;
      const version = ++renderVersion;
      const screen = screens[index];
      const actions = configuration.actions[index] || [];

      select.value = String(index);
      title.textContent = screen.title;
      description.textContent = screen.description;
      status.textContent = 'Screen ' + (index + 1) + ' of ' + screens.length;
      previous.disabled = index === 0;
      next.disabled = index === screens.length - 1;
      viewport.setAttribute('aria-label', 'Interactive screenshot: ' + screen.title);
      full.href = screen.src;
      full.setAttribute('aria-label', 'Open full screenshot: ' + screen.title);

      stage.classList.toggle('phone-preview', screen.mobile);
      stage.classList.toggle('journey-mobile', screen.mobile);
      frame.className = screen.mobile ? 'phone-shot' : 'macbook';
      display.className = screen.mobile ? 'journey-phone-display' : 'macbook-display';
      zoomed = zoomPreference ?? (!screen.mobile && matchMedia('(max-width: 600px)').matches);
      viewport.classList.toggle('is-zoomed', zoomed);
      zoom.setAttribute('aria-pressed', String(zoomed));
      zoom.textContent = zoomed ? 'Zoom out' : 'Zoom in';

      imageLayer.replaceChildren();
      actionList.replaceChildren();
      const img = element('img');
      img.src = screen.src;
      img.alt = screen.title;
      img.decoding = 'async';
      if (screen.width && screen.height) {
        img.width = screen.width;
        img.height = screen.height;
      }
      currentImage = img;
      imageLayer.append(img);

      actions.forEach((action, index) => {
        const hotspot = button('', 'journey-hotspot', event => follow(action, event.detail === 0));
        hotspot.setAttribute('aria-label', action.label);
        hotspot.title = action.label;
        hotspot.style.setProperty('--hotspot-x', action.x + '%');
        hotspot.style.setProperty('--hotspot-y', action.y + '%');
        hotspot.style.setProperty('--hotspot-width', action.width + '%');
        hotspot.style.setProperty('--hotspot-height', action.height + '%');
        const marker = element('span', 'journey-hotspot-number', String(index + 1));
        marker.setAttribute('aria-hidden', 'true');
        hotspot.append(marker);
        imageLayer.append(hotspot);
        const act = button((index + 1) + '. ' + action.label, 'journey-demo-action', event => follow(action, event.detail === 0));
        act.addEventListener('focus', () => reveal(hotspot));
        actionList.append(act);
      });
      if (!actions.length) {
        actionList.append(element('p', 'journey-demo-review', 'Explore this screen, then use the next screen control to continue.'));
      }

      viewport.scrollTop = 0;
      viewport.scrollLeft = 0;
      img.decode().catch(() => {}).then(() => {
        if (version !== renderVersion || currentImage !== img) return;
        revealFirstAction();
        if (moveFocus && !finished) {
          (imageLayer.querySelector('.journey-hotspot') || select).focus({preventScroll: true});
        }
      });
    }

    if (container.tagName === 'DETAILS') {
      container.addEventListener('toggle', () => {
        if (container.open) revealFirstAction();
      });
    }
    show(0, false);
    return demo;
  }

  function openLinkedJourney() {
    const id = location.hash.slice(1);
    if (!Object.hasOwn(configurations, id)) return;
    const target = document.getElementById(id);
    if (!target) return;
    if (target.tagName === 'DETAILS') target.open = true;
    requestAnimationFrame(() => target.scrollIntoView({block: 'start', behavior: 'instant'}));
  }

  for (const [id, configuration] of Object.entries(configurations)) {
    const container = document.getElementById(id);
    if (!container) continue;
    const grid = container.tagName === 'DETAILS' ? container.querySelector(':scope > .cs-shot-grid, :scope > .phone-preview-grid') : null;
    const screens = configuration.screens ? customScreens(configuration.screens) : grid ? readScreens(grid) : [];
    if (!screens.length) continue;
    const demo = createDemo(container, configuration, screens, id);
    if (grid) {
      const gallery = element('details', 'journey-original-gallery');
      gallery.append(element('summary', '', 'Browse all screenshots'));
      grid.before(demo, gallery);
      gallery.append(grid);
    } else {
      container.after(demo);
    }
  }
  openLinkedJourney();
  window.addEventListener("hashchange", openLinkedJourney);
})();
