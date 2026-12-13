#!/bin/bash
# ==============================================================================
# SmashPro One-Command Atomic Rollback Script (CICD-10)
# Target path on VPS: /srv/smashpro/rollback.sh (owner: smashpro:smashpro, 0750)
#
# Usage:
#   /srv/smashpro/rollback.sh                        # Rolls back to PREVIOUS_RELEASE
#   /srv/smashpro/rollback.sh /srv/smashpro/releases/<sha>.<id>
#   /srv/smashpro/rollback.sh --legacy-health /srv/smashpro/releases/<sha>.<id>
#
# IMPORTANT: Only rollback code when the current database schema is compatible
# with the target release.
# ==============================================================================
set -euo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin
umask 022
source /srv/smashpro/release-common.sh
legacy_health=0
if [ "${1:-}" = --legacy-health ]; then legacy_health=1; shift; fi
[ "$#" -le 1 ] || { echo 'Usage: rollback.sh [--legacy-health] [release]' >&2; exit 1; }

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

managed_release "$target" || { echo 'Target must be a real managed release directory (no symlink or traversal)' >&2; exit 1; }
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
to_rev=""
[ -f "$target/REVISION" ] && to_rev=$(head -n 1 "$target/REVISION")
valid_revision "$to_rev" || { echo 'Missing or invalid target REVISION' >&2; exit 1; }
target_sha="${target##*/}"
target_sha="${target_sha%%.*}"
case "$to_rev" in
  "$target_sha"|*" ($target_sha)") ;;
  *) echo 'Target REVISION does not match its release directory' >&2; exit 1 ;;
esac

maintenance=0
on_exit() {
  local status=$?
  trap - EXIT
  if [ "$status" != 0 ] && [ "$maintenance" = 1 ]; then
    sudo -n /usr/bin/systemctl stop smashpro || true
    printf 'Rollback failed; backend stopped. Inspect schema/logs. Current link: %s; original: %s\n' "$target" "$current" >&2
  fi
  exit "$status"
}
trap on_exit EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

echo "Rolling back: ${from_rev} (${current}) -> ${to_rev} (${target})"

maintenance=1
sudo -n /usr/bin/systemctl stop smashpro
ln -s "$target" "$target/current-rollback-link"
mv -Tf "$target/current-rollback-link" /srv/smashpro/current
printf '%s\n' "$current" > /srv/smashpro/PREVIOUS_RELEASE
sudo -n /usr/bin/systemctl start smashpro

cd "$target/backend"
wait_for_release "$to_rev" "$target" "$legacy_health"
maintenance=0

end_ms=$(date +%s%3N)
elapsed_ms=$((end_ms - start_ms))
printf 'Rollback SUCCEEDED in %s ms\nActive release: %s (%s)\nReadiness: %s\n' \
  "$elapsed_ms" "$to_rev" "$target" "$health_body"
