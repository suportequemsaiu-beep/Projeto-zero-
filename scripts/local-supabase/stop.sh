#!/usr/bin/env bash
set -uo pipefail
DIR="${PZ_LOCAL_DIR:-/tmp/pz-local-supabase}"
docker rm -f pz-gotrue pz-postgrest pz-mailpit >/dev/null 2>&1
[[ "${1:-}" == "--keep-db" ]] || docker rm -f pz-db >/dev/null 2>&1
[[ -f "$DIR/gateway.pid" ]] && kill "$(cat "$DIR/gateway.pid")" 2>/dev/null && rm -f "$DIR/gateway.pid"
echo "Supabase local parado."
