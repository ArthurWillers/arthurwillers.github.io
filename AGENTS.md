# AGENTS.md — arthurwillers.github.io

Guia rápido para agentes trabalhando neste repositório.

## Arquitetura e regras fechadas
- **Gerador próprio em Node.js ESM (`scripts/`)**, zero dependências npm no `package.json`.
- **Sem Hugo, Jekyll, Astro, Next, Aurelius como dependência, MCP, analytics ou comentários.**
- Syntax highlight roda no build via Prism.js (MIT) vendado em `scripts/vendor/prism/` (`scripts/highlight.mjs`).
- Paleta editorial: off-white quente (`#faf8f3`), tinta carvão (`#181715`) e acento terracota (`#b8441e`); escuro `#141311`/`#f1ede4`/`#e57a52`. **Sem verde.**
- Ícones SVG próprios no estilo bulk em `scripts/icons.mjs` (nunca emoji nem biblioteca paga).
- Links externos recebem automaticamente `.icon-external` em `scripts/markdown.mjs` dentro de `<span class="ext-tail">` (`white-space: nowrap`).

## Comandos
- `npm run check` — valida frontmatter, links internos, imagens (inclusive `:::carousel`) e rotas duplicadas.
- `npm run build` — gera `dist/` pronto para produção (ignora `draft: true`).
- `npm run preview` — faz build com `BUILD_DRAFTS=1` e serve `dist/` em `http://127.0.0.1:4173`.

## Conteúdo e publicação
- Páginas fixas: `content/pages/` (`inicio.md`, `sobre.md`, `projetos.md`).
- Projetos individuais: `content/projetos/<slug>.md` (geram `/projetos/<slug>/`).
- Artigos: `content/posts/AAAA-MM-DD-slug.md` (geram `/blog/AAAA/MM/slug/` — URL publicada nunca muda).
- **Nunca publicar um artigo novo sem aprovação explícita:** crie sempre com `draft: true`.
- Para escrever ou revisar artigos, siga `.agents/skills/escrever-post/SKILL.md`.
