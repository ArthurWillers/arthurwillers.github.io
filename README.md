# arthurwillers.github.io

Blog pessoal de Arthur Willers: **https://arthurwillers.github.io/**

Gerador estático próprio em Node.js, sem Hugo/Jekyll/framework e sem dependências npm.

## Rodar local

Precisa de Node.js 20+.

```bash
npm run check     # valida frontmatter, links internos, imagens, carrosséis e descrições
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
- Opcionais: `slug` (padrão: nome do arquivo sem a data), `tags`, `draft`, `justify`, `tldr`.
- `tldr`: opcional no frontmatter para exibir um resumo manual acima dos links automáticos de `TL;DR` (que abrem o artigo direto no Claude, ChatGPT, Gemini ou Grok com prompt pronto). Use texto corrido ou separe vários pontos com `;`.
- `draft: true` não publica: fica fora do HTML, arquivo, tags, RSS, sitemap e `llms.txt`. Para ver localmente use `npm run preview`.
- Imagens ficam em `static/images/`. Uma imagem sozinha na linha vira figura com legenda: `![alt](/images/foto.png "Legenda")`.
- A URL do post é `/blog/AAAA/MM/slug/`. Depois de publicado, não mude `date` nem `slug`.
- Links externos (`http://` / `https://` fora de `arthurwillers.github.io`) recebem automaticamente o ícone de seta externa.

2. `npm run check && npm run preview` para revisar.
3. Troque para `draft: false`, faça commit e push na `main`.

## Recursos do Markdown

### Texto justificado e opt-out

Por padrão, os parágrafos do corpo do texto são justificados com hifenização em português (`lang="pt-BR"`). Títulos, menus, datas, tags, código, citações e legendas mantêm alinhamento natural.

Para desligar a justificação:
- **Na página ou post inteiro:** adicione `justify: false` no frontmatter.
- **Em um único parágrafo:** coloque `<!-- no-justify -->` na linha logo acima do parágrafo (ou no início dele).

### Carrossel de fotos (`:::carousel`)

Para agrupar várias fotos dentro de um post ou página de projeto:

```markdown
:::carousel
![Descrição da foto 1](/images/foto-1.png "Legenda opcional 1")
![Descrição da foto 2](/images/foto-2.png "Legenda opcional 2")
:::
```

- Com 2 ou mais fotos, ativa controles anterior/próximo, indicador `1 / N`, navegação por teclado (`←` / `→`) e swipe no celular.
- Com 1 foto só, renderiza como figura normal sem controles extras.
- Sem JavaScript, as fotos aparecem empilhadas normalmente.
- O `npm run check` valida fechamento do bloco e existência de todas as imagens em `static/`.

### Páginas individuais de projetos (opcional)

Os projetos ficam listados em `content/pages/projetos.md`. Quando algum projeto tiver material suficiente para uma página própria, basta criar `content/projetos/<slug>.md` com `title` e `description` no frontmatter — o build gera `/projetos/<slug>/` automaticamente.

## Publicação

Todo push na `main` roda `.github/workflows/pages.yml`: `npm run check`, `npm run build` e deploy de `dist/` no GitHub Pages.

## O que é gerado

- Páginas HTML: início (posts recentes por mês), `/arquivo/`, `/tags/`, `/tags/<tag>/`, posts, `/sobre/`, `/projetos/` (e `/projetos/<slug>/` se existir) e `404.html`.
- Para leitura por máquinas/LLMs: cada página tem uma cópia em Markdown puro no mesmo caminho (`/sobre/index.md`, `/blog/.../index.md`), além de `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/sitemap.xml` e `/rss.xml`.
- Busca: campo 100% local no cabeçalho consumindo `/search-index.json` (atalho `/`, navegação por teclado e fallback para `/arquivo/?q=...`).

## Estrutura

- `content/pages/`, `content/posts/` e `content/projetos/` (opcional): conteúdo em Markdown.
- `scripts/`: `build.mjs` (gerador), `markdown.mjs` (parser, highlight, links externos e carrossel), `icons.mjs` (ícones SVG bulk próprios), `templates.mjs` (layout), `check.mjs` (validação) e `dev.mjs` (servidor local).
- `assets/`: CSS, JS (tema, menu, busca e carrossel) e fontes self-hosted (Newsreader, Inter e JetBrains Mono, licença SIL OFL).
- `static/`: copiado para a raiz do site (favicon, imagens).
- `site.config.mjs`: título, descrição, URL, links e menu.
