/**
 * Centralized Data Store for Portfolio & ATS CV Studio
 * Loads canonical data from data/data.json and layers optional localStorage edits
 * so changes made in /cv-editor/ or /cv-parser/ persist across all routes.
 */

const STORAGE_KEY = "ae_portfolio_cv_data_v1";
const META_KEY = "ae_portfolio_cv_source_v1";
const MAX_HISTORY = 30;

function getDataJsonUrl() {
  // Resolve relative to js/store.js itself so it works on /, /cv/, /cv-editor/, /cv-parser/, and /mycv/ regardless of trailing slashes.
  try {
    return new URL("../data/data.json", import.meta.url).href;
  } catch {
    return "/data/data.json";
  }
}

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function normalizeCvData(raw) {
  const data = raw && typeof raw === "object" ? deepClone(raw) : {};
  data.schemaVersion = data.schemaVersion || "1.0.0";
  data.meta = {
    presetId: "custom",
    updatedAt: new Date().toISOString().slice(0, 10),
    paperSize: "a4",
    cvFont: "sans",
    ...(data.meta || {})
  };
  data.profile = {
    fullName: "",
    shortName: "",
    headline: "",
    tagline: "",
    summary: "",
    cvSummary: "",
    location: "",
    availability: { status: "available", label: "", details: "" },
    contact: {
      email: "",
      phone: "",
      website: "",
      github: "",
      linkedin: "",
      telegram: "",
      telegramUrl: ""
    },
    highlights: [],
    ...(data.profile || {})
  };
  data.profile.availability = {
    status: "available",
    label: "",
    details: "",
    ...(data.profile.availability || {})
  };
  data.profile.contact = {
    email: "",
    phone: "",
    website: "",
    github: "",
    linkedin: "",
    telegram: "",
    telegramUrl: "",
    ...(data.profile.contact || {})
  };
  if (!Array.isArray(data.projects)) data.projects = [];
  if (!Array.isArray(data.skillGroups)) data.skillGroups = [];
  if (!Array.isArray(data.sections)) data.sections = [];
  data.sections = data.sections.map((sec, i) => ({
    id: sec.id || `sec-${i}-${Math.random().toString(36).slice(2, 6)}`,
    type: ["entries", "skills", "list", "text"].includes(sec.type) ? sec.type : "entries",
    title: String(sec.title || "SECTION").trim(),
    category: sec.category || "custom",
    visible: sec.visible !== false,
    entries: Array.isArray(sec.entries) ? sec.entries : [],
    items: Array.isArray(sec.items) ? sec.items : [],
    text: typeof sec.text === "string" ? sec.text : ""
  }));
  return data;
}

export async function fetchCanonicalData() {
  const res = await fetch(getDataJsonUrl(), { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load data.json (${res.status})`);
  return normalizeCvData(await res.json());
}

export function loadLocalDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return normalizeCvData(parsed);
  } catch {
    return null;
  }
}

export function getDataSource() {
  try {
    return localStorage.getItem(META_KEY) || "canonical";
  } catch {
    return "canonical";
  }
}

/**
 * Create a completely fresh, empty CV object for users starting their own CV
 * inside /cv-editor/. Keeps owner portfolio data (data/data.json) untouched.
 */
export function createBlankCvData() {
  return normalizeCvData({
    schemaVersion: "1.0.0",
    meta: {
      presetId: "fresh",
      updatedAt: new Date().toISOString().slice(0, 10),
      paperSize: "a4",
      cvFont: "sans"
    },
    profile: {
      fullName: "",
      shortName: "",
      headline: "",
      tagline: "",
      summary: "",
      cvSummary: "",
      location: "",
      availability: { status: "available", label: "", details: "" },
      contact: {
        email: "",
        phone: "",
        website: "",
        github: "",
        linkedin: "",
        telegram: "",
        telegramUrl: ""
      },
      highlights: []
    },
    projects: [],
    skillGroups: [],
    sections: []
  });
}

export async function loadActiveData({ preferLocal = true } = {}) {
  if (preferLocal) {
    const draft = loadLocalDraft();
    if (draft) {
      return { data: draft, source: getDataSource() === "imported" ? "imported" : "local" };
    }
  }
  const canonical = await fetchCanonicalData();
  return { data: canonical, source: "canonical" };
}

export function saveLocalDraft(data, source = "local") {
  const normalized = normalizeCvData(data);
  normalized.meta.updatedAt = new Date().toISOString().slice(0, 10);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    localStorage.setItem(META_KEY, source);
  } catch (err) {
    console.warn("Unable to save draft to localStorage:", err);
  }
  return normalized;
}

export function clearLocalDraft() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(META_KEY);
  } catch {
    // ignore storage errors
  }
}

export function exportJsonDownload(data, filename) {
  const safeName = (data?.profile?.fullName || "cv-data")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const name = filename || `${safeName || "data"}.json`;
  const blob = new Blob([JSON.stringify(normalizeCvData(data), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Simple undo/redo history stack for the CV editor.
 */
export function createHistory(initialData) {
  const stack = [JSON.stringify(initialData)];
  let index = 0;

  return {
    push(data) {
      const snap = JSON.stringify(data);
      if (snap === stack[index]) return false;
      stack.splice(index + 1);
      stack.push(snap);
      if (stack.length > MAX_HISTORY) stack.shift();
      index = stack.length - 1;
      return true;
    },
    undo() {
      if (index <= 0) return null;
      index -= 1;
      return normalizeCvData(JSON.parse(stack[index]));
    },
    redo() {
      if (index >= stack.length - 1) return null;
      index += 1;
      return normalizeCvData(JSON.parse(stack[index]));
    },
    canUndo() {
      return index > 0;
    },
    canRedo() {
      return index < stack.length - 1;
    }
  };
}

/**
 * Format a clean human-readable date range.
 */
export function formatDateRange(start, end) {
  const s = (start || "").trim();
  const e = (end || "").trim();
  if (s && e) return `${s} – ${e}`;
  return s || e || "";
}

/**
 * Compute initials from a full name.
 */
export function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
