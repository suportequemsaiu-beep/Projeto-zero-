# Réplica local do schema real

Fonte: `docs/source/REAL_DATABASE_SCHEMA_SNAPSHOT_2026-12-01.json` (leitura somente
leitura do projeto `wgqndgogxmkfnfifmxdh`). **Nada aqui é aplicado no Supabase real.**

| Arquivo | Conteúdo |
| --- | --- |
| `build-schema.mjs` | Gera `schema.generated.sql` a partir do snapshot (tabelas, colunas, restrições, índices, RLS/políticas, 9 funções públicas e 89 gatilhos, tudo verbatim). |
| `private-reconstructed.sql` | Corpos **reconstruídos** de 5 funções `private` (inferidas) — o snapshot não traz o schema `private`. |
| `grants-reconstructed.sql` | Privilégios reconstruídos (o snapshot não traz GRANTs) a partir do relatório de reconciliação. |
| `verify-replica.mjs` | Compara a réplica com o snapshot, objeto por objeto. Deve terminar em “réplica idêntica”. |

`scripts/local-supabase/start.sh --reset` gera e aplica tudo. Limitações: ver
`docs/REAL_SCHEMA_COMPARISON.md` §4 (40 funções `private` são stubs neutros, sem as
validações reais).
