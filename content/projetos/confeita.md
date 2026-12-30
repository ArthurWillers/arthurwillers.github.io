---
title: Confeita
slug: confeita
stack: [laravel, livewire, sqlite]
description: Sistema de confeitaria caseira que fiz pra minha mãe. Ela usa no celular pra controlar encomendas, custos e o cardápio.
---

Minha mãe faz confeitaria em casa e controlava tudo num caderno e no WhatsApp. Fiz o Confeita pra ela: encomendas e agenda, custo das receitas com preço dos insumos, estoque, clientes, cardápio em PDF pra mandar no WhatsApp e rifa com Pix. É Laravel com Livewire, pensado primeiro pro celular, auto-hospedado e de código aberto (MIT). Ela já usa no dia a dia, então qualquer mudança tem que respeitar quem tá do outro lado da tela.

## Módulos principais

- Início (caderno do dia): encomendas de hoje e amanhã, produção agregada com alertas de insumos faltantes, atalhos de cobrança com Pix e resumo do mês.
- Clientes: busca por nome ou telefone, observações, histórico e atalho para repetir encomenda.
- Produtos, insumos e receitas: ficha técnica por preço e peso da embalagem, com recálculo automático do custo e da margem sempre que o preço de um insumo muda.
- Compras e estoque: registro por fornecedor, comparação de preço por kg, litro ou unidade, baixa automática na produção e lista de compras pronta para envio.
- Encomendas e agenda: calendário semanal e mensal com limite diário, dias de folga e acompanhamento de status (pedido, confirmado, em preparo, pronto, entregue e cancelado).
- Pix local sem taxa: geração de QR Code e código copia-e-cola (BR Code) com o valor do sinal ou do restante.
- Rifa / Pix premiado: prêmios vinculados a produto ou dinheiro, grade de números pagos, reservados e livres e sorteio sem repetir ganhador.
- Cardápio em PDF: formato estreito com prévia visual igual ao arquivo gerado e botão de compartilhamento no celular.
- Relatórios: separação entre caixa recebido, lucro real, vendas brutas, lucro estimado e contas a receber, com exportação CSV e impressão.

## Arquitetura e operação

O backend usa Laravel 13, PHP 8.3+, Livewire 4 e SQLite, com worker de filas dedicado à geração de PDFs e otimização de imagens. A operação conta com importação CSV validada por prévia linha a linha, comando integrado `app:update` para atualização em produção e backup automático diário em `.zip` (banco, fotos e logo) com retenção de 14 dias e restauração pela própria interface.

## Links

- Repositório: [github.com/ArthurWillers/confeita](https://github.com/ArthurWillers/confeita)

<!-- no-justify -->
[Voltar para Projetos](/projetos/)
