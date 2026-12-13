#!/bin/bash
# Shared, unprivileged release checks. Install beside deploy.sh and rollback.sh.

release_root=/srv/smashpro/releases

managed_release() {
  local path="$1"
  [[ "$path" =~ ^/srv/smashpro/releases/[0-9a-f]{40}\.[A-Za-z0-9]{6}$ ]] &&
    [ -d "$path" ] && [ ! -L "$path" ] &&
    [ "$(readlink -f "$path")" = "$path" ]
}

prune_releases() {
  local active="$1" fallback="$2" name path count=0
  [ "$(readlink -f "$release_root")" = "$release_root" ] || return 1
  # Only direct directories following our mktemp naming convention are managed.
  while IFS= read -r -d '' name; do
    path="$release_root/$name"
    managed_release "$path" || continue
    count=$((count + 1))
    if [ "$path" != "$active" ] && [ "$path" != "$fallback" ] && [ "$count" -gt "$KEEP_RELEASES" ]; then
      printf 'Pruning old release: %s\n' "$path"
      rm -rf -- "$path"
    fi
  done < <(find "$release_root" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %f\0' | sort -z -nr | cut -z -d ' ' -f 2-)
}

valid_revision() {
  [[ "$1" =~ ^[0-9a-f]{40}$ || "$1" =~ \([0-9a-f]{40}\)$ ]]
}

legacy_database_check() {
  # Requires the release's own dependencies/env; never print connection strings.
  node <<'NODE'
require('dotenv').config({ quiet: true });
const { Client } = require('pg');
const client = new Client({
  connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
  connectionTimeoutMillis: 2000,
  query_timeout: 2000,
});
(async () => {
  try {
    if (!process.env.DIRECT_URL && !process.env.DATABASE_URL) throw new Error('Missing DB configuration');
    await client.connect();
    await client.query('SELECT 1');
  } catch {
    console.error('Legacy database readiness failed. Inspect server logs/configuration.');
    process.exitCode = 1;
  } finally {
    await client.end();
  }
})();
NODE
}

ready_json() {
  node -e '
    try {
      const body = JSON.parse(process.argv[1]);
      process.exit(body.status === "ready" && body.checks?.database?.status === "up" && body.version === process.argv[2] ? 0 : 1);
    } catch { process.exit(1); }
  ' "$1" "$2"
}

verify_legacy_release() {
  local target="$1" timeout="$2" pid
  pid=$(systemctl show --property=MainPID --value smashpro)
  [[ "$pid" =~ ^[1-9][0-9]*$ ]] && [ "$(readlink -f "/proc/$pid/cwd")" = "$target/backend" ] &&
    health_body=$(curl -fsS --max-time "$timeout" http://127.0.0.1:3000/health 2>/dev/null) &&
    node -e 'try { process.exit(JSON.parse(process.argv[1]).status === "ok" ? 0 : 1); } catch { process.exit(1); }' "$health_body" &&
    legacy_database_check
}

wait_for_release() {
  local expected="$1" target="$2" legacy="$3"
  local deadline=$((SECONDS + 30)) remaining timeout response code
  health_body=''
  while [ "$SECONDS" -lt "$deadline" ]; do
    remaining=$((deadline - SECONDS))
    timeout=4
    [ "$remaining" -ge "$timeout" ] || timeout="$remaining"
    if response=$(curl -sS --max-time "$timeout" -w $'\n%{http_code}' http://127.0.0.1:3000/health/ready 2>/dev/null); then
      code="${response##*$'\n'}"
      health_body="${response%$'\n'*}"
      if [ "$code" = 200 ] && ready_json "$health_body" "$expected"; then
        return 0
      fi
      # An old release may lack /ready. Opt-in only; never mask a real 503,
      # malformed 200 response or a version mismatch using a weaker check.
      if [ "$code" = 404 ] && [ "$legacy" = 1 ]; then
        if verify_legacy_release "$target" "$timeout"; then
          printf 'Legacy verification: correct service directory, liveness JSON and database SELECT 1; no version endpoint available.\n'
          return 0
        fi
      fi
    fi
    [ "$SECONDS" -lt "$deadline" ] && sleep 1
  done
  printf 'Release verification failed (30-second polling budget). Expected revision: %s\n' "$expected" >&2
  return 1
}
