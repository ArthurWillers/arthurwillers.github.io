---
title: Exemplo de rascunho
date: 2026-12-29
slug: exemplo-rascunho
tags: [laravel, php, notas]
draft: true
description: Post de exemplo em rascunho, só para validar o fluxo de escrita, carrossel e justificação. Não é publicado enquanto draft for true.
---

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud [exercitation](https://example.com) ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.

<!-- no-justify -->
Este parágrafo usa a diretiva `<!-- no-justify -->` para ficar alinhado à esquerda, fora do padrão justificado do corpo do texto.

## Código

```php
<?php

// Exemplo de highlight
$status = 'rascunho';

echo "Post em modo: {$status}\n";
```

Texto com `código inline` no meio da frase.

## Galeria (carrossel nativo)

:::carousel
![Logo em PNG](/images/willers-logo.png "Versão em PNG sobre fundo escuro")
![Logo em SVG](/images/willers-logo.svg "Versão vetorial em SVG")
:::

## Lista e citação

> Lorem ipsum dolor sit amet, consectetur adipiscing elit.

- Duis aute irure dolor in reprehenderit
- Excepteur sint occaecat cupidatat non proident
- Sunt in culpa qui officia deserunt

### Tabela

| Coluna | Valor |
| --- | --- |
| Lorem | 1 |
| Ipsum | 2 |
