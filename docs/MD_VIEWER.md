# Universal Markdown Viewer (`/md/`)

`alielfatih.github.io` includes a zero-dependency GitHub-Flavored Markdown viewer at **`/md/`** paired with a root-scope Service Worker at **`/sw.js`**.

## How It Works

1. **Direct Viewer URL (works for everyone, including first-time visitors):**
   - `https://alielfatih.github.io/md/?src=/README.md`
   - `https://alielfatih.github.io/md/?src=/docs/GUIDE.md`
   - `https://alielfatih.github.io/md/?src=/<any-other-repo>/path/to/file.md`
   - Hash form also works: `https://alielfatih.github.io/md/#/docs/GUIDE.md`
2. **Automatic Interception (`sw.js`):**
   - Registered automatically at scope `/` whenever someone visits any page on `alielfatih.github.io`.
   - Any subsequent direct navigation to `https://alielfatih.github.io/path/to/file.md` (across **this repo and any sub-repo** hosted under `alielfatih.github.io/<repo>/...`) redirects cleanly to `/md/?src=/path/to/file.md`.
   - Append `?raw=1` to any `.md` URL (or click **Open Raw ↗**) to bypass redirection and read the raw file.
3. **Supported Features:**
   - Headings (`#`–`######`) with anchor links and auto-generated **Table of Contents** sidebar with scroll-spy
   - Fenced code blocks with lightweight syntax highlighting & **Copy** button
   - GFM tables with alignment, nested lists, task lists (`- [x]`), strikethrough, inline code, images
   - GitHub-style Alerts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`)
   - Optional YAML front matter summary card
   - Relative `.md` links stay inside `/md/?src=...` automatically
   - Auto-detected **RTL/Arabic** direction per document, Light/Dark theme sync, **Raw / Rendered** toggle, **Download `.md`**, **Copy Link**, and clean **Print** styles

## Important GitHub Pages Limitation

Because this site uses `.nojekyll`, GitHub Pages serves static `.md` files directly from its CDN with no server-side rewrite rules. That means:
- **Returning visitors** (anyone who has visited `/` or any page on `alielfatih.github.io` once) get **automatic** `.md` rendering everywhere under `alielfatih.github.io/*`, including sub-repos.
- **Cold first-time visitors** landing straight on a bare `/sub-repo/file.md` URL before ever visiting a page on `alielfatih.github.io` will receive the raw file from GitHub Pages unless linked through `/md/?src=/sub-repo/file.md`.

### Tip for Other Repos Under `alielfatih.github.io`
If a sub-repo wants **100% guaranteed** rendered Markdown even for cold first-time visitors, link to it using:
```html
<a href="https://alielfatih.github.io/md/?src=/MY_REPO/docs/README.md">View Docs</a>
```
*(Or register the Service Worker on that sub-repo's landing page by adding `navigator.serviceWorker.register('/sw.js', { scope: '/' })`.)*
