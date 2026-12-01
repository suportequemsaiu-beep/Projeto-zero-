#!/usr/bin/env bash
# Sobe um Supabase LOCAL mínimo (supabase/postgres 17 + GoTrue + PostgREST + Mailpit)
# para testes automatizados. Nada aqui toca no projeto Supabase real.
#
# Uso: scripts/local-supabase/start.sh        (dados em $PZ_LOCAL_DIR)
#      scripts/local-supabase/start.sh --reset (apaga e recria o banco)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
DIR="${PZ_LOCAL_DIR:-/tmp/pz-local-supabase}"
PGPORT=54322
ENVFILE="$DIR/keys.env"

if [[ "${1:-}" == "--reset" ]]; then
  "$HERE/stop.sh" || true
  rm -rf "$DIR"
fi
mkdir -p "$DIR"
chmod 777 "$DIR"

[[ -f "$ENVFILE" ]] || node "$HERE/keys.mjs" > "$ENVFILE"
# shellcheck disable=SC1090
source "$ENVFILE"

PGPASS=local-postgres
DBURL="postgresql://postgres:$PGPASS@127.0.0.1:$PGPORT/postgres"
# Mesma imagem oficial usada pelo Supabase (Postgres 17, papéis e extensões).
if ! docker ps --format '{{.Names}}' | grep -qx pz-db; then
  docker rm -f pz-db >/dev/null 2>&1 || true
  docker run -d --name pz-db --network host -e POSTGRES_PASSWORD=$PGPASS \
    supabase/postgres:17.12.0.006 -c port=$PGPORT >/dev/null
fi
for i in $(seq 1 90); do psql "$DBURL" -tAc "select 1" >/dev/null 2>&1 && break; sleep 2; done
psql "$DBURL" -tAc "select 1" >/dev/null

docker rm -f pz-gotrue pz-postgrest pz-mailpit >/dev/null 2>&1 || true
docker run -d --name pz-mailpit --network host axllent/mailpit:v1.31.3 >/dev/null
docker run -d --name pz-gotrue --network host \
  -e GOTRUE_API_HOST=127.0.0.1 -e PORT=9999 \
  -e API_EXTERNAL_URL=http://127.0.0.1:54321/auth/v1 \
  -e GOTRUE_DB_DRIVER=postgres \
  -e "GOTRUE_DB_DATABASE_URL=postgres://supabase_auth_admin:$PGPASS@127.0.0.1:$PGPORT/postgres?search_path=auth" \
  -e GOTRUE_SITE_URL=http://localhost:3000 \
  -e "GOTRUE_URI_ALLOW_LIST=http://localhost:3000/**,http://127.0.0.1:3000/**" \
  -e GOTRUE_JWT_SECRET="$LOCAL_JWT_SECRET" -e GOTRUE_JWT_EXP=3600 -e GOTRUE_JWT_AUD=authenticated \
  -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated -e GOTRUE_JWT_ADMIN_ROLES=service_role \
  -e GOTRUE_DISABLE_SIGNUP=false -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true \
  -e GOTRUE_MAILER_AUTOCONFIRM=false -e GOTRUE_PASSWORD_MIN_LENGTH=8 \
  -e GOTRUE_SMTP_HOST=127.0.0.1 -e GOTRUE_SMTP_PORT=1025 -e GOTRUE_SMTP_ADMIN_EMAIL=nao-responda@projetozero.local \
  -e GOTRUE_SMTP_SENDER_NAME="Projeto Zero" \
  -e GOTRUE_MAILER_URLPATHS_CONFIRMATION=/auth/v1/verify -e GOTRUE_MAILER_URLPATHS_RECOVERY=/auth/v1/verify \
  -e GOTRUE_RATE_LIMIT_EMAIL_SENT=1000 \
  supabase/gotrue:v2.199.0 >/dev/null
docker run -d --name pz-postgrest --network host \
  -e "PGRST_DB_URI=postgres://authenticator:$PGPASS@127.0.0.1:$PGPORT/postgres" \
  -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET="$LOCAL_JWT_SECRET" \
  -e PGRST_SERVER_PORT=54330 -e PGRST_DB_USE_LEGACY_GUCS=false \
  postgrest/postgrest:v16.6 >/dev/null

if [[ ! -f "$DIR/gateway.pid" ]] || ! kill -0 "$(cat "$DIR/gateway.pid")" 2>/dev/null; then
  nohup node "$HERE/gateway.mjs" > "$DIR/gateway.log" 2>&1 &
  echo $! > "$DIR/gateway.pid"
fi

for i in $(seq 1 60); do
  curl -fsS http://127.0.0.1:54321/auth/v1/health >/dev/null 2>&1 && break
  sleep 1
done
curl -fsS http://127.0.0.1:54321/auth/v1/health >/dev/null || { docker logs pz-gotrue | tail -20; exit 1; }

# Migrations locais (cópia do schema real, quando disponível) — ver README.
if compgen -G "$ROOT/supabase/migrations/*.sql" >/dev/null; then
  for f in "$ROOT"/supabase/migrations/*.sql; do
    name="$(basename "$f")"
    psql "$DBURL" -tAc "create table if not exists public._local_applied(name text primary key)" -q
    if [[ -z "$(psql "$DBURL" -tAc "select 1 from public._local_applied where name='$name'")" ]]; then
      psql "$DBURL" -v ON_ERROR_STOP=1 -q -f "$f"
      psql "$DBURL" -q -c "insert into public._local_applied values ('$name')"
      echo "aplicada localmente: $name"
    fi
  done
  docker restart pz-postgrest >/dev/null
fi

# Sem migrations reais disponíveis: aplica o schema PROVISÓRIO local (ver
# scripts/local-supabase/provisional/README.md). Nunca vai para o banco real.
if ! compgen -G "$ROOT/supabase/migrations/*.sql" >/dev/null && [[ "${PZ_PROVISIONAL:-1}" == "1" ]]; then
  if [[ -z "$(psql "$DBURL" -tAc "select 1 from pg_tables where schemaname='public' and tablename='tasks'")" ]]; then
    psql "$DBURL" -v ON_ERROR_STOP=1 -q -f "$HERE/provisional/schema.sql"
    docker restart pz-postgrest >/dev/null
    echo "schema PROVISÓRIO aplicado (somente local)"
  fi
fi

cat > "$ROOT/.env.test.local" <<ENV
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$LOCAL_ANON_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
LOCAL_SERVICE_ROLE_KEY=$LOCAL_SERVICE_ROLE_KEY
LOCAL_DB_URL=$DBURL
MAILPIT_URL=http://127.0.0.1:8025
ENV
echo "Supabase local pronto em http://127.0.0.1:54321 (variáveis em .env.test.local)"
