---
title: SGE
slug: sge
stack: [laravel, livewire, postgresql]
description: Sistema de gestão de estágios do IFFar. Trabalhei nele como bolsista de extensão, de junho de 2025 a dezembro de 2026.
---

No SGE eu trabalhei na manutenção e em funcionalidades novas do sistema de gestão de estágios do IFFar, pensando em aluno, orientador e empresa. Foi onde eu aprendi a mexer em sistema grande, com regra de verdade e gente de verdade dependendo dele.

## O que o sistema cobre

O domínio do sistema concentra todas as etapas formais de um estágio:

- Solicitações de estágio, revisões e correções de pedidos.
- Cadastro e validação de empresas concedentes, filiações, supervisores e qualificações.
- Controle de jornadas de trabalho, calendários, feriados recorrentes, exceções, pausas e pedidos de cancelamento.
- Geração de documentos a partir de templates versionados e registro de evidências de emancipação.
- Avaliações de supervisores e acompanhamento de envios de e-mail do fluxo.

## Arquitetura e stack

A aplicação usa Laravel, PHP, Livewire, Flux UI, Tailwind CSS e PostgreSQL. A busca indexada é feita com Laravel Scout e Meilisearch.

Para regras transversais de sistema administrativo, o projeto usa Spatie Permission para papéis e permissões, Spatie Activitylog para histórico de auditoria e Spatie Medialibrary para gestão de anexos.

<!-- no-justify -->
[Voltar para Projetos](/projetos/)
