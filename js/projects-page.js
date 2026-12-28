/**
 * All Projects & Front-End Design Work Controller (/projects/)
 * - Loads canonical data/data.json and layers optional local preview additions
 * - Search + category filter for all projects
 * - Front-End Design Work section with embedded live preview modal (Desktop / Mobile)
 * - Easy "Add Project" modal: preview locally, copy JSON snippet, or export updated data.json
 */
import { fetchCanonicalData, exportJsonDownload, deepClone } from "./store.js?v=5";
import { initThemeAndNav, escapeHtml, safeUrl, copyToClipboard, showToast, slugify } from "./theme.js?v=5";
import { getLang, t, onLanguageChange, AR_PROFILE_CONTENT } from "./i18n.js?v=5";

const EXTRA_KEY = "ae_extra_projects_v1";

const CAT_KEY_MAP = {
  All: "projects.cat.all",
  HealthTech: "projects.cat.healthtech",
  "Web Apps": "projects.cat.webapps",
  Tools: "projects.cat.tools"
};

let canonicalData = null;
let selectedCategory = "All";
let searchQuery = "";

function loadExtras() {
  try {
    const raw = localStorage.getItem(EXTRA_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      frontendDesigns: Array.isArray(parsed.frontendDesigns) ? parsed.frontendDesigns : []
    };
  } catch {
    return { projects: [], frontendDesigns: [] };
  }
}

function saveExtras(extras) {
  try {
    localStorage.setItem(EXTRA_KEY, JSON.stringify(extras));
  } catch (err) {
    console.warn("Could not persist local project additions:", err);
  }
}

function getMergedData() {
  const base = deepClone(canonicalData || {});
  const extras = loadExtras();
  base.projects = [...(base.projects || []), ...extras.projects];
  base.frontendDesigns = [...(base.frontendDesigns || []), ...extras.frontendDesigns];
  return base;
}

function translateCat(cat) {
  const key = CAT_KEY_MAP[cat];
  return key ? t(key) : cat;
}

function localizeProject(pr) {
  if (getLang() !== "ar") return pr;
  const tr = AR_PROFILE_CONTENT.projects?.[pr.id];
  return tr ? { ...pr, ...tr } : pr;
}

function renderLocalBanner() {
  const extras = loadExtras();
  const count = extras.projects.length + extras.frontendDesigns.length;
  const banner = document.getElementById("local-additions-banner");
  const txt = document.getElementById("local-additions-text");
  if (!banner || !txt) return;
  if (count === 0) {
    banner.hidden = true;
    return;
  }
  banner.hidden = false;
  txt.textContent = t("projects.localAddedBadge", { n: count });
}

function renderAllProjects() {
  const merged = getMergedData();
  const projects = (merged.projects || []).map(localizeProject);
  const filtersEl = document.getElementById("all-project-filters");
  const gridEl = document.getElementById("all-projects-grid");
  if (!filtersEl || !gridEl) return;

  const categories = ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))];
  if (!categories.includes(selectedCategory)) selectedCategory = "All";

  filtersEl.innerHTML = categories
    .map(
      (cat) =>
        `<button type="button" class="filter-pill ${cat === selectedCategory ? "is-active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(translateCat(cat))}</button>`
    )
    .join("");

  filtersEl.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCategory = btn.getAttribute("data-cat");
      renderAllProjects();
    });
  });

  const q = searchQuery.trim().toLowerCase();
  const shown = projects.filter((p) => {
    const catOk = selectedCategory === "All" || p.category === selectedCategory;
    if (!catOk) return false;
    if (!q) return true;
    const hay = `${p.title} ${p.summary} ${p.category} ${(p.tags || []).join(" ")}`.toLowerCase();
    return hay.includes(q);
  });

  if (!shown.length) {
    gridEl.innerHTML = `<div class="empty-state">${escapeHtml(t("projects.empty"))}</div>`;
    return;
  }

  gridEl.innerHTML = shown
    .map((proj) => {
      const statusBadge =
        proj.status === "Live" ? "badge-success" : proj.status === "Ongoing" ? "badge-dev" : "badge-teal";
      const liveHref = safeUrl(proj.liveUrl);
      const repoHref = safeUrl(proj.repoUrl);
      const isInternal = liveHref && (liveHref.startsWith("/") || liveHref.startsWith("./") || liveHref.startsWith("../"));
      // Adjust relative ./ links from /projects/ to root
      const adjustedLive = liveHref && liveHref.startsWith("./") ? `.${liveHref}` : liveHref;
      return `<article class="project-card">
        <div class="project-top">
          <span class="badge badge-teal">${escapeHtml(translateCat(proj.category || "Project"))}</span>
          <div style="display:flex;gap:0.35rem;align-items:center;">
            ${proj.featured ? `<span class="badge">★</span>` : ""}
            <span class="badge ${statusBadge}">${escapeHtml(proj.status || "Active")}</span>
          </div>
        </div>
        <h3 class="project-title">${escapeHtml(proj.title)}</h3>
        <p class="project-summary">${escapeHtml(proj.summary || "")}</p>
        <div class="tag-row">
          ${(proj.tags || []).slice(0, 6).map((tg) => `<span class="tag">${escapeHtml(tg)}</span>`).join("")}
        </div>
        <div class="project-actions">
          <button type="button" class="btn btn-sm btn-secondary" data-open-case="${escapeHtml(proj.id)}">${escapeHtml(t("projects.caseStudy"))}</button>
          ${adjustedLive ? `<a class="btn btn-sm btn-primary" href="${escapeHtml(adjustedLive)}"${isInternal ? "" : ' target="_blank" rel="noopener noreferrer"'}>${escapeHtml(t("projects.liveDemo"))}</a>` : ""}
          ${repoHref ? `<a class="btn btn-sm btn-ghost" href="${escapeHtml(repoHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("projects.code"))}</a>` : ""}
        </div>
      </article>`;
    })
    .join("");

  gridEl.querySelectorAll("[data-open-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const proj = projects.find((p) => p.id === btn.getAttribute("data-open-case"));
      if (proj) openCaseStudyModal(proj);
    });
  });
}

function renderDesigns() {
  const designs = getMergedData().frontendDesigns || [];
  const grid = document.getElementById("frontend-designs-grid");
  if (!grid) return;

  if (!designs.length) {
    grid.innerHTML = `<div class="empty-state">No front-end designs listed yet. Click "+ Add Design" to add one!</div>`;
    return;
  }

  grid.innerHTML = designs
    .map((d) => {
      const liveHref = safeUrl(d.liveUrl);
      const repoHref = safeUrl(d.repoUrl);
      const hostLabel = liveHref ? liveHref.replace(/^https?:\/\//i, "").replace(/\/$/, "") : "Preview";
      return `<article class="design-card">
        <div class="design-preview-stage">
          <div class="design-preview-chrome">
            <span class="design-preview-dots" aria-hidden="true"><span></span><span></span><span></span></span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:70%;" dir="ltr">${escapeHtml(hostLabel)}</span>
            <span>${escapeHtml(d.year || "")}</span>
          </div>
          <div class="design-iframe-wrap">
            ${liveHref ? `<iframe src="${escapeHtml(liveHref)}" loading="lazy" title="${escapeHtml(d.title)} thumbnail" sandbox="allow-scripts allow-same-origin"></iframe>` : ""}
            <div class="design-preview-overlay">
              ${liveHref ? `<button type="button" class="btn btn-primary btn-sm" data-open-preview="${escapeHtml(d.id)}">${escapeHtml(t("projects.previewLive"))}</button>` : ""}
            </div>
          </div>
        </div>
        <div class="design-body">
          <h3>${escapeHtml(d.title)}</h3>
          <p>${escapeHtml(d.summary || "")}</p>
          <div class="tag-row" style="margin-bottom:0.25rem;">
            ${(d.tags || []).slice(0, 6).map((tg) => `<span class="tag">${escapeHtml(tg)}</span>`).join("")}
          </div>
          <div class="project-actions">
            ${liveHref ? `<button type="button" class="btn btn-sm btn-primary" data-open-preview="${escapeHtml(d.id)}">${escapeHtml(t("projects.previewLive"))}</button>` : ""}
            ${liveHref ? `<a class="btn btn-sm btn-secondary" href="${escapeHtml(liveHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("projects.liveDemo"))}</a>` : ""}
            ${repoHref ? `<a class="btn btn-sm btn-ghost" href="${escapeHtml(repoHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("projects.code"))}</a>` : ""}
          </div>
        </div>
      </article>`;
    })
    .join("");

  grid.querySelectorAll("[data-open-preview]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = designs.find((item) => item.id === btn.getAttribute("data-open-preview"));
      if (d) openPreviewModal(d);
    });
  });
}

function openCaseStudyModal(proj) {
  const modal = document.getElementById("project-modal");
  const title = document.getElementById("modal-title");
  const badges = document.getElementById("modal-badges");
  const body = document.getElementById("modal-body");
  if (!modal || !title || !body) return;

  title.textContent = proj.title;
  badges.innerHTML = `
    <span class="badge badge-teal">${escapeHtml(translateCat(proj.category || "Project"))}</span>
    <span class="badge">${escapeHtml(proj.status || "Active")}</span>
    ${proj.year ? `<span class="badge mono">${escapeHtml(proj.year)}</span>` : ""}
  `;
  const liveHref = safeUrl(proj.liveUrl);
  const adjustedLive = liveHref && liveHref.startsWith("./") ? `.${liveHref}` : liveHref;
  const repoHref = safeUrl(proj.repoUrl);
  body.innerHTML = `
    <p style="color:var(--text-secondary);line-height:1.62;">${escapeHtml(proj.summary || "")}</p>
    ${proj.problem ? `<div class="case-section"><h4>${escapeHtml(t("projects.problem"))}</h4><p style="color:var(--text-secondary);">${escapeHtml(proj.problem)}</p></div>` : ""}
    ${proj.approach ? `<div class="case-section"><h4>${escapeHtml(t("projects.approach"))}</h4><p style="color:var(--text-secondary);">${escapeHtml(proj.approach)}</p></div>` : ""}
    ${(proj.outcomes || []).length ? `<div class="case-section"><h4>${escapeHtml(t("projects.outcomes"))}</h4><ul class="case-list">${proj.outcomes.map((o) => `<li>${escapeHtml(o)}</li>`).join("")}</ul></div>` : ""}
    <div class="case-section">
      <h4>${escapeHtml(t("projects.stack"))}</h4>
      <div class="tag-row" style="margin-top:0.35rem;margin-bottom:0;">
        ${(proj.tags || []).map((tg) => `<span class="tag">${escapeHtml(tg)}</span>`).join("")}
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1.4rem;padding-top:1rem;border-top:1px solid var(--border);">
      ${adjustedLive ? `<a class="btn btn-primary" href="${escapeHtml(adjustedLive)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("projects.openLive"))}</a>` : ""}
      ${repoHref ? `<a class="btn btn-secondary" href="${escapeHtml(repoHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("projects.viewSource"))}</a>` : ""}
    </div>
  `;
  modal.classList.add("is-open");
}

function openPreviewModal(design) {
  const modal = document.getElementById("preview-modal");
  const title = document.getElementById("preview-modal-title");
  const urlEl = document.getElementById("preview-modal-url");
  const iframe = document.getElementById("preview-iframe");
  const openTab = document.getElementById("preview-open-tab");
  const openRepo = document.getElementById("preview-open-repo");
  if (!modal || !iframe) return;

  const liveHref = safeUrl(design.liveUrl);
  const repoHref = safeUrl(design.repoUrl);
  title.textContent = design.title;
  urlEl.textContent = liveHref;
  iframe.src = liveHref;
  iframe.classList.remove("is-mobile");
  document.getElementById("vp-desktop-btn")?.classList.replace("btn-secondary", "btn-primary");
  document.getElementById("vp-mobile-btn")?.classList.replace("btn-primary", "btn-secondary");
  if (openTab) {
    openTab.href = liveHref || "#";
    openTab.hidden = !liveHref;
  }
  if (openRepo) {
    openRepo.href = repoHref || "#";
    openRepo.hidden = !repoHref;
  }
  modal.classList.add("is-open");
}

function buildFormEntry() {
  const kind = document.getElementById("ap-kind")?.value || "project";
  const title = (document.getElementById("ap-title")?.value || "").trim();
  const summary = (document.getElementById("ap-summary")?.value || "").trim();
  const year = (document.getElementById("ap-year")?.value || "2026").trim();
  const tags = (document.getElementById("ap-tags")?.value || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  const liveUrl = (document.getElementById("ap-liveUrl")?.value || "").trim();
  const repoUrl = (document.getElementById("ap-repoUrl")?.value || "").trim();

  if (kind === "design") {
    return {
      kind,
      entry: {
        id: `fe-${slugify(title)}-${Date.now().toString(36).slice(-3)}`,
        title,
        summary,
        tags,
        liveUrl,
        repoUrl,
        year
      }
    };
  }
  return {
    kind,
    entry: {
      id: `proj-${slugify(title)}-${Date.now().toString(36).slice(-3)}`,
      title,
      category: document.getElementById("ap-category")?.value || "Tools",
      status: document.getElementById("ap-status")?.value || "Live",
      year,
      summary,
      problem: "",
      approach: "",
      outcomes: [],
      tags,
      liveUrl,
      repoUrl,
      featured: Boolean(document.getElementById("ap-featured")?.checked)
    }
  };
}

function initModals() {
  const closeModal = (id) => {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove("is-open");
    if (id === "preview-modal") {
      const ifr = document.getElementById("preview-iframe");
      if (ifr) ifr.src = "about:blank";
    }
  };

  ["project-modal", "preview-modal", "add-modal"].forEach((id) => {
    const m = document.getElementById(id);
    m?.addEventListener("click", (e) => {
      if (e.target === m) closeModal(id);
    });
  });
  document.getElementById("modal-close")?.addEventListener("click", () => closeModal("project-modal"));
  document.getElementById("preview-modal-close")?.addEventListener("click", () => closeModal("preview-modal"));
  document.getElementById("add-modal-close")?.addEventListener("click", () => closeModal("add-modal"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") ["project-modal", "preview-modal", "add-modal"].forEach(closeModal);
  });

  // Preview viewport switcher
  const deskBtn = document.getElementById("vp-desktop-btn");
  const mobBtn = document.getElementById("vp-mobile-btn");
  const iframe = document.getElementById("preview-iframe");
  deskBtn?.addEventListener("click", () => {
    iframe?.classList.remove("is-mobile");
    deskBtn.classList.replace("btn-secondary", "btn-primary");
    mobBtn?.classList.replace("btn-primary", "btn-secondary");
  });
  mobBtn?.addEventListener("click", () => {
    iframe?.classList.add("is-mobile");
    mobBtn.classList.replace("btn-secondary", "btn-primary");
    deskBtn?.classList.replace("btn-primary", "btn-secondary");
  });

  // Open add modal
  const kindSel = document.getElementById("ap-kind");
  const syncKindVisibility = () => {
    const isDesign = kindSel?.value === "design";
    document.querySelectorAll("[data-project-only]").forEach((el) => {
      el.hidden = isDesign;
    });
  };
  kindSel?.addEventListener("change", syncKindVisibility);

  document.getElementById("open-add-modal-btn")?.addEventListener("click", () => {
    if (kindSel) kindSel.value = "project";
    syncKindVisibility();
    document.getElementById("add-modal")?.classList.add("is-open");
  });
  document.getElementById("open-add-design-btn")?.addEventListener("click", () => {
    if (kindSel) kindSel.value = "design";
    syncKindVisibility();
    document.getElementById("add-modal")?.classList.add("is-open");
  });

  document.getElementById("add-project-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const { kind, entry } = buildFormEntry();
    if (!entry.title || !entry.summary) return;
    const extras = loadExtras();
    if (kind === "design") extras.frontendDesigns.push(entry);
    else extras.projects.push(entry);
    saveExtras(extras);
    renderLocalBanner();
    renderAllProjects();
    renderDesigns();
    const snippetWrap = document.getElementById("snippet-wrap");
    const snippetOut = document.getElementById("snippet-output");
    if (snippetWrap && snippetOut) {
      snippetWrap.hidden = false;
      snippetOut.textContent = JSON.stringify(entry, null, 2);
    }
    showToast(`Added "${entry.title}" locally — export data.json to persist!`, "success");
  });

  document.getElementById("copy-snippet-btn")?.addEventListener("click", () => {
    const { entry } = buildFormEntry();
    const snippet = JSON.stringify(entry, null, 2);
    const snippetWrap = document.getElementById("snippet-wrap");
    const snippetOut = document.getElementById("snippet-output");
    if (snippetWrap && snippetOut) {
      snippetWrap.hidden = false;
      snippetOut.textContent = snippet;
    }
    copyToClipboard(snippet, "JSON snippet copied");
  });

  const exportFull = () => {
    exportJsonDownload(getMergedData(), "data.json");
    showToast("Downloaded updated data.json — replace data/data.json and commit!", "success");
  };
  document.getElementById("download-updated-json-btn")?.addEventListener("click", exportFull);
  document.getElementById("export-full-json-btn")?.addEventListener("click", exportFull);

  document.getElementById("reset-local-projects-btn")?.addEventListener("click", () => {
    if (!window.confirm("Clear all locally previewed project additions?")) return;
    localStorage.removeItem(EXTRA_KEY);
    renderLocalBanner();
    renderAllProjects();
    renderDesigns();
    showToast("Reset to canonical data/data.json", "success");
  });
}

async function init() {
  initThemeAndNav();
  initModals();
  const yr = document.getElementById("footer-year");
  if (yr) yr.textContent = String(new Date().getFullYear());

  try {
    canonicalData = await fetchCanonicalData();
    renderLocalBanner();
    renderAllProjects();
    renderDesigns();
    document.getElementById("project-search-input")?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderAllProjects();
    });
    onLanguageChange(() => {
      renderLocalBanner();
      renderAllProjects();
      renderDesigns();
    });
  } catch (err) {
    console.error("Failed to load projects:", err);
    const grid = document.getElementById("all-projects-grid");
    if (grid) grid.innerHTML = `<div class="empty-state">Unable to load data/data.json. Serve this site over HTTP.</div>`;
  }
}

init();
