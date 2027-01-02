#!/bin/bash
set -e

mkdir -p /app/data /app/uploads

export NODE_ENV="${NODE_ENV:-production}"
export CLIENT_PORT="${CLIENT_PORT:-3000}"
export SERVER_PORT="${SERVER_PORT:-8000}"
export DB_URL="${DB_URL:-file:/app/data/study-planner.db}"
export UPLOADS_DIR="${UPLOADS_DIR:-/app/uploads}"
export BASE_URL="${BASE_URL:-http://localhost:${CLIENT_PORT}}"
export BETTER_AUTH_URL="${BETTER_AUTH_URL:-$BASE_URL}"
export AI_PORT="${AI_PORT:-8001}"
export AI_SERVICE_URL="${AI_SERVICE_URL:-http://127.0.0.1:${AI_PORT}}"

if [ -z "${BETTER_AUTH_SECRET:-}" ]; then
	SECRET_FILE=/app/data/.better-auth-secret
	if [ ! -s "$SECRET_FILE" ]; then
		umask 077
		bun -e 'console.log(crypto.randomUUID() + crypto.randomUUID())' > "$SECRET_FILE"
	fi
	BETTER_AUTH_SECRET="$(cat "$SECRET_FILE")"
	export BETTER_AUTH_SECRET
fi

# Start the pre-baked Ollama server (models are already in the image).
export PATH="/opt/ai-venv/bin:/opt/ollama/bin:$PATH"
export OLLAMA_HOST="${OLLAMA_HOST:-127.0.0.1:11434}"
export OLLAMA_MODELS="${OLLAMA_MODELS:-/usr/share/ollama/.ollama/models}"
OLLAMA_PID=""
if [ -x /opt/ollama/bin/ollama ]; then
	/opt/ollama/bin/ollama serve >/tmp/ollama.log 2>&1 &
	OLLAMA_PID=$!
	for i in $(seq 1 30); do
		if curl -fs "http://${OLLAMA_HOST}/api/version" >/dev/null 2>&1; then
			break
		fi
		sleep 1
	done
fi

# Start the Planner AI service (app/ai/planner_service.py) automatically —
# end users never run uvicorn by hand. It reuses the venv on PATH and
# reads PDFs from UPLOADS_DIR. If it fails to come up, the API still
# starts and the Planner page reports the assistant as offline (502).
AI_PID=""
if [ -f /app/app/ai/planner_service.py ]; then
	cd /app/app/ai
	UPLOADS_DIR="$UPLOADS_DIR" PYTHONPATH="/app/app/ai${PYTHONPATH:+:$PYTHONPATH}" \
		/opt/ai-venv/bin/python -m uvicorn planner_service:app \
		--host 127.0.0.1 --port "${AI_PORT}" >/tmp/planner-ai.log 2>&1 &
	AI_PID=$!
	for i in $(seq 1 30); do
		if curl -fs "http://127.0.0.1:${AI_PORT}/health" >/dev/null 2>&1; then
			break
		fi
		# Stop waiting if the process died so boot does not stall.
		if ! kill -0 "$AI_PID" 2>/dev/null; then
			break
		fi
		sleep 1
	done
fi

cd /app/app/server
bun run db:deploy

cleanup() {
	trap - TERM INT
	kill -TERM "$SERVER_PID" "$CLIENT_PID" "${AI_PID:-}" "${OLLAMA_PID:-}" 2>/dev/null || true
	wait "$SERVER_PID" "$CLIENT_PID" "${AI_PID:-}" "${OLLAMA_PID:-}" 2>/dev/null || true
}
trap cleanup TERM INT

bun run start:prod &
SERVER_PID=$!

cd /app/app/client
HOSTNAME=0.0.0.0 PORT="${CLIENT_PORT}" bun .next/standalone/app/client/server.js &
CLIENT_PID=$!

status=0
wait -n "$SERVER_PID" "$CLIENT_PID" "${AI_PID:-}" || status=$?
cleanup
exit "$status"
