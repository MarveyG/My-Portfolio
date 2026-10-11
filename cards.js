/* Renders homepage project cards from data/case-studies.json so case
   studies can be added, edited, or reordered without touching HTML. */
(function () {
  function mediaMarkup(media) {
    if (!media) return "";
    var layout = media.layout || "stage";
    if (layout === "stage-solo") {
      return (
        '<div class="mockup-window mockup-primary mockup-solo"><span class="mockup-chrome" aria-hidden="true"></span>' +
        '<img src="' + media.primary.src + '" alt="' + (media.primary.alt || "") + '"></div>'
      );
    }
    if (layout === "stage-phone") {
      return (
        '<div class="mockup-window mockup-primary"><span class="mockup-chrome" aria-hidden="true"></span>' +
        '<img src="' + media.primary.src + '" alt="' + (media.primary.alt || "") + '"></div>' +
        (media.secondary
          ? '<div class="mockup-phone"><span class="mockup-speaker" aria-hidden="true"></span>' +
            '<img src="' + media.secondary.src + '" alt="' + (media.secondary.alt || "") + '"></div>'
          : "")
      );
    }
    // default "stage": two windows
    return (
      '<div class="mockup-window mockup-primary"><span class="mockup-chrome" aria-hidden="true"></span>' +
      '<img src="' + media.primary.src + '" alt="' + (media.primary.alt || "") + '"></div>' +
      (media.secondary
        ? '<div class="mockup-window mockup-secondary"><span class="mockup-chrome" aria-hidden="true"></span>' +
          '<img src="' + media.secondary.src + '" alt="' + (media.secondary.alt || "") + '"></div>'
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
        '<div class="project-media mockup-stage" aria-label="' + item.title + ' preview screens">' +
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
    // Cards are injected after motion.js's scroll-reveal observer already ran
    // (fetch is async), so make them visible immediately rather than missing
    // the reveal animation entirely.
    container.querySelectorAll("[data-reveal]").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  fetch("data/case-studies.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (data) { render(data.items || []); })
    .catch(function (err) { console.error("Could not load case studies:", err); });
})();
