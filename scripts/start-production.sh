#!/bin/sh
set -e

MCP_PORT="${MCP_PORT:-8765}"
API_PORT="${PORT:-8080}"
export MCP_URL="http://127.0.0.1:${MCP_PORT}"

PORT="${MCP_PORT}" python /app/server/server.py &
MCP_PID=$!
sleep 4

if ! kill -0 "$MCP_PID" 2>/dev/null; then
  echo "MCP server failed to start"
  exit 1
fi

cd /app/api
exec uvicorn main:app --host 0.0.0.0 --port "${API_PORT}"
