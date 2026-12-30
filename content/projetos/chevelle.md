---
title: Chevelle
slug: chevelle
stack: [python, rust, linux]
description: Programa de terminal pra gravar CD de áudio no Linux. Tá pausado desde maio de 2026.
---

O Chevelle grava CD de áudio a partir dos arquivos, direto do terminal, porque o único drive que eu tenho fica no notebook que uso de servidor. A versão atual é em Python e tá parada desde maio de 2026. A ideia é reescrever em Rust, num binário só, e cuidar direito dos metadados: reconhecer a música, achar o álbum certo e a capa certa, sem aquela trabalheira manual de sempre.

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
