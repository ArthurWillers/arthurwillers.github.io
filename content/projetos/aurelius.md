---
title: Aurelius
slug: aurelius
stack: [nodejs, markdown]
description: Gerador de site de documentação em Node.js. Markdown vira site com busca, e cada página também sai em formato fácil de ler por outras ferramentas.
---

Fiz o Aurelius porque eu queria documentação que fosse boa de ler no navegador e simples de manter em Markdown. Ele gera o site estático com busca, RSS, `llms.txt` e a versão `.md` de cada página, tem suporte a dois idiomas e regras próprias pra tipos de documento. Tá na versão `1.2.4` e eu uso nos meus outros projetos.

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
