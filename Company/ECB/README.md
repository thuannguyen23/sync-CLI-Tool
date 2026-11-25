# ECB (Europe Chartered Bank Backend) — Cross-Agent Config Pack

Bộ cấu hình **rule + skill + deterministic guardrails** dùng chung cho cả **Antigravity, OpenAI Codex, và OpenCode**, chắt lọc gọn nhẹ từ bộ cũ (~30 MB / 600+ file) cho dự án `europe_chartered_bank_backend` (tách biệt hoàn toàn với global config của `sync-CLI-Tool`).

## Kiến trúc 3-Agent Parity (Antigravity + Codex + OpenCode)

| Lớp bảo vệ | Antigravity | Codex CLI | OpenCode |
|---|---|---|---|
| **Core Rules** | `AGENTS.md` | `AGENTS.md` | `AGENTS.md` |
| **Layer-Scoped Rules** | `functions/src/<layer>/AGENTS.md` | `functions/src/<layer>/AGENTS.md` | `functions/src/<layer>/AGENTS.md` |
| **Skills (4 skills gọn)** | `.agents/skills/*/SKILL.md` | `.agents/skills/*/SKILL.md` | `.opencode/skills` → `.agents/skills` |
| **Command & Edit Guards** | `.agents/hooks.json` (`PreInvocation`, `PreToolUse`, `PostToolUse`, `Stop`) | `.codex/hooks.json` (`SessionStart`, `PreToolUse`, `PostToolUse`, `Stop`) | `.opencode/plugins/ecb-guard.ts` (`execute.before`, `execute.after`) |
| **Hard Architecture Lint** | `eslint-architecture.cjs` | `eslint-architecture.cjs` | `eslint-architecture.cjs` |

## Cài đặt / Link sang bất kỳ repo ECB nào (trên mọi máy)

Script tự động xác định đường dẫn tuyệt đối của `Company/ECB` tại máy hiện tại (không hardcode path cá nhân), tạo **symlink** sang cả **Antigravity, Codex, OpenCode** + từng layer `functions/src/<layer>/AGENTS.md`, tự backup file cũ, và tự ghi `.git/info/exclude` để không làm bẩn `git status`:

```bash
# Cài & link vào repo ECB (dùng .sh hoặc .mjs đều được):
./Company/ECB/install-ecb.sh /path/to/europe_chartered_bank_backend

# Hoàn tác sạch sẽ (gỡ toàn bộ symlink, khôi phục lại file cũ):
./Company/ECB/install-ecb.sh --undo /path/to/europe_chartered_bank_backend
```

*(Có thể bổ sung ESLint Clean Architecture vào `functions/.eslintrc.js` theo mẫu [eslint-patch-example.js](./guardrails/eslint-patch-example.js).)*
