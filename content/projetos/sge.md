---
title: SGE
slug: sge
status: extensão
stack: [laravel, livewire, postgresql]
description: Sistema web de gestão de estágios do IFFar, cobrindo solicitações, jornadas, documentos versionados e avaliações.
---

O SGE é a aplicação web desenvolvida para gerenciar fluxos acadêmicos e administrativos de estágios no Instituto Federal Farroupilha (IFFar), contemplando perfis de aluno, orientador, empresa concedente e gestão do campus. Participei do desenvolvimento e da manutenção como bolsista de extensão entre junho de 2025 e dezembro de 2026.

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
