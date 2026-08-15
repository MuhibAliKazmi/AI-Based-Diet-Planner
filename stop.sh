#!/usr/bin/env bash
# Stops all diet-planner services started by run.sh.
# Patterns are space-free path fragments scoped to this project,
# so unrelated processes (e.g. other Vite/Node apps) are untouched.
set -uo pipefail
cd "$(dirname "$0")"

echo "==> Stopping MongoDB"
if [ -f .mongo/mongod.pid ]; then
  kill "$(cat .mongo/mongod.pid)" 2>/dev/null && echo "    stopped" || echo "    not running"
else
  pkill -f ".mongo/mongodb-linux-x86_64-ubuntu2404-8.0.4/bin/mongod" 2>/dev/null && echo "    stopped" || echo "    not running"
fi

echo "==> Stopping AI agent"
pkill -f "diet-planner/ai-agent/app.py" 2>/dev/null && echo "    stopped" || echo "    not running"

echo "==> Stopping backend"
pkill -f "diet-planner/server/dist/main.js" 2>/dev/null && echo "    stopped" || echo "    not running"

echo "==> Stopping frontend"
pkill -f "diet-planner/client/node_modules/.*vite/bin/vite" 2>/dev/null && echo "    stopped" || echo "    not running"

echo "Done."
