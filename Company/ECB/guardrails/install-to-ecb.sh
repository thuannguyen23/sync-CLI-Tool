#!/usr/bin/env bash
set -euo pipefail

# Backwards-compatible wrapper delegating to ../install-ecb.mjs (supports --undo).
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
exec node "$SCRIPT_DIR/../install-ecb.mjs" "$@"
