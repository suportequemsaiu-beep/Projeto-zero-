# Sua Prancheta Digital

Aplicativo PWA infantil de organização e criatividade. Reúne agenda, tarefas, rotinas, conquistas, diário, caderno de desenho, páginas para colorir e uma coleção de 23 temas.

## Estado desta branch

Esta é a branch de preparação comercial: `commercial/login-pix-v1`.

- Produto: **Sua Prancheta Digital**.
- Preço planejado: **R$ 23,00**, pagamento único via Pix.
- Autenticação: Supabase Auth.
- Persistência do planner: local no navegador/aparelho, separada por identificador de conta.
- Pagamento: Mercado Pago Checkout Transparente pela Orders API, preparada para ambiente de teste; checkout permanece desligado.
- Produto no Supabase: `draft`; nenhuma venda ou cobrança deve ser criada nesta etapa.
- A branch é um Preview de validação. Não promover para produção nem mesclar em `main` sem revisão e autorização da responsável.

Consulte [o documento de escopo comercial e prontidão](docs/COMMERCIAL_MVP_V1.md) e o [guia da integração Mercado Pago Orders API](docs/MERCADOPAGO_ORDERS_API.md) para ver decisões, configuração e bloqueios antes da venda.

## Executar localmente

Requisitos: Node.js 20.19 ou superior e npm.

```bash
npm install
npm run dev
```

Para gerar e testar a versão de produção local:

```bash
npm run build
npm run preview
```

A autenticação requer as variáveis públicas do Supabase no ambiente Vite:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Não colocar Access Tokens, webhook secrets, service-role keys ou outras credenciais privadas em variáveis `VITE_*`, no repositório ou no navegador.

## Validação automática

O GitHub Actions executa:

1. Build do aplicativo web com `npm run build`.
2. Testes de regressão do checkout com `node --test`: rota, três CTAs, rewrite da Vercel e bloqueio do Pix por padrão.
3. Verificação de tipos das Edge Functions de pagamento com Deno.

Essas verificações não substituem os testes manuais de cadastro, recuperação de senha, uso em dispositivos reais e o teste ponta a ponta de pagamentos em sandbox.

## Documentação

- [Escopo comercial, estado técnico e checklist de prontidão](docs/COMMERCIAL_MVP_V1.md)
- [Guia da integração Mercado Pago Orders API](docs/MERCADOPAGO_ORDERS_API.md)
- [Histórico e reconciliação do banco de desenvolvimento](docs/source/DB_STATE_RECONCILIATION_2026-12-01.md)
- [Documentação histórica do Projeto Zero](docs/source/PROJECT_MASTER_V1.md)

O nome interno do repositório e do projeto Supabase pode continuar como **Projeto Zero**. O nome apresentado ao público nesta branch é **Sua Prancheta Digital**.

## Segurança e custos

- Manter Supabase e Vercel nos planos atuais; não ativar upgrades ou recursos pagos.
- Usar somente credenciais de sandbox durante a validação.
- Não publicar o produto, habilitar checkout ou configurar chaves de produção antes da revisão com a responsável.
- Nunca incluir dados pessoais de crianças ou credenciais em issues, commits, logs ou screenshots.
