#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# Vercel may inject cache-dir values that npm reports as unknown config keys.
unset npm_config_cache_dir NPM_CONFIG_CACHE_DIR pnpm_config_cache_dir PNPM_CONFIG_CACHE_DIR \
  'npm_config_cache-dir' 'NPM_CONFIG_CACHE-DIR' 'pnpm_config_cache-dir' 'PNPM_CONFIG_CACHE-DIR' 2>/dev/null || true

if [[ -f package-lock.json ]]; then
  npm ci
else
  npm install --package-lock=false
fi
