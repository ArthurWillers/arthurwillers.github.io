---
title: Site pessoal
slug: site-pessoal
stack: [nodejs, html, css]
description: Este site. Blog e portfólio feitos do zero, sem gerador pronto.
---

Fiz este site do zero, sem Hugo nem tema pronto, porque eu queria entender cada pedaço e deixar a leitura simples. Tem tema claro e escuro, busca e as páginas dos meus projetos.

## Pipeline de build e conteúdo

- Frontmatter e Markdown (`scripts/markdown.mjs`): parser linha a linha com suporte a listas, tabelas, legendas de imagem, blocos de código, carrossel de fotos (`:::carousel`), opt-out de justificação e prevenção de seta órfã em links externos.
- Syntax highlight no build (`scripts/highlight.mjs`): Prism.js 1.30.0 (MIT) vendored em `scripts/vendor/prism/` e executado via `node:vm`, entregando HTML já destacado sem peso extra no navegador.
- Ícones e histórico (`scripts/icons.mjs`, `scripts/build.mjs`): ícones SVG inline desenhados no projeto e histórico de alterações coletado diretamente via `git log --follow`.
- Busca 100% local: índice JSON gerado no build (`/search-index.json`) alimentando o campo do desktop, o painel retrátil do celular e os filtros instantâneos em `/arquivo/` e `/projetos/`.

## Metadados, validação e deploy

Cada página, projeto e artigo gera uma cópia `.md` paralela, um card Open Graph em PNG `1200×630` convertido via `rsvg-convert`, meta tags `og:*` e `twitter:*` e JSON-LD (`schema.org`), além de `rss.xml`, `sitemap.xml`, `llms.txt` e `llms-full.txt`.

O visual usa fontes self-hosted (Newsreader, Inter e JetBrains Mono), tema claro e escuro e layouts padronizados para listagens e páginas internas. Antes da publicação no GitHub Pages, `scripts/check.mjs` valida frontmatter, datas, links internos, âncoras, imagens e PNGs gerados; no modo preview local (`npm run preview`), os rascunhos são renderizados em uma pasta isolada (`.preview-dist`) para aparecerem sempre sem afetar `dist/`.

## Links

- Repositório: [github.com/ArthurWillers/arthurwillers.github.io](https://github.com/ArthurWillers/arthurwillers.github.io)

<!-- no-justify -->
[Voltar para Projetos](/projetos/)
