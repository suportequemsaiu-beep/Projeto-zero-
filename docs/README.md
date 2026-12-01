# Projeto Zero — documentação

Esta pasta reúne documentos de produto, decisões e revisões técnicas usados como referência para o desenvolvimento.

## Regras de escopo

- Projeto Zero é o produto principal.
- O módulo 01 pertence ao escopo do Projeto Zero.
- `suportequemsaiu` é um projeto independente e não faz parte deste repositório.
- Curadoria ML também é independente e fica fora do escopo.

## Como usar os documentos

Leia o Documento Mestre primeiro. Em seguida, consulte o dicionário técnico, a revisão integrada e o checklist. Decisões marcadas como pendentes não devem ser tratadas como aprovadas.

## Cautela com SQL

Existem pacotes SQL distintos na documentação de origem: o pacote Banco de Dados v0.7 e um ZIP separado de migrations 001–009. Eles não devem ser combinados nem aplicados antes de uma comparação integral e da confirmação da versão canônica.

Não aplicar migrations, alterar Supabase, criar dados ou modificar produção sem autorização explícita.
