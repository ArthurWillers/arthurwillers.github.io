---
title: Um blog estático em Node.js sem Hugo e sem dependências npm
date: 2026-12-30
slug: blog-estatico-node-sem-dependencias
tags: [nodejs, markdown, blog]
draft: false
tldr: O gerador roda só com módulos nativos do Node.js e Prism.js 1.30.0 (MIT) vendored no build, sem dependências npm; Gera HTML, cópias .md, OG em PNG (1200×630), JSON-LD, busca local e histórico do Git; O deploy no GitHub Pages só sobe se o npm run check e a checagem de dist/ passarem.
description: Como montei o gerador deste site usando apenas módulos nativos do Node.js, validação no build e deploy gratuito no GitHub Pages.
---

Este site não usa Hugo, Astro nem tema pronto. Escrevi o gerador dentro da pasta `scripts/` usando só módulos nativos do Node.js (`node:fs/promises`, `node:path`, `node:http`, `node:url`, `node:child_process` e `node:vm`). O `package.json` não tem `dependencies` nem `devDependencies`.

Eu queria entender cada arquivo que vai para produção e evitar dezenas de pacotes só para transformar texto em HTML.

## Como o gerador está dividido

Todo o build passa pelos scripts em `scripts/`:

- `scripts/markdown.mjs`: lê o frontmatter no topo do arquivo, converte Markdown em HTML, trata `:::carousel` e `<!-- no-justify -->`, monta blocos de código com botão de copiar e agrupa a última palavra com o ícone nos links externos.
- `scripts/highlight.mjs`: roda o Prism.js 1.30.0 (MIT), vendored em `scripts/vendor/prism/`, dentro de `node:vm` durante o build. O navegador recebe o código já colorido em HTML, sem JavaScript extra de highlight.
- `scripts/icons.mjs`: centraliza os ícones SVG inline do site.
- `scripts/templates.mjs`: monta o HTML base, cabeçalho, rodapé, meta tags `og:*` e `twitter:*`, JSON-LD (`schema.org`), `<link rel="alternate" type="text/markdown">` e fontes locais.
- `scripts/build.mjs`: lê `content/pages/`, `content/projetos/` e `content/posts/`, puxa o histórico do Git de cada texto, gera as imagens Open Graph em PNG (`1200×630`) via `rsvg-convert` e escreve `rss.xml`, `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt` e `search-index.json`.
- `scripts/check.mjs`: valida o conteúdo antes do build e, com `--verify-dist`, confere os arquivos gerados em `dist/`.
- `scripts/dev.mjs`: sobe o preview local com `BUILD_DRAFTS=1`.

## Frontmatter, Markdown e highlight no build

Para não depender de um parser YAML completo, o frontmatter aceita apenas pares `chave: valor` entre delimitadores `---`. Tags entram como lista separada por vírgula entre colchetes.

```js
export function parseFrontmatter(raw, filePath = "") {
  const normalized = String(raw ?? "").replace(/^\uFEFF/, "");
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    throw new Error(`Frontmatter ausente em ${filePath || "arquivo markdown"}`);
  }
  // ...
}
```

O conversor de Markdown lê o texto linha por linha e cobre o que uso na prática: títulos com `id` automático, listas, citações, tabelas simples, figuras com legenda quando uma imagem fica sozinha na linha e blocos de código com highlight. No lugar de um tokenizador improvisado, vendorei apenas o núcleo e as gramáticas do Prism.js que realmente uso (PHP, JS/TS, Bash, SQL, HTML/CSS, JSON, Markdown, Go, Rust, Python, Diff e YAML).

Manter o parser pequeno ajuda a resolver detalhes pontuais direto no código. Quando um link externo chega perto da margem, por exemplo, o gerador coloca a última palavra junto do ícone `↗` em `<span class="ext-tail">` com `white-space: nowrap`, evitando que a seta caia sozinha na linha de baixo.

## TL;DR, histórico do Git e cópia em Markdown

Nos artigos, o campo opcional `tldr:` no frontmatter renderiza um resumo curto logo abaixo do título, junto de atalhos para resumir o texto no Claude, ChatGPT, Gemini ou Grok. Cada página, projeto e artigo também ganha uma cópia em Markdown puro no mesmo caminho (como `/sobre/index.md`) e um botão `Copiar Markdown` que copia o arquivo inteiro para a área de transferência.

Para não precisar atualizar datas na mão, o `scripts/build.mjs` roda `git log --follow` em cada arquivo. Quando o texto tem mais de um commit, o site mostra `Atualizado em <data> às <HH:MM>` e um bloco colapsável com o histórico de alterações. Cada item do histórico aponta direto para o commit correspondente no GitHub.

## Busca local, OG em PNG e metadados

No cabeçalho, a busca é 100% local e lê `/search-index.json` (com páginas, projetos e artigos), sem depender de buscador externo. O mesmo índice alimenta o filtro instantâneo do `/arquivo/`.

Para compartilhamento no WhatsApp e no X, o build gera um card SVG `1200×630` para cada página, projeto e artigo e converte para PNG em `dist/og/` usando `rsvg-convert`. O `<head>` inclui as tags `og:*`, `twitter:card` e JSON-LD (`Person` na Home e no Sobre, `SoftwareSourceCode` nos projetos e `BlogPosting` nos artigos), além de `llms.txt`, `llms-full.txt`, `rss.xml` e `sitemap.xml`.

## Validação e deploy no GitHub Pages

O `.github/workflows/pages.yml` faz checkout com `fetch-depth: 0` (para o histórico do Git existir no ambiente de CI), configura o Node 22, instala `librsvg2-bin` e `fonts-liberation`, e roda três checagens antes de publicar `dist/`:

```bash
npm run check && npm run build && node scripts/check.mjs --verify-dist
```

O `scripts/check.mjs` confere se todas as páginas, projetos e posts (inclusive rascunhos) têm `title` e `description`, se `date` é válida em `AAAA-MM-DD`, se todos os links internos e âncoras `#id` existem, se toda imagem referenciada (inclusive em `:::carousel`) está em `static/` e se todos os PNGs de Open Graph foram criados. Se qualquer checagem falhar, o deploy para ali.

No dia a dia, eu crio um `.md` em `content/posts/` com `draft: true` e reviso no `npm run preview`. Com `BUILD_DRAFTS=1`, os rascunhos aparecem na Home e no `/arquivo/` com uma marcação discreta, mas ficam fora do build de produção. Quando o texto está pronto, troco para `draft: false` e dou push na `main`.

## Limites que eu aceitei

O parser não implementa a especificação CommonMark inteira, e a geração de OG em PNG depende do `rsvg-convert` instalado na máquina ou no runner do GitHub Actions. Para um site pessoal, essa troca funciona bem: o build roda em menos de um segundo e não há pacote npm para atualizar todo mês.
