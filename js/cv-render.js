/**
 * Shared ATS-Compliant CV HTML Renderer & Readiness Analyzer
 */
import { escapeHtml, safeUrl } from "./theme.js?v=5";
import { formatDateRange } from "./store.js?v=5";
import { t, getLang } from "./i18n.js?v=5";

const STANDARD_HEADERS = [
  "summary", "profile", "objective", "education", "experience", "work experience",
  "clinical rotations", "rotations", "clerkships", "medical licenses", "licenses",
  "board certifications", "certifications", "research", "publications",
  "projects", "selected projects", "skills", "technical skills", "clinical skills",
  "clinical & technical skills", "research & technical skills", "languages",
  "volunteering", "leadership", "volunteering & leadership", "awards", "honors",
  "honors & awards", "references", "additional information", "training", "residency"
];

export function getContactItems(profile = {}) {
  const c = profile.contact || {};
  const items = [];
  if (c.email) items.push({ label: c.email, href: `mailto:${c.email}`, kind: "email" });
  if (c.phone) items.push({ label: c.phone, href: "", kind: "phone" });
  if (profile.location) items.push({ label: profile.location, href: "", kind: "location" });
  if (c.website) {
    const label = c.website.replace(/^https?:\/\//i, "").replace(/\/$/, "");
    items.push({ label, href: safeUrl(c.website), kind: "website" });
  }
  if (c.github) {
    const label = c.github.replace(/^https?:\/\//i, "").replace(/\/$/, "");
    items.push({ label, href: safeUrl(c.github), kind: "github" });
  }
  if (c.linkedin) {
    const label = c.linkedin.replace(/^https?:\/\//i, "").replace(/\/$/, "");
    items.push({ label, href: safeUrl(c.linkedin), kind: "linkedin" });
  }
  if (c.telegram) {
    const handle = c.telegram.startsWith("@") ? c.telegram : `@${c.telegram}`;
    const url = c.telegramUrl || `https://t.me/${handle.slice(1)}`;
    items.push({ label: `Telegram: ${handle}`, href: safeUrl(url), kind: "telegram" });
  }
  return items;
}

function isArabicText(str) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(String(str || ""));
}

function detectCvDirection(data) {
  const sample = [
    data?.profile?.fullName,
    data?.profile?.headline,
    data?.profile?.cvSummary,
    data?.profile?.summary,
    ...(data?.sections || []).slice(0, 3).map((s) => s.title)
  ]
    .filter(Boolean)
    .join(" ");
  const arCount = (sample.match(/[\u0600-\u06FF]/g) || []).length;
  const enCount = (sample.match(/[A-Za-z]/g) || []).length;
  if (arCount === 0 && enCount === 0) return getLang() === "ar" ? "rtl" : "ltr";
  return arCount > enCount ? "rtl" : "ltr";
}

export function renderCvPaperHtml(data) {
  const profile = data?.profile || {};
  const meta = data?.meta || {};
  const cvDir = detectCvDirection(data);
  const fontClass = meta.cvFont === "serif" ? "cv-font-serif" : "";
  const accentClass = ["teal", "navy", "charcoal", "burgundy"].includes(meta.accentColor)
    ? `cv-accent-${meta.accentColor}`
    : "cv-accent-teal";
  const densityClass = ["compact", "standard", "spacious"].includes(meta.density)
    ? `cv-density-${meta.density}`
    : "cv-density-standard";
  const alignClass = meta.headerAlign === "center" ? "cv-align-center" : "";
  const sep = ["•", "|", "–"].includes(meta.contactSep) ? meta.contactSep : "•";
  const contactItems = getContactItems(profile);
  const summaryText = (profile.cvSummary || profile.summary || "").trim();
  const visibleSections = (data?.sections || []).filter((s) => s.visible !== false);

  const contactHtml = contactItems
    .map((item) => {
      if (item.href) {
        const isMail = item.href.startsWith("mailto:");
        return `<a href="${escapeHtml(item.href)}"${isMail ? "" : ' target="_blank" rel="noopener noreferrer"'}>${escapeHtml(item.label)}</a>`;
      }
      return `<span>${escapeHtml(item.label)}</span>`;
    })
    .join(`<span aria-hidden="true">${escapeHtml(sep)}</span>`);

  const summaryHeading = cvDir === "rtl" ? "نبذة مهنية" : "SUMMARY";
  const summaryHtml = summaryText
    ? `<section class="cv-doc-section">
         <h2 class="cv-doc-section-title">${escapeHtml(summaryHeading)}</h2>
         <p class="cv-doc-summary" dir="auto">${escapeHtml(summaryText)}</p>
       </section>`
    : "";

  const sectionsHtml = visibleSections
    .map((sec) => {
      const title = escapeHtml(sec.title || "SECTION");
      const secDir = isArabicText(sec.title) ? "rtl" : cvDir;

      if (sec.type === "text") {
        const txt = String(sec.text || "").trim();
        if (!txt) return "";
        return `<section class="cv-doc-section" dir="${secDir}">
          <h2 class="cv-doc-section-title">${title}</h2>
          <p class="cv-doc-summary" dir="auto">${escapeHtml(txt)}</p>
        </section>`;
      }

      if (sec.type === "list") {
        const items = (sec.items || []).map((x) => String(x).trim()).filter(Boolean);
        if (!items.length) return "";
        return `<section class="cv-doc-section" dir="${secDir}">
          <h2 class="cv-doc-section-title">${title}</h2>
          <ul class="cv-doc-bullets">
            ${items.map((it) => `<li dir="auto">${escapeHtml(it)}</li>`).join("")}
          </ul>
        </section>`;
      }

      if (sec.type === "skills") {
        const rows = (sec.entries || []).filter(
          (e) => (e.title && e.title.trim()) || (Array.isArray(e.items) && e.items.filter(Boolean).length)
        );
        if (!rows.length) return "";
        return `<section class="cv-doc-section" dir="${secDir}">
          <h2 class="cv-doc-section-title">${title}</h2>
          ${rows
            .map((row) => {
              const itemsStr = (row.items || []).filter(Boolean).join(", ");
              return `<div class="cv-doc-skill-row" dir="auto">${row.title ? `<strong>${escapeHtml(row.title)}:</strong> ` : ""}${escapeHtml(itemsStr)}</div>`;
            })
            .join("")}
        </section>`;
      }

      // Default: entries
      const entries = (sec.entries || []).filter((e) => (e.title || e.organization || (e.bullets || []).length));
      if (!entries.length) return "";
      const entriesHtml = entries
        .map((e) => {
          const dateStr = formatDateRange(e.startDate, e.endDate);
          const orgLoc = [e.organization, e.location].filter((x) => x && String(x).trim()).join(" — ");
          const subLine = [e.subtitle, orgLoc].filter((x) => x && String(x).trim()).join(" | ");
          const bullets = (e.bullets || []).map((b) => String(b).trim()).filter(Boolean);
          const url = safeUrl(e.url);
          const titleNode = url
            ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(e.title || "Untitled")}</a>`
            : escapeHtml(e.title || "Untitled");
          const tags = Array.isArray(e.tags) ? e.tags.filter(Boolean) : [];
          return `<article class="cv-doc-entry">
            <div class="cv-doc-entry-head">
              <div class="cv-doc-entry-title" dir="auto">${titleNode}</div>
              ${dateStr ? `<div class="cv-doc-entry-date" dir="auto">${escapeHtml(dateStr)}</div>` : ""}
            </div>
            ${subLine ? `<div class="cv-doc-entry-sub" dir="auto"><span>${escapeHtml(subLine)}</span></div>` : ""}
            ${bullets.length ? `<ul class="cv-doc-bullets">${bullets.map((b) => `<li dir="auto">${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
            ${tags.length ? `<div class="cv-doc-tags" dir="auto"><strong>${cvDir === "rtl" ? "التركيز:" : "Focus:"}</strong> ${escapeHtml(tags.join(", "))}</div>` : ""}
          </article>`;
        })
        .join("");

      return `<section class="cv-doc-section" dir="${secDir}">
        <h2 class="cv-doc-section-title">${title}</h2>
        ${entriesHtml}
      </section>`;
    })
    .join("");

  return `<article class="cv-paper ${fontClass} ${accentClass} ${densityClass} ${alignClass}" id="cv-paper" dir="${cvDir}">
    <header class="cv-doc-header">
      <h1 class="cv-doc-name" dir="auto">${escapeHtml(profile.fullName || (getLang() === "ar" ? "اسمك الكامل" : "Your Name"))}</h1>
      ${profile.headline ? `<div class="cv-doc-headline" dir="auto">${escapeHtml(profile.headline)}</div>` : ""}
      ${contactItems.length ? `<div class="cv-doc-contact">${contactHtml}</div>` : ""}
    </header>
    ${summaryHtml}
    ${sectionsHtml}
  </article>`;
}

/**
 * Analyze CV data for ATS compatibility & completeness.
 */
export function analyzeCvAts(data) {
  const checks = [];
  let score = 0;
  const max = 100;

  const p = data?.profile || {};
  const c = p.contact || {};
  const summary = (p.cvSummary || p.summary || "").trim();
  const visible = (data?.sections || []).filter((s) => s.visible !== false);

  // 1. Contact info (20)
  const hasName = Boolean(p.fullName && p.fullName.trim());
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email || "");
  const hasProfileLink = Boolean(c.github || c.linkedin || c.website);
  if (hasName && hasEmail) {
    score += hasProfileLink ? 20 : 15;
    checks.push({
      status: hasProfileLink ? "pass" : "warn",
      text: hasProfileLink ? t("check.contactPass") : t("check.contactWarn")
    });
  } else {
    checks.push({ status: "fail", text: t("check.contactFail") });
  }

  // 2. Summary (15)
  if (summary.length >= 60 && summary.length <= 650) {
    score += 15;
    checks.push({ status: "pass", text: t("check.summaryPass") });
  } else if (summary.length > 0) {
    score += 8;
    checks.push({ status: "warn", text: summary.length < 60 ? t("check.summaryShort") : t("check.summaryLong") });
  } else {
    checks.push({ status: "fail", text: t("check.summaryFail") });
  }

  // 3. Standard section headers (20)
  const recognized = visible.filter((s) =>
    STANDARD_HEADERS.some((h) => s.title.toLowerCase().includes(h))
  );
  if (visible.length > 0 && recognized.length === visible.length) {
    score += 20;
    checks.push({ status: "pass", text: t("check.headersPass", { n: visible.length }) });
  } else if (recognized.length >= Math.max(1, Math.floor(visible.length * 0.6))) {
    score += 14;
    checks.push({ status: "warn", text: t("check.headersWarn", { m: recognized.length, n: visible.length }) });
  } else {
    score += 6;
    checks.push({ status: "warn", text: t("check.headersLow") });
  }

  // 4. Bullets & content depth (20)
  let entryCount = 0;
  let bulletCount = 0;
  let placeholders = 0;
  visible.forEach((s) => {
    if (s.type === "entries") {
      (s.entries || []).forEach((e) => {
        entryCount += 1;
        bulletCount += (e.bullets || []).filter((b) => String(b).trim().length > 10).length;
        if (/\[.+?\]/.test(`${e.title} ${e.organization} ${e.startDate} ${e.endDate} ${(e.bullets || []).join(" ")}`)) {
          placeholders += 1;
        }
      });
    } else if (s.type === "skills") {
      (s.entries || []).forEach((e) => {
        if (/\[.+?\]/.test((e.items || []).join(" "))) placeholders += 1;
      });
    }
  });

  if (entryCount >= 2 && bulletCount >= 3) {
    score += 20;
    checks.push({ status: "pass", text: t("check.entriesPass", { e: entryCount, b: bulletCount }) });
  } else if (entryCount >= 1) {
    score += 11;
    checks.push({ status: "warn", text: t("check.entriesWarn") });
  } else {
    checks.push({ status: "fail", text: t("check.entriesFail") });
  }

  // 5. No placeholder brackets left (10)
  if (placeholders === 0 && !/\[.+?\]/.test(summary)) {
    score += 10;
    checks.push({ status: "pass", text: t("check.placeholdersPass") });
  } else {
    score += 3;
    checks.push({ status: "warn", text: t("check.placeholdersWarn", { p: placeholders || 1 }) });
  }

  // 6. Structural ATS guarantees (15)
  score += 15;
  checks.push({ status: "pass", text: t("check.pdfPass") });

  return { score: Math.min(max, score), checks };
}
