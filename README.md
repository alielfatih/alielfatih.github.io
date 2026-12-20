# Ali Elfatih — Portfolio & Dynamic ATS CV Studio

A production-ready, zero-build-step static portfolio website and profession-agnostic **ATS-compatible CV Viewer, Builder, and PDF Round-Trip Parser**, ready for GitHub Pages.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Main portfolio: Hero, Clinical-Dev telemetry card, filterable Projects & Case Studies modal, Skills Matrix with live search (`/`), interactive ATS Keyword Quick-Matcher, and Contact footer. |
| `/cv/` | Clean, printable ATS Curriculum Vitae viewer with real-time ATS Readiness score, typography/paper-size controls, preset switcher, and one-click PDF 1.4 export. |
| `/mycv/` | Pure standalone ATS CV document with **no header, nav, footer, or extra UI** — ideal for direct sharing, printing, and ATS links. |
| `/cv-editor/` | Dynamic modular CV builder supporting Medical CVs (Clinical Rotations, Medical Licenses, Board Certifications, Research & Publications), Software/HealthTech CVs, Academic CVs, and custom sections — with drag-and-drop reordering, undo/redo, live split-pane preview, and local auto-save. |
| `/cv-parser/` | 100% client-side PDF & raw-text parser. Restores PDFs exported by this site **losslessly** via embedded JSON metadata, and extracts selectable text + sections from other text-based PDFs (including `/FlateDecode` streams) or pasted plain text. |

> Query shortcuts `/cv/?mode=edit` and `/cv/?mode=parse` also redirect to `/cv-editor/` and `/cv-parser/`.

## Project Structure

```text
├── index.html                  # Portfolio (/)
├── 404.html                    # Styled 404 + case-insensitive redirects (McQuiz, cv routes)
├── cv/index.html               # ATS CV Viewer (/cv/)
├── cv-editor/index.html        # Dynamic CV Builder (/cv-editor/)
├── cv-parser/index.html        # Client-Side PDF & Text Parser (/cv-parser/)
├── data/data.json              # Single centralized JSON data store
├── assets/favicon.svg          # Geometric medical-cross + code-bracket mark
├── css/
│   ├── tokens.css              # Surgical Porcelain (light) & Diagnostic Slate (dark) tokens
│   ├── base.css                # Reset, header, footer, buttons, badges, modals, toasts
│   ├── portfolio.css           # Hero, ECG motif, projects, live skill search, ATS widget
│   └── cv.css                  # Viewer, split-pane editor, parser & print styles
└── js/
    ├── store.js                # Centralized data loader, localStorage sync & undo/redo
    ├── presets.js              # Profession presets & modular section templates
    ├── theme.js                # Theme toggle, XSS escaping, toasts & clipboard helpers
    ├── portfolio.js            # Portfolio page controller
    ├── cv-render.js            # ATS HTML renderer & readiness analyzer
    ├── pdf-engine.js           # Zero-dependency pure-JS ATS PDF 1.4 generator
    ├── pdf-parser.js           # Zero-dependency PDF / raw-text parser (round-trip + fallback)
    ├── cv-viewer.js            # /cv/ controller
    ├── cv-editor.js            # /cv-editor/ controller
    └── cv-parser-page.js       # /cv-parser/ controller
```

## Customizing Your Content

1. **Quick edit via UI:** Open `/cv-editor/`, customize your profile, contact links, availability, and CV sections (including switching presets or adding Clinical Rotations / Licenses / Publications).
2. **Persist to GitHub Pages:** Click **Export JSON** in `/cv-editor/` or `/cv/`, replace `data/data.json` in this repository, and commit/push to `main`.
3. **Round-trip PDF workflow:**
   `Build in /cv-editor/ → Download ATS PDF → Re-upload anytime in /cv-parser/ → Edit → Re-export PDF`.

## Local Preview

Because ES modules and `fetch("./data/data.json")` require HTTP, run a local static server from the repo root:

```bash
python -m http.server 8000
```

Then visit:
- `http://localhost:8000/`
- `http://localhost:8000/cv/`
- `http://localhost:8000/cv-editor/`
- `http://localhost:8000/cv-parser/`

## Deploying to GitHub Pages

This repository uses `.nojekyll` and serves straight from the root directory with **no build step required**:

1. Push your changes to the `main` branch.
2. In GitHub → **Settings → Pages**, set **Source** to **Deploy from a branch** → `main` / `/ (root)`.
3. Your site will be live at `https://alielfatih.github.io/`, `/cv/`, `/cv-editor/`, and `/cv-parser/`.
4. `.well-known/assestlinks.json`, `_config.yml`, and the `/McQuiz/` redirect in `404.html` are preserved.
