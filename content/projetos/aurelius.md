---
title: Aurelius
slug: aurelius
status: v1.2.4
stack: [nodejs, markdown]
description: Gerador de documentação estática em Node.js com busca local, dois idiomas, diagramas e exportação em Markdown.
---

O Aurelius é um gerador de sites estáticos de documentação em Node.js. Ele transforma arquivos Markdown e fontes de diagramas em um site acessível, sem banco de dados nem servidor em execução em produção. Está na versão `1.2.4`.

## Recursos principais

- Saída estática completa: páginas HTML com busca local, RSS, `llms.txt`, cópia `.md` paralela de cada página e exportação estruturada em JSON.
- Documentação bilíngue (`i18n`): conteúdo espelhado em mais de um idioma (como `pt-BR` e `en`), fallback automático, índices de busca separados e checagem de paridade entre traduções.
- Tipos de documento e regras próprias: validação configurável por seção e metadados.
- Diagramas nativos: suporte a fontes em Mermaid, HTML e SVG, com criação guiada pela linha de comando.

## Fluxo de uso

A CLI cobre o ciclo inteiro da documentação com quatro comandos principais: `init` cria a estrutura inicial do site, `check` valida conteúdo, relacionamentos, assets e diagramas sem gerar arquivos, `build` produz o bundle estático e `dev` sobe o preview local.

## Links

- Repositório: [github.com/ArthurWillers/Aurelius](https://github.com/ArthurWillers/Aurelius)

<!-- no-justify -->
[Voltar para Projetos](/projetos/)
