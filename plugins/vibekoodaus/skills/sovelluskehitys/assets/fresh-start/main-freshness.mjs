// SessionStart hook: tells Claude when origin/main on GitHub has commits this
// checkout lacks, and what to do about it. The user is not a developer, so
// Claude gets the steps and the user only hears the outcome in plain words.
//
// The hook only fetches: it never changes a file or a local branch, and it
// always exits 0 so that a session starts normally without a network or a login.
// Node instead of a shell script, because some users work on Windows.
import { execFileSync } from "node:child_process";

const FETCH_TIMEOUT_MS = 8000;
const LOCAL_TIMEOUT_MS = 3000;

function git(args, options = {}) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    timeout: LOCAL_TIMEOUT_MS,
    windowsHide: true,
    ...options,
  }).trim();
}

function tryGit(args, options) {
  try {
    return git(args, options);
  } catch {
    return null;
  }
}

/** Nobody is there to read the message in an automated run (claude -p, an issue runner). */
function isUnattended(env) {
  return env.RUN_ISSUES_AUTO === "1" || (env.CLAUDE_CODE_ENTRYPOINT ?? "").startsWith("sdk-");
}

/** Environment in which git fails instead of waiting for a password. */
function nonInteractiveEnv() {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" };
  const hasOwnSsh = env.GIT_SSH || env.GIT_SSH_COMMAND || tryGit(["config", "core.sshCommand"]);
  if (!hasOwnSsh) env.GIT_SSH_COMMAND = "ssh -o BatchMode=yes";
  return env;
}

function buildMessage() {
  if (tryGit(["remote", "get-url", "origin"]) === null) return null;

  const fetched =
    tryGit(["fetch", "--quiet", "--no-tags", "origin", "main"], {
      timeout: FETCH_TIMEOUT_MS,
      env: nonInteractiveEnv(),
    }) !== null;

  // After a failed fetch the last known origin/main can still be ahead.
  const behind = Number(tryGit(["rev-list", "--count", "HEAD..origin/main"]) ?? 0);
  if (behind === 0) {
    return fetched
      ? null
      : "Could not check GitHub for a newer version (no network or no access), so this copy may be out of date. Tell the user in one short, plain sentence, and fetch again before the first change.";
  }

  const branch = tryGit(["symbolic-ref", "--short", "--quiet", "HEAD"]) ?? "(detached HEAD)";
  const ahead = Number(tryGit(["rev-list", "--count", "origin/main..HEAD"]) ?? 1);
  // A failed status counts as changes: never suggest an update on a guess.
  const isDirty = tryGit(["status", "--porcelain", "--untracked-files=no"]) !== "";

  const situation = `This copy is out of date: origin/main on GitHub has ${behind} commit(s) it lacks (branch: ${branch}).`;
  const plain =
    "Getting up to date is your job: do not ask the user to pull, switch or merge, and speak without git terms.";

  if (isDirty) {
    return `${situation} There are also uncommitted changes. ${plain} Never discard them. Find out what they are, tell the user in plain words what was left unfinished, and ask whether to finish it first. Save them on their own branch before bringing in origin/main.`;
  }
  if (ahead > 0) {
    return `${situation} The branch also has ${ahead} commit(s) that origin/main lacks. ${plain} Check the branch's pull request first (gh pr list --head <branch> --state all). Merged or closed: that work is over, so start new work on a new branch from origin/main. Open or none: it is unfinished, so tell the user in plain words what it is, ask whether to finish it first, and merge origin/main into it before continuing.`;
  }
  return `${situation} Nothing local can be lost. ${plain} Before the first task run: git merge --ff-only origin/main. Then read CLAUDE.md and the files it imports again, because this session loaded the old versions, and tell the user in one sentence that the newest version is in use. Make new changes on a new branch from origin/main.`;
}

if (!isUnattended(process.env)) {
  const message = buildMessage();
  if (message) {
    console.log(
      JSON.stringify({
        hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: message },
      }),
    );
  }
}
