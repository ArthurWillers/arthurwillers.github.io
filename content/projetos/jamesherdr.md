---
title: JamesHerdr
slug: jamesherdr
stack: [go, linux, cli]
description: CLI em Go e layout pro Herdr, do jeito que eu trabalho: projetos, sessões e tema sincronizado com o Omarchy.
---

O JamesHerdr é meu ambiente de trabalho no terminal. A CLI `jh`, em Go, cuida dos projetos e das sessões, e o layout organiza tudo por projeto em vez de deixar um monte de janela solta. O tema acompanha o Omarchy, então trocou o tema do sistema, trocou junto. É ferramenta que eu fiz pra mim e deixo pública pra quem quiser aproveitar.

## CLI `jh` e organização por projeto

O núcleo é o binário nativo em Go `jh` (`james-herdr`), compilado a partir de mais de 30 arquivos `.go` em `cli/` e instalado em `~/.local/bin/`. A CLI gerencia projetos, espaços, tarefas, notas e rotinas em arquivos JSON sincronizados com os painéis da interface.

O repositório reúne 20 módulos de interface e 23 temas Omarchy prontos, com barra lateral agrupando projetos e espaços recolhíveis, paleta de comandos (`Ctrl+Shift+P`), atalhos de teclado unificados (`F6`, `Ctrl+Tab`, `Ctrl+Shift+T`) e avisos de desfazer via toast.

## Painéis e fluxo diário

- Controle de versão multi-repositório: varredura paralela em Go para vários repositórios do mesmo projeto, contadores de Pull/Push, conflitos, stashes, grafo de commits e aba central de diff com staging por hunk e navegação por teclado.
- Arquivos por projeto: seletor de pastas, edição inline com salvar/reverter e marcações git por linha.
- Tarefas (`jh todo`): abas por espaço e geral, datas, prioridades, edição inline e sincronização local em JSON.
- Runbook e rotinas (`jh routine`): detecção automática de scripts em `package.json`, `composer.json`, `Makefile` e `Cargo.toml`, além de tarefas agendadas em `crontab` ou `systemd --user`.
- Notas (`jh note`) e GitHub: bloco de notas em Markdown por espaço e painel via GraphQL para pull requests, issues e falhas de CI.

## Links

- Repositório: [github.com/ArthurWillers/JamesHerdr](https://github.com/ArthurWillers/JamesHerdr)

<!-- no-justify -->
[Voltar para Projetos](/projetos/)
