#!/bin/bash
set -e

mkdir -p /app/data /app/uploads

export NODE_ENV="${NODE_ENV:-production}"
export CLIENT_PORT="${CLIENT_PORT:-3000}"
export SERVER_PORT="${SERVER_PORT:-8000}"
export DB_URL="${DB_URL:-file:/app/data/study-planner.db}"
export UPLOADS_DIR="${UPLOADS_DIR:-/app/uploads}"
export DOMAIN="${DOMAIN:-localhost}"
export BASE_URL="${BASE_URL:-http://${DOMAIN}}"
export BETTER_AUTH_URL="${BETTER_AUTH_URL:-$BASE_URL}"

if [ -z "${BETTER_AUTH_SECRET:-}" ]; then
	SECRET_FILE=/app/data/.better-auth-secret
	if [ ! -s "$SECRET_FILE" ]; then
		umask 077
		bun -e 'console.log(crypto.randomUUID() + crypto.randomUUID())' > "$SECRET_FILE"
	fi
	BETTER_AUTH_SECRET="$(cat "$SECRET_FILE")"
	export BETTER_AUTH_SECRET
fi

cd /app/app/server
bun run db:deploy

cleanup() {
	trap - TERM INT
	kill -TERM "$SERVER_PID" "$CLIENT_PID" 2>/dev/null || true
	wait "$SERVER_PID" "$CLIENT_PID" 2>/dev/null || true
}
trap cleanup TERM INT

bun run start:prod &
SERVER_PID=$!

cd /app/app/client
HOSTNAME=0.0.0.0 PORT="${CLIENT_PORT}" bun .next/standalone/app/client/server.js &
CLIENT_PID=$!

status=0
wait -n "$SERVER_PID" "$CLIENT_PID" || status=$?
cleanup
exit "$status"
