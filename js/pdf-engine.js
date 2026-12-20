/**
 * Zero-Dependency Pure-JS ATS-Compliant PDF 1.4 Generator
 * - Single-column, linear top-to-bottom reading order (strictly ATS-parseable)
 * - Standard Type1 PDF fonts (Helvetica / Times) with WinAnsiEncoding
 * - Clickable URI link annotations
 * - Multi-page automatic pagination
 * - Lossless embedded JSON file attachment ("ats-cv-data.json") for 100%
 *   reliable round-trip re-import via pdf-parser.js without polluting visible text
 * - Byte-exact xref offsets computed directly over single-byte Latin-1 output
 */

import { formatDateRange } from "./store.js?v=5";
import { getContactItems } from "./cv-render.js?v=5";

export const EMBED_FILE_NAME = "ats-cv-data.json";
export const ATS_MARKER_KEY = "ATSStudioSchema";

// Character width approximations (in 1/1000 em) for Helvetica regular (ASCII 32..126)
const HELV_WIDTHS = {
  32:278,33:278,34:355,35:556,36:556,37:889,38:667,39:191,40:333,41:333,42:389,43:584,44:278,45:333,46:278,47:278,
  48:556,49:556,50:556,51:556,52:556,53:556,54:556,55:556,56:556,57:556,58:278,59:278,60:584,61:584,62:584,63:556,
  64:1015,65:667,66:667,67:722,68:722,69:667,70:611,71:778,72:722,73:278,74:500,75:667,76:556,77:833,78:722,79:778,
  80:667,81:778,82:722,83:667,84:611,85:722,86:667,87:944,88:667,89:667,90:611,91:278,92:278,93:278,94:469,95:556,
  96:333,97:556,98:556,99:500,100:556,101:556,102:278,103:556,104:556,105:222,106:222,107:500,108:222,109:833,110:556,111:556,
  112:556,113:556,114:333,115:500,116:278,117:556,118:500,119:722,120:500,121:500,122:500,123:334,124:260,125:334,126:584
};

// Map common Unicode punctuation into WinAnsiEncoding byte codes so ATS parsers read clean characters
const WINANSI_MAP = {
  0x2013: 0x96, // – en dash
  0x2014: 0x97, // — em dash
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // • bullet
  0x2026: 0x85, // … ellipsis
  0x00a0: 0x20  // nbsp
};

const WINANSI_PASSTHROUGH = new Set([0x85, 0x91, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97]);

function sanitizeToWinAnsiString(input) {
  const s = String(input ?? "").replace(/\r\n/g, " ").replace(/[\r\n\t]+/g, " ");
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (WINANSI_MAP[code]) {
      out += String.fromCharCode(WINANSI_MAP[code]);
    } else if (WINANSI_PASSTHROUGH.has(code) || (code >= 32 && code <= 126) || (code >= 160 && code <= 255)) {
      out += s[i];
    } else if (code === 0x2192 || code === 0x2794) {
      out += "->";
    } else if (code === 0x00b7) {
      out += String.fromCharCode(0x95);
    } else {
      out += " ";
    }
  }
  return out.replace(/ {2,}/g, " ").trim();
}

function pdfEscapeLiteral(winAnsiStr) {
  let out = "";
  for (let i = 0; i < winAnsiStr.length; i++) {
    const ch = winAnsiStr.charCodeAt(i);
    if (ch === 0x28 || ch === 0x29 || ch === 0x5c) {
      out += "\\" + winAnsiStr[i];
    } else if (ch >= 128) {
      out += "\\" + ch.toString(8).padStart(3, "0");
    } else {
      out += winAnsiStr[i];
    }
  }
  return out;
}

function measureText(text, fontSize, isBold = false, isSerif = false) {
  const factor = (isBold ? 1.05 : 1.0) * (isSerif ? 0.94 : 1.0);
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    let w = HELV_WIDTHS[code];
    if (w == null) {
      if (code === 0x95) w = 350;
      else if (code === 0x96) w = 556;
      else if (code === 0x97) w = 1000;
      else if (code === 0x85) w = 1000;
      else w = 520;
    }
    width += w;
  }
  return (width / 1000) * fontSize * factor;
}

function wrapText(text, maxWidth, fontSize, isBold = false, isSerif = false) {
  const clean = sanitizeToWinAnsiString(text);
  if (!clean) return [];
  const words = clean.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (measureText(candidate, fontSize, isBold, isSerif) <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      // Handle very long single tokens (e.g. URLs)
      if (measureText(word, fontSize, isBold, isSerif) > maxWidth) {
        let chunk = "";
        for (const ch of word) {
          if (measureText(chunk + ch, fontSize, isBold, isSerif) > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        line = chunk;
      } else {
        line = word;
      }
    }
  }
  if (line) lines.push(line);
  return lines;
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function stringToLatin1Bytes(str) {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0xff;
  }
  return out;
}

function fmt(n) {
  return Number(n.toFixed(2));
}

/**
 * Build PDF 1.4 bytes from structured CV data.
 * Returns { bytes: Uint8Array, filename: string, pageCount: number }.
 */
export function generateAtsPdf(data) {
  const paper = data?.meta?.paperSize === "letter" ? { w: 612, h: 792 } : { w: 595.28, h: 841.89 };
  const isSerif = data?.meta?.cvFont === "serif";
  const fontRegular = isSerif ? "Times-Roman" : "Helvetica";
  const fontBold = isSerif ? "Times-Bold" : "Helvetica-Bold";
  const fontItalic = isSerif ? "Times-Italic" : "Helvetica-Oblique";

  const marginX = 44;
  const marginTop = 44;
  const marginBottom = 42;
  const contentW = paper.w - marginX * 2;

  const teal = "0.059 0.463 0.431"; // #0F766E
  const ink = "0.059 0.090 0.165";  // #0F172A
  const body = "0.122 0.161 0.216"; // #1F2937
  const muted = "0.278 0.333 0.412";// #475569
  const rule = "0.796 0.835 0.882"; // #CBD5E1

  const pages = [];
  let curOps = [];
  let curAnnots = [];
  let y = paper.h - marginTop;

  function startPage() {
    if (curOps.length || pages.length === 0) {
      if (pages.length > 0 || curOps.length > 0) {
        pages.push({ ops: curOps, annots: curAnnots });
      }
      curOps = [];
      curAnnots = [];
      y = paper.h - marginTop;
    }
  }

  function ensureSpace(needed) {
    if (y - needed < marginBottom) {
      startPage();
    }
  }

  function drawText(text, x, baselineY, fontKey, size, colorRgb) {
    const escaped = pdfEscapeLiteral(sanitizeToWinAnsiString(text));
    curOps.push(`BT /${fontKey} ${fmt(size)} Tf ${colorRgb} rg 1 0 0 1 ${fmt(x)} ${fmt(baselineY)} Tm (${escaped}) Tj ET`);
  }

  function drawLine(x1, y1, x2, y2, width, colorRgb) {
    curOps.push(`q ${colorRgb} RG ${fmt(width)} w ${fmt(x1)} ${fmt(y1)} m ${fmt(x2)} ${fmt(y2)} l S Q`);
  }

  function addLinkAnnot(x1, y1, x2, y2, url) {
    if (!url || (!url.startsWith("http://") && !url.startsWith("https://") && !url.startsWith("mailto:"))) return;
    curAnnots.push({ rect: [fmt(x1), fmt(y1), fmt(x2), fmt(y2)], url });
  }

  function drawSectionHeader(title) {
    ensureSpace(34);
    y -= 10;
    const clean = sanitizeToWinAnsiString(title).toUpperCase();
    drawText(clean, marginX, y, "F2", 9.6, ink);
    y -= 4;
    drawLine(marginX, y, paper.w - marginX, y, 0.75, rule);
    y -= 12;
  }

  // ---- Header ----
  const profile = data?.profile || {};
  const fullName = sanitizeToWinAnsiString(profile.fullName || "Your Name");
  y -= 18;
  drawText(fullName, marginX, y, "F2", 20.5, ink);
  y -= 15;

  if (profile.headline) {
    const hlLines = wrapText(profile.headline, contentW, 10.6, true, isSerif);
    for (const line of hlLines) {
      drawText(line, marginX, y, "F2", 10.6, teal);
      y -= 13;
    }
  }

  // Contact line(s) with clickable URI links
  const contactItems = getContactItems(profile);
  if (contactItems.length) {
    const sep = "  |  ";
    const sepW = measureText(sep, 8.6, false, isSerif);
    let cx = marginX;
    for (let i = 0; i < contactItems.length; i++) {
      const item = contactItems[i];
      const lbl = sanitizeToWinAnsiString(item.label);
      const itemW = measureText(lbl, 8.6, false, isSerif);
      const needSep = cx > marginX;
      if (needSep && cx + sepW + itemW > paper.w - marginX) {
        y -= 12;
        cx = marginX;
      } else if (needSep) {
        drawText(sep, cx, y, "F1", 8.6, muted);
        cx += sepW;
      }
      drawText(lbl, cx, y, "F1", 8.6, item.href ? teal : muted);
      if (item.href) {
        addLinkAnnot(cx, y - 2, cx + itemW, y + 8, item.href);
      }
      cx += itemW;
    }
    y -= 10;
  }

  drawLine(marginX, y, paper.w - marginX, y, 1.5, teal);
  y -= 10;

  // ---- Summary ----
  const summaryText = (profile.cvSummary || profile.summary || "").trim();
  if (summaryText) {
    drawSectionHeader("SUMMARY");
    const lines = wrapText(summaryText, contentW, 9.4, false, isSerif);
    for (const line of lines) {
      ensureSpace(13);
      drawText(line, marginX, y, "F1", 9.4, body);
      y -= 12.6;
    }
    y -= 2;
  }

  // ---- Dynamic Sections ----
  const visibleSections = (data?.sections || []).filter((s) => s.visible !== false);
  for (const sec of visibleSections) {
    if (sec.type === "text") {
      const txt = String(sec.text || "").trim();
      if (!txt) continue;
      drawSectionHeader(sec.title || "SECTION");
      const lines = wrapText(txt, contentW, 9.4, false, isSerif);
      for (const line of lines) {
        ensureSpace(13);
        drawText(line, marginX, y, "F1", 9.4, body);
        y -= 12.6;
      }
      y -= 2;
      continue;
    }

    if (sec.type === "list") {
      const items = (sec.items || []).map((x) => String(x).trim()).filter(Boolean);
      if (!items.length) continue;
      drawSectionHeader(sec.title || "SECTION");
      for (const item of items) {
        const lines = wrapText(item, contentW - 14, 9.2, false, isSerif);
        ensureSpace(lines.length * 12 + 3);
        lines.forEach((line, idx) => {
          if (idx === 0) drawText(String.fromCharCode(0x95), marginX + 2, y, "F1", 9.2, teal);
          drawText(line, marginX + 12, y, "F1", 9.2, body);
          y -= 12.2;
        });
      }
      continue;
    }

    if (sec.type === "skills") {
      const rows = (sec.entries || []).filter(
        (e) => (e.title && e.title.trim()) || (Array.isArray(e.items) && e.items.filter(Boolean).length)
      );
      if (!rows.length) continue;
      drawSectionHeader(sec.title || "SKILLS");
      for (const row of rows) {
        const label = row.title ? `${sanitizeToWinAnsiString(row.title)}: ` : "";
        const labelW = label ? measureText(label, 9.3, true, isSerif) : 0;
        const itemsText = (row.items || []).filter(Boolean).join(", ");
        const lines = wrapText(itemsText, Math.max(120, contentW - labelW), 9.3, false, isSerif);
        ensureSpace(Math.max(1, lines.length) * 12.6 + 2);
        if (label) drawText(label, marginX, y, "F2", 9.3, ink);
        lines.forEach((line, idx) => {
          drawText(line, idx === 0 ? marginX + labelW : marginX + 10, y, "F1", 9.3, body);
          y -= 12.4;
        });
        if (!lines.length) y -= 12.4;
        y -= 1.5;
      }
      continue;
    }

    // Default: entries
    const entries = (sec.entries || []).filter((e) => e.title || e.organization || (e.bullets || []).length);
    if (!entries.length) continue;
    drawSectionHeader(sec.title || "SECTION");

    for (const e of entries) {
      const dateStr = sanitizeToWinAnsiString(formatDateRange(e.startDate, e.endDate));
      const dateW = dateStr ? measureText(dateStr, 8.8, true, isSerif) : 0;
      const titleMaxW = dateStr ? contentW - dateW - 14 : contentW;
      const titleLines = wrapText(e.title || "Untitled", titleMaxW, 9.9, true, isSerif);

      ensureSpace(titleLines.length * 13 + 22);

      titleLines.forEach((line, idx) => {
        drawText(line, marginX, y, "F2", 9.9, ink);
        if (idx === 0 && e.url) {
          const tw = measureText(line, 9.9, true, isSerif);
          addLinkAnnot(marginX, y - 2, marginX + tw, y + 9, e.url);
        }
        if (idx === 0 && dateStr) {
          drawText(dateStr, paper.w - marginX - dateW, y, "F2", 8.8, muted);
        }
        y -= 12.8;
      });

      const orgLoc = [e.organization, e.location].filter((x) => x && String(x).trim()).join(" — ");
      const subLine = [e.subtitle, orgLoc].filter((x) => x && String(x).trim()).join(" | ");
      if (subLine) {
        const subLines = wrapText(subLine, contentW, 9.0, false, isSerif);
        for (const sl of subLines) {
          ensureSpace(12);
          drawText(sl, marginX, y, "F3", 9.0, muted);
          y -= 11.8;
        }
      }

      const bullets = (e.bullets || []).map((b) => String(b).trim()).filter(Boolean);
      for (const b of bullets) {
        const bLines = wrapText(b, contentW - 14, 9.1, false, isSerif);
        ensureSpace(Math.min(bLines.length, 2) * 12 + 2);
        bLines.forEach((line, idx) => {
          ensureSpace(12);
          if (idx === 0) drawText(String.fromCharCode(0x95), marginX + 2, y, "F1", 9.1, teal);
          drawText(line, marginX + 12, y, "F1", 9.1, body);
          y -= 11.9;
        });
      }

      const tags = Array.isArray(e.tags) ? e.tags.filter(Boolean) : [];
      if (tags.length) {
        ensureSpace(12);
        const tagLine = `Focus: ${tags.join(", ")}`;
        drawText(tagLine, marginX, y, "F1", 8.3, muted);
        y -= 11.0;
      }

      y -= 5.5;
    }
  }

  // Finalize last page
  pages.push({ ops: curOps, annots: curAnnots });

  // ---- Assemble PDF Objects ----
  // Fixed objects:
  // 1: Catalog
  // 2: Pages
  // 3: Font F1 (Regular)
  // 4: Font F2 (Bold)
  // 5: Font F3 (Italic)
  // 6: Info
  // 7: Embedded JSON File Stream (uncompressed ASCII base64 wrapped or raw UTF-8 JSON!)
  // 8: FileSpec referencing obj 7
  // 9+: Page objects + Content streams + Link Annotation objects
  const objects = [];
  const addObj = (bodyStr) => {
    objects.push(bodyStr);
    return objects.length; // 1-based object number
  };

  // Reserve slots 1..8
  for (let i = 0; i < 8; i++) objects.push("");

  const pageObjNums = [];
  for (const page of pages) {
    const streamStr = page.ops.join("\n");
    const contentNum = addObj(`<< /Length ${streamStr.length} >>\nstream\n${streamStr}\nendstream`);

    const annotNums = [];
    for (const a of page.annots) {
      const safeUri = a.url.replace(/[()\\]/g, "\\$&");
      const annotNum = addObj(
        `<< /Type /Annot /Subtype /Link /Rect [${a.rect.join(" ")}] /Border [0 0 0] /A << /S /URI /URI (${safeUri}) >> >>`
      );
      annotNums.push(`${annotNum} 0 R`);
    }

    const annotsEntry = annotNums.length ? ` /Annots [${annotNums.join(" ")}]` : "";
    const pageNum = addObj(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmt(paper.w)} ${fmt(paper.h)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentNum} 0 R${annotsEntry} >>`
    );
    pageObjNums.push(pageNum);
  }

  // Embed structured JSON payload cleanly as a valid ISO 32000 EmbeddedFile (Base64 encoded inside JSON wrapper)
  const rawJson = JSON.stringify({
    studio: "alielfatih-ats-cv-studio",
    schemaVersion: data?.schemaVersion || "1.0.0",
    exportedAt: new Date().toISOString(),
    data
  });
  const encodedPayload = `BASE64:${utf8ToBase64(rawJson)}`;
  objects[6] = `<< /Type /EmbeddedFile /Subtype /application#2Foctet-stream /Length ${encodedPayload.length} >>\nstream\n${encodedPayload}\nendstream`;
  objects[7] = `<< /Type /Filespec /F (${EMBED_FILE_NAME}) /UF (${EMBED_FILE_NAME}) /EF << /F 7 0 R >> /Desc (Structured JSON state for lossless CV Studio re-import) >>`;

  // Catalog with Names->EmbeddedFiles
  objects[0] = `<< /Type /Catalog /Pages 2 0 R /Names << /EmbeddedFiles << /Names [(${EMBED_FILE_NAME}) 8 0 R] >> >> >>`;
  objects[1] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjNums.length} >>`;
  objects[2] = `<< /Type /Font /Subtype /Type1 /BaseFont /${fontRegular} /Encoding /WinAnsiEncoding >>`;
  objects[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /${fontBold} /Encoding /WinAnsiEncoding >>`;
  objects[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /${fontItalic} /Encoding /WinAnsiEncoding >>`;

  const infoTitle = pdfEscapeLiteral(sanitizeToWinAnsiString(`${profile.fullName || "CV"} - Resume`));
  const infoAuthor = pdfEscapeLiteral(sanitizeToWinAnsiString(profile.fullName || "Ali Elfatih"));
  const infoSubject = pdfEscapeLiteral(sanitizeToWinAnsiString(profile.headline || "ATS Curriculum Vitae"));
  objects[5] = `<< /Title (${infoTitle}) /Author (${infoAuthor}) /Subject (${infoSubject}) /Creator (Ali Elfatih ATS CV Studio) /Producer (PureJS PDF 1.4 Writer) /${ATS_MARKER_KEY} (1.0.0) >>`;

  // Serialize PDF with byte-exact xref offsets
  let pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  const safeSlug = (profile.fullName || "cv")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "cv";

  return {
    bytes: stringToLatin1Bytes(pdf),
    filename: `${safeSlug}-ats-cv.pdf`,
    pageCount: pageObjNums.length
  };
}

export function downloadAtsPdf(data) {
  const result = generateAtsPdf(data);
  const blob = new Blob([result.bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = result.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return result;
}
