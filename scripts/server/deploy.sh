#!/bin/bash
# ==============================================================================
# SmashPro Production CD Deployment Script (CICD-01, CICD-07, CICD-09, CICD-10)
# Target path on VPS: /srv/smashpro/deploy.sh (owner: smashpro:smashpro, 0750)
# ==============================================================================
set -euo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin
umask 022
source /srv/smashpro/release-common.sh

KEEP_RELEASES="${KEEP_RELEASES:-5}"
[[ "$KEEP_RELEASES" =~ ^[0-9]+$ ]] && [ "$KEEP_RELEASES" -ge 2 ] && [ "$KEEP_RELEASES" -le 100 ] || { echo 'KEEP_RELEASES must be an integer from 2 to 100' >&2; exit 1; }
MIN_FREE_MB=512
WARN_FREE_MB=1536

sha=${1:?Commit SHA required}
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid commit SHA (expected 40 lowercase hex chars)' >&2; exit 1; }
[ "$(readlink -f "$release_root")" = "$release_root" ] || { echo 'Release root must be a real directory' >&2; exit 1; }

exec 9>/srv/smashpro/deploy.lock
flock -n 9 || { echo 'Another deployment or rollback is currently running' >&2; exit 1; }

archive="/srv/smashpro/incoming/$sha.tgz"
test -f "$archive" || { echo "Missing incoming release archive: $archive" >&2; exit 1; }
test -f /srv/smashpro/shared/backend.env || { echo 'Missing /srv/smashpro/shared/backend.env' >&2; exit 1; }

previous=""
if [ -L /srv/smashpro/current ] || [ -e /srv/smashpro/current ]; then
  previous=$(readlink -f /srv/smashpro/current || true)
fi

test -n "$previous" && test -d "$previous/backend" || { echo 'Current release is missing; inspect server layout first' >&2; exit 1; }
fallback="$previous"
if [ -f /srv/smashpro/PREVIOUS_RELEASE ]; then
  fallback=$(head -n 1 /srv/smashpro/PREVIOUS_RELEASE)
  managed_release "$fallback" || { echo 'Invalid PREVIOUS_RELEASE; inspect before pruning' >&2; exit 1; }
fi

# Pre-flight disk check for 20 GB VPS SSD
free_kb=$(df -Pk /srv | awk 'NR==2 {print $4}')
free_mb=$((free_kb / 1024))
echo "Pre-deploy free disk on /srv: ${free_mb} MiB"
if [ "$free_mb" -lt "$WARN_FREE_MB" ] && [ -n "$previous" ]; then
  echo "Free disk below ${WARN_FREE_MB} MiB; proactively pruning old releases..."
  prune_releases "$previous" "$fallback"
  free_kb=$(df -Pk /srv | awk 'NR==2 {print $4}')
  free_mb=$((free_kb / 1024))
fi
if [ "$free_mb" -lt "$MIN_FREE_MB" ]; then
  echo "ABORT: Insufficient free disk space on /srv (${free_mb} MiB < ${MIN_FREE_MB} MiB)" >&2
  exit 1
fi

release=$(mktemp -d "/srv/smashpro/releases/$sha.XXXXXX")
chmod 755 "$release"
maintenance=0

on_exit() {
  local status=$?
  trap - EXIT
  [ "$status" = 0 ] && return
  set +e
  if [ "$maintenance" = 1 ]; then
    sudo -n /usr/bin/systemctl stop smashpro || true
    echo 'Deploy failed during maintenance; service left stopped. Inspect migration/logs or run /srv/smashpro/rollback.sh if schema is compatible.' >&2
  else
    if [ "$(readlink -f /srv/smashpro/current)" != "$release" ] && managed_release "$release"; then
      rm -rf -- "$release"
    fi
  fi
  printf 'Previous release: %s\nFailed release: %s\n' "${previous:-none}" "$release" >&2
  exit "$status"
}
trap on_exit EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

tar --extract --gzip --file="$archive" --directory="$release" --no-same-owner
test -f "$release/backend/dist/index.js"
test -f "$release/backend/dist/db/migrate.js"
test -d "$release/backend/dist/db/migrations"
test -f "$release/frontend/dist/index.html"

ln -s /srv/smashpro/shared/backend.env "$release/backend/.env"
ln -s /srv/smashpro/shared/uploads "$release/backend/uploads"

cd "$release/backend"
npm ci --omit=dev --no-audit --no-fund

find "$release/frontend" -type d -exec chmod 755 {} +
find "$release/frontend" -type f -exec chmod 644 {} +

if [ ! -s "$release/REVISION" ]; then
  printf '%s\n' "$sha" > "$release/REVISION"
fi
revision_label=$(head -n 1 "$release/REVISION")
case "$revision_label" in
  "$sha"|*" ($sha)") ;;
  *) echo 'REVISION does not match the requested commit' >&2; exit 1 ;;
esac

# Enter brief maintenance window only after unpack & production npm install finished
maintenance=1
sudo -n /usr/bin/systemctl stop smashpro
sudo -n /usr/local/sbin/smashpro-backup
NODE_ENV=production node dist/db/migrate.js

if [ -n "$previous" ] && [ "$previous" != "$release" ]; then
  printf '%s\n' "$previous" > /srv/smashpro/PREVIOUS_RELEASE
fi

# Atomic symlink switch on same filesystem
ln -s "$release" "$release/current-link"
mv -Tf "$release/current-link" /srv/smashpro/current
sudo -n /usr/bin/systemctl start smashpro

wait_for_release "$revision_label" "$release" 0

maintenance=0
rm -f -- "$archive"
prune_releases "$release" "$previous"

post_free_mb=$(( $(df -Pk /srv | awk 'NR==2 {print $4}') / 1024 ))
printf 'Deployed %s\nActive release: %s\nPrevious release: %s\nReadiness: %s\nFree disk (/srv): %s MiB\n' \
  "$revision_label" "$release" "${previous:-none}" "$health_body" "$post_free_mb"
