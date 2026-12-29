#!/usr/bin/env bash
# Arranca um Postgres local, aplica shims + migrações + seed e corre os testes de RLS.
# Uso: scripts/db-local.sh [start|reset|test|stop]   (requer postgresql-16 instalado)
set -euo pipefail
PGBIN=${PGBIN:-/usr/lib/postgresql/16/bin}
PGDATA=${PGDATA:-/tmp/jcb-pg}
PORT=${PGPORT_LOCAL:-5433}
DB=jcb
export PGPASSWORD=postgres
psqlx() { "$PGBIN/psql" -h 127.0.0.1 -p "$PORT" -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
start() {
  if [ ! -f "$PGDATA/PG_VERSION" ]; then
    "$PGBIN/initdb" -D "$PGDATA" -U postgres --auth=trust >/dev/null
    echo "listen_addresses='127.0.0.1'" >> "$PGDATA/postgresql.conf"
  fi
  "$PGBIN/pg_ctl" -D "$PGDATA" -o "-p $PORT" -l "$PGDATA/log" start >/dev/null || true
  sleep 1
}
reset() {
  psqlx -d postgres -c "drop database if exists $DB" -c "create database $DB"
  psqlx -d $DB -f supabase/test/00-shims-local.sql
  for f in supabase/migrations/*.sql; do
    echo "→ $f"
    # pg_cron/pg_net não existem fora do Supabase: ignorar essas duas linhas em local
    sed -E '/create extension if not exists (pg_cron|pg_net);/d' "$f" | psqlx -d $DB
  done
  psqlx -d $DB -f supabase/seed/seed.sql
  echo "Base '$DB' pronta em 127.0.0.1:$PORT"
}
test() { psqlx -d $DB -f supabase/test/rls.test.sql; }
stop() { "$PGBIN/pg_ctl" -D "$PGDATA" stop >/dev/null; }
case "${1:-start}" in start) start;; reset) start; reset;; test) start; test;; stop) stop;; *) echo "uso: $0 start|reset|test|stop"; exit 1;; esac
