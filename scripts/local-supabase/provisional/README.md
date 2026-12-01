# Schema PROVISÓRIO — somente para testes locais

> **Não aplicar no Supabase real.** Este diretório NÃO é uma migration do
> Projeto Zero.

O schema real do projeto `wgqndgogxmkfnfifmxdh` (migrations 001–009, 67
tabelas) não estava acessível nesta sessão: o conector Supabase do projeto
recusou o login e os arquivos SQL não estão no repositório.

Para não parar o desenvolvimento, os módulos do app foram construídos com uma
camada de repositório (`src/features/*/repo.ts`) e testados contra este schema
provisório, que roda apenas na réplica local (`scripts/local-supabase`).

Quando o schema real estiver disponível:

1. Copiar as migrations 001–009 reais para `supabase/migrations/` (somente
   como referência local; o banco real já as tem aplicadas).
2. Reescrever os `repo.ts` para as tabelas/RPCs reais (incluindo as RPCs de
   notas com versão e o registro de sincronização, se exigido).
3. Rodar novamente toda a suíte E2E contra a réplica local com o schema real.
4. Apagar este diretório.

O `start.sh` só aplica este arquivo quando `supabase/migrations/` está vazio.
