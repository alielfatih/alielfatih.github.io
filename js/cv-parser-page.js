/**
 * Client-Side PDF & Raw Text CV Parser Page Controller (/cv-parser/)
 */
import { fetchCanonicalData, saveLocalDraft, exportJsonDownload, normalizeCvData } from "./store.js?v=5";
import { parsePdfBuffer, parseTextOrJson } from "./pdf-parser.js?v=5";
import { generateAtsPdf, downloadAtsPdf } from "./pdf-engine.js?v=5";
import { renderCvPaperHtml } from "./cv-render.js?v=5";
import { initThemeAndNav, escapeHtml, showToast } from "./theme.js?v=5";
import { t, onLanguageChange } from "./i18n.js?v=5";

let parsedResult = null;

function renderParsedResult(result, fileName = "input") {
  parsedResult = result;
  const out = document.getElementById("parsed-output");
  const previewSec = document.getElementById("parsed-preview-section");
  const previewWrap = document.getElementById("parsed-preview-wrap");
  if (!out) return;

  const isExact = result.mode === "exact-json";
  const d = result.data;
  const secCount = (d.sections || []).length;
  const entryCount = (d.sections || []).reduce((acc, s) => acc + (s.entries?.length || s.items?.length || (s.text ? 1 : 0)), 0);

  out.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.65rem;">
      <div>
        <div class="mono" style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;">Source: ${escapeHtml(fileName)}</div>
        <h3 style="font-size:1.12rem;margin-top:0.15rem;">${escapeHtml(d.profile?.fullName || "Parsed CV")}</h3>
      </div>
      <span class="badge ${isExact ? "badge-success" : "badge-warning"}">
        ${escapeHtml(isExact ? t("parser.lossless") : t("parser.heuristic"))}
      </span>
    </div>

    ${(result.warnings || []).map((w) => `<div style="padding:0.65rem 0.85rem;border-radius:var(--radius-xs);background:var(--warning-soft);border:1px solid var(--warning-border);color:var(--warning);font-size:0.82rem;">${escapeHtml(w)}</div>`).join("")}

    <div class="metrics-grid" style="grid-template-columns:repeat(3,1fr);">
      <div class="metric-tile">
        <div class="metric-code">SECTIONS</div>
        <div class="metric-val tabular">${secCount}</div>
      </div>
      <div class="metric-tile">
        <div class="metric-code">ITEMS</div>
        <div class="metric-val tabular">${entryCount}</div>
      </div>
      <div class="metric-tile">
        <div class="metric-code">EMAIL</div>
        <div class="metric-val" style="font-size:0.82rem;word-break:break-all;">${escapeHtml(d.profile?.contact?.email || "—")}</div>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:0.4rem;">
      <div class="ats-group-label">${escapeHtml(t("parser.detectedSections"))}</div>
      ${(d.sections || [])
        .map(
          (s) => `<div class="parsed-section-pill">
            <strong>${escapeHtml(s.title)}</strong>
            <span class="badge mono">${escapeHtml(s.type)} · ${s.entries?.length ?? s.items?.length ?? (s.text ? 1 : 0)}</span>
          </div>`
        )
        .join("") || `<p style="font-size:0.84rem;color:var(--text-muted);">No sections detected yet.</p>`}
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
      <button type="button" class="btn btn-primary" id="save-open-editor-btn">${escapeHtml(t("parser.openEditor"))}</button>
      <button type="button" class="btn btn-secondary" id="save-open-viewer-btn">${escapeHtml(t("parser.openViewer"))}</button>
      <button type="button" class="btn btn-secondary btn-sm" id="reexport-pdf-btn">${escapeHtml(t("parser.reexportPdf"))}</button>
      <button type="button" class="btn btn-ghost btn-sm" id="download-parsed-json-btn">${escapeHtml(t("parser.downloadJson"))}</button>
    </div>

    <div>
      <div class="ats-group-label">${escapeHtml(t("parser.extractedText"))}</div>
      <div class="raw-text-box">${escapeHtml(result.rawText || "(No raw text)")}</div>
    </div>
  `;

  document.getElementById("save-open-editor-btn")?.addEventListener("click", () => {
    saveLocalDraft(parsedResult.data, "imported");
    window.location.href = "../cv-editor/";
  });
  document.getElementById("save-open-viewer-btn")?.addEventListener("click", () => {
    saveLocalDraft(parsedResult.data, "imported");
    window.location.href = "../cv/?source=draft";
  });
  document.getElementById("reexport-pdf-btn")?.addEventListener("click", () => {
    const res = downloadAtsPdf(parsedResult.data);
    showToast(`Re-exported ${res.filename}`, "success");
  });
  document.getElementById("download-parsed-json-btn")?.addEventListener("click", () => {
    exportJsonDownload(parsedResult.data, "parsed-cv-data.json");
    showToast("Downloaded parsed JSON", "success");
  });

  if (previewSec && previewWrap) {
    previewSec.hidden = false;
    previewWrap.innerHTML = renderCvPaperHtml(d);
  }
}

function showParseError(msg) {
  const out = document.getElementById("parsed-output");
  if (!out) return;
  out.innerHTML = `<div style="padding:1rem;border-radius:var(--radius-sm);background:var(--danger-soft);border:1px solid var(--danger-border);color:var(--danger);font-size:0.9rem;">
    <strong>Could not parse input:</strong> ${escapeHtml(msg)}
  </div>`;
  showToast(msg, "error");
}

async function handleFile(file) {
  if (!file) return;
  try {
    if (file.name.toLowerCase().endsWith(".json") || file.type === "application/json") {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const data = parsed?.studio === "alielfatih-ats-cv-studio" && parsed.data ? parsed.data : parsed;
      renderParsedResult(
        { mode: "exact-json", data: normalizeCvData(data), rawText: text.slice(0, 4000), warnings: [] },
        file.name
      );
      showToast(`Imported ${file.name} losslessly`, "success");
      return;
    }
    const buf = await file.arrayBuffer();
    const res = await parsePdfBuffer(buf);
    renderParsedResult(res, file.name);
    showToast(
      res.mode === "exact-json"
        ? "Restored CV losslessly from PDF metadata!"
        : "Extracted text & reconstructed CV sections",
      "success"
    );
  } catch (err) {
    console.error(err);
    showParseError(err.message || "Unexpected error while reading file.");
  }
}

function init() {
  initThemeAndNav();

  const dz = document.getElementById("pdf-dropzone");
  const input = document.getElementById("pdf-file-input");

  dz?.addEventListener("click", () => input?.click());
  dz?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      input?.click();
    }
  });
  dz?.addEventListener("dragover", (e) => {
    e.preventDefault();
    dz.classList.add("is-dragover");
  });
  dz?.addEventListener("dragleave", () => dz.classList.remove("is-dragover"));
  dz?.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("is-dragover");
    const file = e.dataTransfer?.files?.[0];
    handleFile(file);
  });
  input?.addEventListener("change", () => {
    const file = input.files?.[0];
    handleFile(file);
    input.value = "";
  });

  document.getElementById("parse-text-btn")?.addEventListener("click", () => {
    const raw = document.getElementById("raw-text-input")?.value || "";
    try {
      const res = parseTextOrJson(raw);
      renderParsedResult(res, "Pasted Content");
      showToast("Parsed content successfully", "success");
    } catch (err) {
      showParseError(err.message || "Invalid text or JSON input.");
    }
  });

  // Live Round-Trip Demo: Export published CV to PDF bytes in memory -> Re-parse with parsePdfBuffer!
  document.getElementById("test-roundtrip-btn")?.addEventListener("click", async () => {
    try {
      const data = await fetchCanonicalData();
      const pdf = generateAtsPdf(data);
      const res = await parsePdfBuffer(pdf.bytes.buffer);
      renderParsedResult(res, `Round-Trip Demo (${pdf.filename})`);
      showToast(`Verified: Generated ${pdf.pageCount}-page PDF (${pdf.bytes.length} bytes) & re-parsed cleanly!`, "success");
    } catch (err) {
      console.error(err);
      showParseError(err.message || "Round-trip demo failed.");
    }
  });

  onLanguageChange(() => {
    if (parsedResult) renderParsedResult(parsedResult);
  });
}

init();
