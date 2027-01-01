#!/bin/sh
set -eu

DATA_DIR="${CAMPAIGN_DIR:-/data/campaign}"
PUID="${PUID:-1000}"
PGID="${PGID:-1000}"

mkdir -p "$DATA_DIR"

if [ "$(id -u)" = "0" ] && [ "$PUID" != "0" ]; then
  CURRENT_OWNER="$(stat -c '%u:%g' "$DATA_DIR" 2>/dev/null || echo '')"
  if [ "$CURRENT_OWNER" != "${PUID}:${PGID}" ]; then
    chown -R "${PUID}:${PGID}" "$DATA_DIR"
  fi
  exec su-exec "${PUID}:${PGID}" "$@"
fi

exec "$@"
