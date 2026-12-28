/**
 * Zero-dependency, XSS-safe GitHub-Flavored Markdown (GFM) Renderer
 * Supports:
 * - Optional YAML front matter extraction
 * - Headings (#..######) with slug IDs, anchors, and TOC extraction
 * - Fenced code blocks (``` / ~~~) with lightweight syntax highlighting & copy buttons
 * - Blockquotes & GitHub Alerts ([!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION])
 * - GFM tables with alignment
 * - Nested unordered / ordered lists & task lists (- [ ] / - [x])
 * - Inline formatting: bold, italic, strikethrough, inline code, links, images, autolinks
 * - Smart relative .md link rewriting so browsing stays inside /md/?src=...
 */

import { escapeHtml, safeUrl } from "./theme.js?v=5";

function slugifyHeading(text, seen) {
  const base = String(text || "")
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-") || "section";
  const count = seen.get(base) || 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

export function extractFrontMatter(raw) {
  const text = String(raw ?? "").replace(/\r\n/g, "\n");
  const match = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return { meta: null, content: text };
  const meta = {};
  match[1].split("\n").forEach((line) => {
    const idx = line.indexOf(":");
    if (idx > 0) {
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      if (k) meta[k] = v;
    }
  });
  return { meta: Object.keys(meta).length ? meta : null, content: text.slice(match[0].length) };
}

function highlightCode(escaped, lang) {
  const l = String(lang || "").toLowerCase();
  if (!l || l === "text" || l === "txt" || l === "plain" || l === "md" || l === "markdown") {
    return escaped;
  }
  const isHashComment = ["py", "python", "sh", "bash", "zsh", "yaml", "yml", "toml", "ini", "ruby"].includes(l);
  const kwList =
    "function|const|let|var|return|import|from|export|default|async|await|if|else|for|while|switch|case|break|continue|class|extends|new|try|catch|finally|throw|true|false|null|undefined|def|elif|pass|with|as|lambda|yield|None|True|False|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|JOIN|AND|OR|NOT";
  const re = new RegExp(
    [
      isHashComment ? "(#[^\\n]*)" : "(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)",
      "(&quot;(?:\\\\.|[^&]|&(?!quot;))*?&quot;|&#39;(?:\\\\.|[^&]|&(?!#39;))*?&#39;|`[^`]*`)",
      `\\b(${kwList})\\b`,
      "\\b(\\d+(?:\\.\\d+)?)\\b"
    ].join("|"),
    "g"
  );
  return escaped.replace(re, (m, cmt, str, kw, num) => {
    if (cmt) return `<span class="tok-cmt">${cmt}</span>`;
    if (str) return `<span class="tok-str">${str}</span>`;
    if (kw) return `<span class="tok-kw">${kw}</span>`;
    if (num) return `<span class="tok-num">${num}</span>`;
    return m;
  });
}

function resolveDocUrl(rawHref, baseSrcUrl, isImage = false) {
  const href = String(rawHref || "").trim();
  if (!href) return { url: "", external: false };
  if (href.startsWith("#")) return { url: href, external: false };
  // Block dangerous schemes (javascript:, vbscript:, data:, etc.) before any URL resolution
  const schemeMatch = href.match(/^([a-z][a-z0-9+.-]*):/i);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    if (scheme === "mailto") return { url: isImage ? "" : safeUrl(href), external: false };
    if (scheme !== "http" && scheme !== "https") return { url: "", external: false };
  }

  // Resolve relative links against the Markdown file's actual location
  if (baseSrcUrl && !schemeMatch) {
    try {
      const resolved = new URL(href, baseSrcUrl);
      if (resolved.protocol !== "http:" && resolved.protocol !== "https:") {
        return { url: "", external: false };
      }
      if (isImage) {
        return { url: resolved.href, external: false };
      }
      if (
        resolved.origin === window.location.origin &&
        /\.m(d|arkdown)$/i.test(resolved.pathname)
      ) {
        const viewerUrl = `/md/?src=${encodeURIComponent(resolved.pathname)}${resolved.hash || ""}`;
        return { url: viewerUrl, external: false };
      }
      return { url: resolved.href, external: resolved.origin !== window.location.origin };
    } catch {
      return { url: safeUrl(href), external: false };
    }
  }

  const safe = safeUrl(href);
  if (!safe) return { url: "", external: false };
  try {
    const u = new URL(safe, window.location.href);
    if (!isImage && u.origin === window.location.origin && /\.m(d|arkdown)$/i.test(u.pathname)) {
      return { url: `/md/?src=${encodeURIComponent(u.pathname)}${u.hash || ""}`, external: false };
    }
    return { url: safe, external: u.origin !== window.location.origin };
  } catch {
    return { url: safe, external: false };
  }
}

function renderInline(raw, baseSrcUrl) {
  // Store code spans first so inline formatting doesn't touch them
  const codes = [];
  let text = String(raw || "").replace(/(`+)([\s\S]*?)\1/g, (_, _ticks, code) => {
    const idx = codes.length;
    codes.push(`<code>${escapeHtml(code.trim())}</code>`);
    return `\x00CODE${idx}\x00`;
  });

  // Escape HTML before applying inline Markdown rules
  text = escapeHtml(text);

  // Images ![alt](url)
  text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, alt, url, title) => {
    const { url: resolved } = resolveDocUrl(url, baseSrcUrl, true);
    if (!resolved) return alt;
    const tAttr = title ? ` title="${title}"` : "";
    return `<img src="${escapeHtml(resolved)}" alt="${alt}" loading="lazy"${tAttr} />`;
  });

  // Links [label](url)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, label, url, title) => {
    const { url: resolved, external } = resolveDocUrl(url, baseSrcUrl, false);
    if (!resolved) return label;
    const ext = external ? ' target="_blank" rel="noopener noreferrer"' : "";
    const tAttr = title ? ` title="${title}"` : "";
    return `<a href="${escapeHtml(resolved)}"${ext}${tAttr}>${label}</a>`;
  });

  // Bare autolinks
  text = text.replace(/(^|[\s(>])(https?:\/\/[^\s<)]+)/g, (_, pre, url) => {
    const clean = url.replace(/[.,;:!?]+$/, "");
    const trail = url.slice(clean.length);
    const { url: resolved } = resolveDocUrl(clean, baseSrcUrl, false);
    if (!resolved) return `${pre}${url}`;
    return `${pre}<a href="${escapeHtml(resolved)}" target="_blank" rel="noopener noreferrer">${clean}</a>${trail}`;
  });

  // Bold, Italic, Strikethrough
  text = text.replace(/\*\*\*([\s\S]+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  text = text.replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/__([\s\S]+?)__/g, "<strong>$1</strong>");
  text = text.replace(/(^|[^\w*])\*([^\s*][^*]*?)\*(?=[^\w*]|$)/g, "$1<em>$2</em>");
  text = text.replace(/(^|[^\w_])_([^\s_][^_]*?)_(?=[^\w_]|$)/g, "$1<em>$2</em>");
  text = text.replace(/~~([\s\S]+?)~~/g, "<del>$1</del>");

  // Restore code spans
  text = text.replace(/\x00CODE(\d+)\x00/g, (_, idx) => codes[Number(idx)] || "");
  return text;
}

function splitTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells = [];
  let cur = "";
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === "\\" && trimmed[i + 1] === "|") {
      cur += "|";
      i += 1;
    } else if (trimmed[i] === "|") {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += trimmed[i];
    }
  }
  cells.push(cur.trim());
  return cells;
}

function isTableSeparator(line) {
  if (!line || !line.includes("-")) return false;
  const cells = splitTableRow(line);
  return cells.length >= 1 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

const ALERT_TYPES = {
  NOTE: "Note",
  TIP: "Tip",
  IMPORTANT: "Important",
  WARNING: "Warning",
  CAUTION: "Caution"
};

function renderBlocks(lines, baseSrcUrl, toc, seenSlugs) {
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fence = line.match(/^ {0,3}(`{3,}|~{3,})\s*([^\s`~]*)/);
    if (fence) {
      const marker = fence[1];
      const lang = fence[2] || "";
      const codeLines = [];
      i += 1;
      while (i < lines.length && !new RegExp(`^ {0,3}${marker[0]}{${marker.length},}\\s*$`).test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing fence
      const rawCode = codeLines.join("\n");
      const highlighted = highlightCode(escapeHtml(rawCode), lang);
      const label = lang ? escapeHtml(lang) : "code";
      out.push(
        `<div class="md-code-block"><div class="md-code-head"><span>${label}</span><button type="button" class="md-code-copy" data-copy-code>Copy</button></div><pre><code>${highlighted}</code></pre></div>`
      );
      continue;
    }

    // Horizontal rule
    if (/^ {0,3}(?:(\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(line)) {
      out.push("<hr />");
      i += 1;
      continue;
    }

    // ATX Heading
    const hMatch = line.match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const rawTitle = hMatch[2].trim();
      const plain = rawTitle.replace(/`([^`]*)`/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_~]/g, "");
      const id = slugifyHeading(plain, seenSlugs);
      if (level >= 2 && level <= 4) {
        toc.push({ level, id, text: plain });
      }
      out.push(
        `<h${level} id="${escapeHtml(id)}" dir="auto">${renderInline(rawTitle, baseSrcUrl)}<a class="md-anchor" href="#${escapeHtml(id)}" aria-label="Link to section">#</a></h${level}>`
      );
      i += 1;
      continue;
    }

    // Blockquote / GitHub Alert
    if (/^ {0,3}>/.test(line)) {
      const qLines = [];
      while (i < lines.length && (/^ {0,3}>/.test(lines[i]) || (lines[i].trim() && qLines.length && !/^ {0,3}(#{1,6}\s|```|~~~|[-*+]\s|\d+\.\s)/.test(lines[i])))) {
        qLines.push(lines[i].replace(/^ {0,3}>\s?/, ""));
        i += 1;
      }
      const alertMatch = qLines[0]?.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i);
      if (alertMatch) {
        const typeKey = alertMatch[1].toUpperCase();
        const rest = [alertMatch[2], ...qLines.slice(1)].filter((x, idx) => idx > 0 || x.trim());
        const inner = renderBlocks(rest, baseSrcUrl, toc, seenSlugs);
        out.push(
          `<aside class="md-alert md-alert--${typeKey.toLowerCase()}" dir="auto"><div class="md-alert-title">${ALERT_TYPES[typeKey]}</div>${inner}</aside>`
        );
      } else {
        out.push(`<blockquote dir="auto">${renderBlocks(qLines, baseSrcUrl, toc, seenSlugs)}</blockquote>`);
      }
      continue;
    }

    // GFM Table
    if (line.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(line);
      const sepCells = splitTableRow(lines[i + 1]);
      const aligns = sepCells.map((c) => {
        if (c.startsWith(":") && c.endsWith(":")) return "center";
        if (c.endsWith(":")) return "right";
        return "";
      });
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        bodyRows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const thead = headers
        .map((h, idx) => `<th${aligns[idx] ? ` style="text-align:${aligns[idx]}"` : ""}>${renderInline(h, baseSrcUrl)}</th>`)
        .join("");
      const tbody = bodyRows
        .map(
          (row) =>
            `<tr>${headers
              .map(
                (_, idx) =>
                  `<td${aligns[idx] ? ` style="text-align:${aligns[idx]}"` : ""}>${renderInline(row[idx] ?? "", baseSrcUrl)}</td>`
              )
              .join("")}</tr>`
        )
        .join("");
      out.push(`<div class="md-table-wrap"><table><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table></div>`);
      continue;
    }

    // Lists (unordered, ordered, task lists, nested by indentation)
    const listMatch = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (listMatch) {
      const baseIndent = listMatch[1].length;
      const isOrdered = /\d/.test(listMatch[2]);
      const items = [];
      let isTaskList = false;

      while (i < lines.length) {
        const cur = lines[i];
        if (!cur.trim()) {
          // Look ahead to see if list continues at same indent
          if (i + 1 < lines.length) {
            const nxt = lines[i + 1].match(/^(\s*)([-*+]|\d+[.)])\s+/);
            if (nxt && nxt[1].length >= baseIndent) {
              i += 1;
              continue;
            }
          }
          break;
        }
        const m = cur.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
        if (m && m[1].length === baseIndent && /\d/.test(m[2]) === isOrdered) {
          items.push({ text: m[3], sub: [] });
          i += 1;
        } else if (cur.match(/^\s+/) && items.length) {
          const leadSpaces = cur.match(/^(\s*)/)[1].length;
          if (leadSpaces > baseIndent) {
            items[items.length - 1].sub.push(cur.slice(Math.min(leadSpaces, baseIndent + 2)));
            i += 1;
          } else {
            break;
          }
        } else {
          break;
        }
      }

      const liHtml = items
        .map((it) => {
          const task = it.text.match(/^\[([ xX])\]\s+(.*)$/);
          const subHtml = it.sub.length ? renderBlocks(it.sub, baseSrcUrl, toc, seenSlugs) : "";
          if (task) {
            isTaskList = true;
            const checked = task[1].toLowerCase() === "x" ? " checked" : "";
            return `<li class="md-task-item" dir="auto"><input type="checkbox" disabled${checked} /><span>${renderInline(task[2], baseSrcUrl)}${subHtml}</span></li>`;
          }
          return `<li dir="auto">${renderInline(it.text, baseSrcUrl)}${subHtml}</li>`;
        })
        .join("");
      const tag = isOrdered ? "ol" : "ul";
      const cls = isTaskList ? ' class="md-task-list"' : "";
      out.push(`<${tag}${cls}>${liHtml}</${tag}>`);
      continue;
    }

    // Paragraph (join contiguous plain lines)
    const pLines = [line];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^ {0,3}(#{1,6}\s|```|~~~|>|[-*+]\s|\d+[.)]\s|(?:(\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$)/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      pLines.push(lines[i]);
      i += 1;
    }
    const para = pLines.map((l) => renderInline(l.trim(), baseSrcUrl)).join("<br />");
    out.push(`<p dir="auto">${para}</p>`);
  }

  return out.join("\n");
}

export function renderMarkdown(rawText, { baseSrcUrl = "" } = {}) {
  const { meta, content } = extractFrontMatter(rawText);
  const toc = [];
  const seenSlugs = new Map();
  const html = renderBlocks(content.split("\n"), baseSrcUrl, toc, seenSlugs);

  const arCount = (content.match(/[\u0600-\u06FF]/g) || []).length;
  const enCount = (content.match(/[A-Za-z]/g) || []).length;
  const docDir = arCount > enCount ? "rtl" : "ltr";

  const words = content.replace(/```[\s\S]*?```/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const readMins = Math.max(1, Math.round(words / 220));

  return { html, toc, meta, docDir, words, readMins, raw: rawText };
}
