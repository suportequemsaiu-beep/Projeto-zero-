# Projeto Zero — Revisão integrada v0.7

## Escopo

Revisão das migrations 001–008 e dos testes auxiliares incluídos no pacote v0.7. A migration 008 introduz notificações, filas de trabalho, deliveries e sincronização incremental/offline.

## Resultado estrutural

A checagem lexical/estrutural `python tools/static_audit.py` identificou:

- 8 arquivos de migration;
- 67 tabelas no conjunto;
- RLS detectável em 67/67 tabelas;
- 16 funções `SECURITY DEFINER` detectadas;
- blocos `BEGIN`/`COMMIT` presentes em todas as migrations;
- delimitadores dollar-quoted e parênteses balanceados após remoção lexical de comentários e literais;
- nenhuma duplicidade detectada nos nomes de tabelas.

O `tests/001_schema_preflight.sql` também contém a lista de 67 tabelas e verifica RLS, privilégios de leitura/escrita, funções RPC, a política de segurança de notas, o trigger de entitlements e a ação composta de exclusão de dispositivos no change log. O `tests/003_notifications_sync_flow.sql` cobre uma sequência de teste com dois usuários: notificação, subscription push com bytes fictícios, job, delivery, tentativa, receipt idempotente, change log, cursor, isolamento entre contas e exclusão de dispositivo sem perder tombstones.

## Integração da Migration 008

- As preferências por tipo são provisionadas para perfis novos e já existentes.
- A caixa de entrada in-app é separada da fila de entrega externa.
- Push endpoint e chaves ficam em campos de ciphertext; a cifragem/KMS deve acontecer no servidor antes de persistir.
- Jobs e deliveries usam `SKIP LOCKED`, leases e lock tokens.
- O claim de delivery cria um registro de tentativa `started`; o finish atualiza esse registro e não cria uma segunda linha para a mesma tentativa. Subscriptions vencidas são marcadas `expired`; entregas registram timestamps de sucesso/falha e desativam automaticamente endpoints 404/410.
- Leases expirados fecham tentativas abandonadas como falha transitória antes de um novo claim.
- A sincronização registra metadata e tombstones; entidades completas são recuperadas por APIs sujeitas a RLS.
- Os cursores são específicos por dispositivo/escopo e avançam somente após o cliente persistir as mudanças recebidas.
- Antes de excluir dispositivo, um trigger `SECURITY DEFINER` limpa `source_device_id` e `client_operation_id` juntos no change log; a FK `NO ACTION` valida a relação após essa limpeza, preservando tombstones e a constraint de par opcional.

## Limitações que impedem aprovação de produção

1. As migrations 001–008 não foram executadas em um PostgreSQL/Supabase real nesta sessão. Não houve `psql`, servidor PostgreSQL nem Docker disponível.
2. O auditor é lexical/estrutural; não é parser PostgreSQL e não valida PL/pgSQL em runtime.
3. Scheduler, workers HTTP, adapters de push/email, KMS e endpoints de registro/revogação de push ainda precisam ser implementados.
4. Preferências de canal, quiet hours, fuso e estado atual de cada lembrete precisam ser revalidados pelo worker imediatamente antes de enviar.
5. A aplicação precisa registrar `sync_change_log` na mesma transação de cada mutação de domínio; sem isso, alterações não aparecem no pull incremental.
6. A gravação da mutation receipt, a mutação da entidade, o change log e o resultado final devem ocorrer atomicamente.
7. Retenção do histórico, full resync, recuperação de receipts `processing`, backup/restauração e exclusão/anonimização ainda exigem definição e testes.

## Próximos passos técnicos

1. Criar projeto Supabase de desenvolvimento PostgreSQL 15+ e aplicar migrations 001–008 na ordem.
2. Rodar `tests/001_schema_preflight.sql`, `tests/002_notes_rpc_flow.sql` e `tests/003_notifications_sync_flow.sql`.
3. Testar dois workers concorrentes, lease expirado, token antigo, retry, esgotamento de tentativas e idempotência em condições concorrentes.
4. Testar sincronização em dois dispositivos, cursor por escopo, tombstones, dispositivo revogado e recuperação de cliente offline por longo período.
5. Só então preparar a implementação dos workers/endpoints e fazer revisão de segurança independente.

**Conclusão:** a estrutura estática está organizada para iniciar validação em ambiente Supabase de desenvolvimento. Não está executada, certificada nem aprovada para produção.