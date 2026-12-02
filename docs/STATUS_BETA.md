# Projeto Zero: estado da versão beta privada (2 de dezembro de 2026)

## Resumo

O app foi **adaptado ao schema real** do projeto `wgqndgogxmkfnfifmxdh`,
obtido de um snapshot somente leitura do catálogo, e **testado de ponta a
ponta contra uma réplica local** idêntica a esse snapshot. Detalhes e
limites estão em `docs/REAL_SCHEMA_COMPARISON.md`.

Ele **ainda não está pronto para uso real no tablet**, porque:

1. **Ainda não rodou contra o banco real.** A réplica não tem o código de
   40 funções de validação do schema `private`, então falta um teste de fumaça
   com uma conta de teste no banco real.
2. **Finanças está em preparação**: o banco real não permite gravação pelo
   usuário e as regras do razão são desconhecidas.
3. **Não há hospedagem configurada.**

Nenhum dado de demonstração, mock ou `localStorage` substitui a persistência.
Toda leitura e escrita passa pelo Supabase (Auth + PostgREST + RLS), com o
usuário verificado no servidor. Nada foi aplicado no banco real.

## Implementado e testado (contra a réplica do schema real)

Testado significa:

- testes unitários (Vitest, 214);
- E2E (Playwright, 50 execuções em celular Pixel 7, tablet Galaxy Tab S4 e
  desktop 1366 px), incluindo acessibilidade automatizada (axe, WCAG 2.1 AA)
  em todas as páginas, nos modos claro e escuro;
- tudo contra Postgres 17 (imagem oficial Supabase), GoTrue e PostgREST
  locais, com o schema gerado a partir do snapshot real.

| Área | O que existe |
| --- | --- |
| Autenticação | Cadastro com confirmação por e-mail, entrada, recuperação e troca de senha, sair deste aparelho ou de todos, rotas protegidas, proteção contra redirecionamento externo, mensagens sem detalhes internos |
| Isolamento entre contas | Em tarefas, hábitos (programações e check-ins), metas (etapas e progresso), agenda (regras e lembretes) e anotações (pastas, etiquetas e RPCs), a conta B não lê, altera, exclui nem cria registros ligados aos da conta A. Testado pela interface **e** direto na API com o token de B (RLS + FKs compostas) |
| Painel | Saudação, compromissos de hoje, tarefas de hoje e atrasadas, hábitos previstos (marcáveis), próximos dias, metas, anotações recentes |
| Agenda | Mês, semana e dia, com a semana começando no dia escolhido pelo usuário (`user_preferences.week_starts_on`; padrão segunda);  criar, editar e excluir (exclusão lógica); dia inteiro; repetição diária, semanal, quinzenal, mensal e anual com data final; aviso de conflito; tarefas com prazo no calendário; configuração de lembretes |
| Tarefas | Criar e editar; subtarefas; início e prazo; prioridade alta, normal ou baixa; estados a fazer, em andamento e concluída; categoria; busca; filtros na URL; agrupamento; conclusão otimista com desfazer; lixeira com restaurar e excluir definitivamente |
| Hábitos | Diário, X vezes por semana, dias específicos ou a cada N dias; feito ou quantidade com meta; histórico editável (só a partir do início); sequência; mudança de frequência vale a partir de hoje, preservando o histórico; pausar, arquivar, excluir |
| Metas | Por etapas, por valor (alvo e unidade, avanço e correção sem total negativo) ou só concluir; prazo; pausar, retomar, concluir, arquivar |
| Anotações | Gravação por RPC com versão (edição em dois aparelhos não sobrescreve em silêncio); pastas; etiquetas; busca; favoritas; lixeira com prazo, restaurar e excluir definitivamente |
| Finanças | Página "em preparação", sem formulários e sem pedir dados (testada) |
| Personalização | 4 temas; claro, escuro ou automático; cores de destaque; fontes; tamanho do texto; salva na conta e não vaza entre contas no mesmo aparelho; contraste WCAG testado |
| PWA e privacidade | Manifest válido; service worker que não guarda páginas privadas; `no-store` em respostas autenticadas; sair impede voltar aos dados pelo histórico; cabeçalhos de segurança |
| Responsividade | Todas as páginas sem rolagem horizontal no tablet e no desktop |
| Acessibilidade | Sem violações WCAG 2.1 A/AA detectáveis pelo axe nas páginas públicas e autenticadas, com dados, com formulário aberto e no modo escuro |
| Formulários | Depois de um erro de validação, todos os campos (inclusive listas de seleção) mantêm o que foi escolhido; antes, a frequência do hábito, a repetição do evento e a prioridade da tarefa voltavam ao padrão e eram gravadas erradas |
| Exportação de dados (LGPD) | Conta → "Baixar meus dados": JSON com os dados da conta, lido com RLS e sem service_role, nunca em cache; testado com duas contas |
| Sincronização e offline | Dados de outro aparelho aparecem ao voltar para o app; sem rede, a página "Sem conexão" aparece sem dados privados (testado) |

## Implementado, não testado

- Categorias padrão do banco real: na réplica elas não existem (o seed é
  desconhecido), então a escolha de categoria não foi exercitada com as
  categorias reais. Está coberta pelo passo B.6 do roteiro do banco real.

## Parcial

- **Banco real:** o app está adaptado e tipado com os tipos reais, mas não
  rodou contra ele. A réplica é mais permissiva (40 validações `private`
  ausentes).
- **Lembretes da agenda:** salvos, mas não entregues (a entrega usa workers
  com service_role, que não existem).
- **Loja de temas:** só a arquitetura, sem preços nem checkout (por decisão).

## Pendente

O que depende de você, em ordem: `docs/DECISOES_PENDENTES.md`. Detalhes
técnicos: `docs/PENDENCIAS.md`. Principais:

- teste de fumaça no banco real;
- Finanças (SQL das migrations 006/007 e decisão sobre o serviço de escrita);
- hospedagem;
- entrega de notificações;
- exceções em eventos repetidos;
- exclusão de conta pelo próprio usuário (a exportação já existe);
- termos e política definitivos.

## Para chegar ao tablet

1. Configurar a URL e a chave publicável do projeto real no `.env.local` e
   conferir com `npm run check:real-env`.
2. Executar `docs/ROTEIRO_TESTE_BANCO_REAL.md` com contas descartáveis.
3. Configurar a hospedagem e as Redirect URLs do Auth.
4. Instalar o PWA no tablet.
