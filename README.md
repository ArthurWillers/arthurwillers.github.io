# arthurwillers.github.io

Blog pessoal de Arthur Willers: **https://arthurwillers.github.io/**

Gerador estático próprio em Node.js, sem Hugo/Jekyll/framework e sem dependências npm. Visual inspirado no [akitaonrails.com](https://www.akitaonrails.com/).

## Rodar local

Precisa de Node.js 20+.

```bash
npm run check     # valida frontmatter, links internos, imagens e descrições
npm run build     # gera o site em dist/
npm run dev       # serve dist/ em http://127.0.0.1:4173
npm run preview   # build incluindo rascunhos + servidor local
```

## Escrever um post

1. Crie `content/posts/AAAA-MM-DD-slug.md`:

```markdown
---
title: Título do post
date: 2026-12-29
slug: slug-do-post
tags: [laravel, php]
draft: true
description: Resumo de uma ou duas linhas (aparece na lista, no RSS e no Open Graph).
---

Texto em Markdown.
```

- Obrigatórios: `title`, `date` (`AAAA-MM-DD`) e `description`.
- Opcionais: `slug` (padrão: nome do arquivo sem a data), `tags`, `draft`.
- `draft: true` não publica: fica fora do HTML, arquivo, tags, RSS, sitemap e `llms.txt`. Para ver localmente use `npm run preview`.
- Imagens ficam em `static/images/`. Uma imagem sozinha na linha vira figura com legenda: `![alt](/images/foto.png "Legenda")`.
- A URL do post é `/blog/AAAA/MM/slug/`. Depois de publicado, não mude `date` nem `slug`.

2. `npm run check && npm run preview` para revisar.
3. Troque para `draft: false`, faça commit e push na `main`.

## Publicação

Todo push na `main` roda `.github/workflows/pages.yml`: `npm run check`, `npm run build` e deploy de `dist/` no GitHub Pages.

## O que é gerado

- Páginas HTML: início (posts recentes por mês), `/arquivo/`, `/tags/`, `/tags/<tag>/`, posts, `/sobre/`, `/projetos/`, `/agora/` e `404.html`.
- Para leitura por máquinas/LLMs: cada página tem uma cópia em Markdown no mesmo caminho (`/sobre/index.md`, `/blog/.../index.md`), além de `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/sitemap.xml` e `/rss.xml`.
- Busca: campo no cabeçalho que abre o DuckDuckGo restrito ao site (atalho `/`).

## Estrutura

- `content/pages/` e `content/posts/`: conteúdo em Markdown.
- `scripts/`: `build.mjs` (gerador), `markdown.mjs` (parser e highlight), `templates.mjs` (layout), `check.mjs` (validação) e `dev.mjs` (servidor local).
- `assets/`: CSS, JS (tema, menu e busca) e fontes self-hosted (Newsreader, Inter e JetBrains Mono, licença SIL OFL).
- `static/`: copiado para a raiz do site (favicon, imagens).
- `site.config.mjs`: título, descrição, URL, links e menu.
