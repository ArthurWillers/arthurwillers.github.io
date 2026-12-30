import { access, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readPages, readPosts, readProjects } from "./build.mjs";
import { renderMarkdown, slugify, stripFencedCode } from "./markdown.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const staticDir = path.join(rootDir, "static");
const distDir = path.join(rootDir, "dist");
const verifyDist = process.argv.includes("--verify-dist");

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function isValidIsoDate(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function extractHeadingIds(markdown) {
  const html = renderMarkdown(markdown);
  const ids = new Set();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) {
    ids.add(m[1]);
  }
  return ids;
}

function normalizeRoute(route) {
  const clean = route.split("?")[0].split("#")[0];
  if (clean === "/") return "/";
  return clean.endsWith("/") ? clean : `${clean}/`;
}

async function check() {
  const errors = [];
  const fail = (file, message) => errors.push(`${file}: ${message}`);

  const pages = await readPages();
  const projects = await readProjects();
  const posts = await readPosts();

  const knownRoutes = new Set(["/", "/arquivo/", "/tags/", "/rss.xml", "/sitemap.xml", "/robots.txt", "/llms.txt", "/llms-full.txt", "/404.html"]);
  for (const post of posts) {
    if (post.draft) continue;
    for (const tag of post.tags) knownRoutes.add(`/tags/${slugify(tag)}/`);
  }
  const anchorsByRoute = new Map();

  // Validação de páginas
  for (const page of pages) {
    if (!page.title || !page.title.trim()) {
      fail(page.sourcePath, "frontmatter sem 'title'");
    }
    if (!page.description || !page.description.trim()) {
      fail(page.sourcePath, "frontmatter sem 'description'");
    }
    if (page.updated && !isValidIsoDate(page.updated)) {
      fail(page.sourcePath, `campo 'updated' inválido: "${page.updated}" (use YYYY-MM-DD)`);
    }
    if (knownRoutes.has(page.route) && page.route !== "/") {
      fail(page.sourcePath, `rota duplicada: ${page.route}`);
    }
    knownRoutes.add(page.route);
    anchorsByRoute.set(page.route, extractHeadingIds(page.body));
  }

  // Validação de páginas opcionais de projetos (content/projetos/*.md)
  for (const project of projects) {
    if (!project.title || !project.title.trim()) {
      fail(project.sourcePath, "frontmatter sem 'title'");
    }
    if (!project.description || !project.description.trim()) {
      fail(project.sourcePath, "frontmatter sem 'description'");
    }
    if (project.updated && !isValidIsoDate(project.updated)) {
      fail(project.sourcePath, `campo 'updated' inválido: "${project.updated}" (use YYYY-MM-DD)`);
    }
    if (!project.draft) {
      knownRoutes.add(project.route);
      anchorsByRoute.set(project.route, extractHeadingIds(project.body));
    }
  }

  // Validação de posts (inclui rascunhos)
  const seenPostRoutes = new Set();
  for (const post of posts) {
    if (!post.title || !post.title.trim()) {
      fail(post.sourcePath, "frontmatter sem 'title'");
    }
    if (!post.description || !post.description.trim()) {
      fail(post.sourcePath, "post sem 'description' no frontmatter");
    }
    if (!post.date || !isValidIsoDate(post.date)) {
      fail(post.sourcePath, `campo 'date' ausente ou inválido: "${post.date || ""}" (use YYYY-MM-DD)`);
    }
    if (!post.slug || slugify(post.slug) !== post.slug) {
      fail(post.sourcePath, `slug inválido: "${post.slug || ""}" (use apenas letras minúsculas, números e hífen)`);
    }
    if (post.route) {
      if (seenPostRoutes.has(post.route)) {
        fail(post.sourcePath, `URL de post duplicada: ${post.route}`);
      }
      seenPostRoutes.add(post.route);
      if (!post.draft) {
        knownRoutes.add(post.route);
        anchorsByRoute.set(post.route, extractHeadingIds(post.body));
      }
    }
  }

  // Validação de links internos, blocos :::carousel e imagens locais
  const docsToScan = [...pages, ...projects, ...posts];
  for (const doc of docsToScan) {
    const prose = stripFencedCode(doc.body);

    // Validação de blocos :::carousel ... :::
    const lines = prose.split(/\r?\n/);
    let inCarousel = false;
    let carouselImgs = 0;
    for (const line of lines) {
      const trimmed = line.trim();
      if (!inCarousel && /^:::carousel\s*$/i.test(trimmed)) {
        inCarousel = true;
        carouselImgs = 0;
        continue;
      }
      if (inCarousel) {
        if (/^:::\s*$/.test(trimmed)) {
          if (carouselImgs === 0) {
            fail(doc.sourcePath, "bloco :::carousel sem nenhuma imagem válida");
          }
          inCarousel = false;
          continue;
        }
        if (/^!\[[^\]]*\]\([^\s)]+(?:\s+"[^"]*")?\)$/.test(trimmed)) {
          carouselImgs++;
        }
      }
    }
    if (inCarousel) {
      fail(doc.sourcePath, "bloco :::carousel não foi fechado com ':::'");
    }

    // Imagens ![alt](src "legenda")
    for (const m of prose.matchAll(/!\[[^\]]*\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)) {
      const src = m[1].trim();
      if (/^https?:\/\//i.test(src) || src.startsWith("data:")) continue;
      const diskPath = path.join(staticDir, src.replace(/^\/+/, ""));
      if (!(await fileExists(diskPath))) {
        fail(doc.sourcePath, `imagem não encontrada em static/: "${src}"`);
      }
    }

    // Links internos [texto](href)
    for (const m of prose.matchAll(/(?<!!)\[[^\]]+\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)) {
      const href = m[1].trim();
      if (/^(?:https?:|mailto:|tel:|javascript:)/i.test(href)) continue;

      if (href.startsWith("#")) {
        const anchor = href.slice(1);
        const ids = doc.route ? anchorsByRoute.get(doc.route) : null;
        if (ids && !ids.has(anchor)) {
          fail(doc.sourcePath, `âncora interna não encontrada na própria página: "${href}"`);
        }
        continue;
      }

      if (!href.startsWith("/")) {
        fail(doc.sourcePath, `link interno deve começar com '/': "${href}"`);
        continue;
      }

      const [rawPath, anchor] = href.split("#");
      const targetRoute = /\.(xml|txt|html)$/.test(rawPath) ? rawPath : normalizeRoute(rawPath);
      const isStaticAsset = /^\/(?:favicon\.svg|images\/|assets\/)/.test(rawPath);

      if (isStaticAsset) {
        const diskPath = path.join(staticDir, rawPath.replace(/^\/+/, ""));
        if (!(await fileExists(diskPath))) {
          fail(doc.sourcePath, `arquivo estático referenciado não existe: "${href}"`);
        }
        continue;
      }

      if (!knownRoutes.has(targetRoute)) {
        fail(doc.sourcePath, `link interno quebrado: "${href}" (rota não existe)`);
        continue;
      }

      if (anchor) {
        const ids = anchorsByRoute.get(targetRoute);
        if (ids && !ids.has(anchor)) {
          fail(doc.sourcePath, `âncora interna quebrada: "${href}"`);
        }
      }
    }
  }

  // Validação opcional dos OG PNGs gerados em dist/og/ (quando dist/ já existe ou --verify-dist)
  if (verifyDist || (await fileExists(path.join(distDir, "og")))) {
    const expectedOgs = [
      ...pages.map((p) => `${slugify(p.slug)}.png`),
      "arquivo.png",
      ...projects.filter((p) => !p.draft).map((p) => `projeto-${slugify(p.slug)}.png`),
      ...posts.filter((p) => !p.draft).map((p) => `${slugify(p.slug)}.png`),
    ];
    for (const ogFile of expectedOgs) {
      const full = path.join(distDir, "og", ogFile);
      try {
        const st = await stat(full);
        if (!st.isFile() || st.size === 0) fail(`dist/og/${ogFile}`, "OG PNG vazio");
      } catch {
        fail(`dist/og/${ogFile}`, "OG PNG esperado não encontrado após o build");
      }
    }
  }

  if (errors.length) {
    console.error(`Check falhou com ${errors.length} erro(s):\n`);
    for (const err of errors) {
      console.error(`- ${err}`);
    }
    process.exit(1);
  }

  const publishedCount = posts.filter((p) => !p.draft).length;
  const draftCount = posts.length - publishedCount;
  console.log(
    `Check OK: ${pages.length} página(s), ${publishedCount} post(s) publicado(s), ${draftCount} rascunho(s) validado(s).`,
  );
}

check().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
