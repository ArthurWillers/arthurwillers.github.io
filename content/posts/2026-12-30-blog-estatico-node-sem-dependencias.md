---
title: Um blog estático em Node.js sem Hugo e sem dependências npm
date: 2026-12-30
slug: blog-estatico-node-sem-dependencias
tags: [nodejs, markdown, blog]
draft: true
description: Como montei o gerador deste site usando apenas módulos nativos do Node.js, validação no build e deploy gratuito no GitHub Pages.
---

Quando decidi colocar este site no ar, a primeira tentação foi pegar um gerador pronto — Hugo, Astro ou algum tema conhecido. O problema é que eu queria entender cada arquivo que vai para produção e não depender de dezenas de pacotes só para transformar texto em HTML.

Acabei escrevendo o gerador inteiro dentro da pasta `scripts/` deste repositório, usando apenas módulos nativos do Node.js (`node:fs/promises`, `node:path`, `node:http` e `node:url`). O `package.json` não tem `dependencies` nem `devDependencies`.

## O que o gerador precisa fazer

Um blog pessoal simples tem menos peças móveis do que parece. No meu caso, o fluxo inteiro cabe em quatro arquivos:

- `scripts/markdown.mjs`: lê o frontmatter no topo do arquivo, converte Markdown em HTML, aplica highlight básico em blocos de código e trata recursos específicos como o bloco `:::carousel` e a diretiva `<!-- no-justify -->`.
- `scripts/templates.mjs`: monta o esqueleto HTML comum (cabeçalho, navegação, rodapé, Open Graph, canonical e fontes locais).
- `scripts/build.mjs`: lê `content/pages/`, `content/projetos/` e `content/posts/`, grava as páginas em `dist/` e gera os arquivos auxiliares (`rss.xml`, `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt` e `search-index.json`).
- `scripts/check.mjs`: roda antes do build e trava o deploy se houver erro.

## Frontmatter e parser de Markdown

Para não puxar um parser YAML inteiro, o frontmatter aceita apenas pares `chave: valor` simples entre delimitadores `---`. Para tags, basta uma lista separada por vírgula entre colchetes.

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

O conversor de Markdown percorre o texto linha a linha. Ele cobre o que eu realmente uso ao escrever: títulos com `id` automático, listas, citações, tabelas simples, blocos de código com botão de copiar, figuras com legenda quando uma imagem fica sozinha na linha e links externos que recebem o ícone de seta automaticamente.

A vantagem de manter o parser sob controle é poder resolver detalhes pequenos sem brigar com plugin. Por exemplo, quando um link externo termina perto da margem, o gerador envolve a última palavra e o ícone `↗` num `<span class="ext-tail">` com `white-space: nowrap`, evitando que o ícone caia sozinho na linha seguinte.

## Validação antes do deploy (`npm run check`)

De pouco adianta gerar rápido se um link quebrado ou uma imagem faltando sobe para produção em silêncio. Por isso o workflow do GitHub Pages roda `npm run check` antes de `npm run build`.

O `scripts/check.mjs` confere:

1. Se todas as páginas, projetos e posts (inclusive rascunhos) têm `title` e `description`.
2. Se `date` segue o formato `AAAA-MM-DD` e corresponde a uma data real no calendário.
3. Se todos os links internos apontam para uma rota e âncora `#id` que existem de fato.
4. Se toda imagem referenciada no Markdown (incluindo blocos `:::carousel`) existe em `static/`.

```bash
npm run check && npm run build
```

Se qualquer uma dessas verificações falhar, o comando sai com código `1` e o deploy é interrompido.

## Saída para humanos e para máquinas

Além do HTML, cada página e artigo ganha uma cópia em Markdown puro no mesmo caminho (por exemplo, `/sobre/index.md`). O build também escreve `llms.txt` apontando para essas cópias, `llms-full.txt` com o conteúdo reunido, `rss.xml`, `sitemap.xml` e `search-index.json` para o filtro instantâneo no `/arquivo/`.

Tudo isso é gerado no mesmo script de build, sem servidor, sem banco de dados e sem custo extra.

## Deploy no GitHub Pages

O arquivo `.github/workflows/pages.yml` faz checkout do repositório, configura o Node 22, executa `npm run check` e `npm run build`, e envia a pasta `dist/` direto para o GitHub Pages. Escrever um artigo novo se resume a criar um `.md` em `content/posts/`, revisar localmente com `npm run preview`, trocar `draft: true` para `draft: false` e dar push na `main`.

## O que fica de fora de propósito

Não ter dependências também cobra um preço: o highlight de código é um tokenizador léxico simples (cobre PHP, JS, Bash, SQL, Go e HTML/CSS, mas não entende toda a gramática dessas linguagens) e o Markdown não implementa cada canto obscuro da especificação CommonMark. Para um blog pessoal, essa troca compensa fácil — o build inteiro leva menos de um segundo e não há nada para atualizar todo mês.
