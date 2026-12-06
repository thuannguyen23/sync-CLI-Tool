#!/bin/sh
# Use the signed-in gh account without placing its token in client config or argv.
set -eu
if [ -n "${HOME:-}" ] && [ -d "$HOME/.local/bin" ]; then
  case ":${PATH:-}:" in
    *":$HOME/.local/bin:"*) ;;
    *) PATH="$HOME/.local/bin${PATH:+:$PATH}"; export PATH ;;
  esac
fi
if [ -z "${GITHUB_PERSONAL_ACCESS_TOKEN:-}" ]; then
  if ! command -v gh >/dev/null 2>&1; then
    echo "github-mcp-host: gh CLI not found in PATH" >&2
    exit 127
  fi
  if ! GITHUB_PERSONAL_ACCESS_TOKEN=$(env -u GH_TOKEN -u GITHUB_TOKEN gh auth token 2>/dev/null); then
    echo "github-mcp-host: gh is not authenticated; run 'gh auth login'" >&2
    exit 1
  fi
  if [ -z "$GITHUB_PERSONAL_ACCESS_TOKEN" ]; then
    echo "github-mcp-host: gh auth token returned an empty token" >&2
    exit 1
  fi
  export GITHUB_PERSONAL_ACCESS_TOKEN
fi
if [ -x "${HOME:-}/.local/bin/github-mcp-server" ]; then
  exec "$HOME/.local/bin/github-mcp-server" stdio --read-only
fi
exec github-mcp-server stdio --read-only
