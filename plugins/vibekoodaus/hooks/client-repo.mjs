// Rules for the client's own plugin repository (<org>/vibekoodaus), which holds the company
// profile. A session may propose a profile change on a branch, but the change takes effect only
// when a person merges it, so pushing to the main branch and merging are refused here.
import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const PROFILE_PLUGIN = "vibekoodaus-profiili";
const MAIN_BRANCHES = new Set(["main", "master"]);

// The root of the client's plugin repository containing dir, or null.
export function clientRepoRoot(dir) {
  let current = path.resolve(dir);
  for (;;) {
    const manifest = path.join(current, ".claude-plugin", "marketplace.json");
    if (existsSync(manifest)) {
      try {
        const plugins = JSON.parse(readFileSync(manifest, "utf8")).plugins ?? [];
        if (plugins.some((p) => p?.name === PROFILE_PLUGIN)) return current;
      } catch {
        // An unreadable manifest is not ours to judge.
      }
    }
    const parent = path.dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}

function currentBranch(root) {
  try {
    const head = readFileSync(path.join(root, ".git", "HEAD"), "utf8").trim();
    return head.startsWith("ref: refs/heads/") ? head.slice("ref: refs/heads/".length) : null;
  } catch {
    return null;
  }
}

function expandHome(p) {
  return p.replace(/^~(?=$|[\\/])/, os.homedir());
}

// The directory a command runs git in: `git -C <dir>` or a leading `cd <dir>`, else cwd.
function commandDir(command, cwd) {
  const unquote = (s) => s.replace(/^["']|["']$/g, "");
  const gitC = command.match(/\bgit\s+-C\s+("[^"]+"|'[^']+'|\S+)/);
  if (gitC) return path.resolve(cwd, expandHome(unquote(gitC[1])));
  const cd = command.match(/(?:^|[;&|]\s*)cd\s+("[^"]+"|'[^']+'|[^\s;&|]+)/);
  if (cd) return path.resolve(cwd, expandHome(unquote(cd[1])));
  return cwd;
}

// The reason a shell command is refused in the client's plugin repository, or null.
export function checkClientRepoCommand(command, cwd) {
  const pushes = /\bgit\b[^;&|]*\bpush\b/.test(command);
  const merges =
    /\bgh\s+pr\s+merge\b/.test(command) || /\bgh\s+api\b[^;&|]*(\/pulls\/\d+\/merge|\/merges)\b/.test(command);
  if (!pushes && !merges) return null;

  const root = clientRepoRoot(commandDir(command, cwd));
  if (!root) return null;

  if (merges) {
    return (
      "Profiilin muutoksen yhdistää ihminen, ei sessio: kuvaavan tai tiukentavan muutoksen " +
      "profile.contacts.owner, oikeuksia lisäävän profile.contacts.review. Jätä pull request heille."
    );
  }
  const pushSegment = command.slice(command.search(/\bpush\b/));
  const refspecs = [...pushSegment.matchAll(/(?:^|\s)[+]?[^\s:]*:([^\s;&|]+)/g)].map((m) => m[1]);
  const namesMain = /(^|[\s:/])(main|master)(\s|$|[;&|])/.test(pushSegment);
  const targetsMain = refspecs.some((t) => MAIN_BRANCHES.has(t.replace(/^refs\/heads\//, "")));
  const onMain = MAIN_BRANCHES.has(currentBranch(root) ?? "");
  if (targetsMain || (refspecs.length === 0 && (namesMain || onMain))) {
    return (
      "Profiilia ei viedä suoraan päähaaraan. Tee muutos omaan haaraan (profiili/<aihe>) ja avaa " +
      "pull request, kuten references/profile.md (Changing the profile) sanoo."
    );
  }
  return null;
}

// The reason a file edit is refused, or null: the installed copy of the profile is replaced on the
// next update, so editing it would change the rules for this session only and leave no trace.
export function checkInstalledProfileEdit(filePath) {
  const parts = path.resolve(filePath).split(/[\\/]/);
  const installed = parts.some((p, i) => p === "plugins" && ["cache", "marketplaces"].includes(parts[i + 1]));
  if (installed && parts.includes(PROFILE_PLUGIN)) {
    return (
      "Asennettua profiilia ei muokata. Ehdota muutos pull requestina asiakkaan plugin-repoon, " +
      "kuten references/profile.md (Changing the profile) sanoo."
    );
  }
  return null;
}
