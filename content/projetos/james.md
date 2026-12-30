---
title: James
slug: james
status: em uso
stack: [laravel, php, postgresql]
description: ERP pessoal auto-hospedado e de código aberto (GPL-3.0). Versão 1 em uso diário com finanças, acertos e contatos; versão 2 em planejamento.
---

O James é um ERP pessoal auto-hospedado, licenciado em GPL-3.0, pensado para rodar em servidor próprio com um único dono e sem nuvem de terceiros com os dados. O projeto tem duas frentes: a série `1.x` (`james-legacy`), em uso diário, e o planejamento da versão `2.0` (`james`).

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
