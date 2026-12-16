// The hooks load for every user who has the plugin and see every command and edit, whatever the
// work is about. These tests keep them out of the way of work they have no rule for.
// Run: node --test plugins/vibekoodaus/hooks/
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const config = JSON.parse(readFileSync(new URL("./hooks.json", import.meta.url), "utf8"));
const groups = config.hooks.PreToolUse;

// Approximates Claude Code's `if` matching for one simple command: `*` stands for any text.
function runsFor(tool, command) {
  const group = groups.find((g) => g.matcher === tool);
  return group.hooks.some((h) => {
    const pattern = h.if.slice(tool.length + 1, -1);
    const source = pattern.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*");
    return new RegExp(`^${source}$`, "s").test(command);
  });
}

// On Windows without Git for Windows, a PreToolUse hook that fails to run (Node missing) blocks
// every command and edit unless it says otherwise.
test("a hook that cannot run never blocks the user's work", () => {
  for (const group of groups) {
    for (const hook of group.hooks) assert.equal(hook.onFailure, "continue", JSON.stringify(hook));
  }
});

for (const tool of ["Bash", "PowerShell"]) {
  test(`${tool}: the guard runs for every command it has a rule for`, () => {
    for (const command of [
      "npx wrangler d1 time-travel restore db --bookmark=x",
      "wrangler deploy",
      "npx wrangler@4.1.0 versions deploy -c wrangler.jsonc",
      "./node_modules/.bin/wrangler publish",
      "git push",
      "git -C ../repo push origin main",
      "/usr/bin/git push",
      "gh pr merge 12 --merge",
      "gh api -X PUT repos/o/r/pulls/12/merge",
      "gh api repos/o/r/merges -f base=main",
    ]) {
      assert.ok(runsFor(tool, command), command);
    }
  });

  test(`${tool}: the guard stays out of other work`, () => {
    for (const command of ["python3 edit.py report.pdf", "ls -la", "git status", "node --version", "gh pr list"]) {
      assert.ok(!runsFor(tool, command), command);
    }
  });
}
