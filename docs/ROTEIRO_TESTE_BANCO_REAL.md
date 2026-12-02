# Roteiro: primeiro teste no Supabase real (conta descartável)

Objetivo: confirmar que o app funciona contra o banco real do Projeto Zero
(`wgqndgogxmkfnfifmxdh`). Isso importa porque o banco real tem 40 validações
internas cujo código a réplica local não tem
(`docs/REAL_SCHEMA_COMPARISON.md` §4).

**Enquanto este roteiro não for concluído sem falhas, a beta não está
pronta.**

## Regras

- Projeto: **somente** `wgqndgogxmkfnfifmxdh`. Nunca `shpufysgcwffdnavpxwq`
  (Quem Saiu).
- **Nenhuma** alteração de schema, migration ou SQL de escrita. As consultas
  deste roteiro são só `select`.
- Conta de teste **descartável**, criada só para isto. **Não use sua conta
  pessoal.** Use um e-mail novo que você controle, por exemplo um alias criado
  só para o teste. Use uma senha que não seja usada em nenhum outro lugar.
- Para o teste de isolamento (parte G), crie uma **segunda** conta
  descartável.
- No `.env.local` vão apenas a URL e a chave **publicável**. Nada de
  `service_role`, `sb_secret_` ou outra chave secreta. O `.env.local` é
  ignorado pelo git.

## 0. Preparação (feita por você, no painel e na sua máquina)

1. **Chave publicável:** Supabase → projeto `wgqndgogxmkfnfifmxdh` →
   Project Settings → API Keys → copie a chave **publishable**
   (`sb_publishable_…`). Se o projeto só tiver a chave legada, use a `anon`.
2. **Onde pôr a chave.** Escolha **um** destes caminhos:
   - **Sessão na nuvem (Claude Code):** no painel do ambiente "Projeto-zero-"
     (menu do ambiente na barra de título → Edit → Environment variables),
     adicione `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com a chave publicável.
     Ela vale a partir da próxima sessão ou retomada. Variáveis do ambiente
     têm precedência sobre o `.env.local`.
   - **Sua máquina:** um **`.env.local`** na raiz do projeto, copiado de
     `.env.example`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://wgqndgogxmkfnfifmxdh.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<chave publicável>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
3. **Conferência automática** (não mostra nenhum valor; faz só uma leitura
   das configurações do Auth):
   ```
   npm run check:real-env
   ```
   Siga em frente só quando aparecer "Configuração pronta para o teste no
   banco real". A saída também diz se o cadastro está ativo e se a
   confirmação de e-mail é exigida.
4. **Auth → URL Configuration** do projeto:
   - Site URL: `http://localhost:3000` durante o teste local.
   - Redirect URLs: `http://localhost:3000/auth/callback` e
     `http://localhost:3000/auth/confirm`.

   Isto é configuração do Auth, não mexe no schema.
5. **Cadastro:** se o cadastro por e-mail estiver desativado, crie as contas
   descartáveis em Authentication → Users → *Add user* (marcando *Auto
   Confirm*) e pule o passo A.1.
6. Rode o app: `npm run build && npm start` (ou `npm run dev`) e abra
   `http://localhost:3000`.

Anote o resultado de cada passo na tabela do fim (✅ / ❌ + mensagem).

## A. Cadastro e autenticação

| # | Ação | Esperado |
| --- | --- | --- |
| A.1 | `/cadastro`: nome "Teste Beta", e-mail descartável, senha | Mensagem pedindo para confirmar o e-mail |
| A.2 | Abrir o link do e-mail de confirmação | Entra no app em `/inicio` com "Teste" na saudação |
| A.3 | `/conta` → Sair deste aparelho; entrar de novo em `/entrar` | Volta ao `/inicio` |
| A.4 | `/entrar` com senha errada | "E-mail ou senha incorretos" (sem detalhes técnicos) |
| A.5 | `/recuperar-senha` → link do e-mail → nova senha | Entra com a nova senha |
| A.6 | `/conta`: a semana começa em **Segunda-feira** | É o padrão do banco (`week_starts_on = 1`) |

## B. Tarefas (`/tarefas`)

| # | Ação | Esperado |
| --- | --- | --- |
| B.1 | Nova tarefa "Teste tarefa", prioridade Alta, prazo hoje, 2 subtarefas | "Tarefa criada."; aparece em Hoje com 0/2 |
| B.2 | Abrir, mudar o título, marcar uma subtarefa, Estado = Em andamento | "Tarefa atualizada."; 1/2 |
| B.3 | Concluir pela caixa de seleção; ver em "Concluídas" | "Tarefa concluída." |
| B.4 | Reabrir, depois "Mover para a lixeira" | Some da lista; aparece em "Lixeira" |
| B.5 | Na lixeira: Restaurar; mover de novo; Excluir definitivamente | "Tarefa restaurada." e "Tarefa excluída definitivamente." |
| B.6 | Se a conta tiver categorias padrão: criar tarefa com categoria | Salva sem erro (o gatilho confere o escopo da categoria) |

## C. Hábitos (`/habitos`)

| # | Ação | Esperado |
| --- | --- | --- |
| C.1 | Novo hábito "Teste hábito", Todos os dias | "Hábito criado."; semana exibida de segunda a domingo |
| C.2 | Marcar hoje; recarregar | Continua marcado; sequência 1 |
| C.3 | Desmarcar hoje e marcar de novo | Sem erro (o registro anterior é anulado e um novo é criado) |
| C.4 | Hábito de quantidade "Água", 8 copos; registrar 5 e depois 8 | Parcial, depois feito |
| C.5 | Editar "Teste hábito" para Dias específicos (seg, qua, sex) | "Hábito atualizado." (cria uma nova versão da programação) |
| C.6 | Pausar → Retomar → Arquivar → Restaurar → Excluir | Uma mensagem para cada ação; nenhum erro |
| C.7 | `/conta` → a semana começa em Domingo; voltar a `/habitos` | A semana passa a começar no domingo; volte para Segunda |

## D. Metas (`/metas`)

| # | Ação | Esperado |
| --- | --- | --- |
| D.1 | Meta por etapas com 3 etapas; marcar 1 | 33% |
| D.2 | Adicionar e remover uma etapa | Percentual recalculado |
| D.3 | Meta por valor: alvo 100, unidade km; Registrar avanço 12,5 | "12,5 de 100 km", 12% |
| D.4 | Corrigir para baixo 50 | Recusado: o progresso não pode ficar negativo |
| D.5 | Corrigir para baixo 2,5 | "10 de 100 km" |
| D.6 | Pausar → Retomar → Marcar como concluída | Aparece em Concluídas com 100% |
| D.7 | Meta "Só concluir": Arquivar → Restaurar → Excluir | Sem erro |

## E. Anotações (`/anotacoes`)

| # | Ação | Esperado |
| --- | --- | --- |
| E.1 | Pastas → criar "Teste"; criar "Teste" de novo | A segunda tentativa é recusada: "Já existe uma pasta com esse nome." |
| E.2 | Nova anotação com título, 3 linhas, pasta Teste, etiquetas "a, b" | "Anotação criada." |
| E.3 | Editar e salvar com Ctrl+S; recarregar | Conteúdo e etiquetas mantidos |
| E.4 | Favoritar; ver em "Favoritas" | Aparece |
| E.5 | Abrir a mesma anotação em duas abas; salvar na 1ª e depois na 2ª | A 2ª avisa "alterada em outro aparelho" e não sobrescreve |
| E.6 | Mover para a lixeira → abrir pela Lixeira | Aviso com a data limite de recuperação |
| E.7 | Restaurar; mover de novo; Excluir definitivamente | Sem erro |
| E.8 | Excluir a pasta "Teste" | As anotações ficam sem pasta |

## F. Agenda (`/agenda`)

| # | Ação | Esperado |
| --- | --- | --- |
| F.1 | Evento com horário hoje 14:00–15:00, local, lembrete 30 min | "Evento criado." |
| F.2 | Evento de dia inteiro, repetindo semanalmente, com data final | Aparece nas semanas seguintes até a data final |
| F.3 | Mês: cabeçalho começa em "seg"; Semana: "Semana de <segunda>" | Conferido |
| F.4 | Editar o evento F.1 para 10:00–11:00 | "Evento atualizado." |
| F.5 | Excluir os dois eventos | "Evento excluído."; somem da agenda |
| F.6 | `/financas` | Página "Em preparação", sem formulários |

## G. Isolamento (com a segunda conta descartável)

| # | Ação | Esperado |
| --- | --- | --- |
| G.1 | Com a conta 1, criar uma tarefa, uma anotação e um evento "Privado 1" | Criados |
| G.2 | Em outra janela anônima, entrar com a conta 2 | Painel vazio |
| G.3 | Conta 2: `/tarefas`, `/anotacoes`, `/agenda`, `/habitos`, `/metas` | Nada da conta 1 aparece |
| G.4 | Conta 2: abrir a URL de uma anotação da conta 1 (`/anotacoes/<id>`) | Não encontrada |
| G.5 | Conta 1: `/conta` → "Baixar meus dados"; abrir o arquivo | Tem "Privado 1"; nada da conta 2. Anote quais tabelas aparecem como "indisponivel" |

## H. Conferência no banco (somente leitura, SQL Editor)

Troque `<email-de-teste>` pelo e-mail da conta descartável. **Só `select`.**

```sql
-- 1) id da conta de teste (copie para os próximos passos)
select id, email, email_confirmed_at from auth.users where email = '<email-de-teste>';

-- 2) Perfil, preferências e categorias criados automaticamente no cadastro
select (select count(*) from public.profiles where id = '<id>') as profiles,
       (select week_starts_on from public.user_preferences where user_id = '<id>') as week_starts_on,
       (select count(*) from public.planner_categories where user_id = '<id>') as categorias_planner;

-- 3) O que o teste deixou (exclusões lógicas aparecem com deleted_at)
select 'tasks' t, count(*) total, count(deleted_at) excluidas from public.tasks where user_id = '<id>'
union all select 'habits', count(*), count(deleted_at) from public.habits where user_id = '<id>'
union all select 'goals', count(*), count(deleted_at) from public.goals where user_id = '<id>'
union all select 'notes', count(*), count(deleted_at) from public.notes where user_id = '<id>'
union all select 'calendar_events', count(*), count(deleted_at) from public.calendar_events where user_id = '<id>';

-- 4) Histórico de versões de nota (preenchido por gatilho interno)
select count(*) from public.note_revisions where user_id = '<id>';
```

Anote os números. As consultas 2 e 4 mostram o que a réplica local não
reproduz: as categorias padrão e o histórico de versões de nota.

## I. Limpeza

1. Authentication → Users → excluir as contas descartáveis.
2. Repetir a consulta H.3 com o `<id>`: tudo deve voltar 0 (as chaves para
   `auth.users` são `ON DELETE CASCADE`).
3. Se a exclusão falhar, **não force**. Anote a mensagem exata e me envie.

## Resultado

| Parte | Resultado (✅/❌) | Mensagem de erro exata, se houver |
| --- | --- | --- |
| 0 Preparação | | |
| A Autenticação | | |
| B Tarefas | | |
| C Hábitos | | |
| D Metas | | |
| E Anotações | | |
| F Agenda | | |
| G Isolamento | | |
| H Conferência | | |
| I Limpeza | | |

Qualquer ❌ deve ser enviado com o passo e a mensagem. O erro será corrigido
no app, nunca contornando o banco.
