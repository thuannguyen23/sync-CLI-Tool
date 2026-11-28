import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("setup delegates the selected agent rules to the shared sync script", () => {
  assert.match(read("setup.sh"), /node "\$AGENTS_DIR\/scripts\/sync-rules\.mjs"/);
});

test("shared policy scopes tool and skill use without adding authority", () => {
  const policy = read("rules/AGENTS.md");
  assert.match(policy, /focused-2026-11-15/);
  assert.match(policy, /A project rule or skill does not grant approval/);
  assert.match(policy, /Skip any skill step that requires approval you do not have/);
  assert.match(policy, /Do not repeat completed\s+phases/);
  assert.match(policy, /Empty graph results do not prove/);
  assert.match(policy, /Do not create or rebuild an index without authorization/);
  assert.match(policy, /at most three repair rounds/);
  assert.doesNotMatch(policy, /required first-choice tool|Workflow: <state>/);
});

test("shared policy routes plain-language requests within the requested scope", () => {
  const policy = read("rules/AGENTS.md");
  assert.match(policy, /Choose the route and load its relevant skills from the user's plain-language\s+request/);
  assert.match(policy, /\| Bug \/ failed check \|[^\n]*systematic-debugging[^\n]*When asked to fix it/);
  assert.match(policy, /\| Formal design \/ RFC[^\n]*requested phase[^\n]*Dispatch independent reviewers only with authorization/);
});
test("Antigravity recovery guide is translated to English", () => {
  const guide = read("docs/antigravity-session-recovery-guide.md");
  assert.match(guide, /Antigravity IDE Chat History Recovery/i);
  assert.doesNotMatch(guide, /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i);
});

test("host destinations have one shared registry", () => {
  assert.match(read("scripts/sync-rules.mjs"), /selectedAgentPaths/);
  assert.match(read("scripts/sync-skills.mjs"), /selectedAgentPaths/);
  assert.match(read("scripts/doctor.mjs"), /agentPaths/);
});
