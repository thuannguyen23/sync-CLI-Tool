#!/usr/bin/env bash
set -euo pipefail

# Deploy or undo the Company/ECB cross-agent pack on any ECB checkout.
# Usage:
#   ./Company/ECB/install-ecb.sh /path/to/europe_chartered_bank_backend
#   ./Company/ECB/install-ecb.sh --undo /path/to/europe_chartered_bank_backend

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
exec node "$SCRIPT_DIR/install-ecb.mjs" "$@"
