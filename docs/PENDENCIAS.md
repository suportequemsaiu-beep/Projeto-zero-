# Projeto Zero — pendências e decisões em aberto (beta privado)

> **O que depende de você, em ordem de prioridade:** `docs/DECISOES_PENDENTES.md`.
> Este arquivo é o detalhamento técnico.

Itens que **não** foram implementados por dependerem de acesso, de decisão de
produto ou por estarem fora do MVP. Nada aqui foi “inventado” no código; onde
foi preciso um comportamento provisório, ele está marcado.

## 1. Bloqueios de acesso (ação do responsável)

| Bloqueio | Por quê | Ação exata |
| --- | --- | --- |
| Teste no banco real | A réplica local reproduz o snapshot, mas 40 funções `private` (validações por gatilho) não têm código conhecido; ver `REAL_SCHEMA_COMPARISON.md` §4 | Pôr a chave publicável no `.env.local`, conferir com `npm run check:real-env` e executar `docs/ROTEIRO_TESTE_BANCO_REAL.md` com contas descartáveis |
| Finanças (gravação) | O usuário só tem SELECT nas tabelas financeiras; o razão é validado por funções `private` desconhecidas | Enviar os SQL das migrations 006/007 (ou o corpo das funções financeiras) e decidir o serviço de escrita no servidor (`REAL_SCHEMA_COMPARISON.md` §6) |
| SQL originais das migrations 001–009 | Não estão no repositório. O snapshot substitui o schema público, mas não o schema `private` nem o gatilho de `auth.users` | Opcional: adicionar os arquivos em `supabase/migrations/` só como referência (sem reaplicar) |
| Chave publicável do projeto | Necessária para o app falar com o banco real | Copiar do painel (Project Settings → API Keys) para o `.env.local` / provedor de hospedagem |
| Hospedagem (staging) | Sem conta/acesso a provedor | Escolher o provedor e seguir `docs/SETUP.md` §6 |

## 2. Schema real: o que ainda falta

A adaptação dos módulos está feita (`REAL_SCHEMA_COMPARISON.md` §3). Falta:

- **Sincronização:** `record_sync_change` e os workers são só para
  service_role e nenhum gatilho popula `sync_change_log`. O app continua
  recarregando ao voltar o foco. Um backend confiável que registre mudanças
  depende de decisão.
- **Histórico de versões de nota** (`note_revisions`): preenchido por gatilho
  `private` desconhecido; não há tela para isso.
- **Vínculos** meta ↔ tarefa/hábito/finanças (`goal_*_links`): tabelas
  existem; não há interface.

## 3. Decisões de produto pendentes (não implementadas)

### Financeiro (módulo em preparação; ver §1)
- **Faturas de cartão** (ciclo, fechamento em 29–31, virada de ano), **parcelamentos**
  (distribuição de centavos, `scheduled` → `posted`), **pagamento parcial**,
  **estornos/reembolsos**, **lançamentos recorrentes** (salário, assinaturas).
- **Orçamento por cartão** e **limites/alertas de crédito**.
- Orçamento de categoria × compras no cartão (D.7 em aberto: data da compra ×
  competência da parcela).
- Data-base histórica de contas (saldo inicial com data).

### Agenda
- **Entrega de lembretes** (push/e-mail/central de notificações): a
  configuração é salva, mas nada é enviado. Requer tabelas de notificação,
  agendador e política (Decisões Pendentes v0.6, E).
- **Exceções em eventos repetidos** (editar/excluir só uma ocorrência): a
  tabela `event_exceptions` existe, mas a convenção da chave de ocorrência não
  está documentada. Hoje a edição vale para a série inteira (o app avisa).
- Regras de repetição avançadas (dias da semana específicos, “a cada N”,
  número máximo de ocorrências): as colunas existem; não há interface.
- Mensal em dia inexistente (31/abr): o app segue a RFC 5545 e **pula** o mês.

### Anotações
- **PROVISÓRIO:** prazo da lixeira de 30 dias (a RPC exige um prazo futuro;
  E.4 em aberto). Nada é apagado automaticamente: a limpeza depende de um
  worker que não existe; a exclusão definitiva é manual.
- Formatação rica / anexos: texto simples nesta versão.

### Hábitos e metas
- Lembretes de hábito; vínculo meta ↔ tarefas/hábitos; histórico de progresso
  manual.

### Conta, privacidade e LGPD
- **Exportação de dados:** feita (Conta → "Baixar meus dados", JSON lido com
  RLS; testada com isolamento entre contas). Tabelas internas sem permissão
  de leitura saem como "indisponível".
- **Exclusão de conta** pelo próprio usuário: não implementada (F.2, F.3 —
  exige service_role no servidor e regra de retenção financeira).
- Termos de uso e política de privacidade definitivos (F.1). A página
  `/privacidade` é um aviso factual de beta, não um documento jurídico.
- Fuso horário editável pelo usuário (hoje: `America/Sao_Paulo` padrão).

### Temas e loja
- Loja de temas: arquitetura pronta (`EXTRA_THEMES`, `canUseTheme`), **sem
  preços, sem checkout, sem cobrança**. Catálogo, preços e direitos
  (`product_entitlement_items`) dependem de decisão (C).

## 4. Fora do MVP (não fazer agora)

Open Finance / integração bancária, assinaturas e cobranças reais, checkout de
temas, módulo 01 (funcionamento não documentado), recursos do Quem Saiu e da
Curadoria ML, modo offline de dados.

## 5. Riscos técnicos conhecidos

- A réplica local é mais permissiva que o banco real (validações `private`
  ausentes); erros de validação podem aparecer só no banco real.
- Sem monitoramento/alertas de erro em produção (F.5).
- Limites antiabuso (F.6) dependem das políticas do schema real.
