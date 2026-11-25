import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * ECB OpenCode guard plugin (dual OpenCode 2.x + 1.x shape, zero external deps).
 * Enforces command safety before execution and ECB static/ESLint checks after edits.
 */

function runNodeScript(scriptPath: string, payload: unknown, cwd: string): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = execFile(
      process.execPath,
      [scriptPath],
      { cwd, timeout: 20_000 },
      (error, stdout, stderr) => {
        const code = error && typeof (error as any).code === "number" ? (error as any).code : error ? 1 : 0;
        resolve({ code, stdout: stdout ?? "", stderr: stderr ?? "" });
      }
    );
    child.stdin?.end(JSON.stringify(payload));
  });
}

function getRepoRoot(ctx: any): string {
  const dir = ctx?.directory || ctx?.worktree || process.cwd();
  return typeof dir === "string" && dir.length > 0 ? dir : process.cwd();
}

function extractCommand(input: any): string {
  return String(input?.command || input?.CommandLine || input?.cmd || "");
}

function extractFilePath(input: any): string {
  return String(input?.filePath || input?.file_path || input?.path || input?.Path || input?.TargetFile || "");
}

async function handleBeforeTool(tool: string, args: any, cwd: string): Promise<void> {
  if (!args || typeof args !== "object") return;
  const normalizedTool = String(tool || "").toLowerCase();
  if (!["bash", "shell", "run_command", "exec"].includes(normalizedTool)) return;

  const cmd = extractCommand(args);
  if (!cmd) return;

  const gateScript = join(cwd, ".agents", "hooks", "pre-command-gate.mjs");
  if (!existsSync(gateScript)) return;

  const res = await runNodeScript(gateScript, {
    session_id: "opencode",
    hook_event_name: "PreToolUse",
    cwd,
    tool_input: { command: cmd },
  }, cwd);

  if (res.code !== 0) {
    throw new Error(res.stderr.trim() || `[ECB Safety Gate] Blocked command: ${cmd}`);
  }
}

async function handleAfterTool(tool: string, args: any, cwd: string): Promise<void> {
  if (!args || typeof args !== "object") return;
  const normalizedTool = String(tool || "").toLowerCase();
  if (!["edit", "write", "patch", "apply_patch", "edit_file", "write_file"].includes(normalizedTool)) return;

  const filePath = extractFilePath(args);
  if (!filePath) return;

  const checkScript = join(cwd, ".agents", "hooks", "post-edit-check.mjs");
  if (!existsSync(checkScript)) return;

  const res = await runNodeScript(checkScript, {
    cwd,
    tool_input: { file_path: filePath },
  }, cwd);

  if (res.code !== 0) {
    throw new Error(res.stderr.trim() || `[ECB Guard Violation] Fix violations in ${filePath}`);
  }
}

const EcbOpenCodePlugin = {
  id: "ecb-guard",

  async setup(ctx: any) {
    const cwd = getRepoRoot(ctx);
    await ctx?.tool?.hook?.("execute.before", (e: any) =>
      handleBeforeTool(e?.tool, e?.input, cwd)
    );
    await ctx?.tool?.hook?.("execute.after", (e: any) =>
      handleAfterTool(e?.tool, e?.input, cwd)
    );
  },

  async server(ctx: any) {
    const cwd = getRepoRoot(ctx);
    return {
      "tool.execute.before": (input: any, output: any) =>
        handleBeforeTool(input?.tool, output?.args, cwd),
      "tool.execute.after": (input: any, output: any) =>
        handleAfterTool(input?.tool, output?.args ?? input?.args, cwd),
    };
  },
};

export default EcbOpenCodePlugin;
export { EcbOpenCodePlugin, handleBeforeTool, handleAfterTool };
