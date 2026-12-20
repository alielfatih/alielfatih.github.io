/**
 * Zero-Dependency Client-Side PDF & Raw Text CV Parser
 * 1. Exact Round-Trip Mode: Detects embedded structured JSON payload written by
 *    pdf-engine.js ("ats-cv-data.json") and restores 100% of fields losslessly.
 * 2. Heuristic Text Extraction Mode: Parses standard text-based PDFs (plain
 *    and /FlateDecode streams via native DecompressionStream), extracts text
 *    lines in reading order, identifies contact info and CV section headers,
 *    and converts them into editable structured JSON.
 * 3. Plain Text Paste Mode: Parses raw CV text directly into structured JSON.
 */

import { normalizeCvData } from "./store.js?v=5";
import { uid } from "./presets.js?v=5";

function bytesToLatin1(bytes) {
  let out = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return out;
}

function base64ToUtf8(b64) {
  const bin = atob(b64.replace(/\s+/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder("utf-8").decode(bytes);
}

/**
 * Attempt lossless extraction of embedded CV Studio JSON from PDF bytes.
 */
function extractEmbeddedStudioJson(latin1) {
  const marker = "BASE64:";
  // Prefer locating inside an EmbeddedFile stream
  const embeddedRe = /\/Type\s*\/EmbeddedFile[\s\S]{0,300}?stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  while ((match = embeddedRe.exec(latin1)) !== null) {
    const payload = match[1].trim();
    if (payload.startsWith(marker)) {
      try {
        const parsed = JSON.parse(base64ToUtf8(payload.slice(marker.length)));
        if (parsed && parsed.studio === "alielfatih-ats-cv-studio" && parsed.data) {
          return normalizeCvData(parsed.data);
        }
      } catch {
        // continue checking
      }
    } else if (payload.startsWith("{")) {
      try {
        const parsed = JSON.parse(payload);
        if (parsed && parsed.studio === "alielfatih-ats-cv-studio" && parsed.data) {
          return normalizeCvData(parsed.data);
        }
      } catch {
        // continue
      }
    }
  }
  return null;
}

async function inflateBytes(uint8) {
  if (typeof DecompressionStream === "undefined") return null;
  for (const format of ["deflate", "deflate-raw"]) {
    try {
      const ds = new DecompressionStream(format);
      const writer = ds.writable.getWriter();
      writer.write(uint8);
      writer.close();
      const resp = new Response(ds.readable);
      const buf = await resp.arrayBuffer();
      return new Uint8Array(buf);
    } catch {
      // try next format
    }
  }
  return null;
}

function decodePdfLiteralString(raw) {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "\\" && i + 1 < raw.length) {
      const nxt = raw[++i];
      if (nxt === "n") out += "\n";
      else if (nxt === "r") out += "\r";
      else if (nxt === "t") out += "\t";
      else if (nxt === "b") out += "\b";
      else if (nxt === "f") out += "\f";
      else if (nxt === "(" || nxt === ")" || nxt === "\\") out += nxt;
      else if (/[0-7]/.test(nxt)) {
        let oct = nxt;
        while (oct.length < 3 && i + 1 < raw.length && /[0-7]/.test(raw[i + 1])) {
          oct += raw[++i];
        }
        const code = parseInt(oct, 8);
        out += mapWinAnsiByte(code);
      } else {
        out += nxt;
      }
    } else {
      out += mapWinAnsiByte(ch.charCodeAt(0));
    }
  }
  return out;
}

function decodePdfHexString(hex) {
  const clean = hex.replace(/[^0-9a-fA-F]/g, "");
  let out = "";
  for (let i = 0; i + 1 < clean.length; i += 2) {
    out += mapWinAnsiByte(parseInt(clean.slice(i, i + 2), 16));
  }
  return out;
}

function mapWinAnsiByte(code) {
  if (code === 0x95) return "•";
  if (code === 0x96) return "–";
  if (code === 0x97) return "—";
  if (code === 0x91 || code === 0x92) return "'";
  if (code === 0x93 || code === 0x94) return '"';
  if (code === 0x85) return "...";
  if (code >= 32 && code <= 255) return String.fromCharCode(code);
  return " ";
}

function extractTextTokensFromContentStream(streamText) {
  const items = [];
  const btRe = /BT\b([\s\S]*?)ET\b/g;
  let bt;
  while ((bt = btRe.exec(streamText)) !== null) {
    const block = bt[1];
    let curX = 0;
    let curY = 0;

    // Extract Tm coordinates if present
    const tmMatch = block.match(/[-\d.]+\s+[-\d.]+\s+[-\d.]+\s+[-\d.]+\s+([-\d.]+)\s+([-\d.]+)\s+Tm/);
    if (tmMatch) {
      curX = parseFloat(tmMatch[1]);
      curY = parseFloat(tmMatch[2]);
    }

    // Read all literal / hex strings paired with Tj or TJ arrays
    let text = "";
    const litRe = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
    let m;
    while ((m = litRe.exec(block)) !== null) {
      text += decodePdfLiteralString(m[1]);
    }

    if (!text) {
      const tjArrRe = /\[([\s\S]*?)\]\s*TJ/g;
      let am;
      while ((am = tjArrRe.exec(block)) !== null) {
        const inner = am[1];
        const partRe = /\(([^()\\]*(?:\\.[^()\\]*)*)\)|<([0-9a-fA-F\s]+)>|(-?\d+(?:\.\d+)?)/g;
        let pm;
        while ((pm = partRe.exec(inner)) !== null) {
          if (pm[1] !== undefined) text += decodePdfLiteralString(pm[1]);
          else if (pm[2] !== undefined) text += decodePdfHexString(pm[2]);
          else if (pm[3] !== undefined && parseFloat(pm[3]) < -180) text += " ";
        }
      }
    }

    if (!text) {
      const hexTjRe = /<([0-9a-fA-F\s]+)>\s*Tj/g;
      let hm;
      while ((hm = hexTjRe.exec(block)) !== null) {
        text += decodePdfHexString(hm[1]);
      }
    }

    const cleaned = text.replace(/\s+/g, " ").trim();
    if (cleaned) {
      items.push({ x: curX, y: curY, text: cleaned });
    }
  }
  return items;
}

/**
 * Extract raw readable lines from any basic text-based PDF (supports FlateDecode).
 */
async function extractTextLinesFromPdfBytes(bytes) {
  const latin1 = bytesToLatin1(bytes);
  const allItems = [];
  const objStreamRe = /<<([\s\S]*?)>>\s*stream\r?\n/g;
  let match;

  while ((match = objStreamRe.exec(latin1)) !== null) {
    const dict = match[1];
    if (/\/Type\s*\/EmbeddedFile/i.test(dict)) continue;
    const start = match.index + match[0].length;
    const endMarker = latin1.indexOf("endstream", start);
    if (endMarker === -1) continue;

    let end = endMarker;
    if (latin1[end - 1] === "\n") end -= 1;
    if (latin1[end - 1] === "\r") end -= 1;

    let streamStr = "";
    if (/\/FlateDecode/i.test(dict)) {
      const rawSlice = bytes.subarray(start, end);
      const inflated = await inflateBytes(rawSlice);
      if (!inflated) continue;
      streamStr = bytesToLatin1(inflated);
    } else {
      streamStr = latin1.slice(start, end);
    }

    if (streamStr.includes("BT") && streamStr.includes("ET")) {
      const tokens = extractTextTokensFromContentStream(streamStr);
      allItems.push(...tokens);
    }
  }

  // Group items with matching baseline Y (within 3pt) in top-to-bottom order
  if (!allItems.length) return [];
  const hasCoords = allItems.some((t) => t.y !== 0);
  if (!hasCoords) return allItems.map((t) => t.text);

  const lines = [];
  let currentLine = [];
  let lastY = null;

  for (const item of allItems) {
    if (lastY === null || Math.abs(item.y - lastY) <= 3.2) {
      currentLine.push(item);
      lastY = item.y;
    } else {
      currentLine.sort((a, b) => a.x - b.x);
      lines.push(currentLine.map((t) => t.text).join(" ").replace(/\s+/g, " ").trim());
      currentLine = [item];
      lastY = item.y;
    }
  }
  if (currentLine.length) {
    currentLine.sort((a, b) => a.x - b.x);
    lines.push(currentLine.map((t) => t.text).join(" ").replace(/\s+/g, " ").trim());
  }
  return lines.filter(Boolean);
}

const KNOWN_HEADERS = [
  { re: /^(professional\s+)?summary$|^profile$|^objective$/i, kind: "summary", title: "SUMMARY" },
  { re: /^education$|^academic background$/i, kind: "entries", category: "education", title: "EDUCATION" },
  { re: /^(work\s+|professional\s+)?experience$/i, kind: "entries", category: "experience", title: "EXPERIENCE" },
  { re: /^clinical\s+rotations?|^clerkships?|^rotations?$/i, kind: "entries", category: "clinical", title: "CLINICAL ROTATIONS" },
  { re: /^medical\s+licen[cs]es?|^licen[cs]es?(\s*&\s*registrations?)?$/i, kind: "entries", category: "licenses", title: "MEDICAL LICENSES & REGISTRATIONS" },
  { re: /^(board\s+)?certifications?(\s*&\s*exams?)?$/i, kind: "entries", category: "certifications", title: "BOARD CERTIFICATIONS & EXAMS" },
  { re: /^(research\s*&\s*)?publications?$|^research$/i, kind: "entries", category: "publications", title: "RESEARCH & PUBLICATIONS" },
  { re: /^(selected\s+)?projects?$/i, kind: "entries", category: "projects", title: "SELECTED PROJECTS" },
  { re: /^(technical\s+|clinical\s+|clinical\s*&\s*technical\s+|research\s*&\s*technical\s+|core\s+)?skills?$/i, kind: "skills", category: "skills", title: "TECHNICAL SKILLS" },
  { re: /^languages?$/i, kind: "skills", category: "languages", title: "LANGUAGES" },
  { re: /^volunteering(\s*&\s*leadership)?$|^leadership$/i, kind: "entries", category: "volunteering", title: "VOLUNTEERING & LEADERSHIP" },
  { re: /^(honors\s*&\s*)?awards?$/i, kind: "entries", category: "awards", title: "HONORS & AWARDS" },
  { re: /^references?$/i, kind: "text", category: "references", title: "REFERENCES" }
];

function matchSectionHeader(line) {
  const clean = line.replace(/[:\-_]+$/, "").trim();
  if (clean.length < 3 || clean.length > 52) return null;
  for (const h of KNOWN_HEADERS) {
    if (h.re.test(clean)) return { ...h, title: clean.toUpperCase() };
  }
  // Heuristic: short ALL-CAPS line with letters only
  if (/^[A-Z][A-Z\s&/]{3,40}$/.test(clean) && !/@/.test(clean) && clean.split(/\s+/).length <= 5) {
    return { kind: "entries", category: "custom", title: clean };
  }
  return null;
}

/**
 * Heuristic parser from extracted CV lines into structured data.json shape.
 */
export function parseRawLinesToCvData(lines, baseProfile = {}) {
  const cleanLines = lines.map((l) => l.trim()).filter(Boolean);
  const profile = {
    fullName: baseProfile.fullName || "",
    headline: "",
    summary: "",
    cvSummary: "",
    location: "",
    availability: baseProfile.availability || { status: "available", label: "", details: "" },
    contact: { email: "", phone: "", website: "", github: "", linkedin: "", telegram: "", telegramUrl: "" }
  };

  let firstHeaderIdx = cleanLines.findIndex((l) => matchSectionHeader(l));
  if (firstHeaderIdx === -1) firstHeaderIdx = Math.min(cleanLines.length, 5);

  const headerLines = cleanLines.slice(0, firstHeaderIdx);
  if (headerLines.length) {
    profile.fullName = headerLines[0];
    if (headerLines[1] && !/@|http|github|linkedin|\d{5,}/i.test(headerLines[1])) {
      profile.headline = headerLines[1];
    }
    const blob = headerLines.join(" | ");
    const emailMatch = blob.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) profile.contact.email = emailMatch[0];
    const ghMatch = blob.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9._-]+/i);
    if (ghMatch) profile.contact.github = ghMatch[0].startsWith("http") ? ghMatch[0] : `https://${ghMatch[0]}`;
    const liMatch = blob.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9._-]+/i);
    if (liMatch) profile.contact.linkedin = liMatch[0].startsWith("http") ? liMatch[0] : `https://${liMatch[0]}`;
    const tgMatch = blob.match(/@[a-zA-Z0-9_]{4,}/);
    if (tgMatch && !blob.includes(tgMatch[0] + ".")) {
      profile.contact.telegram = tgMatch[0];
      profile.contact.telegramUrl = `https://t.me/${tgMatch[0].slice(1)}`;
    }
    const phoneMatch = blob.match(/(?:\+?\d[\d\s\-()]{7,}\d)/);
    if (phoneMatch) profile.contact.phone = phoneMatch[0].trim();
  }

  const sections = [];
  let curHeader = null;
  let buffer = [];

  function flushSection() {
    if (!curHeader) return;
    if (curHeader.kind === "summary") {
      profile.cvSummary = buffer.join(" ").trim();
      profile.summary = profile.cvSummary;
    } else if (curHeader.kind === "text") {
      sections.push({
        id: uid("sec"),
        type: "text",
        title: curHeader.title,
        category: curHeader.category || "custom",
        visible: true,
        text: buffer.join(" ").trim()
      });
    } else if (curHeader.kind === "skills") {
      const entries = buffer
        .map((line) => {
          const idx = line.indexOf(":");
          if (idx > 0 && idx < 38) {
            return {
              id: uid("sk"),
              title: line.slice(0, idx).trim(),
              items: line.slice(idx + 1).split(/,|;/).map((s) => s.trim()).filter(Boolean)
            };
          }
          return {
            id: uid("sk"),
            title: "Skills",
            items: line.split(/,|;/).map((s) => s.trim()).filter(Boolean)
          };
        })
        .filter((e) => e.items.length);
      sections.push({
        id: uid("sec"),
        type: "skills",
        title: curHeader.title,
        category: curHeader.category || "skills",
        visible: true,
        entries
      });
    } else {
      const entries = [];
      let curEntry = null;
      const dateRe = /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\b(?:19|20)\d{2}\b|Active|Ongoing)\s*(?:[–\-—to]+\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\b(?:19|20)\d{2}\b|Present|Current|Active))?/i;

      for (const line of buffer) {
        if (/^[•\-\*]\s*/.test(line)) {
          const bullet = line.replace(/^[•\-\*]\s*/, "").trim();
          if (!curEntry) {
            curEntry = { id: uid("ent"), title: "Entry", organization: "", location: "", startDate: "", endDate: "", subtitle: "", url: "", bullets: [], tags: [] };
            entries.push(curEntry);
          }
          if (bullet) curEntry.bullets.push(bullet);
        } else if (/^Focus:/i.test(line) && curEntry) {
          curEntry.tags = line.replace(/^Focus:/i, "").split(",").map((s) => s.trim()).filter(Boolean);
        } else if (curEntry && line.includes("|") && !curEntry.organization && !curEntry.bullets.length) {
          const parts = line.split("|").map((p) => p.trim());
          curEntry.subtitle = parts[0] || "";
          if (parts[1]) {
            const orgParts = parts[1].split(/[—–-]{1,2}/).map((p) => p.trim());
            curEntry.organization = orgParts[0] || parts[1];
            curEntry.location = orgParts[1] || "";
          }
        } else {
          const dm = line.match(dateRe);
          let title = line;
          let startDate = "";
          let endDate = "";
          if (dm && line.length < 130) {
            startDate = dm[1] || "";
            endDate = dm[2] || "";
            title = line.replace(dm[0], "").replace(/[\s|–—-]+$/, "").trim();
          }
          curEntry = {
            id: uid("ent"),
            title: title || line,
            organization: "",
            location: "",
            startDate,
            endDate,
            subtitle: "",
            url: "",
            bullets: [],
            tags: []
          };
          entries.push(curEntry);
        }
      }

      sections.push({
        id: uid("sec"),
        type: "entries",
        title: curHeader.title,
        category: curHeader.category || "custom",
        visible: true,
        entries
      });
    }
    buffer = [];
  }

  for (let i = firstHeaderIdx; i < cleanLines.length; i++) {
    const line = cleanLines[i];
    const header = matchSectionHeader(line);
    if (header) {
      flushSection();
      curHeader = header;
    } else if (curHeader) {
      buffer.push(line);
    }
  }
  flushSection();

  return normalizeCvData({
    schemaVersion: "1.0.0",
    meta: { presetId: "imported", updatedAt: new Date().toISOString().slice(0, 10), paperSize: "a4", cvFont: "sans" },
    profile,
    sections
  });
}

/**
 * Parse an uploaded PDF File / ArrayBuffer.
 * Returns { mode: "exact-json" | "heuristic-text", data, rawText, warnings }.
 */
export async function parsePdfBuffer(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const latin1 = bytesToLatin1(bytes);
  const warnings = [];

  if (!latin1.startsWith("%PDF-")) {
    throw new Error("The selected file does not appear to be a valid PDF document.");
  }

  // 1. Check for exact embedded JSON state (lossless round-trip)
  const exact = extractEmbeddedStudioJson(latin1);
  const lines = await extractTextLinesFromPdfBytes(bytes);
  const rawText = lines.join("\n");

  if (exact) {
    return {
      mode: "exact-json",
      data: exact,
      rawText: rawText || "(Structured JSON restored losslessly from embedded PDF stream.)",
      warnings: []
    };
  }

  // 2. Fallback: parse visible PDF text lines
  if (!lines.length) {
    throw new Error("No selectable text could be extracted from this PDF. It may be scanned/image-only. Try pasting plain text instead.");
  }

  warnings.push("This PDF did not contain embedded CV Studio metadata, so sections were reconstructed from extracted text. Please review fields in the editor.");
  const data = parseRawLinesToCvData(lines);
  return {
    mode: "heuristic-text",
    data,
    rawText,
    warnings
  };
}

/**
 * Parse pasted raw CV text or JSON string.
 */
export function parseTextOrJson(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) throw new Error("Please paste CV text or JSON content first.");
  if (trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed);
    const data = parsed?.studio === "alielfatih-ats-cv-studio" && parsed.data ? parsed.data : parsed;
    return {
      mode: "exact-json",
      data: normalizeCvData(data),
      rawText: trimmed,
      warnings: []
    };
  }
  const lines = trimmed.split(/\r?\n/);
  return {
    mode: "heuristic-text",
    data: parseRawLinesToCvData(lines),
    rawText: trimmed,
    warnings: ["Parsed from plain text using heading detection. Review dates, roles, and bullets in the editor."]
  };
}
