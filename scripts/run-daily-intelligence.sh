#!/usr/bin/env sh
set -eu

: "${DASHBOARD_URL:?DASHBOARD_URL is required}"
: "${SCHEDULER_SECRET:?SCHEDULER_SECRET is required}"
: "${UPDATE_TRIGGER:=server}"
: "${UPDATE_MODE:=full}"

set -- --fail-with-body --retry 3 --retry-all-errors --retry-delay 2 \
  --connect-timeout 15 --max-time 480 -X POST \
  -H "Authorization: Bearer ${SCHEDULER_SECRET}"

if [ -n "${SITE_BYPASS_TOKEN:-}" ]; then
  set -- "$@" -H "OAI-Sites-Authorization: Bearer ${SITE_BYPASS_TOKEN}"
fi

curl "$@" "${DASHBOARD_URL}/api/scheduler/refresh?trigger=${UPDATE_TRIGGER}&mode=${UPDATE_MODE}"
