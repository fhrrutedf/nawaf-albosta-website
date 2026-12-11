#!/usr/bin/env bash
# Requires pg and @embedded-postgres/linux-x64 installed in an isolated directory
# (e.g. /tmp/manasa-backend-deps), not on the deployed site.
set -euo pipefail
pkg=${1:-/tmp/manasa-backend-deps}
bin=$pkg/node_modules/@embedded-postgres/linux-x64/native/bin
root=$(mktemp -d /tmp/manasa-pg-XXXXXXXX)
mkdir "$root/socket"
lnk="$pkg/node_modules/@embedded-postgres/linux-x64"
# Loopback only, fresh disposable password, private data dir, no Supabase.
export LD_LIBRARY_PATH="$lnk/native/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
finish() {
  if [[ -s "$root/data/postmaster.pid" ]]; then "$bin/pg_ctl" -D "$root/data" stop -m immediate >/dev/null || true; fi
  rm -rf "$root"
}
trap finish EXIT
password=$(node -p "require('node:crypto').randomBytes(32).toString('hex')")
port=$(node -p "49152 + require('node:crypto').randomInt(16384)")
printf '%s\n' "$password" > "$root/pw"
"$bin/initdb" -D "$root/data" -A scram-sha-256 --pwfile="$root/pw" -U fixture_owner --encoding=UTF8 --no-locale >/dev/null
rm -f "$root/pw"
"$bin/pg_ctl" -D "$root/data" -l "$root/postgres.log" -o "-h 127.0.0.1 -k '' -p $port" -w start >/dev/null || { cat "$root/postgres.log"; exit 1; }
NODE_PATH="$pkg/node_modules" WORKSHOP_TEST_PG_LOCAL_PORT="$port" WORKSHOP_TEST_PG_LOCAL_PASSWORD="$password" node --test "$(dirname "$0")/workshop-intake-local.test.cjs"
