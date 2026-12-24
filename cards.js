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
          ? '<div class="mockup-phone"><div class="mockup-phone-display"><span class="mockup-speaker" aria-hidden="true"></span>' +
            '<img loading="lazy" decoding="async" src="' + media.secondary.src + '" alt="' + (media.secondary.alt || "") + '"></div></div>'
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

  function cardMarkup(item, i) {
    var tags = (item.tags || []).map(function (t) { return '<span class="tag">' + t + '</span>'; }).join("");
    var style = item.panelColor ? ' style="--panel:' + item.panelColor + '"' : "";
    return (
      '<a href="' + item.link + '" class="project-card" data-index="' +
      String(i + 1).padStart(2, "0") + '"' + style + ' data-reveal data-reveal-group="projects">' +
        '<div class="project-body">' +
          '<div class="project-index">' + item.indexLabel + '</div>' +
          '<h3>' + item.title + '</h3>' +
          '<div class="project-role">' + item.role + '</div>' +
          '<p class="project-desc">' + item.description + '</p>' +
          '<div class="project-meta">' +
            '<span class="status ' + item.status.class + '">' + item.status.label + '</span>' +
            tags +
          '</div>' +
          '<span class="project-link">Read case study →</span>' +
        '</div>' +
        '<div class="project-media mockup-stage" data-preview-motion aria-label="' + item.title + ' preview screens">' +
          mediaMarkup(item.media) +
        '</div>' +
      '</a>'
    );
  }

  function render(items) {
    var container = document.querySelector(".projects");
    if (!container) return;
    items = items.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    container.innerHTML = items.map(cardMarkup).join("\n");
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
