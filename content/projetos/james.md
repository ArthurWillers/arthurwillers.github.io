---
title: James
slug: james
stack: [laravel, php, postgresql]
description: Meu sistema pessoal, auto-hospedado e de código aberto (GPL-3.0). A versão atual eu uso todo dia; a próxima ainda tá em planejamento.
---

O James é onde eu organizo minhas finanças e o resto da minha rotina, rodando no meu próprio servidor. A versão de hoje (`james-legacy`) tá em uso diário e recebe correção quando aparece problema. O James 2 é a reescrita que eu venho planejando com calma, sem data pra ficar pronta. Prefiro planejar direito a sair codando e ter que refazer.

## Módulos da versão 1 (`james-legacy`)

Os módulos já implementados na versão em produção cobrem:

- Fundação e autenticação, com setup inicial, segurança e layout base.
- Contatos (CRM pessoal), com gerenciamento de rede, soft deletes e avatares dinâmicos.
- Finanças pessoais, concentrando receitas, despesas e controle mensal.
- Acertos, para registro de contas no modelo "eu devo" e "me deve".

Também constam no roadmap da série veículos, calendário e agenda, saúde, treinos e patrimônio.

## Arquitetura e stack

A versão 1 é construída em Laravel 13, PHP 8.3+, Tailwind CSS e PostgreSQL, com documentação separada para a série `1.x` e para o planejamento da `2.0`.

## Planejamento do James 2

A versão 2 parte do zero para reunir finanças, agenda, documentos, veículos, casa, saúde, treinos e patrimônio no mesmo sistema. O princípio central é arquitetura determinística: tudo funciona sem depender de recursos opcionais, e o sistema nunca executa compras ou pagamentos automaticamente.

O repositório do James 2 guarda apenas a documentação de planejamento e o protótipo navegável separado. O código da `2.0` ainda não começou e aguarda o fechamento das decisões de arquitetura.

## Links

- Organização: [github.com/james-suite](https://github.com/james-suite)
- James 1 (`james-legacy`): [github.com/james-suite/james-legacy](https://github.com/james-suite/james-legacy)
- James 2 (`james`): [github.com/james-suite/james](https://github.com/james-suite/james)

<!-- no-justify -->
[Voltar para Projetos](/projetos/)
