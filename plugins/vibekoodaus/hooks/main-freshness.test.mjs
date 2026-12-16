// Tests for the SessionStart hook that new repositories get from the skill's assets
// (skills/sovelluskehitys/assets/fresh-start/).
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const ASSETS = new URL("../skills/sovelluskehitys/assets/fresh-start/", import.meta.url);
const HOOK = fileURLToPath(new URL("main-freshness.mjs", ASSETS));

let root;
let checkout;

function git(cwd, ...args) {
  return execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.invalid", ...args], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

function commit(cwd, file, content) {
  writeFileSync(join(cwd, file), content);
  git(cwd, "add", file);
  git(cwd, "commit", "--quiet", "-m", `change ${file}`);
}

/** Runs the hook in the checkout and returns the context it gives Claude, or null. */
function runHook(env = {}) {
  const result = spawnSync(process.execPath, [HOOK], {
    cwd: checkout,
    encoding: "utf8",
    env: { ...process.env, CLAUDE_CODE_ENTRYPOINT: "cli", RUN_ISSUES_AUTO: "", ...env },
  });
  assert.equal(result.status, 0, result.stderr);
  if (result.stdout === "") return null;
  const { hookSpecificOutput } = JSON.parse(result.stdout);
  assert.equal(hookSpecificOutput.hookEventName, "SessionStart");
  return hookSpecificOutput.additionalContext;
}

function pushFromElsewhere() {
  const other = join(root, "other");
  git(root, "clone", "--quiet", "origin.git", "other");
  commit(other, "new.txt", "new");
  git(other, "push", "--quiet", "origin", "main");
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "main-freshness-"));
  checkout = join(root, "checkout");
  git(root, "init", "--quiet", "--bare", "-b", "main", "origin.git");
  git(root, "clone", "--quiet", "origin.git", "checkout");
  git(checkout, "checkout", "--quiet", "-B", "main");
  commit(checkout, "base.txt", "base");
  git(checkout, "push", "--quiet", "origin", "main");
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("main-freshness hook", () => {
  it("stays silent when the checkout is up to date", () => {
    assert.equal(runHook(), null);
  });

  it("tells Claude to update a clean main itself, and changes nothing", () => {
    pushFromElsewhere();
    const before = git(checkout, "rev-parse", "HEAD");
    const message = runHook();
    assert.match(message, /has 1 commit\(s\) it lacks \(branch: main\)/);
    assert.match(message, /git merge --ff-only origin\/main/);
    assert.equal(git(checkout, "rev-parse", "HEAD"), before);
    // The command it gives works as such.
    git(checkout, "merge", "--ff-only", "--quiet", "origin/main");
    assert.equal(runHook(), null);
  });

  it("gives the same update on a branch without its own commits", () => {
    pushFromElsewhere();
    git(checkout, "checkout", "--quiet", "-b", "claude/new-session");
    assert.match(runHook(), /branch: claude\/new-session.*git merge --ff-only origin\/main/);
  });

  it("never suggests an update over uncommitted changes", () => {
    pushFromElsewhere();
    writeFileSync(join(checkout, "base.txt"), "edited");
    const message = runHook();
    assert.match(message, /Never discard them/);
    assert.doesNotMatch(message, /ff-only/);
  });

  it("sends Claude to the pull request when the branch has its own commits", () => {
    pushFromElsewhere();
    git(checkout, "checkout", "--quiet", "-b", "feat/x");
    commit(checkout, "local.txt", "local");
    const message = runHook();
    assert.match(message, /has 1 commit\(s\) that origin\/main lacks.*gh pr list --head/);
    assert.doesNotMatch(message, /ff-only/);
  });

  it("stays silent in automated runs", () => {
    pushFromElsewhere();
    assert.equal(runHook({ CLAUDE_CODE_ENTRYPOINT: "sdk-cli" }), null);
    assert.equal(runHook({ RUN_ISSUES_AUTO: "1" }), null);
  });

  it("says that the check failed when GitHub cannot be reached", () => {
    git(checkout, "remote", "set-url", "origin", join(root, "missing.git"));
    assert.match(runHook(), /Could not check GitHub/);
  });

  it("stays silent in a repository without a remote", () => {
    git(checkout, "remote", "remove", "origin");
    assert.equal(runHook(), null);
  });

  it("is what the settings template starts", () => {
    const settings = JSON.parse(readFileSync(new URL("settings.json", ASSETS), "utf8"));
    const [entry] = settings.hooks.SessionStart;
    assert.deepEqual(entry.hooks[0].args, ["${CLAUDE_PROJECT_DIR}/.claude/hooks/main-freshness.mjs"]);
  });
});
