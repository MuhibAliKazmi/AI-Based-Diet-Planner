#!/usr/bin/env bash
# Starts the AI-Based Diet Planner: MongoDB, AI agent (Flask), backend (NestJS), frontend (Vite).
# Safe to re-run — services that are already up are left running.
set -euo pipefail
cd "$(dirname "$0")"

MONGO_VERSION="mongodb-linux-x86_64-ubuntu2404-8.0.4"
MONGO_BIN=".mongo/$MONGO_VERSION/bin/mongod"
MONGO_DBPATH=".mongo/data"
MONGO_LOG=".mongo/mongod.log"
MONGO_PIDFILE=".mongo/mongod.pid"
MONGO_URL="https://fastdl.mongodb.org/linux/$MONGO_VERSION.tgz"

port_open() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }

wait_for_port() {
  for _ in $(seq 1 40); do
    if port_open "$1"; then return 0; fi
    sleep 0.5
  done
  return 1
}

echo "==> MongoDB (:27017)"
if port_open 27017; then
  echo "    already running, skipping"
else
  if [ ! -x "$MONGO_BIN" ]; then
    echo "    MongoDB binaries not found — downloading (~100 MB)..."
    mkdir -p .mongo
    curl -fSL "$MONGO_URL" -o /tmp/mongodb.tgz
    tar -xzf /tmp/mongodb.tgz -C .mongo
    rm -f /tmp/mongodb.tgz
  fi
  mkdir -p "$MONGO_DBPATH"
  "$MONGO_BIN" --dbpath "$MONGO_DBPATH" --port 27017 --bind_ip 127.0.0.1 \
    --logpath "$PWD/$MONGO_LOG" --pidfilepath "$PWD/$MONGO_PIDFILE" --fork
  if ! wait_for_port 27017; then
    echo "    FAILED to start MongoDB — see $MONGO_LOG"; exit 1
  fi
  echo "    started"
fi

echo "==> AI agent (Flask, :5001)"
if port_open 5001; then
  echo "    already running, skipping"
else
  cd ai-agent
  setsid nohup "$PWD/venv/bin/python" "$PWD/app.py" > /tmp/diet-planner-ai-agent.log 2>&1 < /dev/null &
  cd ..
  if ! wait_for_port 5001; then
    echo "    FAILED to start AI agent — see /tmp/diet-planner-ai-agent.log"; exit 1
  fi
  echo "    started"
fi

echo "==> Backend (NestJS, :3000)"
if port_open 3000; then
  echo "    already running, skipping"
else
  if [ ! -f server/dist/main.js ]; then
    (cd server && npm run build)
  fi
  cd server
  setsid nohup node "$PWD/dist/main.js" > /tmp/diet-planner-server.log 2>&1 < /dev/null &
  cd ..
  if ! wait_for_port 3000; then
    echo "    FAILED to start backend — see /tmp/diet-planner-server.log"; exit 1
  fi
  echo "    started"
fi

echo "==> Frontend (Vite, :5173)"
if port_open 5173; then
  echo "    already running, skipping"
else
  cd client
  setsid nohup npm run dev > /tmp/diet-planner-client.log 2>&1 < /dev/null &
  cd ..
  if ! wait_for_port 5173; then
    echo "    FAILED to start frontend — see /tmp/diet-planner-client.log"; exit 1
  fi
  echo "    started"
fi

echo
echo "All services are running:"
echo "  - Web app:      http://localhost:5173"
echo "  - Backend API:  http://localhost:3000"
echo "  - AI agent:     http://localhost:5001"
echo "  - MongoDB:      localhost:27017"
echo
echo "Stop everything with:  ./stop.sh"
echo "Logs: /tmp/diet-planner-{ai-agent,server,client}.log and .mongo/mongod.log"
