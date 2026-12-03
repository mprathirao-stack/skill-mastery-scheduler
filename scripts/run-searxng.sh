#!/usr/bin/env bash
# Starts the local SearXNG instance on http://127.0.0.1:8888 with this project's settings.
# A fresh random secret is made on each start, so no secret is ever stored in the repo.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/searxng-instance" 2>/dev/null || {
  echo "SearXNG isn't installed yet. Run: bun run search:setup" >&2
  exit 1
}

export SEARXNG_SETTINGS_PATH="$ROOT/searxng/settings.yml"
SEARXNG_SECRET="$(openssl rand -hex 32)"
export SEARXNG_SECRET
exec venv/bin/python -m searx.webapp
