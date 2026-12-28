# Portfolio Data Schema & Module API

## 1. `data/data.json` Schema (`1.1.0`)

```json
{
  "schemaVersion": "1.1.0",
  "meta": {
    "presetId": "medical-software",
    "updatedAt": "YYYY-MM-DD",
    "paperSize": "a4 | letter",
    "cvFont": "sans | serif",
    "accentColor": "teal | navy | charcoal | burgundy",
    "density": "compact | standard | spacious",
    "headerAlign": "left | center",
    "contactSep": "• | | | –",
    "showPageNumbers": false
  },
  "profile": {
    "fullName": "string",
    "shortName": "string",
    "headline": "string",
    "tagline": "string",
    "summary": "string",
    "cvSummary": "string",
    "location": "string",
    "availability": { "status": "available", "label": "string", "details": "string" },
    "contact": {
      "email": "string",
      "phone": "string",
      "website": "url",
      "github": "url",
      "linkedin": "url",
      "telegram": "@handle",
      "telegramUrl": "url"
    },
    "highlights": [{ "code": "string", "label": "string", "value": "string", "detail": "string" }]
  },
  "projects": [
    {
      "id": "proj-slug",
      "title": "string",
      "category": "HealthTech | Web Apps | Tools | Front-End",
      "status": "Live | Ongoing | Archive",
      "year": "string",
      "summary": "string",
      "problem": "string",
      "approach": "string",
      "outcomes": ["string"],
      "tags": ["string"],
      "liveUrl": "url",
      "repoUrl": "url",
      "featured": true
    }
  ],
  "frontendDesigns": [
    {
      "id": "fe-slug",
      "title": "string",
      "summary": "string",
      "tags": ["string"],
      "liveUrl": "url (embedded in live preview iframe)",
      "repoUrl": "url",
      "year": "string"
    }
  ],
  "skillGroups": [
    {
      "id": "sg-id",
      "title": "string",
      "badge": "string",
      "description": "string",
      "skills": [{ "name": "string", "level": "Core|Proficient|Working|Training", "keywords": ["string"] }]
    }
  ],
  "sections": [
    {
      "id": "sec-id",
      "type": "entries | skills | list | text",
      "title": "UPPERCASE ATS HEADER",
      "category": "experience | education | projects | skills | languages | training | custom",
      "visible": true,
      "entries": [],
      "items": [],
      "text": ""
    }
  ]
}
```

## 2. Portfolio JS Modules

| Module | Key Exports | Purpose |
| --- | --- | --- |
| `js/store.js` | `fetchCanonicalData()`, `normalizeCvData()`, `exportJsonDownload()`, `deepClone()`, `formatDateRange()` | Loads canonical `data/data.json` relative to module URL |
| `js/i18n.js` | `getLang()`, `setLang()`, `t(key, vars)`, `applyStaticI18n()`, `onLanguageChange()`, `AR_PROFILE_CONTENT` | EN / AR (RTL) translations persisted in `localStorage` (`ae_lang_pref`) |
| `js/theme.js` | `initThemeAndNav()`, `escapeHtml()`, `safeUrl()`, `copyToClipboard()`, `showToast()`, `slugify()` | Theme toggle (`ae_theme_pref`), XSS helpers, mobile nav, toasts |
| `js/cv-render.js` | `renderCvPaperHtml(data)`, `getContactItems(profile)`, `analyzeCvAts(data)` | Renders pure ATS CV HTML & readiness score |
| `js/portfolio.js` | *(controller)* | `/` hero, featured projects, live skill search, ATS keyword matcher |
| `js/projects-page.js` | *(controller)* | `/projects/` full archive, search/filter, live iframe preview modal, local project adder |
| `js/mycv.js` | *(controller)* | `/mycv/` zero-chrome standalone CV view |

## 3. CLI API (`scripts/add-project.py`)
```
--kind {project,design}   Required. Target array in data/data.json.
--title TEXT              Required. Card title.
--summary TEXT            Required. Short description.
--category TEXT           Default: Tools (projects only).
--status TEXT             Default: Live (projects only).
--year TEXT               Default: 2026.
--tags CSV                Comma-separated stack/design tags.
--live URL                Live preview / GitHub Pages URL.
--repo URL                GitHub repository URL.
--featured                Show project on main portfolio page.
```
