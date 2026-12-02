# Projeto Zero — documentação

Esta pasta reúne documentos de produto, decisões e revisões técnicas usados como referência para o desenvolvimento.

## O que depende do responsável

[`DECISOES_PENDENTES.md`](DECISOES_PENDENTES.md): lista única, em ordem de prioridade, das decisões e ações necessárias para a beta privada. O estado do app está em [`STATUS_BETA.md`](STATUS_BETA.md).

## Estado técnico atual

O documento mais recente é o [Relatório de Reconciliação do Banco de Dados — 1º de dezembro de 2026](source/DB_STATE_RECONCILIATION_2026-12-01.md). Ele registra a confirmação do projeto Supabase correto, as nove migrations aplicadas, a comparação dos dois pacotes SQL, o inventário atual de tabelas/RLS/privilégios e os alertas ainda pendentes.

As revisões v0.7 continuam preservadas como histórico. Quando disserem que as migrations ainda não haviam sido executadas, leia isso como o estado na data daquela revisão, não como o estado atual do banco.

## Prontidão de lançamento

O [Plano de prontidão para beta e anúncios — 1º de dezembro de 2026](source/LAUNCH_READINESS_2026-12-01.md) reúne o diagnóstico da aplicação, tarefas prioritárias, dependências e critérios para começar anúncios de venda.

## Regras de escopo

- Projeto Zero é o produto principal.
- O módulo 01 pertence ao escopo do Projeto Zero.
- `suportequemsaiu` é um projeto independente e não faz parte deste repositório.
- Curadoria ML também é independente e fica fora do escopo.

## Como usar os documentos

Consulte primeiro o relatório de estado atual. Depois leia o Documento Mestre, o Dicionário Técnico, a Revisão Integrada e o Checklist. Decisões marcadas como pendentes não devem ser tratadas como aprovadas.

## Cautela com SQL

O conjunto `projeto_zero_migrations.zip` contém migrations 001–009 e corresponde aos hashes registrados no banco de desenvolvimento. O pacote Banco de Dados v0.7 contém 001–008, testes e ferramentas auxiliares; seu conteúdo SQL executável é equivalente para as migrations em comum, embora haja diferenças de comentários/formatação. A migration 009 é um ajuste posterior.

Não combinar arquivos de forma manual nem editar migrations já aplicadas. Correções futuras devem ser feitas por novas migrations, com validação e histórico. Não versionar credenciais, arquivos `.env`, chaves privadas ou dados pessoais.
