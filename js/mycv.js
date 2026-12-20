/**
 * Pure ATS CV Route (/mycv/)
 * Renders strictly the CV document with zero site navigation, chrome, or extra UI.
 * - Default (/mycv/): always shows the published owner CV (data/data.json).
 * - Draft (/mycv/?source=draft): shows the visitor's own CV saved from /cv-editor/ or /cv-parser/.
 */
import { fetchCanonicalData, loadLocalDraft, createBlankCvData } from "./store.js?v=5";
import { renderCvPaperHtml } from "./cv-render.js?v=5";
import { getLang } from "./i18n.js?v=5";

function applyPrintPageSize(paperSize) {
  const existing = document.getElementById("pure-cv-page-rule");
  if (existing) existing.remove();
  const size = paperSize === "letter" ? "letter" : "A4";
  const style = document.createElement("style");
  style.id = "pure-cv-page-rule";
  style.textContent = `@media print { @page { size: ${size}; margin: 12mm; } }`;
  document.head.appendChild(style);
}

async function init() {
  const root = document.getElementById("pure-cv-root");
  if (!root) return;

  const lang = getLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  const params = new URLSearchParams(window.location.search);
  const wantDraft = params.get("source") === "draft";

  try {
    let data;
    if (wantDraft) {
      data = loadLocalDraft() || createBlankCvData();
    } else {
      data = await fetchCanonicalData();
    }

    const fullName = data?.profile?.fullName || (lang === "ar" ? "السيرة الذاتية" : "Curriculum Vitae");
    document.title = `${fullName} — CV`;
    const paperSize = data?.meta?.paperSize === "letter" ? "letter" : "a4";
    applyPrintPageSize(paperSize);

    root.innerHTML = renderCvPaperHtml(data);
    const paper = root.querySelector(".cv-paper");
    if (paper) paper.classList.add(paperSize === "letter" ? "paper-letter" : "paper-a4");
  } catch (err) {
    console.error("Failed to load CV:", err);
    root.innerHTML = `<article class="cv-paper"><p>Unable to load CV data.</p></article>`;
  }
}

init();
