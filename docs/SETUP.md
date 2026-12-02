# Projeto Zero — configuração, testes e implantação

> Nunca coloque segredos em arquivos versionados. O app web usa **somente** a
> URL do Supabase e a chave **publicável** (anon/publishable). A chave
> `service_role` não é usada pelo app e não deve existir em variáveis
> `NEXT_PUBLIC_*`.

## 1. Requisitos

- Node.js 22+ e npm.
- Para testes E2E locais: Docker (réplica local do Supabase).

```bash
npm ci
cp .env.example .env.local   # preencher a chave publicável
npm run dev                  # http://localhost:3000
```

## 2. Variáveis de ambiente

| Variável | Onde obter | Observação |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | `https://wgqndgogxmkfnfifmxdh.supabase.co` (Projeto Zero - Desenvolvimento) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → *publishable* (ou `anon`) | Pública por natureza; a proteção vem da RLS |
| `NEXT_PUBLIC_SITE_URL` | URL onde o app roda | Usada nos links de e-mail (confirmação e recuperação de senha) |

Sem as variáveis, o app abre a página “Configuração pendente” em vez de falhar.
Ele também se recusa a usar outro projeto, uma chave secreta (`sb_secret_…` /
`service_role`) ou uma chave de outro projeto: nesses casos mostra a mesma
página e registra o motivo no log do servidor, sem o valor.

Para conferir a configuração sem exibir nenhuma chave:

```bash
npm run check:real-env   # lê .env.local; faz só uma leitura de /auth/v1/settings
```

**Nunca** use o projeto Supabase `shpufysgcwffdnavpxwq` (Quem Saiu): é outro produto.

## 3. Supabase Auth (painel do projeto `wgqndgogxmkfnfifmxdh`)

Authentication → URL Configuration:

- **Site URL:** a URL pública do app (ex.: `https://beta.seudominio.com.br`).
- **Redirect URLs** (adicionar todas as que forem usadas):
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/auth/confirm`
  - `https://<url-do-app>/auth/callback`
  - `https://<url-do-app>/auth/confirm`

Os e-mails de confirmação e de recuperação levam para `/auth/callback`
(troca de código PKCE) ou `/auth/confirm` (token hash). Se os templates de
e-mail forem personalizados para usar `token_hash`, apontar para
`{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/inicio`.

Para um beta privado, recomenda-se desativar o cadastro aberto
(Authentication → Providers → Email → *Allow new users to sign up*) e
convidar as contas manualmente — decisão do responsável pelo projeto.

## 4. Banco de dados

- O schema real (projeto `wgqndgogxmkfnfifmxdh`) está descrito em
  `docs/source/REAL_DATABASE_SCHEMA_SNAPSHOT_2026-12-01.json` e tipado em
  `src/lib/supabase/database.types.ts`.
- A réplica local é gerada a partir desse snapshot
  (`scripts/local-supabase/real/`) e verificada objeto por objeto.
- Limites da réplica e comparação com o app:
  `docs/REAL_SCHEMA_COMPARISON.md`.
- **Nunca** aplique os SQL de `scripts/local-supabase/real/` no Supabase
  real. Eles existem só para a réplica local, e o banco real já tem esse
  schema.

## 5. Réplica local e testes

```bash
# Docker precisa estar rodando.
scripts/local-supabase/start.sh          # sobe Postgres 17 (imagem oficial Supabase), GoTrue, PostgREST, Mailpit
                                          # e gera .env.test.local (ignorado pelo git)
npm run typecheck && npm run lint
npm test                                  # testes unitários (Vitest)
set -a && source .env.test.local && set +a
npx next build
npm run test:e2e                          # build com o Supabase LOCAL + Playwright (celular, tablet, desktop)
```

O `npm run test:e2e` faz o build com as variáveis de `.env.test.local`
(`npm run build:test`), que têm precedência sobre o `.env.local`. O
Playwright **se recusa a rodar** contra um build que não tenha sido feito
assim. Isso evita que os testes, que criam e apagam contas, atinjam o banco
real quando o `.env.local` aponta para ele.

```bash
scripts/local-supabase/stop.sh            # derruba tudo (--keep-db mantém os dados)
```

- O Playwright **recusa** rodar se a URL do Supabase não for local.
- Os testes criam contas descartáveis na réplica local.
- Mailpit (e-mails de teste): http://localhost:8025.

## 6. Implantação (staging / beta privado)

Não houve acesso a provedor de hospedagem nesta etapa; nada foi implantado.
Passos sugeridos (ex.: Vercel, plano gratuito — contratação é decisão do
responsável):

1. Importar o repositório e escolher o branch.
2. Framework: Next.js (detectado). Build: `npm run build`. Node 22.
3. Variáveis de ambiente (Production e Preview): as três da seção 2.
4. Após o primeiro deploy, adicionar a URL nas Redirect URLs do Supabase
   (seção 3) e ajustar `NEXT_PUBLIC_SITE_URL`.
5. Abrir no tablet → menu do navegador → “Instalar app” / “Adicionar à tela
   inicial”.

Cabeçalhos de segurança (CSP, `frame-ancestors 'none'`, `nosniff`,
`Referrer-Policy`, `Permissions-Policy`) já vêm do `next.config.ts`.

## 7. PWA e privacidade no aparelho

- Instalável (manifest, ícones, `display: standalone`).
- O service worker guarda **apenas** arquivos estáticos públicos e a página
  `/offline`. Páginas e dados nunca são guardados em cache.
- Respostas autenticadas saem com `Cache-Control: private, no-store`.
- Sincronização entre aparelhos: o banco é a fonte da verdade; ao voltar para
  o app (aba visível, foco ou conexão restabelecida) os dados são recarregados.
- Sem rede, aparece a página “Sem conexão”. Uso offline de dados está fora do
  MVP.
