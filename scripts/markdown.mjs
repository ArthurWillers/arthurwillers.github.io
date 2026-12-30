// Pipeline próprio de frontmatter + Markdown para HTML, sem dependências externas.
import { site } from "../site.config.mjs";
import { bulkIcon } from "./icons.mjs";

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

export function slugify(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseList(raw) {
  if (!raw) return [];
  const trimmed = String(raw).trim();
  if (!trimmed) return [];
  const inner = trimmed.startsWith("[") && trimmed.endsWith("]")
    ? trimmed.slice(1, -1)
    : trimmed;
  return inner
    .split(",")
    .map((item) => item.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

export function parseFrontmatter(raw, filePath = "") {
  const normalized = String(raw ?? "").replace(/^\uFEFF/, "");
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    throw new Error(`Frontmatter ausente em ${filePath || "arquivo markdown"}`);
  }
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const sep = line.indexOf(":");
    if (sep < 1) continue;
    const key = line.slice(0, sep).trim();
    const value = line.slice(sep + 1).trim();
    if (key === "tags") {
      data.tags = parseList(value);
    } else if (key === "draft") {
      data.draft = value.toLowerCase() === "true";
    } else if (key === "justify") {
      data.justify = value.toLowerCase() !== "false";
    } else {
      data[key] = value.replace(/^["']|["']$/g, "");
    }
  }
  if (!Array.isArray(data.tags)) data.tags = [];
  if (typeof data.draft !== "boolean") data.draft = false;
  if (typeof data.justify !== "boolean") data.justify = true;

  const body = normalized.slice(match[0].length).replace(/^\r?\n/, "");
  return { data, body, raw: normalized };
}

export function extractHeadings(html) {
  const headings = [];
  for (const m of String(html || "").matchAll(/<h([23])\s+id="([^"]+)">([\s\S]*?)<\/h\1>/g)) {
    const text = m[3].replace(/<[^>]+>/g, "").trim();
    if (text) headings.push({ level: Number(m[1]), id: m[2], text });
  }
  return headings;
}

export function calculateReadingTime(markdown, wordsPerMinute = 200) {
  const prose = stripFencedCode(markdown)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~#>|]/g, " ");
  const words = prose.trim().split(/\s+/).filter(Boolean).length;
  return { words, minutes: Math.max(1, Math.ceil(words / wordsPerMinute)) };
}

export function stripFencedCode(markdown) {
  let fenced = false;
  return String(markdown ?? "")
    .split(/\r?\n/)
    .map((line) => {
      if (/^```/.test(line.trim())) {
        fenced = !fenced;
        return "";
      }
      return fenced ? "" : line;
    })
    .join("\n");
}

// Highlighter léxico enxuto para blocos de código mais comuns.
const KEYWORDS = {
  php: new Set(["<?php", "namespace", "use", "class", "interface", "trait", "extends", "implements", "public", "protected", "private", "static", "readonly", "function", "fn", "return", "if", "elseif", "else", "foreach", "for", "while", "switch", "match", "case", "default", "break", "continue", "new", "try", "catch", "finally", "throw", "true", "false", "null", "array", "string", "int", "float", "bool", "void", "self", "parent", "echo"]),
  js: new Set(["import", "export", "from", "default", "const", "let", "var", "function", "return", "if", "else", "for", "of", "in", "while", "switch", "case", "break", "continue", "try", "catch", "finally", "throw", "new", "async", "await", "class", "extends", "true", "false", "null", "undefined", "typeof"]),
  bash: new Set(["if", "then", "else", "fi", "for", "in", "do", "done", "case", "esac", "export", "cd", "ls", "git", "npm", "node", "php", "composer", "curl", "echo", "mkdir", "rm", "cp", "mv"]),
  sql: new Set(["SELECT", "FROM", "WHERE", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "CREATE", "TABLE", "INDEX", "JOIN", "LEFT", "RIGHT", "INNER", "ON", "AS", "AND", "OR", "NOT", "NULL", "ORDER", "BY", "GROUP", "LIMIT", "ASC", "DESC", "PRIMARY", "KEY"]),
  go: new Set(["package", "import", "func", "return", "if", "else", "for", "range", "switch", "case", "default", "type", "struct", "interface", "var", "const", "defer", "go", "true", "false", "nil"]),
};

function langGroup(lang) {
  const l = String(lang || "").toLowerCase();
  if (l === "php" || l === "blade") return "php";
  if (["js", "javascript", "mjs", "cjs", "ts", "typescript", "jsx", "tsx"].includes(l)) return "js";
  if (["sh", "bash", "zsh", "shell", "console"].includes(l)) return "bash";
  if (l === "sql") return "sql";
  if (l === "go" || l === "golang") return "go";
  if (["json", "html", "xml", "svg", "css", "yaml", "yml"].includes(l)) return l;
  return "";
}

export function highlightCode(code, lang = "") {
  const group = langGroup(lang);
  if (!group) return escapeHtml(code);

  const kw = KEYWORDS[group];
  if (group === "html" || group === "xml" || group === "svg") {
    return escapeHtml(code)
      .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tok-c">$1</span>')
      .replace(/(&lt;\/?[a-zA-Z0-9:-]+)/g, '<span class="tok-t">$1</span>')
      .replace(/(&quot;[^&]*&quot;)/g, '<span class="tok-s">$1</span>');
  }

  const tokenRe = group === "bash" || group === "yaml" || group === "yml"
    ? /(#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_][\w-]*\b)/g
    : group === "sql"
      ? /(--[^\n]*|'(?:''|[^'])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g
      : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\$[a-zA-Z_]\w*|<\?php|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_]\w*\b)/g;

  let out = "";
  let last = 0;
  for (const m of code.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    if (idx > last) out += escapeHtml(code.slice(last, idx));
    const tok = m[0];
    if (
      tok.startsWith("//") ||
      tok.startsWith("/*") ||
      (group === "sql" && tok.startsWith("--")) ||
      ((group === "bash" || group === "yaml" || group === "yml" || group === "php") && tok.startsWith("#") && !tok.startsWith("#["))
    ) {
      out += `<span class="tok-c">${escapeHtml(tok)}</span>`;
    } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith("`")) {
      out += `<span class="tok-s">${escapeHtml(tok)}</span>`;
    } else if (/^\d/.test(tok)) {
      out += `<span class="tok-n">${escapeHtml(tok)}</span>`;
    } else if (group === "php" && tok.startsWith("$")) {
      out += `<span class="tok-v">${escapeHtml(tok)}</span>`;
    } else if (kw && (group === "sql" ? kw.has(tok.toUpperCase()) : kw.has(tok))) {
      out += `<span class="tok-k">${escapeHtml(tok)}</span>`;
    } else if (group === "json" && code.slice(idx + tok.length).trimStart().startsWith(":")) {
      out += `<span class="tok-t">${escapeHtml(tok)}</span>`;
    } else {
      out += escapeHtml(tok);
    }
    last = idx + tok.length;
  }
  if (last < code.length) out += escapeHtml(code.slice(last));
  return out;
}

export function isExternalUrl(href) {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    const { hostname } = new URL(href);
    const own = site.host.toLowerCase();
    const h = hostname.toLowerCase();
    return h !== own && h !== `www.${own}`;
  } catch {
    return true;
  }
}

const EXTERNAL_ICON = bulkIcon("external", { size: 14, className: "icon-external" });
const COPY_ICON = bulkIcon("copy", { size: 14, className: "copy-btn__icon copy-btn__icon--copy" });
const CHECK_ICON = bulkIcon("check", { size: 14, className: "copy-btn__icon copy-btn__icon--done" });
const PREV_ICON = bulkIcon("chevronLeft", { size: 22 });
const NEXT_ICON = bulkIcon("chevronRight", { size: 22 });

function renderFigure(alt, href, title, slide = false) {
  const caption = title || alt;
  const cls = slide ? ' class="photo-carousel__slide" data-slide' : "";
  return `<figure${cls}><img src="${escapeAttr(href)}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async">${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}</figure>`;
}

export function renderInline(text) {
  const codeSpans = [];
  let src = String(text ?? "").replace(/`([^`]+)`/g, (_, code) => {
    const id = `\u0000CODE${codeSpans.length}\u0000`;
    codeSpans.push(`<code>${escapeHtml(code)}</code>`);
    return id;
  });

  src = escapeHtml(src);

  // Imagens inline (fora de parágrafo isolado)
  src = src.replace(
    /!\[([^\]]*)\]\(([^\s)]+)(?:\s+&quot;([^&]*)&quot;)?\)/g,
    (_, alt, href, title) =>
      `<img src="${escapeAttr(href)}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async"${title ? ` title="${escapeAttr(title)}"` : ""}>`,
  );

  // Links: externos recebem ícone bulk discreto e rel seguro, abrindo normalmente.
  src = src.replace(
    /\[([^\]]+)\]\(([^\s)]+)(?:\s+&quot;([^&]*)&quot;)?\)/g,
    (_, label, href, title) => {
      const safe = href.trim();
      if (/^javascript:/i.test(safe)) return label;
      const external = isExternalUrl(safe);
      const attrs = [
        `href="${escapeAttr(safe)}"`,
        title ? `title="${escapeAttr(title)}"` : "",
        external ? 'class="ext-link" rel="noopener noreferrer"' : "",
      ]
        .filter(Boolean)
        .join(" ");
      if (!external) return `<a ${attrs}>${label}</a>`;
      const lastSpace = label.lastIndexOf(" ");
      const inner = lastSpace >= 0
        ? `${label.slice(0, lastSpace + 1)}<span class="ext-tail">${label.slice(lastSpace + 1)}${EXTERNAL_ICON}</span>`
        : `<span class="ext-tail">${label}${EXTERNAL_ICON}</span>`;
      return `<a ${attrs}>${inner}</a>`;
    },
  );

  src = src.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  src = src.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  src = src.replace(/~~([^~]+)~~/g, "<del>$1</del>");

  src = src.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeSpans[Number(i)] || "");
  return src;
}

export function renderMarkdown(markdown) {
  const lines = String(markdown ?? "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  const seenSlugs = new Map();
  let i = 0;
  let nextNoJustify = false;

  const uniqueSlug = (title) => {
    const base = slugify(title) || "secao";
    const count = seenSlugs.get(base) || 0;
    seenSlugs.set(base, count + 1);
    return count ? `${base}-${count + 1}` : base;
  };

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Diretiva inline de opt-out da justificação
    if (/^<!--\s*no-justify\s*-->$/i.test(line.trim())) {
      nextNoJustify = true;
      i++;
      continue;
    }

    // Bloco de carrossel de fotos: :::carousel ... :::
    if (/^:::carousel\s*$/i.test(line.trim())) {
      const slides = [];
      i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i].trim())) {
        const img = lines[i].trim().match(/^!\[([^\]]*)\]\(([^\s)]+)(?:\s+"([^"]*)")?\)$/);
        if (img) slides.push({ alt: img[1], href: img[2], title: img[3] || "" });
        i++;
      }
      if (i < lines.length && /^:::\s*$/.test(lines[i].trim())) i++;
      if (slides.length === 1) {
        const s = slides[0];
        blocks.push(renderFigure(s.alt, s.href, s.title, false));
      } else if (slides.length > 1) {
        const slidesHtml = slides.map((s) => renderFigure(s.alt, s.href, s.title, true)).join("\n");
        blocks.push(
          `<section class="photo-carousel" data-carousel tabindex="0" aria-roledescription="carrossel" aria-label="Galeria de fotos">
  <div class="photo-carousel__track">${slidesHtml}</div>
  <div class="photo-carousel__controls" hidden>
    <button type="button" class="photo-carousel__btn" data-carousel-prev aria-label="Foto anterior">${PREV_ICON}</button>
    <span class="photo-carousel__counter" data-carousel-counter aria-live="polite">1 / ${slides.length}</span>
    <button type="button" class="photo-carousel__btn" data-carousel-next aria-label="Próxima foto">${NEXT_ICON}</button>
  </div>
</section>`,
        );
      }
      nextNoJustify = false;
      continue;
    }

    // Bloco de código cercado
    const fence = line.match(/^```([a-zA-Z0-9_-]*)\s*$/);
    if (fence) {
      const lang = fence[1] || "";
      const codeLines = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // consome fechamento
      const codeText = codeLines.join("\n");
      const langClass = lang ? ` class="language-${escapeAttr(lang)}"` : "";
      const label = `<span class="code-lang">${escapeHtml(lang || "texto")}</span>`;
      const copyBtn = `<button type="button" class="copy-btn code-copy" data-copy-code aria-label="Copiar código">${COPY_ICON}${CHECK_ICON}<span class="copy-btn__label">Copiar</span></button>`;
      blocks.push(`<div class="code-block"><div class="code-block__head">${label}${copyBtn}</div><pre><code${langClass}>${highlightCode(codeText, lang)}</code></pre></div>`);
      continue;
    }

    // Linha horizontal
    if (/^(?:---|\*\*\*|___)\s*$/.test(line.trim())) {
      blocks.push("<hr>");
      i++;
      continue;
    }

    // Títulos
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = uniqueSlug(text.replace(/`([^`]+)`/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"));
      blocks.push(`<h${level} id="${escapeAttr(id)}">${renderInline(text)}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(`<blockquote>${renderMarkdown(quoteLines.join("\n"))}</blockquote>`);
      continue;
    }

    // Tabela simples GFM
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[i + 1])
    ) {
      const splitRow = (r) =>
        r
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const header = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${header.map((h) => `<th>${renderInline(h)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
      blocks.push(`<div class="table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Lista não ordenada
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      blocks.push(`<ul>${items.map((item) => `<li>${renderInline(item)}</li>`).join("")}</ul>`);
      continue;
    }

    // Lista ordenada
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      blocks.push(`<ol>${items.map((item) => `<li>${renderInline(item)}</li>`).join("")}</ol>`);
      continue;
    }

    // Imagem isolada vira <figure> com legenda (<figcaption>)
    const standaloneImg = line.trim().match(/^!\[([^\]]*)\]\(([^\s)]+)(?:\s+"([^"]*)")?\)$/);
    if (standaloneImg) {
      const [, alt, href, title] = standaloneImg;
      blocks.push(renderFigure(alt, href, title, false));
      nextNoJustify = false;
      i++;
      continue;
    }

    // Parágrafo
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^```/.test(lines[i]) &&
      !/^:::/.test(lines[i].trim()) &&
      !/^<!--\s*no-justify\s*-->$/i.test(lines[i].trim()) &&
      !/^(#{1,6})\s+/.test(lines[i]) &&
      !/^>\s?/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^(?:---|\*\*\*|___)\s*$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    let paraText = paraLines.join(" ");
    let noJustify = nextNoJustify;
    nextNoJustify = false;
    if (/^<!--\s*no-justify\s*-->/i.test(paraText)) {
      noJustify = true;
      paraText = paraText.replace(/^<!--\s*no-justify\s*-->\s*/i, "").trim();
    }
    blocks.push(`<p${noJustify ? ' class="no-justify"' : ""}>${renderInline(paraText)}</p>`);
  }

  return blocks.join("\n");
}
