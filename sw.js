/**
 * Root-scope Service Worker for alielfatih.github.io
 * Intercepts direct browser navigations to any *.md / *.markdown file under
 * alielfatih.github.io/* (including sub-repos like /McQuiz/README.md) and
 * redirects them to the rendered Markdown viewer at /md/?src=<pathname>.
 *
 * Bypass rules:
 * - Non-navigation requests (e.g. fetch() from /md/) always pass straight through.
 * - Requests with ?raw=1 bypass redirection so users can view raw Markdown.
 * - Only intercepts same-origin requests.
 */

const VIEWER_PATH = "/md/";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.mode !== "navigate") return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith(VIEWER_PATH)) return;
  if (url.searchParams.has("raw")) return;

  const lower = url.pathname.toLowerCase();
  if (!lower.endsWith(".md") && !lower.endsWith(".markdown")) return;

  const redirectUrl = new URL(VIEWER_PATH, self.location.origin);
  redirectUrl.searchParams.set("src", url.pathname);
  event.respondWith(Response.redirect(redirectUrl.toString(), 302));
});
