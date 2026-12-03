#!/usr/bin/env bash
# One-time setup: downloads SearXNG (an open-source metasearch engine, AGPL-3.0) into
# searxng-instance/ and installs its Python dependencies with uv. No API key or account needed.
# The settings the app needs live in searxng/settings.yml; start it with scripts/run-searxng.sh.
set -euo pipefail

cd "$(dirname "$0")/.."
TARGET="searxng-instance"

if [ -d "$TARGET" ]; then
  echo "$TARGET already exists, skipping download."
else
  echo "Downloading SearXNG..."
  git clone --depth 1 https://github.com/searxng/searxng.git "$TARGET"
fi

cd "$TARGET"
echo "Installing SearXNG's dependencies with uv (a minute or two)..."
uv venv --quiet --allow-existing venv
VIRTUAL_ENV="$PWD/venv" uv pip install --quiet -r requirements.txt

echo "Done. Start it with: bun run search"
