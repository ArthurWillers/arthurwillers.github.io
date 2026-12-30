---
title: Chevelle
slug: chevelle
status: pausado
stack: [python, rust, linux]
description: Programa de terminal no Linux para masterizar e gravar CDs de áudio com ffmpeg e wodim.
---

O Chevelle é uma interface de terminal (TUI) para preparar faixas e gravar CDs de áudio diretamente em drives ópticos locais (`/dev/sr0`) no Linux. Ele encapsula `ffmpeg` e `wodim` em um painel navegável pelo terminal, pensado para máquinas sem ambiente gráfico.

## O que faz

- Conversão e preparo de arquivos de áudio com `ffmpeg`.
- Cálculo automático da duração total e divisão de coleções maiores em vários discos (CD 1, CD 2...) respeitando o limite de 80 minutos.
- Gravação gapless em modo Disk-At-Once (DAO) via `wodim`, evitando silêncios artificiais de 2 segundos entre faixas.
- Operação direta sobre `/dev/sr0` com navegação por teclado e mouse.

## Stack e reescrita

A versão publicada no repositório foi feita em Python com Textual e está pausada desde maio de 2026. A evolução planejada reescreve a ferramenta em Rust, distribuída em um binário único, com módulos separados para conversão, divisão de discos, download, gravação e identificação automática de metadados, álbum e capa de cada faixa.

## Links

- Repositório: [github.com/ArthurWillers/chevelle](https://github.com/ArthurWillers/chevelle)

<!-- no-justify -->
[Voltar para Projetos](/projetos/)
