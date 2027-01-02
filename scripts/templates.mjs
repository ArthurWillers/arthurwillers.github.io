import { site } from "../site.config.mjs";
import { bulkIcon } from "./icons.mjs";
import { escapeAttr, escapeHtml, slugify } from "./markdown.mjs";

const MONTHS_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MONTHS_FULL = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function dateParts(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? { y: m[1], m: Number(m[2]), d: m[3] } : null;
}

export function formatDateLong(iso) {
  const p = dateParts(iso);
  return p ? `${Number(p.d)} de ${MONTHS_FULL[p.m - 1].toLowerCase()} de ${p.y}` : String(iso || "");
}

export function formatDateShort(iso) {
  const p = dateParts(iso);
  return p ? `${p.d} ${MONTHS_SHORT[p.m - 1]}` : String(iso || "");
}

export function formatMonthYear(yearMonth) {
  const [y, m] = String(yearMonth).split("-");
  return `${MONTHS_FULL[Number(m) - 1] || m} ${y}`;
}

export const tagRoute = (tag) => `/tags/${slugify(tag)}/`;

export function renderTags(tags = [], extraClass = "") {
  if (!tags.length) return "";
  return `<div class="post-tags${extraClass ? " " + extraClass : ""}">${tags
    .map((t) => `<a class="tag-link" href="${escapeAttr(tagRoute(t))}">#${escapeHtml(slugify(t))}</a>`)
    .join("")}</div>`;
}

const ICONS = {
  search: bulkIcon("search", { size: 16 }),
  moon: bulkIcon("moon", { size: 18 }),
  sun: bulkIcon("sun", { size: 18 }),
  rss: bulkIcon("rss", { size: 15, className: "footer-link__icon" }),
  github: bulkIcon("github", { size: 15, className: "footer-link__icon" }),
  linkedin: bulkIcon("linkedin", { size: 15, className: "footer-link__icon" }),
  x: bulkIcon("x", { size: 15, className: "footer-link__icon" }),
  external: bulkIcon("external", { size: 14, className: "icon-external" }),
};

export const LOGO = `<svg class="wordmark__logo" viewBox="-16 -16 564 312" fill="none" aria-hidden="true" focusable="false"><path d="M437.983 266.635L10.9871 13.7351L267.767 267.605L521.637 10.8256L97.5502 268.575" stroke="currentColor" stroke-width="32" stroke-miterlimit="2.61313" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function isActive(href, path) {
  if (href === "/") return path === "/" || path.startsWith("/blog/") || path.startsWith("/tags/");
  return path.startsWith(href);
}

export function renderLayout({
  title,
  description = site.description,
  path = "/",
  body = "",
  ogType = "website",
  publishedDate = null,
  tags = [],
  markdownPath = null,
  ogImage = null,
  jsonLd = null,
}) {
  const fullTitle = title ? `${title} · ${site.title}` : site.title;
  const canonicalUrl = site.url + path;
  const ogImageUrl = site.url + (ogImage || "/og/inicio.png");
  const ogTitle = title || site.title;
  const articleTags = ogType === "article" && Array.isArray(tags)
    ? tags.map((t) => `<meta property="article:tag" content="${escapeAttr(t)}">\n`).join("")
    : "";
  const jsonLdScript = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/<\//g, "<\\/")}</script>\n`
    : "";
  const nav = site.nav
    .map((i) => `<a href="${escapeAttr(i.href)}"${isActive(i.href, path) ? ' aria-current="page"' : ""}>${escapeHtml(i.label)}</a>`)
    .join("");
  const year = new Date().getFullYear();

  return `<!doctype html>
<html lang="${escapeAttr(site.language)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(fullTitle)}</title>
<meta name="description" content="${escapeAttr(description)}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${escapeAttr(canonicalUrl)}">
<meta property="og:title" content="${escapeAttr(ogTitle)}">
<meta property="og:description" content="${escapeAttr(description)}">
<meta property="og:type" content="${escapeAttr(ogType)}">
<meta property="og:url" content="${escapeAttr(canonicalUrl)}">
<meta property="og:site_name" content="${escapeAttr(site.title)}">
<meta property="og:locale" content="pt_BR">
<meta property="og:image" content="${escapeAttr(ogImageUrl)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escapeAttr(ogTitle)} — ${escapeAttr(site.title)}">
${publishedDate ? `<meta property="article:published_time" content="${escapeAttr(publishedDate)}">\n` : ""}${articleTags}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="${escapeAttr(site.author.xHandle)}">
<meta name="twitter:creator" content="${escapeAttr(site.author.xHandle)}">
<meta name="twitter:title" content="${escapeAttr(ogTitle)}">
<meta name="twitter:description" content="${escapeAttr(description)}">
<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/images/willers-logo.png">
<link rel="alternate" type="application/rss+xml" title="${escapeAttr(site.title)}" href="/rss.xml">
${markdownPath ? `<link rel="alternate" type="text/markdown" title="Markdown" href="${escapeAttr(markdownPath)}">\n` : ""}${jsonLdScript}<link rel="preload" href="/assets/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
<script>(function(){try{var t=localStorage.getItem("color-theme");if(t!=="dark"&&t!=="light"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.classList.toggle("dark",t==="dark");document.documentElement.style.colorScheme=t}catch(e){}})();</script>
</head>
<body>
<a class="skip-link" href="#conteudo">Ir para o conteúdo</a>
<header class="site-header">
  <nav class="shell site-header__inner" aria-label="Navegação principal">
    <a class="wordmark" href="/">${LOGO}<span>${escapeHtml(site.title)}</span></a>
    <div class="site-header__links" id="site-links">${nav}</div>
    <div class="site-header__actions">
      <form class="header-search" action="/arquivo/" method="get" role="search" data-local-search>
        ${ICONS.search}
        <input type="search" name="q" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="search-results" spellcheck="false" autocomplete="off" aria-label="Buscar no site" placeholder="Buscar no site…">
        <kbd>/</kbd>
        <ul id="search-results" class="search-dropdown" role="listbox" aria-live="polite" hidden></ul>
      </form>
      <button type="button" class="icon-button search-toggle" data-search-toggle aria-controls="mobile-search" aria-expanded="false" aria-label="Buscar no site" title="Buscar no site">${ICONS.search}</button>
      <button type="button" class="icon-button theme-toggle" data-theme-toggle aria-label="Alternar tema" title="Alternar tema">
        <span class="theme-icon theme-icon--light">${ICONS.moon}</span><span class="theme-icon theme-icon--dark">${ICONS.sun}</span>
      </button>
    </div>
  </nav>
  <div class="mobile-search-panel" id="mobile-search" hidden>
    <div class="shell">
      <form class="header-search header-search--mobile" action="/arquivo/" method="get" role="search" data-local-search>
        ${ICONS.search}
        <input type="search" name="q" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="search-results-mobile" spellcheck="false" autocomplete="off" aria-label="Buscar no site" placeholder="Buscar no site…">
        <ul id="search-results-mobile" class="search-dropdown search-dropdown--mobile" role="listbox" aria-live="polite" hidden></ul>
      </form>
    </div>
  </div>
</header>
<main id="conteudo" class="page">
${body}
</main>
<footer class="site-footer">
  <div class="shell site-footer__inner">
    <p class="site-footer__copy">&copy; ${year > site.since ? `${site.since}&ndash;${year}` : year} ${escapeHtml(site.author.name)}</p>
    <nav class="site-footer__links" aria-label="Navegação do rodapé">
      <a href="/arquivo/">Arquivo</a>
      <a href="/tags/">Tags</a>
      <a class="footer-link" href="/rss.xml">${ICONS.rss}<span>RSS</span></a>
      <a href="/llms.txt">llms.txt</a>
      <a class="footer-link ext-link" href="${escapeAttr(site.author.github)}" rel="noopener noreferrer">${ICONS.github}<span>GitHub</span>${ICONS.external}</a>
      <a class="footer-link ext-link" href="${escapeAttr(site.author.linkedin)}" rel="noopener noreferrer">${ICONS.linkedin}<span>LinkedIn</span>${ICONS.external}</a>
      <a class="footer-link ext-link" href="${escapeAttr(site.author.x)}" rel="noopener noreferrer">${ICONS.x}<span>X</span>${ICONS.external}</a>
    </nav>
  </div>
</footer>
<script src="/assets/icon-motion-runtime.js" defer></script>
<script src="/assets/site.js" defer></script>
</body>
</html>
`;
}
