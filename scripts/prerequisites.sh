#!/usr/bin/env bash
# ~/.agents/scripts/prerequisites.sh
# Check and install missing prerequisites for the ~/.agents dotfiles.
# Safe to run multiple times (idempotent).
# Called by setup.sh — can also be run standalone.

set -euo pipefail

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; DIM='\033[2m'; NC='\033[0m'
ok()   { echo -e "${GREEN}✅ $1${NC}"; }
warn() { echo -e "${YELLOW}⚠️  $1${NC}"; }
err()  { echo -e "${RED}❌ $1${NC}"; }
info() { echo -e "${DIM}   $1${NC}"; }
section() { echo -e "\n${DIM}── $1 ──${NC}"; }

has() { command -v "$1" &>/dev/null; }

ERRORS=0
PREREQ_AGENTS_DIR="${AGENTS_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"

# ─── Node.js / npm / npx (via nvm) ──────────────────────────────────────────
section "Node.js / npx"
if has npx; then
  node "$PREREQ_AGENTS_DIR/scripts/check-node.mjs" || { return 1 2>/dev/null || exit 1; }
  ok "npx found: $(which npx)"
else
  warn "npx not found — installing Node.js via nvm..."
  if ! has nvm && [ ! -f "$HOME/.nvm/nvm.sh" ]; then
    info "Downloading nvm installer..."
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
    set +u
    # shellcheck disable=SC1090
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh"
  else
    set +u
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh"
  fi
  set -u

  if has nvm || type nvm &>/dev/null 2>&1; then
    set +u
    nvm install --lts
    nvm use --lts
    set -u
    ok "Node.js LTS installed via nvm"
    info "Restart shell or run: source ~/.bashrc (or ~/.zshrc) to activate"
  else
    err "nvm installation failed — install Node.js manually: https://nodejs.org"
    ERRORS=$((ERRORS+1))
  fi
fi

# ─── uv / uvx (for Python-based MCPs like mysql-mcp-server) ─────────────────
section "uv / uvx"
if has uvx; then
  ok "uvx found: $(which uvx)"
elif has uv; then
  ok "uv found (uvx should be available): $(which uv)"
else
  warn "uvx not found — installing uv..."
  if curl -fsSL https://astral.sh/uv/install.sh | sh; then
    ok "uv installed → ~/.local/bin/uv"
    info "Restart shell or run: source ~/.bashrc to add ~/.local/bin to PATH"
    export PATH="$HOME/.local/bin:$PATH"
  else
    err "uv installation failed — install manually: https://docs.astral.sh/uv/getting-started/installation/"
    ERRORS=$((ERRORS+1))
  fi
fi

# ─── rtk (Rust Token Killer) ─────────────────────────────────────────────────
section "rtk"
if has rtk && [[ "$(rtk --version 2>/dev/null)" =~ ^rtk\ [0-9]+\.[0-9]+\.[0-9]+ ]]; then
  ok "rtk found: $(which rtk) ($(rtk --version 2>/dev/null | head -1))"
else
  warn "rtk not found — installing..."
  if node "$PREREQ_AGENTS_DIR/scripts/install-host-mcps.mjs" --rtk-only; then
    export PATH="$HOME/.local/bin:$PATH"
    if has rtk; then
      ok "rtk installed: $(rtk --version 2>/dev/null | head -1)"
    else
      warn "rtk installed but not yet in PATH — restart shell or add ~/.local/bin to PATH"
    fi
  else
    err "rtk installation failed — install manually: https://github.com/rtk-ai/rtk"
    ERRORS=$((ERRORS+1))
  fi
fi

# ─── codegraph ───────────────────────────────────────────────────────────────
section "codegraph"
if has codegraph; then
  ok "codegraph found: $(which codegraph) ($(codegraph --version 2>/dev/null | head -1))"
else
  warn "codegraph not found — installing..."
  if curl -fsSL https://raw.githubusercontent.com/colbymchenry/codegraph/main/install.sh | sh; then
    export PATH="$HOME/.local/bin:$PATH"
    if has codegraph; then
      ok "codegraph installed: $(codegraph --version 2>/dev/null | head -1)"
    else
      warn "codegraph installed — restart shell or add ~/.local/bin to PATH"
    fi
  else
    err "codegraph installation failed — install manually: https://github.com/colbymchenry/codegraph"
    ERRORS=$((ERRORS+1))
  fi
fi

# ─── context-mode (Codex/OpenCode v2 vs AGY native plugin) ────────────────
if [ -z "${SKIP_CODEX:-}" ] || [ -z "${SKIP_OPENCODE:-}" ]; then
  section "context-mode (Codex / OpenCode)"
  if has context-mode; then
    ok "context-mode found: $(which context-mode)"
  else
    warn "context-mode not found — installing globally via npm..."
    if npm install -g context-mode; then
      ok "context-mode installed: $(which context-mode)"
    else
      err "context-mode installation failed"
      ERRORS=$((ERRORS+1))
    fi
  fi
fi

# AGY uses antigravity-plugin-context-mode; Codex and OpenCode keep global context-mode v2.
if [ -z "${SKIP_AGY:-}" ]; then
  section "context-mode for AGY"
  if ! node "$PREREQ_AGENTS_DIR/scripts/install-agy-context-mode.mjs"; then
    err "AGY antigravity-plugin-context-mode installation failed; setup cannot configure AGY"
    ERRORS=$((ERRORS+1))
  fi
fi

# ─── agent-browser (Fast browser automation CLI) ────────────────────────
section "agent-browser"
if has agent-browser; then
  ok "agent-browser found: $(which agent-browser)"
else
  warn "agent-browser not found — installing globally via npm..."
  if npm install -g agent-browser; then
    ok "agent-browser installed: $(which agent-browser)"
  else
    err "agent-browser installation failed"
    ERRORS=$((ERRORS+1))
  fi
fi

# ─── CLI tool detection (informational — not auto-installed) ─────────────────
section "AI CLI tools (informational)"
for tool in agy codex opencode; do
  if has "$tool"; then
    ok "$tool: $(which $tool)"
  else
    warn "$tool: not installed — config will be pre-written, activate after install"
  fi
done

if [ "$ERRORS" -eq 0 ]; then
  node "$PREREQ_AGENTS_DIR/scripts/check-node.mjs" || { return 1 2>/dev/null || exit 1; }
  node "$PREREQ_AGENTS_DIR/scripts/install-host-mcps.mjs" || ERRORS=$((ERRORS+1))
fi

# ─── Summary ─────────────────────────────────────────────────────────────────
echo ""
if [ "$ERRORS" -eq 0 ]; then
  ok "All prerequisites ready!"
else
  err "$ERRORS prerequisite(s) failed — check messages above and install manually"
fi

return "$ERRORS" 2>/dev/null || exit "$ERRORS"
