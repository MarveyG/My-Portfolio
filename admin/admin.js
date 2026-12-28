/* Private admin for editing data/case-studies.json and pushing changes
   straight to GitHub via the Contents API — no backend required.
   The GitHub token you enter here is stored ONLY in this browser's
   localStorage and is sent directly to api.github.com, never anywhere else. */

var LS_KEY = "marves_admin_github_settings_v1";
var state = { items: [], sha: null, editingSlug: null, isNew: false };

function settings() {
  return JSON.parse(localStorage.getItem(LS_KEY) || "{}");
}
function saveSettings(s) {
  localStorage.setItem(LS_KEY, JSON.stringify(s));
}

function ghHeaders() {
  var s = settings();
  return {
    "Authorization": "Bearer " + s.token,
    "Accept": "application/vnd.github+json"
  };
}
function apiBase() {
  var s = settings();
  return "https://api.github.com/repos/" + s.owner + "/" + s.repo + "/contents/";
}
function branch() {
  return settings().branch || "main";
}

function b64EncodeUnicode(str) {
  return btoa(unescape(encodeURIComponent(str)));
}
function b64DecodeUnicode(str) {
  return decodeURIComponent(escape(atob(str)));
}

function ghGetFile(path) {
  return fetch(apiBase() + encodeURIComponent(path) + "?ref=" + branch(), { headers: ghHeaders() })
    .then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) return r.text().then(function (t) { throw new Error("GET " + path + " failed: " + r.status + " " + t); });
      return r.json();
    });
}

function ghPutFile(path, contentBase64, message, sha) {
  var body = { message: message, content: contentBase64, branch: branch() };
  if (sha) body.sha = sha;
  return fetch(apiBase() + encodeURIComponent(path), {
    method: "PUT",
    headers: Object.assign({ "Content-Type": "application/json" }, ghHeaders()),
    body: JSON.stringify(body)
  }).then(function (r) {
    if (!r.ok) return r.text().then(function (t) { throw new Error("PUT " + path + " failed: " + r.status + " " + t); });
    return r.json();
  });
}

function fileToBase64(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function () {
      var result = reader.result; // data:...;base64,XXXX
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function slugify(s) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function status(msg, isError) {
  var el = document.getElementById("status-bar");
  el.textContent = msg;
  el.className = "status-bar" + (isError ? " error" : "");
}

/* ---------- settings panel ---------- */

function initSettingsPanel() {
  var s = settings();
  document.getElementById("f-owner").value = s.owner || "";
  document.getElementById("f-repo").value = s.repo || "";
  document.getElementById("f-branch").value = s.branch || "main";
  document.getElementById("f-token").value = s.token || "";

  document.getElementById("settings-form").addEventListener("submit", function (e) {
    e.preventDefault();
    saveSettings({
      owner: document.getElementById("f-owner").value.trim(),
      repo: document.getElementById("f-repo").value.trim(),
      branch: document.getElementById("f-branch").value.trim() || "main",
      token: document.getElementById("f-token").value.trim()
    });
    status("Settings saved. Loading case studies…");
    loadCaseStudies();
  });
}

/* ---------- load / list ---------- */

function loadCaseStudies() {
  var s = settings();
  if (!s.owner || !s.repo || !s.token) {
    status("Fill in owner, repo, and token above first.", true);
    return;
  }
  status("Loading data/case-studies.json…");
  ghGetFile("data/case-studies.json")
    .then(function (file) {
      if (!file) throw new Error("data/case-studies.json not found in this repo/branch.");
      var json = JSON.parse(b64DecodeUnicode(file.content));
      state.items = json.items || [];
      state.sha = file.sha;
      status("Loaded " + state.items.length + " case studies.");
      renderList();
    })
    .catch(function (err) {
      console.error(err);
      status(err.message, true);
    });
}

function renderList() {
  var list = document.getElementById("case-study-list");
  list.innerHTML = "";
  state.items
    .slice()
    .sort(function (a, b) { return (a.order || 0) - (b.order || 0); })
    .forEach(function (item) {
      var row = document.createElement("div");
      row.className = "cs-row";
      row.innerHTML =
        '<span class="cs-row-swatch" style="background:' + (item.panelColor || "#888") + '"></span>' +
        '<div class="cs-row-main"><strong>' + item.title + "</strong><span>" + item.status.label + " · " + item.slug + "</span></div>" +
        '<button type="button" data-edit="' + item.slug + '">Edit</button>';
      list.appendChild(row);
    });
  list.querySelectorAll("[data-edit]").forEach(function (btn) {
    btn.addEventListener("click", function () { openEditor(btn.getAttribute("data-edit")); });
  });
  document.getElementById("list-panel").style.display = "";
}

/* ---------- editor ---------- */

function emptyItem() {
  return {
    slug: "", order: (state.items.length || 0) + 1, indexLabel: "", title: "", role: "Product Designer",
    description: "", status: { label: "In development", class: "status-dev" },
    tags: [], panelColor: "#6C3FC5", link: "", custom: false,
    media: { primary: { src: "", alt: "" }, secondary: null, layout: "stage" },
    page: { tagline: "", meta: [], sections: [] }
  };
}

function metaToText(meta) {
  return (meta || []).map(function (m) { return m.label + ": " + m.value; }).join("\n");
}
function textToMeta(text) {
  return text.split("\n").map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
    var idx = l.indexOf(":");
    return { label: l.slice(0, idx).trim(), value: l.slice(idx + 1).trim() };
  });
}
function sectionsToText(sections) {
  return (sections || []).map(function (s) {
    return "Label: " + s.label + "\nHeading: " + s.heading + "\n" + (s.body || []).map(function (p) { return "Body: " + p; }).join("\n");
  }).join("\n---\n");
}
function textToSections(text) {
  return text.split(/\n-{3,}\n/).map(function (block) { return block.trim(); }).filter(Boolean).map(function (block) {
    var s = { label: "", heading: "", body: [] };
    block.split("\n").forEach(function (line) {
      if (line.startsWith("Label:")) s.label = line.slice(6).trim();
      else if (line.startsWith("Heading:")) s.heading = line.slice(8).trim();
      else if (line.startsWith("Body:")) s.body.push(line.slice(5).trim());
    });
    return s;
  });
}

function openEditor(slug) {
  state.isNew = !slug;
  var item = slug ? state.items.find(function (i) { return i.slug === slug; }) : emptyItem();
  state.editingSlug = item.slug;

  var f = document.getElementById("editor-form");
  f.slug.value = item.slug;
  f.slug.disabled = !state.isNew; // slug fixed once created
  f.title.value = item.title;
  f.indexLabel.value = item.indexLabel || "";
  f.role.value = item.role;
  f.description.value = item.description;
  f.statusLabel.value = item.status.label;
  f.tags.value = (item.tags || []).join(", ");
  f.panelColor.value = item.panelColor || "#6C3FC5";
  f.primarySrc.value = (item.media && item.media.primary && item.media.primary.src) || "";
  f.primaryAlt.value = (item.media && item.media.primary && item.media.primary.alt) || "";
  f.secondarySrc.value = (item.media && item.media.secondary && item.media.secondary.src) || "";
  f.secondaryAlt.value = (item.media && item.media.secondary && item.media.secondary.alt) || "";
  f.custom.checked = !!item.custom;
  f.link.value = item.link || "";
  f.tagline.value = (item.page && item.page.tagline) || "";
  f.metaText.value = metaToText(item.page && item.page.meta);
  f.sectionsText.value = sectionsToText(item.page && item.page.sections);

  toggleCustomFields();
  document.getElementById("editor-title").textContent = state.isNew ? "Add new case study" : "Edit " + item.title;
  document.getElementById("editor-panel").style.display = "";
  window.scrollTo({ top: document.getElementById("editor-panel").offsetTop - 20, behavior: "smooth" });
}

function toggleCustomFields() {
  var isCustom = document.getElementById("editor-form").custom.checked;
  document.getElementById("custom-link-row").style.display = isCustom ? "" : "none";
  document.getElementById("template-fields").style.display = isCustom ? "none" : "";
}

function closeEditor() {
  document.getElementById("editor-panel").style.display = "none";
}

function statusClassFor(label) {
  var l = label.toLowerCase();
  if (l.indexOf("live") !== -1) return "status-live";
  if (l.indexOf("pre") !== -1) return "status-pre";
  return "status-dev";
}

function buildItemFromForm() {
  var f = document.getElementById("editor-form");
  var slug = state.isNew ? slugify(f.slug.value) : f.slug.value;
  if (!slug) throw new Error("Slug is required.");
  var isCustom = f.custom.checked;
  var link = isCustom ? (f.link.value.trim() || ("case-study-" + slug + ".html")) : ("case-study-template.html?slug=" + slug);

  var existing = state.items.find(function (i) { return i.slug === slug; }) || {};
  return {
    slug: slug,
    order: existing.order || (state.items.length + 1),
    impact: existing.impact,
    demos: existing.demos,
    demoPreview: existing.demoPreview,
    indexLabel: f.indexLabel.value.trim(),
    title: f.title.value.trim(),
    role: f.role.value.trim(),
    description: f.description.value.trim(),
    status: { label: f.statusLabel.value.trim(), class: statusClassFor(f.statusLabel.value) },
    tags: f.tags.value.split(",").map(function (t) { return t.trim(); }).filter(Boolean),
    panelColor: f.panelColor.value,
    link: link,
    custom: isCustom,
    media: {
      primary: { src: f.primarySrc.value.trim(), alt: f.primaryAlt.value.trim() },
      secondary: f.secondarySrc.value.trim() ? { src: f.secondarySrc.value.trim(), alt: f.secondaryAlt.value.trim() } : null,
      layout: f.secondarySrc.value.trim() ? "stage" : "stage-solo"
    },
    page: {
      tagline: f.tagline.value.trim(),
      meta: textToMeta(f.metaText.value),
      sections: textToSections(f.sectionsText.value)
    }
  };
}

function uploadImageIfAny(inputEl, destPathPrefix) {
  var file = inputEl.files[0];
  if (!file) return Promise.resolve(null);
  var ext = file.name.split(".").pop();
  var path = "images/" + destPathPrefix + "-" + Date.now() + "." + ext;
  return fileToBase64(file).then(function (b64) {
    return ghGetFile(path).then(function (existing) {
      return ghPutFile(path, b64, "Upload image " + path, existing ? existing.sha : null).then(function () { return path; });
    });
  });
}

function saveEditor(e) {
  e.preventDefault();
  status("Saving…");
  var f = document.getElementById("editor-form");

  Promise.all([
    uploadImageIfAny(document.getElementById("primaryFile"), (state.isNew ? slugify(f.slug.value) : f.slug.value) + "-primary"),
    uploadImageIfAny(document.getElementById("secondaryFile"), (state.isNew ? slugify(f.slug.value) : f.slug.value) + "-secondary")
  ]).then(function (uploaded) {
    var item;
    try { item = buildItemFromForm(); } catch (err) { status(err.message, true); throw err; }
    if (uploaded[0]) item.media.primary.src = uploaded[0];
    if (uploaded[1]) { item.media.secondary = item.media.secondary || { alt: "" }; item.media.secondary.src = uploaded[1]; item.media.layout = "stage"; }

    var idx = state.items.findIndex(function (i) { return i.slug === item.slug; });
    if (idx === -1) state.items.push(item); else state.items[idx] = item;

    var payload = { updated: new Date().toISOString().slice(0, 10), items: state.items };
    var b64 = b64EncodeUnicode(JSON.stringify(payload, null, 2));
    return ghPutFile("data/case-studies.json", b64, "Update case study: " + item.slug, state.sha).then(function (res) {
      state.sha = res.content.sha;
      status("Saved — \"" + item.title + "\" is live.");
      closeEditor();
      renderList();
    });
  }).catch(function (err) {
    console.error(err);
    status(err.message, true);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  initSettingsPanel();
  document.getElementById("btn-reload").addEventListener("click", loadCaseStudies);
  document.getElementById("btn-add-new").addEventListener("click", function () { openEditor(null); });
  document.getElementById("btn-cancel-edit").addEventListener("click", closeEditor);
  document.getElementById("editor-form").addEventListener("submit", saveEditor);
  document.getElementById("editor-form").custom.addEventListener("change", toggleCustomFields);

  if (settings().token) loadCaseStudies();
});
