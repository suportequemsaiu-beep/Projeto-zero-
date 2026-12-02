# Projeto Zero

Aplicação PWA de organização pessoal e controle financeiro (Next.js + React + TypeScript + Supabase).

## Comece por aqui

- **[Estado da versão beta](docs/STATUS_BETA.md)** — o que está pronto, testado, parcial e pendente.
- **[Configuração, testes e implantação](docs/SETUP.md)** — variáveis, Supabase Auth, réplica local, deploy.
- **[Pendências e decisões em aberto](docs/PENDENCIAS.md)** — bloqueios de acesso e decisões de produto.

```bash
npm ci && cp .env.example .env.local   # preencher a chave publicável
npm run dev                             # desenvolvimento
npm run check                           # tipos + lint + testes unitários
```

> O app segue o schema real do Supabase e é testado contra uma réplica local gerada do snapshot; ver `docs/REAL_SCHEMA_COMPARISON.md`.

## Documentação de referência

Consulte primeiro o relatório mais recente de estado técnico e, em seguida, os documentos de produto:

1. [Reconciliação do banco de dados — 1º de dezembro de 2026](docs/source/DB_STATE_RECONCILIATION_2026-12-01.md)
2. [Documento Mestre v1.0 — exportação textual](docs/source/PROJECT_MASTER_V1.md)
3. [Dicionário Técnico v0.7](docs/source/TECHNICAL_DICTIONARY_V0_7.md)
4. [Revisão Integrada v0.7](docs/source/INTEGRATED_REVIEW_V0_7.md)
5. [Checklist de Revisão v0.7](docs/source/REVIEW_CHECKLIST_V0_7.md)
6. [Decisões Pendentes v0.6](docs/source/PENDING_DECISIONS_V0_6.md)
7. [Prontidão para beta e anúncios — 1º de dezembro de 2026](docs/source/LAUNCH_READINESS_2026-12-01.md)

O relatório de 1º de dezembro registra uma verificação posterior no Supabase. Declarações nos documentos v0.7 sobre migrations ainda não executadas descrevem o estado histórico daquela revisão.

## Escopo e separação de projetos

- **Projeto Zero** é o produto principal.
- **01** é um módulo interno do Projeto Zero.
- **Quem Saiu / suportequemsaiu** é um projeto independente e não pertence a este repositório.
- **Curadoria ML** também é independente e está fora do escopo.

## Atenção sobre o banco de dados

O banco de desenvolvimento correto é o projeto Supabase com ref `wgqndgogxmkfnfifmxdh`. O conjunto separado de migrations 001–009 foi comparado com o histórico do banco e corresponde exatamente aos arquivos registrados. As migrations 001–008 do pacote Banco de Dados v0.7 são equivalentes em conteúdo SQL executável após normalização de comentários e espaços; a migration 009 é um ajuste posterior.

Consulte o relatório de reconciliação antes de qualquer trabalho de banco. Não reescrever migrations já aplicadas: correções futuras devem ser novas migrations. Nenhuma credencial, arquivo `.env` ou chave privada deve ser versionada neste repositório.
