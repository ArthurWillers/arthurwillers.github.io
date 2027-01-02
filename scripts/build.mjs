import { execFileSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../site.config.mjs";
import { bulkIcon } from "./icons.mjs";
import { calculateReadingTime, escapeAttr, escapeHtml, extractHeadings, parseFrontmatter, renderInline, renderMarkdown, slugify } from "./markdown.mjs";
import {
  formatDateLong,
  formatDateShort,
  formatMonthYear,
  LOGO,
  renderLayout,
  renderTags,
  tagRoute,
} from "./templates.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagesDir = path.join(rootDir, "content", "pages");
const projectsDir = path.join(rootDir, "content", "projetos");
const postsDir = path.join(rootDir, "content", "posts");
const assetsDir = path.join(rootDir, "assets");
const staticDir = path.join(rootDir, "static");
const distDir = path.resolve(rootDir, process.env.OUT_DIR || "dist");
const includeDrafts = process.env.BUILD_DRAFTS === "1";

async function listMarkdown(dir) {
  try {
    return (await readdir(dir)).filter((f) => f.endsWith(".md")).sort();
  } catch {
    return [];
  }
}

export function postRoute(post) {
  const m = String(post.date || "").match(/^(\d{4})-(\d{2})-\d{2}$/);
  if (!m) return null;
  return `/blog/${m[1]}/${m[2]}/${post.slug}/`;
}

export async function readPages() {
  const pages = [];
  for (const file of await listMarkdown(pagesDir)) {
    const fullPath = path.join(pagesDir, file);
    const raw = await readFile(fullPath, "utf8");
    const { data, body } = parseFrontmatter(raw, fullPath);
    const slug = data.slug || file.replace(/\.md$/, "");
    pages.push({
      ...data,
      slug,
      route: slug === "inicio" ? "/" : `/${slug}/`,
      body,
      sourcePath: path.relative(rootDir, fullPath),
    });
  }
  return pages;
}

export async function readProjects() {
  const projects = [];
  for (const file of await listMarkdown(projectsDir)) {
    const fullPath = path.join(projectsDir, file);
    const raw = await readFile(fullPath, "utf8");
    const { data, body } = parseFrontmatter(raw, fullPath);
    const slug = data.slug || slugify(file.replace(/\.md$/, ""));
    projects.push({
      ...data,
      slug,
      route: `/projetos/${slug}/`,
      body,
      sourcePath: path.relative(rootDir, fullPath),
    });
  }
  return projects;
}

export async function readPosts() {
  const posts = [];
  for (const file of await listMarkdown(postsDir)) {
    const fullPath = path.join(postsDir, file);
    const raw = await readFile(fullPath, "utf8");
    const { data, body } = parseFrontmatter(raw, fullPath);
    const slug = data.slug || slugify(file.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, ""));
    const post = { ...data, slug, body, sourcePath: path.relative(rootDir, fullPath) };
    post.route = postRoute(post);
    posts.push(post);
  }
  return posts.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
}

async function writeRoute(route, html) {
  const clean = route.replace(/^\/+|\/+$/g, "");
  const dir = clean ? path.join(distDir, clean) : distDir;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "index.html"), html, "utf8");
}

async function writeMarkdownCopy(route, title, meta, body) {
  const clean = route.replace(/^\/+|\/+$/g, "");
  const dir = clean ? path.join(distDir, clean) : distDir;
  await mkdir(dir, { recursive: true });
  const header = [`# ${title}`, "", ...meta.filter(Boolean).map((l) => `> ${l}`), ""].join("\n");
  await writeFile(path.join(dir, "index.md"), `${header}\n${body.trim()}\n`, "utf8");
  return `${route}index.md`;
}

// ---------- Blocos de listagem (estilo arquivo por mês) ----------

function renderRow(post) {
  const searchBlob = `${post.title} ${post.description || ""} ${post.tags.join(" ")} ${post.date}`.toLowerCase();
  const draftBadge = post.draft ? `<span class="draft-badge">rascunho</span>` : "";
  return `<li class="index-row" data-search="${escapeAttr(searchBlob)}">
  <time datetime="${escapeAttr(post.date)}">${escapeHtml(formatDateShort(post.date))}</time>
  <div class="index-row__body">
    <h3><a href="${escapeAttr(post.route)}" style="view-transition-name: post-title-${escapeAttr(post.slug)}">${escapeHtml(post.title)}</a>${draftBadge}</h3>
    ${post.description ? `<p>${escapeHtml(post.description)}</p>` : ""}
  </div>
  ${renderTags(post.tags, "index-row__tags")}
  <span class="index-row__arrow" aria-hidden="true">→</span>
</li>`;
}

function renderMonthGroups(posts) {
  const byMonth = new Map();
  for (const post of posts) {
    const key = String(post.date).slice(0, 7);
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key).push(post);
  }
  return [...byMonth.entries()]
    .map(([key, items]) => `<section class="index-month" id="m-${key}">
  <div class="index-month__header"><h2>${escapeHtml(formatMonthYear(key))}</h2><span>${items.length} ${items.length === 1 ? "artigo" : "artigos"}</span></div>
  <ul class="index-group">${items.map(renderRow).join("")}</ul>
</section>`)
    .join("\n");
}

function renderStack(stack = [], extraClass = "") {
  if (!stack.length) return "";
  return `<div class="post-tags${extraClass ? " " + extraClass : ""}">${stack
    .map((item) => `<span class="tag-link">${escapeHtml(item)}</span>`)
    .join("")}</div>`;
}

function renderViewToggle(label = "Modo de visualização") {
  return `<div class="view-toggle" role="group" aria-label="${escapeAttr(label)}">
  <button type="button" data-view-btn="list" aria-pressed="true">Lista</button>
  <button type="button" data-view-btn="grid" aria-pressed="false">Grade</button>
</div>`;
}

function renderProjectRow(project) {
  const searchBlob = `${project.title} ${project.description || ""} ${(project.stack || []).join(" ")}`.toLowerCase();
  return `<li class="index-row" data-search="${escapeAttr(searchBlob)}">
  <div class="index-row__body">
    <h3><a href="${escapeAttr(project.route)}">${escapeHtml(project.title)}</a></h3>
    ${project.description ? `<p>${escapeHtml(project.description)}</p>` : ""}
  </div>
  ${renderStack(project.stack, "index-row__tags")}
</li>`;
}

const emptyBox = (msg) => `<div class="empty-box">${escapeHtml(msg)}</div>`;

// ---------- Páginas ----------

const PROJECT_ORDER = ["james", "sge", "chevelle", "confeita", "aurelius", "jamesherdr", "site-pessoal"];
const FEATURED_PROJECTS = ["james", "sge", "chevelle"];

function sortProjects(projects) {
  return [...projects].sort((a, b) => {
    const ia = PROJECT_ORDER.indexOf(a.slug);
    const ib = PROJECT_ORDER.indexOf(b.slug);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

function homeBody(page, posts, projects = []) {
  const recent = posts.slice(0, 10);
  const featured = FEATURED_PROJECTS
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter(Boolean);
  const featuredSection = featured.length
    ? `<section class="home-section home-projects" data-view-section="grid">
    <div class="section-header">
      <h2>Projetos</h2>
      <a class="section-header__link" href="/projetos/">Todos os projetos <span class="archive-arrow" aria-hidden="true">→</span></a>
    </div>
    <ul class="index-group">${featured.map(renderProjectRow).join("")}</ul>
  </section>`
    : "";
  return `<div class="shell listing">
  <section class="intro">
    <h1 class="sr-only">${escapeHtml(site.title)}</h1>
    <div class="intro__copy">${renderMarkdown(page.body)}</div>
  </section>
  ${featuredSection}
  <section class="home-section home-posts" data-view-section="list" data-view-key="view-posts">
    <div class="section-header">
      <h2>Artigos recentes</h2>
      <div class="section-header__right">
        <span class="section-header__meta">${posts.length} ${posts.length === 1 ? "artigo" : "artigos"}</span>
        ${recent.length ? renderViewToggle("Visualização de artigos") : ""}
      </div>
    </div>
    ${recent.length ? `<ul class="index-group">${recent.map(renderRow).join("")}</ul>` : emptyBox("Ainda não publiquei nenhum artigo.")}
    <div class="archive-link"><span>Todos os artigos, agrupados por mês.</span><a href="/arquivo/">Arquivo completo <span class="archive-arrow" aria-hidden="true">→</span></a></div>
  </section>
</div>`;
}

function projectsIndexBody(page, projects, mdPath) {
  const intro = page.body.split(/\r?\n\r?\n/)[0] || "";
  const ordered = sortProjects(projects);
  return `<div class="shell listing">
  <header class="listing-header">
    <h1>${escapeHtml(page.title)}</h1>
    <div class="listing-intro">${renderMarkdown(intro)}</div>
    ${renderCopyMarkdownAction(mdPath)}
  </header>
  <section data-view-section="grid">
    <div class="archive-filter">
      <input type="search" class="archive-filter__input" data-list-filter aria-label="Filtrar projetos" placeholder="Filtrar por nome ou stack…" autocomplete="off" spellcheck="false">
      <span class="archive-filter__status" data-filter-status aria-live="polite"></span>
    </div>
    <ul class="index-group" data-filter-list>${ordered.map(renderProjectRow).join("")}</ul>
    <div class="empty-box" data-filter-empty hidden>Nenhum projeto corresponde ao filtro.</div>
  </section>
</div>`;
}

function archiveBody(posts) {
  const toolbar = `<div class="list-toolbar">
    <div class="archive-filter">
      <input type="search" class="archive-filter__input" data-list-filter aria-label="Filtrar artigos no arquivo" placeholder="Filtrar por título, tag ou assunto…" autocomplete="off" spellcheck="false">
      <span class="archive-filter__status" data-filter-status aria-live="polite"></span>
    </div>
    ${renderViewToggle("Visualização de artigos")}
  </div>`;
  return `<div class="shell listing">
  <header class="listing-header"><h1>Arquivo</h1><p>${posts.length} ${posts.length === 1 ? "artigo" : "artigos"}, do mais recente para o mais antigo.</p></header>
  ${posts.length ? `<section data-view-section="list" data-view-key="view-posts">${toolbar}<div data-filter-list>${renderMonthGroups(posts)}</div><div class="empty-box" data-filter-empty hidden>Nenhum artigo corresponde ao filtro.</div></section>` : emptyBox("Ainda não publiquei nenhum artigo.")}
</div>`;
}

function tagsIndexBody(tagMap) {
  const items = [...tagMap.entries()].sort((a, b) => b[1].posts.length - a[1].posts.length || a[0].localeCompare(b[0]));
  return `<div class="shell listing">
  <header class="listing-header"><h1>Tags</h1><p>${items.length} ${items.length === 1 ? "tag" : "tags"}.</p></header>
  ${items.length
    ? `<div class="taxonomy-grid">${items.map(([slug, t]) => `<a class="taxonomy-item" href="${escapeAttr(tagRoute(slug))}">#${escapeHtml(slug)}<small>${t.posts.length}</small></a>`).join("")}</div>`
    : emptyBox("Nenhuma tag ainda.")}
</div>`;
}

function tagBody(slug, posts) {
  return `<div class="shell listing">
  <header class="listing-header"><h1>#${escapeHtml(slug)}</h1><p>${posts.length} ${posts.length === 1 ? "artigo" : "artigos"} · <a href="/tags/">todas as tags</a></p></header>
  ${renderMonthGroups(posts)}
</div>`;
}

const NAV_PREV_ICON = bulkIcon("chevronLeft", { size: 16, className: "next-post__icon" });
const NAV_NEXT_ICON = bulkIcon("chevronRight", { size: 16, className: "next-post__icon" });

function contentClass(doc) {
  return doc.justify === false ? "content content--no-justify" : "content";
}

function staticPageBody(page, eyebrow = "", mdPath = null, { showHistory = false } = {}) {
  const history = showHistory ? readGitHistory(page.sourcePath) : [];
  const lastUpdated = page.updated || history[0]?.date || null;
  const updated = lastUpdated
    ? `<div class="article-meta article-meta--mono"><span class="updated-at">Atualizado em ${escapeHtml(formatDateLong(lastUpdated))}</span></div>`
    : "";
  return `<div class="article-page">
  <article class="article">
    <header class="article-header">
      ${eyebrow ? `<p class="eyebrow">${escapeHtml(eyebrow)}</p>` : ""}
      <h1>${escapeHtml(page.title)}</h1>
      ${updated}
      ${renderCopyMarkdownAction(mdPath)}
    </header>
    <div class="${contentClass(page)}">${renderMarkdown(page.body)}</div>
    ${showHistory && history.length ? `<div class="article-after">${renderGitHistory(history)}</div>` : ""}
  </article>
</div>`;
}

function relatedPostsFor(post, allPosts) {
  if (!post.tags.length) return [];
  const tags = new Set(post.tags.map(slugify));
  return allPosts
    .filter((other) => other.route !== post.route && other.tags.some((t) => tags.has(slugify(t))))
    .slice(0, 3);
}

const TLDR_EXT_ICON = bulkIcon("external", { size: 13, className: "icon-external" });
const MD_COPY_ICON = bulkIcon("copy", { size: 14, className: "copy-btn__icon copy-btn__icon--copy" });
const MD_CHECK_ICON = bulkIcon("check", { size: 14, className: "copy-btn__icon copy-btn__icon--done" });
const AI_ICONS = {
  claude: bulkIcon("claude", { size: 16, className: "tldr-btn__icon" }),
  chatgpt: bulkIcon("chatgpt", { size: 16, className: "tldr-btn__icon" }),
  gemini: bulkIcon("gemini", { size: 16, className: "tldr-btn__icon" }),
  grok: bulkIcon("grok", { size: 16, className: "tldr-btn__icon" }),
};

const REPO_URL = "https://github.com/ArthurWillers/arthurwillers.github.io";

function formatTimeBr(isoDateTime) {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(isoDateTime));
  } catch {
    return "";
  }
}

function formatDateIsoBr(isoDateTime) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(isoDateTime));
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return `${map.year}-${map.month}-${map.day}`;
  } catch {
    return String(isoDateTime || "").slice(0, 10);
  }
}

function readGitHistory(sourcePath) {
  try {
    const out = execFileSync(
      "git",
      ["log", "--follow", "--format=%H%x09%cI%x09%s", "--", sourcePath],
      { cwd: rootDir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    if (!out) return [];
    return out
      .split(/\r?\n/)
      .map((line) => {
        const [hash, iso, ...rest] = line.split("\t");
        if (!hash || !iso) return null;
        return {
          hash,
          short: hash.slice(0, 7),
          iso,
          date: formatDateIsoBr(iso),
          time: formatTimeBr(iso),
          subject: rest.join("\t").trim(),
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function renderGitHistory(history, extraClass = "") {
  if (!history.length) return "";
  const items = history
    .map(
      (c) => `<li><time datetime="${escapeAttr(c.date)}">${escapeHtml(c.date)}</time><span class="post-history__msg">${escapeHtml(c.subject)}</span><a class="ext-link post-history__hash" href="${escapeAttr(`${REPO_URL}/commit/${c.hash}`)}" target="_blank" rel="noopener noreferrer"><span class="ext-tail">${escapeHtml(c.short)}${TLDR_EXT_ICON}</span></a></li>`,
    )
    .join("");
  return `<details class="post-history${extraClass ? ` ${extraClass}` : ""}">
  <summary>Histórico de alterações (${history.length})</summary>
  <ul class="post-history__list">${items}</ul>
</details>`;
}

function renderCopyMarkdownAction(mdPath) {
  if (!mdPath) return "";
  return `<div class="md-actions"><button type="button" class="copy-btn" data-copy-md="${escapeAttr(mdPath)}" aria-label="Copiar página em Markdown">${MD_COPY_ICON}${MD_CHECK_ICON}<span class="copy-btn__label">Copiar Markdown</span></button><a class="md-actions__raw" href="${escapeAttr(mdPath)}">Ver .md</a></div>`;
}

function buildTldrData(post) {
  const articleUrl = `${site.url}${post.route}`;
  const mdUrl = `${articleUrl}index.md`;
  const prompt = [
    `Leia o artigo completo em ${articleUrl} (versão em Markdown puro disponível em ${mdUrl}).`,
    "",
    "Depois de ler o conteúdo real do artigo, faça o seguinte:",
    "1) Resuma os pontos principais e a conclusão.",
    "2) Diga que detalhes técnicos ou exemplos o leitor perde se não ler o texto inteiro.",
    "3) Sugira uma boa pergunta de continuação que eu possa fazer aqui sobre o assunto.",
  ].join("\n");
  const q = encodeURIComponent(prompt);
  // Gemini ignora ?q= tanto no app mobile quanto na web; copiamos o prompt ao clicar e abrimos para colar.
  const providers = [
    { id: "claude", name: "Claude", href: `https://claude.ai/new?q=${q}`, copyPrompt: false },
    { id: "chatgpt", name: "ChatGPT", href: `https://chatgpt.com/?q=${q}`, copyPrompt: false },
    { id: "gemini", name: "Gemini", href: "https://gemini.google.com/app", copyPrompt: true },
    { id: "grok", name: "Grok", href: `https://grok.com/?q=${q}`, copyPrompt: false },
  ];
  return { prompt, providers };
}

function renderProviderLink(p, prompt, extraClass = "tldr-btn") {
  const copyAttrs = p.copyPrompt
    ? ` data-ai-copy-prompt="${escapeAttr(prompt)}" title="Copia o prompt e abre o Gemini para colar" aria-label="${escapeAttr(`${p.name} (copia o prompt e abre para colar)`)}"`
    : "";
  return `<a class="ext-link ${extraClass}" href="${escapeAttr(p.href)}" target="_blank" rel="noopener noreferrer"${copyAttrs}>${AI_ICONS[p.id]}<span>${escapeHtml(p.name)}</span>${TLDR_EXT_ICON}</a>`;
}

function renderTldr(post) {
  const { prompt, providers } = buildTldrData(post);
  const links = providers.map((p) => renderProviderLink(p, prompt, "tldr-btn")).join("");

  const raw = String(post.tldr || "").trim();
  const manual = raw
    ? (() => {
        const items = raw.split(/\s*;\s*/).filter(Boolean);
        return items.length > 1
          ? `<ul>${items.map((item) => `<li>${renderInline(item)}</li>`).join("")}</ul>`
          : `<p>${renderInline(raw)}</p>`;
      })()
    : "";

  return `<aside class="post-tldr" aria-label="TL;DR" data-tldr-box>
  <p class="eyebrow">TL;DR</p>
  ${manual}
  <div class="post-tldr__ai">
    <span class="post-tldr__label">Sem tempo para ler agora? Resuma com IA:</span>
    <div class="post-tldr__providers">${links}</div>
    <p class="post-tldr__hint" data-tldr-status aria-live="polite">No Gemini, clicar copia o prompt automaticamente para você colar lá.</p>
  </div>
</aside>`;
}

function postBody(post, newer, older, allPosts = [], mdPath = null) {
  const { words, minutes } = calculateReadingTime(post.body);
  const renderedHtml = renderMarkdown(post.body);
  const headings = extractHeadings(renderedHtml);
  const isLong = words >= 400 && headings.length >= 3;
  const { prompt, providers } = buildTldrData(post);
  const aiRailLinks = providers.map((p) => renderProviderLink(p, prompt, "rail-link rail-link--ai")).join("");

  const history = readGitHistory(post.sourcePath);
  const lastCommit = history.length > 1 || (history[0]?.date && history[0].date > post.date) ? history[0] : null;
  const updatedLabel = lastCommit
    ? `Atualizado em ${formatDateLong(lastCommit.date)}${lastCommit.time ? ` às ${lastCommit.time}` : ""}`
    : null;
  const updatedMeta = updatedLabel ? `<span aria-hidden="true">·</span><span>${escapeHtml(updatedLabel)}</span>` : "";

  const leftRailHtml = isLong
    ? `<aside class="post-rail-left" aria-label="Metadados e ações rápidas">
  <div class="rail-block">
    <p class="rail-title">Publicado</p>
    <p class="rail-meta"><time datetime="${escapeAttr(post.date)}">${escapeHtml(formatDateLong(post.date))}</time></p>
    ${updatedLabel ? `<p class="rail-meta">${escapeHtml(updatedLabel)}</p>` : ""}
    ${renderGitHistory(history, "post-history--rail")}
    <p class="rail-meta">${minutes} min de leitura</p>
  </div>
  <div class="rail-block">
    <p class="rail-title">Ações</p>
    ${mdPath ? `<button type="button" class="copy-btn rail-copy" data-copy-md="${escapeAttr(mdPath)}" aria-label="Copiar página em Markdown">${MD_COPY_ICON}${MD_CHECK_ICON}<span class="copy-btn__label">Copiar Markdown</span></button><a class="rail-link" href="${escapeAttr(mdPath)}">Ver .md</a>` : ""}
  </div>
  <div class="rail-block" data-tldr-box>
    <p class="rail-title">TL;DR</p>
    ${aiRailLinks}
    <p class="rail-hint" data-tldr-status aria-live="polite">Gemini: copia o prompt para colar lá.</p>
  </div>
</aside>`
    : "";

  const tocHtml = isLong
    ? `<aside class="post-toc" aria-label="Sumário">
  <p class="post-toc__title">Nesta página</p>
  <ol>${headings
    .map((h) => `<li class="post-toc__l${h.level}"><a href="#${escapeAttr(h.id)}" data-toc-link="${escapeAttr(h.id)}">${escapeHtml(h.text)}</a></li>`)
    .join("")}</ol>
  <button type="button" class="post-toc__top" data-back-to-top-inline hidden aria-label="Voltar ao topo">Topo ↑</button>
</aside>`
    : "";
  const longUi = isLong
    ? `<div class="read-progress" data-read-progress aria-hidden="true"></div><button type="button" class="back-to-top" data-back-to-top hidden aria-label="Voltar ao topo">Topo ↑</button>`
    : "";
  const related = relatedPostsFor(post, allPosts);
  const relatedHtml = related.length
    ? `<section class="related-posts" aria-labelledby="relacionados">
  <h2 id="relacionados" class="related-posts__title">Mais sobre o mesmo assunto</h2>
  <ul class="related-posts__list">${related
    .map((p) => `<li><time datetime="${escapeAttr(p.date)}">${escapeHtml(formatDateShort(p.date))}</time><a href="${escapeAttr(p.route)}">${escapeHtml(p.title)}</a></li>`)
    .join("")}</ul>
</section>`
    : "";
  const nav = newer || older
    ? `<nav class="next-post" aria-label="Navegação cronológica">
  ${older ? `<a href="${escapeAttr(older.route)}"><small>${NAV_PREV_ICON}<span>Anterior</span></small><span>${escapeHtml(older.title)}</span></a>` : ""}
  ${newer ? `<a class="next-post__next" href="${escapeAttr(newer.route)}"><small><span>Próximo</span>${NAV_NEXT_ICON}</small><span>${escapeHtml(newer.title)}</span></a>` : ""}
</nav>`
    : "";
  return `${longUi}<div class="article-page${isLong ? " article-page--long" : ""}">
  ${leftRailHtml}
  <article class="article">
    <header class="article-header">
      <h1 style="view-transition-name: post-title-${escapeAttr(post.slug)}">${escapeHtml(post.title)}</h1>
      ${renderTags(post.tags)}
      <div class="article-meta article-meta--mono"><time datetime="${escapeAttr(post.date)}">${escapeHtml(formatDateLong(post.date))}</time>${updatedMeta}<span aria-hidden="true">·</span><span>${minutes} min de leitura</span>${post.draft ? '<span aria-hidden="true">·</span><span>rascunho</span>' : ""}</div>
      ${renderCopyMarkdownAction(mdPath)}
    </header>
    ${renderTldr(post)}
    <div class="${contentClass(post)}">${renderedHtml}</div>
    <div class="article-after">${nav}${relatedHtml}${renderGitHistory(history, isLong ? "post-history--inline" : "")}</div>
  </article>
  ${tocHtml}
</div>`;
}

function projectBody(project, prev, next, mdPath = null) {
  const { minutes } = calculateReadingTime(project.body);
  const renderedHtml = renderMarkdown(project.body);
  const headings = extractHeadings(renderedHtml);
  const isLong = headings.length >= 2;
  const history = readGitHistory(project.sourcePath);
  const lastCommit = history[0] || null;
  const updatedLabel = lastCommit
    ? `Atualizado em ${formatDateLong(lastCommit.date)}${lastCommit.time ? ` às ${lastCommit.time}` : ""}`
    : project.updated
      ? `Atualizado em ${formatDateLong(project.updated)}`
      : null;
  const metaParts = [
    updatedLabel ? `<span>${escapeHtml(updatedLabel)}</span>` : "",
    `<span>${minutes} min de leitura</span>`,
  ].filter(Boolean).join('<span aria-hidden="true">·</span>');

  const leftRailHtml = isLong
    ? `<aside class="post-rail-left" aria-label="Metadados e ações rápidas">
  <div class="rail-block">
    <p class="rail-title">Projeto</p>
    ${updatedLabel ? `<p class="rail-meta">${escapeHtml(updatedLabel)}</p>` : ""}
    ${renderGitHistory(history, "post-history--rail")}
    <p class="rail-meta">${minutes} min de leitura</p>
  </div>
  <div class="rail-block">
    <p class="rail-title">Ações</p>
    ${mdPath ? `<button type="button" class="copy-btn rail-copy" data-copy-md="${escapeAttr(mdPath)}" aria-label="Copiar página em Markdown">${MD_COPY_ICON}${MD_CHECK_ICON}<span class="copy-btn__label">Copiar Markdown</span></button><a class="rail-link" href="${escapeAttr(mdPath)}">Ver .md</a>` : ""}
  </div>
</aside>`
    : "";

  const tocHtml = isLong
    ? `<aside class="post-toc" aria-label="Sumário">
  <p class="post-toc__title">Nesta página</p>
  <ol>${headings
    .map((h) => `<li class="post-toc__l${h.level}"><a href="#${escapeAttr(h.id)}" data-toc-link="${escapeAttr(h.id)}">${escapeHtml(h.text)}</a></li>`)
    .join("")}</ol>
  <button type="button" class="post-toc__top" data-back-to-top-inline hidden aria-label="Voltar ao topo">Topo ↑</button>
</aside>`
    : "";

  const longUi = isLong
    ? `<div class="read-progress" data-read-progress aria-hidden="true"></div><button type="button" class="back-to-top" data-back-to-top hidden aria-label="Voltar ao topo">Topo ↑</button>`
    : "";

  const nav = prev || next
    ? `<nav class="next-post" aria-label="Navegação entre projetos">
  ${prev ? `<a href="${escapeAttr(prev.route)}"><small>${NAV_PREV_ICON}<span>Anterior</span></small><span>${escapeHtml(prev.title)}</span></a>` : ""}
  ${next ? `<a class="next-post__next" href="${escapeAttr(next.route)}"><small><span>Próximo</span>${NAV_NEXT_ICON}</small><span>${escapeHtml(next.title)}</span></a>` : ""}
</nav>`
    : "";

  return `${longUi}<div class="article-page${isLong ? " article-page--long" : ""}">
  ${leftRailHtml}
  <article class="article">
    <header class="article-header">
      <p class="eyebrow">Projeto</p>
      <h1>${escapeHtml(project.title)}</h1>
      ${renderStack(project.stack)}
      <div class="article-meta article-meta--mono">${metaParts}</div>
      ${renderCopyMarkdownAction(mdPath)}
    </header>
    <div class="${contentClass(project)}">${renderedHtml}</div>
    <div class="article-after">${nav}${renderGitHistory(history, isLong ? "post-history--inline" : "")}</div>
  </article>
  ${tocHtml}
</div>`;
}

// ---------- Feeds e arquivos para máquinas ----------

const xml = (v) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const rfc822 = (iso) => new Date(`${iso}T12:00:00Z`).toUTCString();

function renderRss(posts) {
  const items = posts
    .map((p) => `    <item>
      <title>${xml(p.title)}</title>
      <link>${xml(site.url + p.route)}</link>
      <guid isPermaLink="true">${xml(site.url + p.route)}</guid>
      <pubDate>${xml(rfc822(p.date))}</pubDate>
      <description>${xml(p.description)}</description>
${p.tags.map((t) => `      <category>${xml(t)}</category>\n`).join("")}    </item>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(site.title)}</title>
    <link>${xml(site.url)}/</link>
    <description>${xml(site.description)}</description>
    <language>${xml(site.language)}</language>
${posts.length ? `    <lastBuildDate>${xml(rfc822(posts[0].date))}</lastBuildDate>\n` : ""}    <atom:link href="${xml(site.url)}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
}

function renderSitemap(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${xml(site.url + e.route)}</loc>${e.lastmod ? `<lastmod>${xml(e.lastmod)}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;
}

function renderLlms(pages, projects, posts) {
  const ordered = ["inicio", "sobre", "projetos"]
    .map((s) => pages.find((p) => p.slug === s))
    .filter(Boolean)
    .concat(pages.filter((p) => !["inicio", "sobre", "projetos"].includes(p.slug)));
  const publishedProjects = sortProjects(projects.filter((p) => !p.draft));
  return [
    `# ${site.title}`,
    "",
    `> ${site.description}`,
    "",
    "Site estático em português (pt-BR). Toda página HTML tem uma versão em Markdown puro no mesmo caminho, terminando em `index.md`.",
    "",
    "## Páginas",
    "",
    ...ordered.map((p) => `- [${p.slug === "inicio" ? "Início" : p.title}](${site.url}${p.route}index.md): ${p.description}`),
    `- [Arquivo](${site.url}/arquivo/): todos os artigos agrupados por mês.`,
    `- [Tags](${site.url}/tags/): artigos por assunto.`,
    ...(publishedProjects.length
      ? ["", "## Projetos", "", ...publishedProjects.map((p) => `- [${p.title}](${site.url}${p.route}index.md): ${p.description}`)]
      : []),
    "",
    "## Artigos",
    "",
    ...(posts.length
      ? posts.map((p) => `- [${p.title}](${site.url}${p.route}index.md) (${p.date}): ${p.description}`)
      : ["- Nenhum artigo publicado ainda."]),
    "",
    "## Outros",
    "",
    `- [Conteúdo completo em um arquivo](${site.url}/llms-full.txt)`,
    `- [RSS](${site.url}/rss.xml)`,
    `- [Sitemap](${site.url}/sitemap.xml)`,
    "",
  ].join("\n");
}

function renderLlmsFull(pages, projects, posts) {
  const parts = [`# ${site.title}`, "", `> ${site.description}`, ""];
  for (const p of pages) {
    parts.push("---", "", `## ${p.slug === "inicio" ? "Início" : p.title}`, "", `URL: ${site.url}${p.route}`, "", p.body.trim(), "");
  }
  for (const p of sortProjects(projects.filter((item) => !item.draft))) {
    parts.push("---", "", `## ${p.title}`, "", `URL: ${site.url}${p.route}`, "", p.body.trim(), "");
  }
  for (const p of posts) {
    parts.push("---", "", `## ${p.title}`, "", `URL: ${site.url}${p.route}`, `Data: ${p.date}`, p.tags.length ? `Tags: ${p.tags.join(", ")}` : "", "", p.body.trim(), "");
  }
  return parts.join("\n");
}

function wrapLines(text, maxChars = 28, maxLines = 3) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  let overflow = false;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (!current) current = w;
    else if ((current + " " + w).length <= maxChars) current += " " + w;
    else if (lines.length < maxLines - 1) {
      lines.push(current);
      current = w;
    } else {
      overflow = true;
      break;
    }
  }
  if (current) {
    lines.push(overflow ? `${current.replace(/[.,;:!?-]+$/, "")}…` : current);
  }
  return lines;
}

function renderOgSvg({ title, subtitle = "", kind = "" }) {
  const lines = wrapLines(title, 28, 3);
  const titleSize = lines.length >= 3 ? 54 : 62;
  const lineGap = lines.length >= 3 ? 66 : 74;
  const titleStartY = 262;
  const titleSvg = lines
    .map((line, idx) => `<text x="96" y="${titleStartY + idx * lineGap}" fill="#181715" font-family="Liberation Serif, Georgia, serif" font-size="${titleSize}" font-weight="600">${xml(line)}</text>`)
    .join("\n  ");
  const sub = wrapLines(subtitle, 60, 2);
  const subBase = titleStartY + lines.length * lineGap + 14;
  const subSvg = sub
    .map((line, idx) => `<text x="96" y="${subBase + idx * 34}" fill="#5e5950" font-family="Liberation Sans, sans-serif" font-size="23">${xml(line)}</text>`)
    .join("\n  ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#faf8f3"/>
  <line x1="96" y1="148" x2="1104" y2="148" stroke="#e4dfd4" stroke-width="2"/>
  <line x1="96" y1="518" x2="1104" y2="518" stroke="#e4dfd4" stroke-width="2"/>
  <g transform="translate(96, 84) scale(0.095)">
    <path d="M437.983 266.635L10.9871 13.7351L267.767 267.605L521.637 10.8256L97.5502 268.575" fill="none" stroke="#181715" stroke-width="34" stroke-miterlimit="2.61313" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="166" y="108" fill="#181715" font-family="Liberation Serif, Georgia, serif" font-size="28" font-weight="600">${xml(site.title)}</text>
  ${kind ? `<rect x="96" y="184" width="28" height="3" fill="#b8441e"/><text x="136" y="191" fill="#5e5950" font-family="Liberation Mono, monospace" font-size="16" font-weight="600" letter-spacing="2">${xml(kind.toUpperCase())}</text>` : ""}
  ${titleSvg}
  ${subSvg}
  <text x="96" y="560" fill="#5e5950" font-family="Liberation Mono, monospace" font-size="18">${xml(site.host)}</text>
  <text x="1104" y="560" text-anchor="end" fill="#b8441e" font-family="Liberation Mono, monospace" font-size="18">${xml(site.author.xHandle)}</text>
</svg>
`;
}

async function writeOgImage(name, data) {
  const dir = path.join(distDir, "og");
  await mkdir(dir, { recursive: true });
  const file = `${slugify(name)}.png`;
  const outPath = path.join(dir, file);
  const svg = renderOgSvg(data);
  execFileSync("rsvg-convert", ["-w", "1200", "-h", "630", "-f", "png", "-o", outPath], {
    input: svg,
  });
  return `/og/${file}`;
}

const robotsTxt = () => `User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`;

// ---------- Build ----------

const HOME_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: site.author.name,
      url: `${site.url}/`,
      description: site.description,
      sameAs: [site.author.github, site.author.linkedin, site.author.x],
    },
    {
      "@type": "WebSite",
      name: site.title,
      url: `${site.url}/`,
      description: site.description,
      inLanguage: site.language,
      author: { "@type": "Person", name: site.author.name, url: `${site.url}/` },
    },
  ],
};

const PERSON_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.author.name,
  url: `${site.url}/`,
  description: site.description,
  sameAs: [site.author.github, site.author.linkedin, site.author.x],
};

const AUTHOR_REF = {
  "@type": "Person",
  name: site.author.name,
  url: `${site.url}/`,
};

async function build() {
  await rm(distDir, { recursive: true, force: true });
  await mkdir(distDir, { recursive: true });
  await cp(staticDir, distDir, { recursive: true }).catch(() => {});
  await cp(assetsDir, path.join(distDir, "assets"), { recursive: true });

  const pages = await readPages();
  const projects = (await readProjects()).filter((p) => includeDrafts || !p.draft);
  const allPosts = await readPosts();
  const posts = allPosts.filter((p) => p.route && (includeDrafts || !p.draft));
  const published = posts.filter((p) => !p.draft);
  const sitemap = [];

  for (const page of pages) {
    const md = await writeMarkdownCopy(page.route, page.slug === "inicio" ? site.title : page.title, [page.description, page.updated && `Atualizado em ${page.updated}`], page.body);
    const isHome = page.slug === "inicio";
    const isProjectsIndex = page.slug === "projetos" && projects.length > 0;
    const ogImage = await writeOgImage(page.slug, {
      title: isHome ? site.title : page.title,
      subtitle: page.description,
      kind: isHome ? "Blog" : "Página",
    });
    await writeRoute(page.route, renderLayout({
      title: isHome ? "" : page.title,
      description: page.description,
      path: page.route,
      body: isHome
        ? homeBody(page, posts, projects)
        : isProjectsIndex
          ? projectsIndexBody(page, projects, md)
          : staticPageBody(page, "", md),
      markdownPath: md,
      ogImage,
      jsonLd: isHome
        ? HOME_JSONLD
        : page.slug === "sobre"
          ? PERSON_JSONLD
          : isProjectsIndex
            ? {
                "@context": "https://schema.org",
                "@type": "CollectionPage",
                name: page.title,
                description: page.description,
                url: site.url + page.route,
                inLanguage: site.language,
                author: AUTHOR_REF,
              }
            : null,
    }));
    sitemap.push({ route: page.route, lastmod: page.updated || (isHome && published[0]?.date) || null });
  }

  const orderedProjects = sortProjects(projects);
  for (let i = 0; i < orderedProjects.length; i++) {
    const project = orderedProjects[i];
    const md = await writeMarkdownCopy(project.route, project.title, [project.description, project.updated && `Atualizado em ${project.updated}`], project.body);
    const ogImage = await writeOgImage(`projeto-${project.slug}`, { title: project.title, subtitle: project.description, kind: "Projeto" });
    const projHistory = readGitHistory(project.sourcePath);
    const repoMatch = project.body.match(/https:\/\/github\.com\/[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)?/);
    const projectJsonLd = {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: project.title,
      description: project.description,
      url: site.url + project.route,
      inLanguage: site.language,
      author: AUTHOR_REF,
      ...(repoMatch ? { codeRepository: repoMatch[0] } : {}),
      ...(projHistory[0]?.iso ? { dateModified: projHistory[0].iso } : {}),
    };
    await writeRoute(project.route, renderLayout({
      title: project.title,
      description: project.description,
      path: project.route,
      body: projectBody(project, orderedProjects[i - 1], orderedProjects[i + 1], md),
      markdownPath: md,
      ogImage,
      jsonLd: projectJsonLd,
    }));
    if (!project.draft) sitemap.push({ route: project.route, lastmod: project.updated || null });
  }

  const archiveOg = await writeOgImage("arquivo", {
    title: "Arquivo",
    subtitle: "Todos os artigos publicados, agrupados por mês.",
    kind: "Índice",
  });
  await writeRoute("/arquivo/", renderLayout({ title: "Arquivo", description: "Todos os artigos, agrupados por mês.", path: "/arquivo/", body: archiveBody(posts), ogImage: archiveOg }));
  sitemap.push({ route: "/arquivo/", lastmod: published[0]?.date || null });

  for (let i = 0; i < posts.length; i++) {
    const post = posts[i];
    const md = await writeMarkdownCopy(post.route, post.title, [post.description, post.tldr && `TL;DR: ${post.tldr}`, `Publicado em ${post.date}`, post.tags.length && `Tags: ${post.tags.join(", ")}`], post.body);
    const ogImage = await writeOgImage(post.slug, { title: post.title, subtitle: post.description, kind: formatDateLong(post.date) });
    const postHistory = readGitHistory(post.sourcePath);
    const postJsonLd = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      url: site.url + post.route,
      mainEntityOfPage: { "@type": "WebPage", "@id": site.url + post.route },
      inLanguage: site.language,
      datePublished: post.date,
      dateModified: postHistory[0]?.iso || post.date,
      image: site.url + ogImage,
      author: AUTHOR_REF,
      ...(post.tags.length ? { keywords: post.tags } : {}),
    };
    await writeRoute(post.route, renderLayout({
      title: post.title,
      description: post.description,
      path: post.route,
      body: postBody(post, posts[i - 1], posts[i + 1], posts, md),
      ogType: "article",
      publishedDate: post.date,
      tags: post.tags,
      markdownPath: md,
      ogImage,
      jsonLd: postJsonLd,
    }));
    if (!post.draft) sitemap.push({ route: post.route, lastmod: post.date });
  }

  const tagMap = new Map();
  for (const post of posts) {
    for (const tag of post.tags) {
      const slug = slugify(tag);
      if (!tagMap.has(slug)) tagMap.set(slug, { posts: [] });
      tagMap.get(slug).posts.push(post);
    }
  }
  const tagsOg = await writeOgImage("tags", { title: "Tags", subtitle: "Artigos agrupados por assunto.", kind: "Índice" });
  await writeRoute("/tags/", renderLayout({ title: "Tags", description: "Artigos agrupados por assunto.", path: "/tags/", body: tagsIndexBody(tagMap), ogImage: tagsOg }));
  for (const [slug, t] of tagMap) {
    const tagOg = await writeOgImage(`tag-${slug}`, { title: `#${slug}`, subtitle: `Artigos com a tag #${slug}.`, kind: "Tag" });
    await writeRoute(tagRoute(slug), renderLayout({ title: `#${slug}`, description: `Artigos com a tag #${slug}.`, path: tagRoute(slug), body: tagBody(slug, t.posts), ogImage: tagOg }));
  }

  await writeFile(path.join(distDir, "404.html"), renderLayout({
    title: "Página não encontrada",
    description: "Essa página não existe.",
    path: "/404.html",
    body: `<div class="article-page"><article class="article not-found">
  <div class="not-found__mark" aria-hidden="true">${LOGO}</div>
  <p class="not-found__code">404</p>
  <h1>Página não encontrada</h1>
  <p class="not-found__text">Esse endereço não existe ou mudou de lugar.</p>
  <p class="not-found__links"><a href="/">Voltar para o início</a> · <a href="/projetos/">Ver projetos</a> · <a href="/arquivo/">Arquivo</a></p>
</article></div>`,
  }), "utf8");

  await writeFile(path.join(distDir, "rss.xml"), renderRss(published), "utf8");
  await writeFile(path.join(distDir, "sitemap.xml"), renderSitemap(sitemap), "utf8");
  await writeFile(path.join(distDir, "robots.txt"), robotsTxt(), "utf8");
  await writeFile(path.join(distDir, "llms.txt"), renderLlms(pages, projects, published), "utf8");
  await writeFile(path.join(distDir, "llms-full.txt"), renderLlmsFull(pages, projects, published), "utf8");
  const searchEntries = [
    ...posts.map((p) => ({
      title: p.title,
      description: p.description,
      route: p.route,
      kind: p.draft ? "Rascunho" : "Artigo",
      date: p.date,
      tags: p.tags,
    })),
    ...sortProjects(projects).map((p) => ({
      title: p.title,
      description: p.description,
      route: p.route,
      kind: "Projeto",
      date: "",
      tags: p.stack || [],
    })),
    ...pages.map((p) => ({
      title: p.slug === "inicio" ? "Início" : p.title,
      description: p.description,
      route: p.route,
      kind: "Página",
      date: "",
      tags: [],
    })),
  ];
  await writeFile(
    path.join(distDir, "search-index.json"),
    JSON.stringify(searchEntries, null, 2) + "\n",
    "utf8",
  );

  console.log(`Build concluído: ${pages.length} página(s), ${projects.length} projeto(s), ${published.length} artigo(s) publicado(s), ${allPosts.length - published.length} rascunho(s)${includeDrafts ? " (incluídos no preview)" : " ignorado(s)"}.`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  build().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
