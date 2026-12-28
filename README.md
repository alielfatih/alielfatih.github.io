# Ali Elfatih Ali Ahmed — Portfolio

Clean, zero-build-step static portfolio hosted on GitHub Pages, cleanly separated from the standalone **ATS CV Builder** (`./cv-builder/`).

## Routes
| Route | Purpose |
| --- | --- |
| `/` | Main portfolio: Hero, **Selected Projects**, Skills Matrix with live search & ATS keyword quick-matcher, and Contact footer. |
| `/projects/` | **All Projects** archive (search + category filter), **Front-End Design Work** showcase with live Desktop/Mobile preview modal, and easy **+ Add Project / Design** tool. |
| `/mycv/` | Pure standalone ATS Curriculum Vitae populated from `data/data.json` (zero site chrome). |
| `/md/` | Universal **Markdown Viewer** for rendering any `.md` file across `alielfatih.github.io/*` (and sub-repos). Paired with root `/sw.js`. |
| `/cv-builder/` | Standalone, self-contained **ATS CV Builder** (Viewer, Builder, Parser, Pure CV) — ready to move into its own repository anytime. |

> Legacy routes `/cv/`, `/cv-editor/`, and `/cv-parser/` redirect automatically via `404.html` to `/cv-builder/...`.

## Documentation
- Portfolio Guide: [`docs/GUIDE.md`](docs/GUIDE.md)
- Portfolio Schema & API: [`docs/API.md`](docs/API.md)
- Markdown Viewer Guide: [`docs/MD_VIEWER.md`](docs/MD_VIEWER.md)
- Standalone CV Builder Guide: [`cv-builder/GUIDE.md`](cv-builder/GUIDE.md)
- Standalone CV Builder API: [`cv-builder/API.md`](cv-builder/API.md)

## Local Preview
```bash
python -m http.server 8000
```
Visit `http://localhost:8000/`, `http://localhost:8000/projects/`, `http://localhost:8000/mycv/`, or `http://localhost:8000/cv-builder/`.

## Adding Projects
- Use the **+ Add Project** / **+ Add Design** modal directly on `/projects/`, export `data.json`, and commit.
- Or run `python scripts/add-project.py --help` from the terminal.
