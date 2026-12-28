/**
 * Universal Markdown Viewer Controller (/md/)
 * Fetches and renders any .md file from alielfatih.github.io/* (including sub-repos)
 * or raw.githubusercontent.com/alielfatih/* with TOC, copy code, raw toggle, print, and RTL support.
 */
import { renderMarkdown } from "./md-parser.js?v=5";
import { initThemeAndNav, escapeHtml, copyToClipboard, showToast } from "./theme.js?v=5";

let currentRaw = "";
let currentFileName = "document.md";
let currentResolvedUrl = "";
let showingRaw = false;

const QUICK_DOCS = [
  { path: "/README.md", title: "Portfolio README", desc: "Overview of routes & setup" },
  { path: "/docs/GUIDE.md", title: "Portfolio Guide", desc: "Adding projects, designs & CV updates" },
  { path: "/docs/API.md", title: "Portfolio Schema & API", desc: "data.json schema & JS modules" },
  { path: "/docs/MD_VIEWER.md", title: "Markdown Viewer Guide", desc: "Using /md/ across all sub-repos" },
  { path: "/cv-builder/GUIDE.md", title: "CV Builder Guide", desc: "Standalone ATS CV Builder how-to" },
  { path: "/cv-builder/API.md", title: "CV Builder API", desc: "PDF engine, parser & store API" }
];

function getRequestedSrc() {
  const params = new URLSearchParams(window.location.search);
  const direct = params.get("src") || params.get("file") || params.get("url");
  if (direct) return direct.trim();
  const hash = window.location.hash.replace(/^#/, "").trim();
  if (hash && (hash.startsWith("/") || /\.m(d|arkdown)$/i.test(hash))) {
    return hash;
  }
  return "";
}

function validateAndResolveSrc(rawSrc) {
  const cleaned = String(rawSrc || "").trim();
  if (!cleaned) return null;

  let url;
  try {
    url = new URL(cleaned.startsWith("/") ? cleaned : cleaned, window.location.origin);
  } catch {
    return null;
  }

  const isSameOrigin = url.origin === window.location.origin;
  const isOwnerRawGh =
    url.origin === "https://raw.githubusercontent.com" &&
    url.pathname.toLowerCase().startsWith("/alielfatih/");

  if (!isSameOrigin && !isOwnerRawGh) {
    throw new Error("Only Markdown files hosted on this site (or raw.githubusercontent.com/alielfatih/*) can be loaded here.");
  }

  if (url.pathname.includes("..")) {
    throw new Error("Invalid Markdown file path.");
  }

  return url;
}

function renderBreadcrumbs(url) {
  const el = document.getElementById("md-breadcrumbs");
  if (!el) return;

  const isSameOrigin = url.origin === window.location.origin;
  const parts = url.pathname.split("/").filter(Boolean);
  const crumbs = [`<a href="/">alielfatih.github.io</a>`];

  if (isSameOrigin) {
    let acc = "";
    parts.forEach((part, idx) => {
      acc += `/${part}`;
      const isLast = idx === parts.length - 1;
      if (isLast) {
        crumbs.push(`<span class="current" dir="ltr">${escapeHtml(decodeURIComponent(part))}</span>`);
      } else {
        crumbs.push(`<a href="${escapeHtml(acc)}/" dir="ltr">${escapeHtml(decodeURIComponent(part))}</a>`);
      }
    });
  } else {
    crumbs.push(`<span class="current" dir="ltr">${escapeHtml(url.hostname + url.pathname)}</span>`);
  }

  el.innerHTML = crumbs.join(`<span class="sep">/</span>`);
}

function bindCodeCopyButtons(container) {
  container.querySelectorAll("[data-copy-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.closest(".md-code-block")?.querySelector("code")?.textContent || "";
      copyToClipboard(code, "Code copied");
      const prev = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => {
        btn.textContent = prev;
      }, 1400);
    });
  });
}

function setupTocScrollSpy() {
  const tocLinks = Array.from(document.querySelectorAll("#md-toc-list a"));
  if (!tocLinks.length || typeof IntersectionObserver === "undefined") return;

  const headings = tocLinks
    .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          tocLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`));
        }
      });
    },
    { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
  );

  headings.forEach((h) => observer.observe(h));
}

function renderDocument(rawText, { baseSrcUrl = "", label = "" } = {}) {
  currentRaw = rawText;
  currentResolvedUrl = baseSrcUrl;
  showingRaw = false;

  const toggleBtn = document.getElementById("md-toggle-raw-btn");
  if (toggleBtn) toggleBtn.textContent = "Raw";

  const layout = document.getElementById("md-layout");
  const card = document.getElementById("md-content-card");
  const tocAside = document.getElementById("md-toc-aside");
  const tocList = document.getElementById("md-toc-list");
  if (!card || !layout || !tocAside || !tocList) return;

  const result = renderMarkdown(rawText, { baseSrcUrl });
  const titleFromH1 = rawText.match(/^#\s+(.+)$/m)?.[1]?.replace(/[*_`]/g, "").trim();
  document.title = `${result.meta?.title || titleFromH1 || label || currentFileName} — Markdown Viewer`;

  const fmHtml = result.meta
    ? `<div class="md-frontmatter-card">${Object.entries(result.meta)
        .map(([k, v]) => `<span><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</span>`)
        .join("")}</div>`
    : "";

  const metaStrip = `<div class="md-meta-strip">
    <span>${escapeHtml(currentFileName)}</span>
    <span>${result.words} words</span>
    <span>~${result.readMins} min read</span>
    <span>${result.docDir.toUpperCase()}</span>
  </div>`;

  card.innerHTML = `${metaStrip}${fmHtml}<article class="md-body" id="md-article" dir="${result.docDir}">${result.html}</article>`;
  bindCodeCopyButtons(card);

  // Set toolbar buttons active
  ["md-toggle-raw-btn", "md-download-btn", "md-copy-link-btn", "md-print-btn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.disabled = false;
  });
  const openRaw = document.getElementById("md-open-raw-link");
  if (openRaw && baseSrcUrl) {
    const rawUrl = new URL(baseSrcUrl);
    rawUrl.searchParams.set("raw", "1");
    openRaw.href = rawUrl.toString();
    openRaw.hidden = false;
  } else if (openRaw) {
    openRaw.hidden = true;
  }

  // TOC
  if (result.toc.length >= 2) {
    layout.classList.remove("no-toc");
    tocAside.hidden = false;
    tocList.innerHTML = result.toc
      .map(
        (item) =>
          `<li><a class="md-toc-lvl-${item.level}" href="#${escapeHtml(item.id)}" dir="auto">${escapeHtml(item.text)}</a></li>`
      )
      .join("");
    setupTocScrollSpy();
  } else {
    layout.classList.add("no-toc");
    tocAside.hidden = true;
    tocList.innerHTML = "";
  }

  // Scroll to hash target if present
  if (window.location.hash && window.location.hash.length > 1) {
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  }
}

function renderEmptyHub() {
  const layout = document.getElementById("md-layout");
  const card = document.getElementById("md-content-card");
  const tocAside = document.getElementById("md-toc-aside");
  if (layout) layout.classList.add("no-toc");
  if (tocAside) tocAside.hidden = true;
  if (!card) return;

  card.innerHTML = `
    <div class="md-empty-hub">
      <div>
        <span class="eyebrow">Markdown Renderer</span>
        <h1 style="font-size:clamp(1.6rem,3vw,2.2rem);margin:0.4rem 0 0.5rem;">Beautiful Markdown Viewer</h1>
        <p style="color:var(--text-secondary);">
          Open any <code>.md</code> file under <code>alielfatih.github.io</code> (main repo or any sub-repo) cleanly formatted with Table of Contents, code highlighting, tables, GitHub alerts, RTL support, and print styles.
        </p>
      </div>

      <form id="md-open-form" style="display:flex;flex-wrap:wrap;gap:0.55rem;">
        <input id="md-url-input" class="input mono" type="text" style="flex:1 1 280px;font-size:0.86rem;" placeholder="/docs/GUIDE.md or /McQuiz/README.md" dir="ltr" />
        <button type="submit" class="btn btn-primary">Render File</button>
      </form>

      <div class="md-dropzone" id="md-dropzone" tabindex="0" role="button" aria-label="Drop a local Markdown file">
        <strong style="display:block;margin-bottom:0.25rem;">Or drop a local <code>.md</code> file here</strong>
        <span style="font-size:0.84rem;color:var(--text-muted);">100% browser-based — your file never leaves your device.</span>
        <input type="file" id="md-file-input" accept=".md,.markdown,text/markdown,text/plain" hidden />
      </div>

      <div>
        <div class="field-label" style="margin-bottom:0.6rem;">Quick Docs</div>
        <div class="md-quick-grid">
          ${QUICK_DOCS.map(
            (d) => `<a class="md-quick-link" href="/md/?src=${encodeURIComponent(d.path)}">
              <strong>${escapeHtml(d.title)}</strong>
              <span style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(d.desc)}</span>
              <code>${escapeHtml(d.path)}</code>
            </a>`
          ).join("")}
        </div>
      </div>
    </div>
  `;

  document.getElementById("md-open-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("md-url-input")?.value.trim();
    if (!val) return;
    window.location.href = `/md/?src=${encodeURIComponent(val)}`;
  });

  const dz = document.getElementById("md-dropzone");
  const fi = document.getElementById("md-file-input");
  const readLocal = async (file) => {
    if (!file) return;
    const text = await file.text();
    currentFileName = file.name;
    const bc = document.getElementById("md-breadcrumbs");
    if (bc) bc.innerHTML = `<a href="/">alielfatih.github.io</a><span class="sep">/</span><a href="/md/">md</a><span class="sep">/</span><span class="current">${escapeHtml(file.name)}</span>`;
    renderDocument(text, { baseSrcUrl: "", label: file.name });
  };
  dz?.addEventListener("click", () => fi?.click());
  dz?.addEventListener("dragover", (e) => {
    e.preventDefault();
    dz.classList.add("is-dragover");
  });
  dz?.addEventListener("dragleave", () => dz.classList.remove("is-dragover"));
  dz?.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("is-dragover");
    readLocal(e.dataTransfer?.files?.[0]);
  });
  fi?.addEventListener("change", () => readLocal(fi.files?.[0]));
}

function renderError(message, srcStr = "") {
  const layout = document.getElementById("md-layout");
  const card = document.getElementById("md-content-card");
  const tocAside = document.getElementById("md-toc-aside");
  if (layout) layout.classList.add("no-toc");
  if (tocAside) tocAside.hidden = true;
  if (!card) return;
  card.innerHTML = `
    <div style="padding:1rem 0;">
      <span class="badge badge-warning" style="margin-bottom:0.75rem;">Could not render Markdown</span>
      <h1 style="font-size:1.35rem;margin-bottom:0.5rem;">${escapeHtml(message)}</h1>
      ${srcStr ? `<p class="mono" style="font-size:0.82rem;color:var(--text-muted);margin-bottom:1.1rem;" dir="ltr">${escapeHtml(srcStr)}</p>` : ""}
      <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
        <a class="btn btn-primary btn-sm" href="/md/">Open Markdown Hub</a>
        <a class="btn btn-secondary btn-sm" href="/">← Portfolio</a>
      </div>
    </div>
  `;
}

function initActions() {
  document.getElementById("md-toggle-raw-btn")?.addEventListener("click", (e) => {
    if (!currentRaw) return;
    showingRaw = !showingRaw;
    e.currentTarget.textContent = showingRaw ? "Rendered" : "Raw";
    const card = document.getElementById("md-content-card");
    if (!card) return;
    if (showingRaw) {
      card.innerHTML = `<pre class="md-raw-view">${escapeHtml(currentRaw)}</pre>`;
    } else {
      renderDocument(currentRaw, { baseSrcUrl: currentResolvedUrl, label: currentFileName });
    }
  });

  document.getElementById("md-download-btn")?.addEventListener("click", () => {
    if (!currentRaw) return;
    const blob = new Blob([currentRaw], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = currentFileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  document.getElementById("md-copy-link-btn")?.addEventListener("click", () => {
    copyToClipboard(window.location.href, "Link copied");
  });

  document.getElementById("md-print-btn")?.addEventListener("click", () => window.print());
}

async function loadFromSrc(rawSrc) {
  let url;
  try {
    url = validateAndResolveSrc(rawSrc);
  } catch (err) {
    renderError(err.message, rawSrc);
    return;
  }
  if (!url) {
    renderEmptyHub();
    return;
  }

  renderBreadcrumbs(url);
  currentFileName = decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || "document.md");

  try {
    const fetchUrl = new URL(url.toString());
    fetchUrl.searchParams.set("raw", "1");
    const res = await fetch(fetchUrl.toString(), { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} — Markdown file not found.`);
    const text = await res.text();
    // Guard against accidentally receiving an HTML 404 page
    if (/^\s*<!doctype html/i.test(text)) {
      throw new Error("File returned HTML instead of Markdown (it may not exist at this path).");
    }
    renderDocument(text, { baseSrcUrl: url.origin + url.pathname, label: currentFileName });
  } catch (err) {
    console.error(err);
    renderError(err.message || "Failed to load Markdown file.", url.pathname);
    showToast("Failed to load Markdown file", "error");
  }
}

function init() {
  initThemeAndNav();
  initActions();
  const src = getRequestedSrc();
  if (!src) {
    renderEmptyHub();
  } else {
    loadFromSrc(src);
  }
}

init();
