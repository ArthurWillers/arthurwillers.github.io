---
title: Um blog estático em Node.js sem Hugo e sem dependências npm
date: 2026-12-30
slug: blog-estatico-node-sem-dependencias
tags: [nodejs, markdown, blog]
draft: true
description: Como montei o gerador deste site usando apenas módulos nativos do Node.js, validação no build e deploy gratuito no GitHub Pages.
---

Este site não usa Hugo, Astro nem tema pronto. Escrevi o gerador dentro da pasta `scripts/` do repositório usando só módulos nativos do Node.js (`node:fs/promises`, `node:path`, `node:http` e `node:url`). O `package.json` não tem `dependencies` nem `devDependencies`.

Eu queria entender cada arquivo que vai para produção e evitar dezenas de pacotes só para transformar texto em HTML.

## Os quatro arquivos do gerador

Todo o build passa por quatro scripts:

- `scripts/markdown.mjs`: lê o frontmatter no topo do arquivo, converte Markdown em HTML, aplica highlight básico em blocos de código e trata o bloco `:::carousel` e a diretiva `<!-- no-justify -->`.
- `scripts/templates.mjs`: monta o HTML base (cabeçalho, navegação, rodapé, Open Graph, canonical e fontes locais).
- `scripts/build.mjs`: lê `content/pages/`, `content/projetos/` e `content/posts/`, gera as páginas em `dist/` e escreve os arquivos auxiliares (`rss.xml`, `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt` e `search-index.json`).
- `scripts/check.mjs`: valida o conteúdo antes do build e trava o deploy se encontrar erro.

## Frontmatter e parser de Markdown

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

O conversor de Markdown lê o texto linha por linha e cobre o que uso na prática: títulos com `id` automático, listas, citações, tabelas simples, blocos de código com botão de copiar, figuras com legenda quando uma imagem fica sozinha na linha e ícone de seta em links externos.

Manter o parser pequeno ajuda a resolver detalhes pontuais direto no código. Quando um link externo chega perto da margem, por exemplo, o gerador coloca a última palavra junto do ícone `↗` em `<span class="ext-tail">` com `white-space: nowrap`, evitando que a seta caia sozinha na linha de baixo.

## Validação antes do deploy (`npm run check`)

O workflow do GitHub Pages roda `npm run check` antes de `npm run build` para não subir link quebrado nem imagem faltando.

O `scripts/check.mjs` verifica:

1. Se todas as páginas, projetos e posts (inclusive rascunhos) têm `title` e `description`.
2. Se `date` segue o formato `AAAA-MM-DD` e é uma data válida no calendário.
3. Se todos os links internos apontam para uma rota e âncora `#id` que existem.
4. Se toda imagem referenciada no Markdown (inclusive dentro de `:::carousel`) existe em `static/`.

```bash
npm run check && npm run build
```

Se qualquer checagem falhar, o comando sai com código `1` e o deploy para ali.

## Markdown, RSS e busca estática

Junto do HTML, cada página e artigo ganha uma cópia em Markdown puro no mesmo caminho (como `/sobre/index.md`). O build também gera `llms.txt` apontando para essas cópias, `llms-full.txt` com todo o conteúdo reunido, `rss.xml`, `sitemap.xml` e `search-index.json` para o filtro instantâneo no `/arquivo/`. Tudo sai no mesmo build estático, sem servidor nem banco.

## Deploy no GitHub Pages

O `.github/workflows/pages.yml` faz checkout do repositório, configura o Node 22, roda `npm run check` e `npm run build`, e publica `dist/` no GitHub Pages. Para publicar um artigo novo, eu crio um `.md` em `content/posts/`, reviso localmente com `npm run preview`, troco `draft: true` para `draft: false` e dou push na `main`.

## Limites que eu aceitei

Ficar sem dependências tem dois limites claros: o highlight de código é um tokenizador léxico simples (cobre PHP, JS, Bash, SQL, Go e HTML/CSS, mas não entende toda a gramática dessas linguagens) e o parser não implementa a especificação CommonMark inteira. Para um blog pessoal, o ganho compensa: o build roda em menos de um segundo e não há pacote para atualizar todo mês.
