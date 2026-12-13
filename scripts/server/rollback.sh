#!/bin/bash
# ==============================================================================
# SmashPro One-Command Atomic Rollback Script (CICD-10)
# Target path on VPS: /srv/smashpro/rollback.sh (owner: smashpro:smashpro, 0750)
#
# Usage:
#   /srv/smashpro/rollback.sh                        # Rolls back to PREVIOUS_RELEASE
#   /srv/smashpro/rollback.sh /srv/smashpro/releases/<sha>.<id>
#
# IMPORTANT: Only rollback code when the current database schema is compatible
# with the target release.
# ==============================================================================
set -euo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin
umask 022

start_ms=$(date +%s%3N)

exec 9>/srv/smashpro/deploy.lock
flock -n 9 || { echo 'Another deployment or rollback is currently running' >&2; exit 1; }

current=$(readlink -f /srv/smashpro/current)
target="${1:-}"

if [ -z "$target" ]; then
  if [ -f /srv/smashpro/PREVIOUS_RELEASE ]; then
    target=$(head -n 1 /srv/smashpro/PREVIOUS_RELEASE | tr -d '\r')
  else
    echo 'No target specified and /srv/smashpro/PREVIOUS_RELEASE not found.' >&2
    echo 'Available releases:' >&2
    ls -1dt /srv/smashpro/releases/* 2>/dev/null || true
    exit 1
  fi
elif [ ! -d "$target" ] && [ -d "/srv/smashpro/releases/$target" ]; then
  target="/srv/smashpro/releases/$target"
fi

target=$(readlink -f "$target")

if [ ! -d "$target" ]; then
  echo "Target release directory does not exist: $target" >&2
  exit 1
fi
if [ "$target" = "$current" ]; then
  echo "Target release is already active: $current" >&2
  exit 1
fi

test -f "$target/backend/dist/index.js" || { echo "Missing backend/dist/index.js in $target" >&2; exit 1; }
test -f "$target/frontend/dist/index.html" || { echo "Missing frontend/dist/index.html in $target" >&2; exit 1; }

from_rev="unknown"
[ -f "$current/REVISION" ] && from_rev=$(head -n 1 "$current/REVISION")
to_rev="unknown"
[ -f "$target/REVISION" ] && to_rev=$(head -n 1 "$target/REVISION")

echo "Rolling back: ${from_rev} (${current}) -> ${to_rev} (${target})"

sudo -n /usr/bin/systemctl stop smashpro
ln -s "$target" "$target/current-rollback-link"
mv -Tf "$target/current-rollback-link" /srv/smashpro/current
printf '%s\n' "$current" > /srv/smashpro/PREVIOUS_RELEASE
sudo -n /usr/bin/systemctl start smashpro

ready=0
health_body=""
for _attempt in $(seq 1 30); do
  if health_body=$(curl -fsS --max-time 4 http://127.0.0.1:3000/health/ready 2>/dev/null); then
    if printf '%s' "$health_body" | grep -q '"status":"ready"'; then
      ready=1
      break
    fi
  fi
  sleep 1
done

if [ "$ready" != 1 ]; then
  echo "Rollback failed readiness check (/health/ready) within 30s!" >&2
  exit 1
fi

end_ms=$(date +%s%3N)
elapsed_ms=$((end_ms - start_ms))
printf 'Rollback SUCCEEDED in %s ms\nActive release: %s (%s)\nReadiness: %s\n' \
  "$elapsed_ms" "$to_rev" "$target" "$health_body"
