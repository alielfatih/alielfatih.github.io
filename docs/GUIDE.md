# Portfolio How-To Guide

This repository cleanly separates the **Personal Portfolio** (`/`, `/projects/`, `/mycv/`) from the standalone **ATS CV Builder** (`/cv-builder/`).

## 1. Local Preview
ES modules and `fetch()` require HTTP:
```bash
python -m http.server 8000
```
- Portfolio: `http://localhost:8000/`
- All Projects & Front-End Designs: `http://localhost:8000/projects/`
- Pure CV: `http://localhost:8000/mycv/`
- Standalone CV Builder: `http://localhost:8000/cv-builder/`

## 2. Adding a New Project or Front-End Design
You have **three easy options**:

### Option A — Browser UI (Recommended)
1. Open `/projects/` and click **+ Add Project** (or **+ Add Design**).
2. Fill out the form and click **Add & Preview Locally**.
3. Check the live card/preview (front-end designs load inside the interactive Desktop/Mobile preview modal).
4. Click **Download Updated data.json**, replace `data/data.json`, and commit to `main`.

### Option B — CLI Helper Script
```bash
# Regular project
python scripts/add-project.py --kind project --title "My App" --category "Web Apps" \
  --summary "Short description" --tags "Python,Django" \
  --live "https://alielfatih.github.io/my-app/" --repo "https://github.com/alielfatih/my-app" --featured

# Front-end design with live preview
python scripts/add-project.py --kind design --title "Pricing UI" \
  --summary "Clean responsive pricing cards" --tags "HTML5,CSS3" \
  --live "https://alielfatih.github.io/pricing-ui/" --repo "https://github.com/alielfatih/pricing-ui"
```

### Option C — Direct JSON Edit
Append directly to `projects` or `frontendDesigns` in `data/data.json`.
Set `"featured": true` on a project to show it in **Selected Projects** on `/`.

## 3. Updating Your CV (`/mycv/`)
Edit `profile` and `sections` in `data/data.json`, or edit visually in `/cv-builder/cv-editor/`, click **Export JSON**, and update `data/data.json`.

## 4. Separating `cv-builder/` Into Its Own Repo
The `cv-builder/` directory has **zero external dependencies on the root portfolio**.
Copy `cv-builder/` into a new Git repository, add a `.nojekyll` file at its root, and enable GitHub Pages from `main / (root)`.
