// Syntax highlighting no build usando Prism.js 1.30.0 (MIT) vendado em scripts/vendor/prism/.
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const prismDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "vendor", "prism");

// Ordem de dependências de gramáticas do Prism.
const COMPONENTS = [
  "prism-core.min.js",
  "prism-regex.min.js",
  "prism-markup.min.js",
  "prism-css.min.js",
  "prism-clike.min.js",
  "prism-javascript.min.js",
  "prism-js-extras.min.js",
  "prism-markup-templating.min.js",
  "prism-php.min.js",
  "prism-php-extras.min.js",
  "prism-typescript.min.js",
  "prism-bash.min.js",
  "prism-sql.min.js",
  "prism-json.min.js",
  "prism-markdown.min.js",
  "prism-go.min.js",
  "prism-rust.min.js",
  "prism-python.min.js",
  "prism-diff.min.js",
  "prism-yaml.min.js",
];

const sandbox = { Prism: { manual: true } };
sandbox.self = sandbox;
sandbox.globalThis = sandbox;
const context = vm.createContext(sandbox);

for (const file of COMPONENTS) {
  const src = readFileSync(path.join(prismDir, file), "utf8");
  vm.runInContext(src, context, { filename: file });
}

const Prism = context.Prism;

for (const lang of [Prism.languages.javascript, Prism.languages.typescript]) {
  if (!lang) continue;
  lang.identifier = /\b[a-zA-Z_$][\w$]*\b/;
  const interp = lang["template-string"]?.inside?.interpolation?.inside;
  if (interp) interp.identifier = /\b[a-zA-Z_$][\w$]*\b/;
}

const ALIASES = {
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  ts: "typescript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  html: "markup",
  xml: "markup",
  svg: "markup",
  blade: "php",
  md: "markdown",
  yml: "yaml",
  py: "python",
  rs: "rust",
  golang: "go",
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function highlightCode(code, lang = "") {
  const raw = String(lang || "").trim().toLowerCase();
  const key = ALIASES[raw] || raw;
  const grammar = key && Prism.languages[key];
  if (!grammar) return escapeHtml(code);
  return Prism.highlight(String(code ?? ""), grammar, key);
}
