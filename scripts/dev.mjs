import { execFileSync } from "node:child_process";
import { watch } from "node:fs";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDirName = ".preview-dist";
const distDir = path.join(rootDir, outDirName);
const port = Number(process.env.PORT || 4173);

function runPreviewBuild({ throwOnError = false } = {}) {
  try {
    execFileSync(process.execPath, [path.join(rootDir, "scripts", "build.mjs")], {
      cwd: rootDir,
      stdio: "inherit",
      env: { ...process.env, BUILD_DRAFTS: "1", OUT_DIR: outDirName },
    });
  } catch (err) {
    if (throwOnError) throw err;
    console.error("Falha ao reconstruir preview:", err.message || err);
  }
}

runPreviewBuild({ throwOnError: true });

let rebuildTimer = null;
const scheduleRebuild = () => {
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(() => runPreviewBuild(), 200);
};

for (const target of ["content", "assets", "scripts", "static", "site.config.mjs"]) {
  const full = path.join(rootDir, target);
  try {
    watch(full, { recursive: target !== "site.config.mjs" }, scheduleRebuild);
  } catch {
    try {
      watch(full, scheduleRebuild);
    } catch {}
  }
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon",
};

async function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const rel = clean.replace(/^\/+/, "");
  const candidate = path.join(distDir, rel);
  if (!candidate.startsWith(distDir)) return null;

  try {
    const st = await stat(candidate);
    if (st.isFile()) return candidate;
    if (st.isDirectory()) return path.join(candidate, "index.html");
  } catch {
    if (!path.extname(rel)) {
      const asIndex = path.join(distDir, rel, "index.html");
      try {
        await stat(asIndex);
        return asIndex;
      } catch {}
    }
  }
  return null;
}

const server = createServer(async (req, res) => {
  const file = await resolveFile(req.url || "/");
  if (!file) {
    try {
      const body = await readFile(path.join(distDir, "404.html"));
      res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("404 Not Found");
    }
    return;
  }
  const ext = path.extname(file).toLowerCase();
  const body = await readFile(file);
  res.writeHead(200, { "content-type": MIME[ext] || "application/octet-stream" });
  res.end(body);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Preview local (com rascunhos) em http://127.0.0.1:${port}`);
});
