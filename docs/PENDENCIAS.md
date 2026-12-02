# Projeto Zero — pendências e decisões em aberto (beta privado)

Itens que **não** foram implementados por dependerem de acesso, de decisão de
produto ou por estarem fora do MVP. Nada aqui foi “inventado” no código; onde
foi preciso um comportamento provisório, ele está marcado.

## 1. Bloqueios de acesso (ação do responsável)

| Bloqueio | Por quê | Ação exata |
| --- | --- | --- |
| Schema real do Supabase `wgqndgogxmkfnfifmxdh` | Os arquivos SQL das migrations 001–009 **não estão** no repositório, no histórico Git nem na cópia de segurança (verificado em 02/12/2026). Eles existiam só nos pacotes `projeto_zero_migrations.zip` (001–009, referência do estado aplicado) e “Banco de Dados v0.7” (001–008 + testes), que nunca foram versionados. Os documentos em `docs/source/` trazem só contagens (67 tabelas, 69 políticas, 89 triggers, 9 funções), hashes MD5 e alguns nomes — não colunas, restrições, políticas nem corpos de funções. Não dá para reconstruir o schema sem inventar | **Opção A (sem conector):** adicionar os 9 arquivos de `projeto_zero_migrations.zip` em `supabase/migrations/` (ou enviá-los na conversa). Os MD5 da tabela em `DB_STATE_RECONCILIATION_2026-12-01.md` §1 confirmam que são os aplicados. **Opção B:** entrar no conector `supabase_novo` para leitura do catálogo. Em ambos os casos nenhuma migration é reaplicada no banco real |
| Chave publicável do projeto | Necessária para o app falar com o banco real | Copiar do painel (Project Settings → API Keys) para o `.env.local` / provedor de hospedagem |
| Hospedagem (staging) | Sem conta/acesso a provedor | Escolher o provedor e seguir `docs/SETUP.md` §6 |

## 2. Adaptação ao schema real (trabalho técnico, após o acesso)

- Reescrever `src/features/*/repo.ts` para as tabelas reais (nomes e colunas
  podem diferir do schema provisório).
- Anotações: usar as RPCs reais `update_note_with_version`,
  `set_note_deleted_with_version` e `purge_note_with_version` (o app já
  envia a versão e trata conflito; muda só a chamada).
- Sincronização: se o schema real exigir `sync_change_log` /
  `record_sync_change` / `advance_sync_cursor` nas escritas, integrar nos
  repositórios (não contornar).
- Saldos: trocar o cálculo no servidor da aplicação por consulta/visão
  oficial do banco (Decisões Pendentes v0.6, D.2).
- Rodar toda a suíte E2E contra a réplica local com o schema real.

## 3. Decisões de produto pendentes (não implementadas)

### Financeiro
- **Faturas de cartão** (ciclo, fechamento em 29–31, virada de ano), **parcelamentos**
  (distribuição de centavos, `scheduled` → `posted`), **pagamento parcial**,
  **estornos/reembolsos**, **lançamentos recorrentes** (salário, assinaturas).
  Hoje: cartão mostra só “em aberto = compras − pagamentos”; dias de
  fechamento/vencimento são apenas informativos.
- **Orçamento por cartão** e **limites/alertas de crédito**.
- **PROVISÓRIO:** orçamento de categoria conta compras no cartão pela **data
  da compra** (D.7 em aberto: data da compra × competência da parcela).
- **PROVISÓRIO:** reservas (“caixinhas”) são registros informativos e **não
  movimentam** saldo de conta. Integração com contas depende de decisão.
- Data-base histórica de contas (saldo inicial com data).

### Agenda
- **Entrega de lembretes** (push/e-mail/central de notificações): a
  configuração é salva, mas nada é enviado. Requer tabelas de notificação,
  agendador e política (Decisões Pendentes v0.6, E).
- **Exceções em eventos repetidos** (editar/excluir só uma ocorrência).
  Hoje a edição vale para a série inteira (o app avisa).
- Regras de repetição avançadas (dias da semana específicos, “a cada N”).
- Mensal em dia inexistente (31/abr): o app segue a RFC 5545 e **pula** o mês.

### Anotações
- Retenção da lixeira: nada é apagado automaticamente; exclusão definitiva é
  manual (E.4 em aberto).
- Formatação rica / anexos: texto simples nesta versão.

### Hábitos e metas
- Lembretes de hábito; vínculo meta ↔ tarefas/hábitos; histórico de progresso
  manual.

### Conta, privacidade e LGPD
- **Exclusão de conta** e **exportação de dados**: não implementadas (F.2,
  F.3 — histórico financeiro bloqueia exclusão em cascata simples).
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

- Saldos calculados a partir de todos os lançamentos (até 50 mil por
  usuário) — suficiente para o beta; mover para o banco no schema real.
- Sem monitoramento/alertas de erro em produção (F.5).
- Limites antiabuso (F.6) dependem das políticas do schema real.
