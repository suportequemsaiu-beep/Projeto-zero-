#!/usr/bin/env bash
set -uo pipefail
DIR="${PZ_LOCAL_DIR:-/tmp/pz-local-supabase}"
PGBIN="${PGBIN:-/usr/lib/postgresql/16/bin}"
docker rm -f pz-gotrue pz-postgrest pz-mailpit >/dev/null 2>&1
[[ -f "$DIR/gateway.pid" ]] && kill "$(cat "$DIR/gateway.pid")" 2>/dev/null && rm -f "$DIR/gateway.pid"
[[ -d "$DIR/pgdata" ]] && su postgres -s /bin/bash -c "$PGBIN/pg_ctl -D $DIR/pgdata stop -m fast" >/dev/null 2>&1
echo "Supabase local parado."
