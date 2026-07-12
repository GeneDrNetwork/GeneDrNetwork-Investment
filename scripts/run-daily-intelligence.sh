#!/usr/bin/env sh
set -eu

: "${DASHBOARD_URL:?DASHBOARD_URL is required}"
: "${SCHEDULER_SECRET:?SCHEDULER_SECRET is required}"

curl --fail-with-body --retry 3 --retry-all-errors --max-time 300 \
  -X POST \
  -H "Authorization: Bearer ${SCHEDULER_SECRET}" \
  "${DASHBOARD_URL}/api/scheduler/refresh?trigger=server"
