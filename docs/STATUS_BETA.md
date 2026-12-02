# Projeto Zero — estado da versão beta privada (2 de dezembro de 2026)

## Resumo honesto

O aplicativo está **construído e testado de ponta a ponta contra uma réplica
local do Supabase com um schema PROVISÓRIO**. Ele **ainda não está pronto
para uso real no tablet**, porque:

1. o schema real do projeto `wgqndgogxmkfnfifmxdh` não pôde ser lido (o
   conector exige login) — os repositórios precisam ser adaptados a ele;
2. não há hospedagem configurada;
3. o envio ao GitHub está bloqueado (403).

Nenhum dado de demonstração, mock ou `localStorage` substitui a persistência:
toda leitura e escrita passa pelo Supabase (Auth + PostgREST + RLS), com o
usuário verificado no servidor. Nada foi aplicado no banco real.

## Implementado e testado

Testado = testes unitários (Vitest, 196) **e** E2E (Playwright, 37 execuções
em celular Pixel 7, tablet Galaxy Tab S4 e desktop 1366 px) contra a réplica
local com Postgres 17 (imagem oficial Supabase), GoTrue e PostgREST.

| Área | O que existe |
| --- | --- |
| Autenticação | Cadastro com confirmação por e-mail, entrada, recuperação e troca de senha, sair deste aparelho / de todos, rotas protegidas, proteção contra redirecionamento externo, mensagens sem detalhes internos |
| Isolamento entre contas | Para tarefas, hábitos, metas, anotações, agenda e finanças: a conta B não lê, altera, exclui nem cria registros ligados aos da conta A (testado pela interface **e** direto na API com o token de B) |
| Painel | Saudação, compromissos de hoje, tarefas de hoje/atrasadas e hábitos previstos (marcáveis), dinheiro do mês, próximos dias, metas, anotações recentes |
| Agenda | Mês/semana/dia, criar/editar/excluir, dia inteiro, vários dias, repetição diária/semanal/mensal/anual com data final, aviso de conflito de horário, tarefas com prazo no calendário (concluíveis), configuração de lembretes |
| Tarefas | CRUD, subtarefas, prazo/horário, prioridade, categoria, busca, filtros na URL, agrupamento (atrasadas/hoje/semana/depois), conclusão otimista com desfazer, arquivo |
| Hábitos | Diário / X vezes por semana / dias específicos, marcar feito ou quantidade com meta, histórico editável por semana, sequência, pausar, arquivar, excluir |
| Metas | Por etapas ou percentual manual, prazo, concluir/interromper, arquivo |
| Anotações | Editor com controle de versão (edição em dois aparelhos não sobrescreve em silêncio), pastas, etiquetas, busca, fixar, favoritar, arquivo, lixeira e exclusão definitiva |
| Finanças | Contas (saldo inicial, inclusive negativo), cartões, categorias, receitas, despesas (conta ou cartão), transferências, pagamento de fatura — **sem dupla contagem** (provado com valores exatos), a pagar/receber, filtros e busca, orçamentos por categoria/mês, reservas com depósitos e retiradas, resumo do mês, despesas por categoria, últimos 6 meses. Valores em centavos inteiros |
| Personalização | 4 temas distintos (Luxury, Coquette, Dark Academia, Botanical), claro/escuro/automático, 8 cores de destaque, fontes, tamanho do texto, decoração; salva na conta (acompanha outros aparelhos) e não vaza entre contas no mesmo aparelho; contraste WCAG testado automaticamente (120 testes) |
| PWA e privacidade | Manifest válido, instalável, service worker que não guarda páginas privadas, `no-store` em respostas autenticadas, sair impede voltar aos dados pelo histórico, cabeçalhos de segurança |
| Responsividade | Todas as páginas sem rolagem horizontal no tablet e no desktop, inclusive com os 4 temas |
| Robustez | Formulários mantêm o que foi digitado após erro de validação; gravações rápidas seguidas chegam ao servidor na ordem certa (fila) e o app avisa antes de fechar com gravação pendente |

## Implementado, não testado

- **Sincronização ao voltar para o app** (`RefreshOnFocus`): recarrega os
  dados quando a aba volta a ficar visível, ganha foco ou a rede volta.
  Coberto indiretamente (dados de outro aparelho aparecem ao recarregar);
  o gatilho automático não tem teste E2E dedicado.
- Página “Sem conexão” do service worker (lógica simples, não simulada offline
  nos testes).
- Categorias financeiras: criação/edição/arquivo pela interface (a API e as
  regras de propriedade estão testadas; o fluxo de tela, não).
- Editar/arquivar conta e cartão pela interface (criar e excluir estão
  testados).

## Parcial

- **Integração com o Supabase real:** configuração SSR completa e correta
  (cookies, `getClaims`, proxy), mas os repositórios usam o schema
  provisório. Falta adaptar ao schema real.
- **Lembretes da agenda:** salvos, não entregues (sem infraestrutura de
  notificação).
- **Cartão de crédito:** “em aberto” = compras − pagamentos; sem faturas e
  parcelas.
- **Loja de temas:** arquitetura sem preços nem checkout (por decisão).

## Pendente

Ver `docs/PENDENCIAS.md`. Principais: acesso ao schema real e adaptação dos
repositórios; hospedagem/staging; push ao GitHub; faturas, parcelamentos,
recorrências financeiras; entrega de notificações; exclusão de conta e
exportação de dados (LGPD); termos/política definitivos.

## Para chegar ao tablet

1. Entrar no conector Supabase do Projeto Zero (para leitura do schema real).
2. Adaptar os repositórios ao schema real e rodar a suíte E2E de novo.
3. Reconectar o GitHub para enviar o branch.
4. Configurar a hospedagem (`docs/SETUP.md` §6) e as Redirect URLs do Auth.
5. Instalar o PWA no tablet.
