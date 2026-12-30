---
name: escrever-post
description: Guia para criar e revisar artigos em Markdown neste site pessoal (frontmatter, TL;DR, carrossel, justificação, humanizer-pt-br, check e preview).
---

# Escrever post neste site

## 1. Arquivo e frontmatter

Crie `content/posts/AAAA-MM-DD-slug-do-post.md`:

```markdown
---
title: Título direto do artigo
date: 2026-12-30
slug: slug-do-post
tags: [laravel, php]
draft: true
description: Resumo de uma ou duas linhas para lista, RSS e Open Graph.
---
```

- **Obrigatórios:** `title`, `date` (`AAAA-MM-DD`), `description`.
- **Opcionais:**
  - `slug`: se omitido, vem do nome do arquivo sem a data.
  - `tags`: lista entre colchetes (`[laravel, php]`).
  - `draft`: mantenha `draft: true` até o Arthur aprovar a publicação.
  - `justify`: padrão `true` (texto justificado com hifenização em pt-BR). Use `justify: false` para desligar no post inteiro, ou `<!-- no-justify -->` numa linha antes de um parágrafo específico.
  - `tldr`: opcional; se preenchido, aparece como resumo manual acima dos links automáticos de `TL;DR` (Claude, ChatGPT, Gemini e Grok). Separe múltiplos pontos com `;` para virar lista.

## 2. Recursos do Markdown

- **Código com highlight:** blocos cercados ```` ```php ````, `js`, `ts`, `bash`, `sql`, `html`, `css`, `json`, `markdown`, `go`, `rust`, `python`, `diff`, `yaml`. Todo bloco ganha botão `Copiar` automaticamente.
- **Imagens:** salve em `static/images/` e referencie como `![Texto alt](/images/arquivo.png "Legenda opcional")`.
- **Carrossel de fotos:**

```markdown
:::carousel
![Foto 1](/images/foto-1.png "Legenda 1")
![Foto 2](/images/foto-2.png "Legenda 2")
:::
```

- **Posts longos:** artigos com 400+ palavras e 3+ títulos `##`/`###` ganham automaticamente barra de progresso, lateral esquerda de ações (`Copiar Markdown`, `Ver .md`, links de `TL;DR`) e sumário lateral (`NESTE ARTIGO`) em telas largas.

## 3. Estilo e revisão

- Escreva em português brasileiro direto, honesto e sem travessões repetidos, aberturas ensaísticas ou clichês de IA (passe pela skill `humanizer-pt-br`).
- Não invente fatos, números ou experiências.

## 4. Validação antes de publicar

```bash
npm run check
npm run preview
```

Confira em `http://127.0.0.1:4173` (claro, escuro e celular). Só troque `draft: true` para `draft: false` e dê push na `main` quando o texto estiver aprovado.
