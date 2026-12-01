# Projeto Zero

Aplicação PWA de organização pessoal e controle financeiro.

## Documentação de referência

Consulte primeiro a pasta [docs/source](docs/source/):

1. [Documento Mestre v1.0 — exportação textual](docs/source/PROJECT_MASTER_V1.md)
2. [Dicionário Técnico v0.7](docs/source/TECHNICAL_DICTIONARY_V0_7.md)
3. [Revisão Integrada v0.7](docs/source/INTEGRATED_REVIEW_V0_7.md)
4. [Checklist de Revisão v0.7](docs/source/REVIEW_CHECKLIST_V0_7.md)
5. [Decisões Pendentes v0.6](docs/source/PENDING_DECISIONS_V0_6.md)

## Escopo e separação de projetos

- **Projeto Zero** é o produto principal.
- **01** é um módulo interno do Projeto Zero.
- **Quem Saiu / suportequemsaiu** é um projeto independente e não pertence a este repositório.
- **Curadoria ML** também é independente e está fora do escopo.

## Atenção sobre o banco de dados

A documentação de referência Banco de Dados v0.7 e o ZIP separado de migrations 001–009 são artefatos diferentes. Há diferenças em arquivos com o mesmo número e o ZIP separado inclui uma migration 009 que não aparece no pacote v0.7. Não combinar nem aplicar os dois conjuntos automaticamente.

Antes de qualquer alteração no Supabase, identificar o projeto correto, comparar os scripts com o banco atual e obter aprovação explícita. Nenhuma credencial, arquivo .env ou chave privada deve ser versionada neste repositório.
