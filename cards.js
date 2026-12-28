/* Renders homepage project cards from data/case-studies.json so case
   studies can be added, edited, or reordered without touching HTML. */
(function () {
  function mediaMarkup(media) {
    if (!media) return "";
    var layout = media.layout || "stage";
    if (layout === "stage-macbook") {
      return (
        '<div class="macbook"><div class="macbook-display">' +
        '<img loading="lazy" decoding="async" src="' + media.primary.src + '" alt="' + (media.primary.alt || "") + '"></div></div>'
      );
    }
    if (layout === "stage-solo") {
      return (
        '<div class="mockup-window mockup-primary mockup-solo"><span class="mockup-chrome" aria-hidden="true"></span>' +
        '<img loading="lazy" decoding="async" src="' + media.primary.src + '" alt="' + (media.primary.alt || "") + '"></div>'
      );
    }
    if (layout === "stage-phone") {
      return (
        '<div class="mockup-window mockup-primary"><span class="mockup-chrome" aria-hidden="true"></span>' +
        '<img loading="lazy" decoding="async" src="' + media.primary.src + '" alt="' + (media.primary.alt || "") + '"></div>' +
        (media.secondary
          ? '<div class="mockup-phone"><span class="mockup-speaker" aria-hidden="true"></span>' +
            '<img loading="lazy" decoding="async" src="' + media.secondary.src + '" alt="' + (media.secondary.alt || "") + '"></div>'
          : "")
      );
    }
    // default "stage": two windows
    return (
      '<div class="mockup-window mockup-primary"><span class="mockup-chrome" aria-hidden="true"></span>' +
      '<img loading="lazy" decoding="async" src="' + media.primary.src + '" alt="' + (media.primary.alt || "") + '"></div>' +
      (media.secondary
        ? '<div class="mockup-window mockup-secondary"><span class="mockup-chrome" aria-hidden="true"></span>' +
          '<img loading="lazy" decoding="async" src="' + media.secondary.src + '" alt="' + (media.secondary.alt || "") + '"></div>'
        : "")
    );
  }

  function escapeText(value) {
    return String(value || "").replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function impactMarkup(item) {
    if (!item.impact) return "";
    return '<div class="project-impact">' +
      '<span class="project-impact-value">' + escapeText(item.impact.value) + '</span>' +
      '<span class="project-impact-label">' + escapeText(item.impact.label) + '</span>' +
      '<span class="project-impact-detail">' + escapeText(item.impact.detail) + '</span>' +
      '</div>';
  }

  function renderImpact(items) {
    var grid = document.querySelector("[data-project-impact]");
    if (!grid) return;
    var verified = items.filter(function (item) { return item.impact; });
    if (!verified.length) return;
    grid.innerHTML = verified.map(function (item) {
      return '<a class="home-impact-card" href="' + escapeText(item.link) + '#case-outcome">' +
        '<span class="home-impact-project">' + escapeText(item.title) + '<span aria-hidden="true">↗</span></span>' +
        '<strong>' + escapeText(item.impact.value) + '</strong>' +
        '<span class="home-impact-label">' + escapeText(item.impact.label) + '</span>' +
        '</a>';
    }).join("");
    grid.closest(".home-impact").hidden = false;
  }

  function demoLink(item, demo, className) {
    return '<a class="' + className + '" href="' + escapeText(item.link + '#' + demo.target) +
      '" aria-label="Try ' + escapeText(item.title + ' ' + demo.label) + ' demo">' +
      escapeText(demo.label) + '<span aria-hidden="true">↗</span></a>';
  }

  function demoMarkup(item) {
    if (!item.demos || !item.demos.length) return "";
    return '<div class="project-demo-links" aria-label="' + escapeText(item.title) + ' interactive demos">' +
      '<span class="project-demo-label">Interactive demos</span>' +
      '<div class="project-demo-actions">' +
      item.demos.map(function (demo) { return demoLink(item, demo, "project-demo-link"); }).join("") +
      '</div></div>';
  }

  function previewImage(image) {
    return '<img src="' + escapeText(image.src) + '" width="' + Number(image.width) +
      '" height="' + Number(image.height) + '" alt="" loading="lazy" decoding="async">';
  }

  function previewMarkup(item) {
    var slides = item.demoPreview || [];
    if (!slides.length) return "";
    var first = slides[0];
    var scenes = slides.map(function (slide, index) {
      var devices = '<div class="macbook home-preview-device"><div class="macbook-display">' +
        previewImage(slide.image) + '</div></div>';
      if (slide.phone) {
        devices += '<div class="home-preview-phone">' + previewImage(slide.phone) + '</div>';
      }
      return '<div class="home-demo-slide' + (index === 0 ? ' is-active' : '') +
        (slide.phone ? ' home-demo-dual' : '') + '" data-label="' + escapeText(slide.label) +
        '" data-destination="' + escapeText(item.link + '#' + slide.target) + '">' + devices + '</div>';
    }).join("");
    return '<a class="home-demo-visual" href="' + escapeText(item.link + '#' + first.target) +
      '" aria-label="Open ' + escapeText(item.title + ' ' + first.label) + ' demo">' +
      '<div class="home-demo-scenes" aria-hidden="true">' + scenes + '</div>' +
      '<span class="home-demo-open">Open demo <span aria-hidden="true">↗</span></span></a>' +
      '<div class="home-demo-preview-nav"><p class="home-demo-current">' + escapeText(first.label) + '</p>' +
      '<div class="home-demo-dots" role="group" aria-label="' + escapeText(item.title) + ' preview screens">' +
      slides.map(function (slide, index) {
        return '<button type="button" class="home-demo-dot" aria-label="Preview ' + escapeText(slide.label) +
          '" aria-pressed="' + (index === 0) + '" data-preview-index="' + index + '"><span></span></button>';
      }).join("") + '</div></div>';
  }

  function renderDemos(items) {
    var grid = document.querySelector("[data-project-demos]");
    if (!grid) return;
    var projects = items.filter(function (item) { return item.demos && item.demos.length; });
    if (!projects.length) return;
    grid.innerHTML = projects.map(function (item) {
      return '<article class="home-demo-card" data-preview-project="' + escapeText(item.title) +
        '" style="--demo-color:' + escapeText(item.panelColor || "#444") + '">' +
        '<h3>' + escapeText(item.title) + '</h3>' +
        previewMarkup(item) +
        '<div class="home-demo-links">' +
        item.demos.map(function (demo) { return demoLink(item, demo, "home-demo-link"); }).join("") +
        '</div></article>';
    }).join("");
    grid.closest(".home-demos").hidden = false;
    initializePreviews(grid);
  }

  function initializePreviews(grid) {
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var toggle = grid.closest(".home-demos").querySelector(".home-demo-motion-toggle");
    var paused = false;
    var cards = Array.from(grid.querySelectorAll(".home-demo-card")).filter(function (card) {
      return card.querySelector(".home-demo-visual");
    });
    if (!cards.length || !toggle) return;

    var states = cards.map(function (card, cardIndex) {
      var visual = card.querySelector(".home-demo-visual");
      var scenes = Array.from(card.querySelectorAll(".home-demo-slide"));
      var dots = Array.from(card.querySelectorAll(".home-demo-dot"));
      var currentLabel = card.querySelector(".home-demo-current");
      var current = 0;
      var visible = false;
      var hovered = false;
      var focused = false;
      var timer = 0;
      var change = 0;

      function canPlay() {
        return visible && !paused && !reduced.matches && !hovered && !focused &&
          !document.hidden && scenes.length > 1;
      }

      function sync() {
        clearTimeout(timer);
        card.classList.toggle("is-preview-playing", canPlay());
        if (canPlay()) {
          timer = setTimeout(function () {
            show((current + 1) % scenes.length, true).then(sync);
          }, 4400 + cardIndex * 500);
        }
      }

      async function show(index, automatic) {
        var requested = ++change;
        if (index === current) return;
        var next = scenes[index];
        var images = Array.from(next.querySelectorAll("img"));
        await Promise.all(images.map(function (image) {
          return image.decode().catch(function () {});
        }));
        if (requested !== change || (automatic && !canPlay()) ||
            images.some(function (image) { return !image.naturalWidth; })) return;
        scenes[current].classList.remove("is-active");
        dots[current].setAttribute("aria-pressed", "false");
        current = index;
        next.classList.add("is-active");
        dots[current].setAttribute("aria-pressed", "true");
        currentLabel.textContent = next.dataset.label;
        visual.href = next.dataset.destination;
        visual.setAttribute("aria-label", "Open " + card.dataset.previewProject + " " + next.dataset.label + " demo");
      }

      dots.forEach(function (dot, index) {
        dot.addEventListener("click", function () {
          clearTimeout(timer);
          show(index, false).then(sync);
        });
      });
      card.addEventListener("pointerenter", function (event) {
        if (event.pointerType === "mouse") { hovered = true; sync(); }
      });
      card.addEventListener("pointerleave", function (event) {
        if (event.pointerType === "mouse") { hovered = false; sync(); }
      });
      card.addEventListener("focusin", function () { focused = true; sync(); });
      card.addEventListener("focusout", function (event) {
        if (!card.contains(event.relatedTarget)) { focused = false; sync(); }
      });

      return {
        visual: visual,
        sync: sync,
        setVisible: function (value) { visible = value; sync(); }
      };
    });

    function updateMotion() {
      toggle.hidden = reduced.matches || !("IntersectionObserver" in window);
      toggle.textContent = paused ? "Resume previews" : "Pause previews";
      toggle.setAttribute("aria-pressed", String(paused));
      states.forEach(function (state) { state.sync(); });
    }
    toggle.addEventListener("click", function () {
      paused = !paused;
      updateMotion();
    });
    reduced.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateMotion);
    if ("IntersectionObserver" in window) {
      var byVisual = new Map(states.map(function (state) { return [state.visual, state]; }));
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          byVisual.get(entry.target).setVisible(entry.intersectionRatio >= 0.25);
        });
      }, { threshold: 0.25 });
      states.forEach(function (state) { observer.observe(state.visual); });
    }
    updateMotion();
  }

  function cardMarkup(item, i) {
    var tags = (item.tags || []).map(function (t) { return '<span class="tag">' + t + '</span>'; }).join("");
    var style = item.panelColor ? ' style="--panel:' + item.panelColor + '"' : "";
    return (
      '<article class="project-card" data-project="' + escapeText(item.slug) + '" data-index="' +
      String(i + 1).padStart(2, "0") + '"' + style + ' data-reveal data-reveal-group="projects">' +
        '<div class="project-body">' +
          '<div class="project-index">' + item.indexLabel + '</div>' +
          '<h3><a href="' + escapeText(item.link) + '">' + escapeText(item.title) + '</a></h3>' +
          '<div class="project-role">' + item.role + '</div>' +
          impactMarkup(item) +
          '<p class="project-desc">' + item.description + '</p>' +
          '<div class="project-meta">' +
            '<span class="status ' + item.status.class + '">' + item.status.label + '</span>' +
            tags +
          '</div>' +
          demoMarkup(item) +
          '<a class="project-link" href="' + escapeText(item.link) + '" aria-label="Read ' + escapeText(item.title) + ' case study">Read case study →</a>' +
        '</div>' +
        '<a href="' + escapeText(item.link) + '" class="project-media mockup-stage" data-preview-motion aria-label="View ' + escapeText(item.title) + ' case study">' +
          mediaMarkup(item.media) +
        '</a>' +
      '</article>'
    );
  }

  function render(items) {
    var container = document.querySelector(".projects");
    if (!container) return;
    items = items.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    container.innerHTML = items.map(cardMarkup).join("\n");
    renderImpact(items);
    renderDemos(items);
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("preview-entered");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.22 });
    container.querySelectorAll(".mockup-stage").forEach(function (stage) {
      observer.observe(stage);
    });
  }

  fetch("data/case-studies.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (data) { render(data.items || []); })
    .catch(function (err) { console.error("Could not load case studies:", err); });
})();
