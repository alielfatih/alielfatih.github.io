/**
 * ATS CV Viewer Controller (/cv/)
 * - Default (/cv/): shows the owner's published CV (data/data.json).
 * - Draft (/cv/?source=draft): shows the user's own CV draft created in /cv-editor/ or imported in /cv-parser/.
 */
import { fetchCanonicalData, loadLocalDraft, saveLocalDraft, clearLocalDraft, exportJsonDownload, getDataSource } from "./store.js?v=5";
import { CV_PRESETS } from "./presets.js?v=5";
import { renderCvPaperHtml, analyzeCvAts } from "./cv-render.js?v=5";
import { downloadAtsPdf } from "./pdf-engine.js?v=5";
import { initThemeAndNav, escapeHtml, copyToClipboard, showToast } from "./theme.js?v=5";
import { t, onLanguageChange } from "./i18n.js?v=5";

let state = null;
let mode = "owner"; // "owner" | "draft" | "imported"

function isDraftMode() {
  return mode === "draft" || mode === "imported";
}

function pureCvHref() {
  return isDraftMode() ? "/mycv/?source=draft" : "/mycv/";
}

function renderViewer() {
  const container = document.getElementById("cv-viewer-container");
  const titleEl = document.getElementById("viewer-page-title");
  if (titleEl) {
    titleEl.textContent = isDraftMode() ? t("cv.draftTitle") : t("cv.title");
  }

  // Update Pure CV links to match whichever CV is currently being viewed
  document.querySelectorAll("[data-pure-cv-link]").forEach((link) => {
    link.setAttribute("href", pureCvHref());
  });

  if (container) {
    if (isDraftMode() && !state) {
      container.innerHTML = `<div style="padding:3rem;text-align:center;color:var(--text-secondary);max-width:460px;">
        <p style="margin-bottom:1.1rem;">${escapeHtml(t("cv.emptyDraft"))}</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;justify-content:center;">
          <a class="btn btn-primary" href="../cv-editor/">${escapeHtml(t("nav.openBuilder"))}</a>
          <a class="btn btn-secondary" href="../cv/">${escapeHtml(t("cv.backToOwner"))}</a>
        </div>
      </div>`;
      return;
    }
    container.innerHTML = renderCvPaperHtml(state);
  }

  const srcEl = document.getElementById("viewer-source-label");
  if (srcEl) {
    const rawDate = state.meta?.updatedAt || "2026-12-19";
    if (mode === "imported") srcEl.textContent = t("cv.sourceImported");
    else if (mode === "draft") srcEl.textContent = t("cv.sourceDraft");
    else srcEl.textContent = t("cv.sourceOwner", { date: rawDate });
  }

  document.title = `${state.profile?.fullName || "Ali Elfatih"} — ATS CV`;

  const paperSelect = document.getElementById("paper-size-select");
  if (paperSelect) paperSelect.value = state.meta?.paperSize || "a4";

  const fontSelect = document.getElementById("font-style-select");
  if (fontSelect) fontSelect.value = state.meta?.cvFont || "sans";

  // Source switch button (Owner <-> User Draft)
  const switchBtn = document.getElementById("viewer-switch-source-btn");
  if (switchBtn) {
    const hasDraft = Boolean(loadLocalDraft());
    if (isDraftMode()) {
      switchBtn.hidden = false;
      switchBtn.textContent = t("cv.backToOwner");
      switchBtn.setAttribute("href", "../cv/");
    } else if (hasDraft) {
      switchBtn.hidden = false;
      switchBtn.textContent = t("cv.openMyDraft");
      switchBtn.setAttribute("href", "../cv/?source=draft");
    } else {
      switchBtn.hidden = true;
    }
  }

  // ATS Readiness analysis
  const analysis = analyzeCvAts(state);
  const valEl = document.getElementById("ats-score-value");
  const badgeEl = document.getElementById("ats-score-badge");
  const listEl = document.getElementById("ats-checks-list");
  if (valEl) valEl.textContent = `${analysis.score}/100`;
  if (badgeEl) {
    badgeEl.textContent =
      analysis.score >= 85 ? t("cv.atsReady") : analysis.score >= 65 ? t("cv.good") : t("cv.needsWork");
    badgeEl.className = `badge ${analysis.score >= 85 ? "badge-success" : analysis.score >= 65 ? "badge-teal" : "badge-warning"}`;
  }
  if (listEl) {
    listEl.innerHTML = analysis.checks
      .map(
        (c) => `<li class="ats-check-item is-${c.status}">
          <span class="ats-check-dot" aria-hidden="true"></span>
          <span>${escapeHtml(c.text)}</span>
        </li>`
      )
      .join("");
  }

  // Preset buttons (apply onto the user's draft and redirect to ?source=draft so owner CV stays untouched)
  const presetList = document.getElementById("quick-preset-list");
  if (presetList) {
    presetList.innerHTML = CV_PRESETS.map((pr) => {
      const active = isDraftMode() && state.meta?.presetId === pr.id;
      return `<button type="button" class="btn btn-sm ${active ? "btn-primary" : "btn-secondary"}" style="justify-content:space-between;width:100%;" data-apply-preset="${escapeHtml(pr.id)}">
        <span>${escapeHtml(t(`preset.${pr.id}.name`))}</span>
        <span class="mono" style="font-size:0.68rem;opacity:0.8;">${escapeHtml(t(`preset.${pr.id}.tag`))}</span>
      </button>`;
    }).join("");

    presetList.querySelectorAll("[data-apply-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = CV_PRESETS.find((p) => p.id === btn.getAttribute("data-apply-preset"));
        if (!preset) return;
        const base = isDraftMode() ? state : { profile: {}, meta: {} };
        const next = preset.build(base);
        state = saveLocalDraft({ ...base, ...next }, "local");
        mode = "draft";
        const url = new URL(window.location.href);
        url.searchParams.set("source", "draft");
        window.history.replaceState({}, "", url.toString());
        renderViewer();
        showToast(`Loaded "${preset.name}" into your draft`, "success");
      });
    });
  }
}

async function init() {
  initThemeAndNav();

  // Support convenient query redirects like /cv/?mode=edit or /cv/?mode=parse
  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") === "edit") {
    window.location.replace("../cv-editor/");
    return;
  }
  if (params.get("mode") === "parse") {
    window.location.replace("../cv-parser/");
    return;
  }

  const wantDraft = params.get("source") === "draft";
  if (wantDraft) {
    const draft = loadLocalDraft();
    state = draft;
    mode = draft ? (getDataSource() === "imported" ? "imported" : "draft") : "draft";
  } else {
    state = await fetchCanonicalData();
    mode = "owner";
  }

  renderViewer();
  onLanguageChange(() => renderViewer());

  document.getElementById("paper-size-select")?.addEventListener("change", (e) => {
    if (!state) return;
    state.meta.paperSize = e.target.value;
    if (isDraftMode()) {
      state = saveLocalDraft(state, mode === "imported" ? "imported" : "local");
    }
    renderViewer();
  });

  document.getElementById("font-style-select")?.addEventListener("change", (e) => {
    if (!state) return;
    state.meta.cvFont = e.target.value;
    if (isDraftMode()) {
      state = saveLocalDraft(state, mode === "imported" ? "imported" : "local");
    }
    renderViewer();
  });

  document.getElementById("download-pdf-btn")?.addEventListener("click", () => {
    if (!state) return;
    try {
      const res = downloadAtsPdf(state);
      showToast(`Exported ${res.filename} (${res.pageCount} page${res.pageCount > 1 ? "s" : ""}, ATS-ready)`, "success");
    } catch (err) {
      console.error(err);
      showToast(`PDF export failed: ${err.message}`, "error");
    }
  });

  document.getElementById("print-cv-btn")?.addEventListener("click", () => window.print());

  document.getElementById("download-json-btn")?.addEventListener("click", () => {
    if (!state) return;
    exportJsonDownload(state, "data.json");
    showToast("Exported data.json", "success");
  });

  document.getElementById("copy-link-btn")?.addEventListener("click", () => {
    const absolutePureUrl = new URL(pureCvHref(), window.location.origin).href;
    copyToClipboard(absolutePureUrl, "Pure CV link copied");
  });

  document.getElementById("viewer-reset-btn")?.addEventListener("click", async () => {
    clearLocalDraft();
    state = await fetchCanonicalData();
    mode = "owner";
    const url = new URL(window.location.href);
    url.searchParams.delete("source");
    window.history.replaceState({}, "", url.toString());
    renderViewer();
    showToast("Showing default published CV", "success");
  });
}

init().catch((err) => {
  console.error(err);
  const c = document.getElementById("cv-viewer-container");
  if (c) c.innerHTML = `<div style="padding:2rem;color:var(--danger);">Failed to load CV data. Serve this site over HTTP.</div>`;
});
