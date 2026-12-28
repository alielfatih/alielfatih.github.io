/**
 * Main Portfolio Route Controller (/)
 * Always reads canonical owner data from data/data.json so visitor drafts in
 * /cv-editor/ never alter the published portfolio. Supports full EN / AR (RTL).
 */

import { fetchCanonicalData } from "./store.js?v=5";
import { initThemeAndNav, escapeHtml, safeUrl, copyToClipboard } from "./theme.js?v=5";
import { getLang, t, onLanguageChange, AR_PROFILE_CONTENT } from "./i18n.js?v=5";

const JD_PRESETS = {
  healthtech: "Python, Django, REST API, SQL, PostgreSQL, Git, HTML5, CSS3, JavaScript, Healthcare Technology, Modular Architecture, Open Source",
  clinical: "Medical Student, Clinical Reasoning, Patient Care, Healthcare Technology, Medical Education, Research, Python, Documentation",
  frontend: "JavaScript, HTML5, CSS3, Responsive Design, Accessibility, GitHub Pages, JSON Schema, UI, Search, Performance"
};

const CAT_KEY_MAP = {
  All: "projects.cat.all",
  HealthTech: "projects.cat.healthtech",
  "Web Apps": "projects.cat.webapps",
  Tools: "projects.cat.tools"
};

let activeData = null;
let selectedCategory = "All";

function iconFor(kind) {
  const icons = {
    email: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
    github: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
    telegram: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`
  };
  return icons[kind] || "";
}

function localizedData(data) {
  const isAr = getLang() === "ar";
  if (!isAr) return data;

  const profile = {
    ...data.profile,
    fullName: AR_PROFILE_CONTENT.fullName,
    headline: AR_PROFILE_CONTENT.headline,
    location: AR_PROFILE_CONTENT.location,
    summary: AR_PROFILE_CONTENT.summary,
    availability: { ...data.profile.availability, ...AR_PROFILE_CONTENT.availability },
    highlights: AR_PROFILE_CONTENT.highlights
  };

  const projects = (data.projects || []).map((pr) => {
    const tr = AR_PROFILE_CONTENT.projects[pr.id];
    return tr ? { ...pr, ...tr } : pr;
  });

  const skillGroups = (data.skillGroups || []).map((sg) => {
    const tr = AR_PROFILE_CONTENT.skillGroups[sg.id];
    return {
      ...sg,
      ...(tr || {}),
      skills: (sg.skills || []).map((sk) => ({
        ...sk,
        levelLabel: AR_PROFILE_CONTENT.skillLevels[sk.level] || sk.level
      }))
    };
  });

  return { ...data, profile, projects, skillGroups };
}

function translateCat(cat) {
  const key = CAT_KEY_MAP[cat];
  return key ? t(key) : cat;
}

function renderHeroAndFooter(raw) {
  const data = localizedData(raw);
  const p = data.profile || {};
  const c = p.contact || {};
  const isAr = getLang() === "ar";

  document.title = `${p.fullName || "Ali Elfatih"} — ${p.headline || "Portfolio"}`;
  const brandName = document.getElementById("brand-name");
  if (brandName) brandName.textContent = p.fullName || t("brand.name");

  const summary = document.getElementById("hero-summary");
  if (summary && p.summary) summary.textContent = p.summary;

  const availLabel = document.getElementById("availability-label");
  if (availLabel && p.availability?.label) availLabel.textContent = p.availability.label;

  // Hero quick links
  const quick = document.getElementById("hero-quick-links");
  if (quick) {
    const links = [];
    if (c.github) links.push(`<a href="${escapeHtml(safeUrl(c.github))}" target="_blank" rel="noopener noreferrer">${iconFor("github")} GitHub</a>`);
    if (c.linkedin) links.push(`<a href="${escapeHtml(safeUrl(c.linkedin))}" target="_blank" rel="noopener noreferrer">${iconFor("linkedin")} LinkedIn</a>`);
    if (c.telegram) {
      const tUrl = c.telegramUrl || `https://t.me/${c.telegram.replace(/^@/, "")}`;
      links.push(`<a href="${escapeHtml(safeUrl(tUrl))}" target="_blank" rel="noopener noreferrer">${iconFor("telegram")} <span dir="ltr">${escapeHtml(c.telegram)}</span></a>`);
    }
    if (c.email) links.push(`<a href="mailto:${escapeHtml(c.email)}">${iconFor("email")} <span dir="ltr">${escapeHtml(c.email)}</span></a>`);
    quick.innerHTML = links.join("");
  }

  // Telemetry highlights
  const hl = document.getElementById("hero-highlights");
  if (hl) {
    const items = Array.isArray(p.highlights) && p.highlights.length ? p.highlights : [];
    hl.innerHTML = items
      .slice(0, 4)
      .map(
        (m) => `<div class="metric-tile">
          <div class="metric-code">${escapeHtml(m.code || "INFO")} · ${escapeHtml(m.label || "")}</div>
          <div class="metric-val">${escapeHtml(m.value || "")}</div>
          <div class="metric-detail">${escapeHtml(m.detail || "")}</div>
        </div>`
      )
      .join("");
  }

  const updated = document.getElementById("telemetry-updated");
  if (updated) {
    const rawDate = data.meta?.updatedAt || "2026-12-19";
    const parsed = new Date(`${rawDate}T00:00:00`);
    const label = Number.isNaN(parsed.getTime())
      ? rawDate
      : parsed.toLocaleDateString(isAr ? "ar-EG" : "en-US", { month: "short", year: "numeric" }).toUpperCase();
    updated.textContent = isAr ? `آخر تحديث: ${label}` : `UPDATED: ${label}`;
  }

  // Footer
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  };
  setText("footer-name", p.fullName);
  setText("footer-copy-name", p.fullName);
  setText("footer-headline", p.headline);
  setText("footer-availability-label", p.availability?.label);
  setText("footer-availability-details", p.availability?.details);
  setText("footer-year", String(new Date().getFullYear()));

  const footerLinks = document.getElementById("footer-contact-links");
  if (footerLinks) {
    const rows = [];
    if (c.email) {
      rows.push(
        `<li style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
           <a href="mailto:${escapeHtml(c.email)}">${iconFor("email")} <span dir="ltr">${escapeHtml(c.email)}</span></a>
           <button type="button" class="btn btn-sm btn-secondary" data-copy-email="${escapeHtml(c.email)}">${escapeHtml(t("footer.copy"))}</button>
         </li>`
      );
    }
    if (c.github) {
      rows.push(`<li><a href="${escapeHtml(safeUrl(c.github))}" target="_blank" rel="noopener noreferrer">${iconFor("github")} <span dir="ltr">github.com/${escapeHtml(c.github.split("/").pop())}</span></a></li>`);
    }
    if (c.telegram) {
      const tUrl = c.telegramUrl || `https://t.me/${c.telegram.replace(/^@/, "")}`;
      rows.push(`<li><a href="${escapeHtml(safeUrl(tUrl))}" target="_blank" rel="noopener noreferrer">${iconFor("telegram")} <span dir="ltr">${escapeHtml(c.telegram)}</span> (Telegram)</a></li>`);
    }
    if (c.linkedin) {
      rows.push(`<li><a href="${escapeHtml(safeUrl(c.linkedin))}" target="_blank" rel="noopener noreferrer">${iconFor("linkedin")} <span dir="ltr">linkedin.com/in/${escapeHtml(c.linkedin.split("/").pop())}</span></a></li>`);
    }
    footerLinks.innerHTML = rows.join("");
    footerLinks.querySelector("[data-copy-email]")?.addEventListener("click", (e) => {
      copyToClipboard(e.currentTarget.getAttribute("data-copy-email"), isAr ? "تم نسخ البريد" : "Email copied");
    });
  }
}

function renderProjects(rawProjects = []) {
  const data = localizedData({ ...activeData, projects: rawProjects });
  const allProjects = data.projects || [];
  // Show only selected (featured) projects on the main portfolio landing page
  const featured = allProjects.filter((p) => p.featured === true);
  const projects = featured.length ? featured : allProjects.slice(0, 3);
  const filtersEl = document.getElementById("project-filters");
  const gridEl = document.getElementById("projects-grid");
  if (!filtersEl || !gridEl) return;

  const categories = ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))];
  filtersEl.innerHTML = categories
    .map(
      (cat) =>
        `<button type="button" class="filter-pill ${cat === selectedCategory ? "is-active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(translateCat(cat))}</button>`
    )
    .join("");

  filtersEl.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCategory = btn.getAttribute("data-cat");
      renderProjects(rawProjects);
    });
  });

  const shown = selectedCategory === "All" ? projects : projects.filter((p) => p.category === selectedCategory);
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
      const isInternal = liveHref && liveHref.startsWith("/");
      return `<article class="project-card">
        <div class="project-top">
          <span class="badge badge-teal">${escapeHtml(translateCat(proj.category || "Project"))}</span>
          <span class="badge ${statusBadge}">${escapeHtml(proj.status || "Active")}</span>
        </div>
        <h3 class="project-title">${escapeHtml(proj.title)}</h3>
        <p class="project-summary">${escapeHtml(proj.summary || "")}</p>
        <div class="tag-row">
          ${(proj.tags || []).slice(0, 5).map((tg) => `<span class="tag">${escapeHtml(tg)}</span>`).join("")}
        </div>
        <div class="project-actions">
          <button type="button" class="btn btn-sm btn-secondary" data-open-case="${escapeHtml(proj.id)}">${escapeHtml(t("projects.caseStudy"))}</button>
          ${liveHref ? `<a class="btn btn-sm btn-primary" href="${escapeHtml(liveHref)}"${isInternal ? "" : ' target="_blank" rel="noopener noreferrer"'}>${escapeHtml(t("projects.liveDemo"))}</a>` : ""}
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
  const repoHref = safeUrl(proj.repoUrl);
  const isInternal = liveHref && liveHref.startsWith("/");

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
      ${liveHref ? `<a class="btn btn-primary" href="${escapeHtml(liveHref)}"${isInternal ? "" : ' target="_blank" rel="noopener noreferrer"'}>${escapeHtml(t("projects.openLive"))}</a>` : ""}
      ${repoHref ? `<a class="btn btn-secondary" href="${escapeHtml(repoHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("projects.viewSource"))}</a>` : ""}
    </div>
  `;

  modal.classList.add("is-open");
  document.getElementById("modal-close")?.focus();
}

function initModal() {
  const modal = document.getElementById("project-modal");
  const close = () => modal?.classList.remove("is-open");
  document.getElementById("modal-close")?.addEventListener("click", close);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("is-open")) close();
  });
}

function renderSkills(rawGroups = [], query = "") {
  const groups = localizedData({ ...activeData, skillGroups: rawGroups }).skillGroups || [];
  const container = document.getElementById("skill-groups-grid");
  const countEl = document.getElementById("skill-match-count");
  const clearBtn = document.getElementById("skill-clear-btn");
  if (!container) return;

  const q = query.trim().toLowerCase();
  if (clearBtn) clearBtn.hidden = !q;

  let totalSkills = 0;
  let matchedSkills = 0;

  container.innerHTML = groups
    .map((group) => {
      const groupHay = `${group.title} ${group.badge || ""} ${group.description || ""}`.toLowerCase();
      const skillsHtml = (group.skills || [])
        .map((sk) => {
          totalSkills += 1;
          const skHay = `${sk.name} ${sk.level || ""} ${sk.levelLabel || ""} ${(sk.keywords || []).join(" ")} ${groupHay}`.toLowerCase();
          const isMatch = !q || skHay.includes(q);
          if (isMatch) matchedSkills += 1;
          const cls = q ? (isMatch ? "skill-chip is-highlighted" : "skill-chip is-dimmed") : "skill-chip";
          return `<span class="${cls}">
            <span>${escapeHtml(sk.name)}</span>
            ${sk.level ? `<small>${escapeHtml(sk.levelLabel || sk.level)}</small>` : ""}
          </span>`;
        })
        .join("");

      const primary = group.id === "sg-frameworks";
      return `<article class="skill-group-card ${primary ? "skill-group-card--primary" : ""}">
        <div class="skill-group-head">
          <h3>${escapeHtml(group.title)}</h3>
          ${group.badge ? `<span class="badge ${primary ? "badge-teal" : ""}">${escapeHtml(group.badge)}</span>` : ""}
        </div>
        ${group.description ? `<p class="skill-group-desc">${escapeHtml(group.description)}</p>` : ""}
        <div class="skill-list">${skillsHtml}</div>
      </article>`;
    })
    .join("");

  if (countEl) {
    countEl.textContent = q
      ? t(matchedSkills === 1 ? "skills.matchSingle" : "skills.matches", { m: matchedSkills, t: totalSkills })
      : t("skills.indexed", { n: totalSkills });
  }
}

function buildProfileCorpus(data) {
  const parts = [];
  const p = data?.profile || {};
  parts.push(p.fullName, p.headline, p.tagline, p.summary, p.cvSummary);
  (data?.projects || []).forEach((pr) => {
    parts.push(pr.title, pr.category, pr.summary, pr.problem, pr.approach, ...(pr.tags || []), ...(pr.outcomes || []));
  });
  (data?.skillGroups || []).forEach((sg) => {
    parts.push(sg.title, sg.description);
    (sg.skills || []).forEach((sk) => parts.push(sk.name, ...(sk.keywords || [])));
  });
  (data?.sections || []).forEach((s) => {
    if (s.visible === false) return;
    parts.push(s.title, s.text, ...(s.items || []));
    (s.entries || []).forEach((e) => {
      parts.push(e.title, e.organization, e.subtitle, ...(e.bullets || []), ...(e.tags || []), ...(e.items || []));
    });
  });
  return parts.filter(Boolean).join(" ").toLowerCase();
}

const STOP_WORDS = new Set([
  "and", "the", "for", "with", "that", "this", "from", "are", "you", "your", "have", "will",
  "our", "looking", "role", "developer", "strong", "using", "into", "about", "been", "being",
  "more", "work", "team", "able", "skills", "experience", "required", "preferred", "plus", "good"
]);

function runAtsQuickMatch(text, data) {
  const scoreEl = document.getElementById("ats-match-score");
  const barEl = document.getElementById("ats-bar-fill");
  const resEl = document.getElementById("ats-results");
  if (!scoreEl || !barEl || !resEl) return;

  const raw = String(text || "").trim();
  if (!raw) {
    scoreEl.textContent = "--";
    barEl.style.width = "0%";
    resEl.innerHTML = `<p style="font-size:0.82rem;color:var(--text-muted);">${escapeHtml(t("ats.emptyHint"))}</p>`;
    return;
  }

  let candidates = [];
  if (raw.includes(",") || raw.includes("\n")) {
    candidates = raw.split(/[,\n;|]+/).map((s) => s.trim()).filter((s) => s.length >= 2);
  } else {
    candidates = raw
      .split(/[^a-zA-Z0-9+#.]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3 && !STOP_WORDS.has(s.toLowerCase()));
  }

  const seen = new Set();
  const terms = [];
  for (const c of candidates) {
    const key = c.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      terms.push(c);
    }
  }

  if (!terms.length) {
    scoreEl.textContent = "--";
    barEl.style.width = "0%";
    return;
  }

  const corpus = buildProfileCorpus(data);
  const matched = [];
  const missing = [];
  terms.slice(0, 18).forEach((term) => {
    if (corpus.includes(term.toLowerCase())) matched.push(term);
    else missing.push(term);
  });

  const pct = Math.round((matched.length / (matched.length + missing.length)) * 100);
  scoreEl.textContent = `${pct}%`;
  barEl.style.width = `${pct}%`;

  resEl.innerHTML = `
    ${matched.length ? `<div><div class="ats-group-label">${escapeHtml(t("ats.matched"))} (${matched.length})</div><div class="tag-row" style="margin:0;">${matched.map((tg) => `<span class="badge kw-hit">✓ ${escapeHtml(tg)}</span>`).join("")}</div></div>` : ""}
    ${missing.length ? `<div><div class="ats-group-label">${escapeHtml(t("ats.missing"))} (${missing.length})</div><div class="tag-row" style="margin:0;">${missing.map((tg) => `<span class="badge kw-miss">+ ${escapeHtml(tg)}</span>`).join("")}</div></div>` : ""}
  `;
}

function initWidgets(data) {
  const search = document.getElementById("skill-search");
  const clearBtn = document.getElementById("skill-clear-btn");

  search?.addEventListener("input", () => renderSkills(data.skillGroups || [], search.value));
  clearBtn?.addEventListener("click", () => {
    if (search) {
      search.value = "";
      renderSkills(data.skillGroups || [], "");
      search.focus();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      search?.focus();
    }
  });

  const jdInput = document.getElementById("jd-input");
  jdInput?.addEventListener("input", () => runAtsQuickMatch(jdInput.value, data));

  document.querySelectorAll("[data-jd-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-jd-preset]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const key = btn.getAttribute("data-jd-preset");
      if (jdInput && JD_PRESETS[key]) {
        jdInput.value = JD_PRESETS[key];
        runAtsQuickMatch(jdInput.value, data);
      }
    });
  });

  const firstPreset = document.querySelector('[data-jd-preset="healthtech"]');
  if (firstPreset && jdInput) {
    firstPreset.classList.add("is-active");
    jdInput.value = JD_PRESETS.healthtech;
    runAtsQuickMatch(jdInput.value, data);
  }
}

function renderAll() {
  if (!activeData) return;
  renderHeroAndFooter(activeData);
  renderProjects(activeData.projects || []);
  renderSkills(activeData.skillGroups || [], document.getElementById("skill-search")?.value || "");
  runAtsQuickMatch(document.getElementById("jd-input")?.value || "", activeData);
}

async function init() {
  initThemeAndNav();
  initModal();

  try {
    activeData = await fetchCanonicalData();
    renderAll();
    initWidgets(activeData);
    onLanguageChange(() => renderAll());
  } catch (err) {
    console.error("Portfolio initialization failed:", err);
    const grid = document.getElementById("projects-grid");
    if (grid) {
      grid.innerHTML = `<div class="empty-state">Unable to load portfolio data. Serve this site over HTTP.</div>`;
    }
  }
}

init();
