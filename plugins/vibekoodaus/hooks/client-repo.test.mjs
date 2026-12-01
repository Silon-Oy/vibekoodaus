// Run: node --test plugins/vibekoodaus/hooks/
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { checkClientRepoCommand, checkInstalledProfileEdit, clientRepoRoot } from "./client-repo.mjs";

function repo(branch, plugins = [{ name: "vibekoodaus" }, { name: "vibekoodaus-profiili" }]) {
  const root = mkdtempSync(path.join(os.tmpdir(), "client-repo-"));
  mkdirSync(path.join(root, ".claude-plugin"));
  mkdirSync(path.join(root, ".git"));
  mkdirSync(path.join(root, "plugins", "vibekoodaus-profiili"), { recursive: true });
  writeFileSync(path.join(root, ".claude-plugin", "marketplace.json"), JSON.stringify({ plugins }));
  writeFileSync(path.join(root, ".git", "HEAD"), `ref: refs/heads/${branch}\n`);
  return root;
}

test("recognises the client repository from a subdirectory", () => {
  const root = repo("main");
  assert.equal(clientRepoRoot(path.join(root, "plugins", "vibekoodaus-profiili")), root);
});

test("a marketplace without the profile plugin is not the client repository", () => {
  const root = repo("main", [{ name: "other" }]);
  assert.equal(clientRepoRoot(root), null);
  assert.equal(checkClientRepoCommand("git push", root), null);
});

test("refuses pushes to the main branch", () => {
  const onMain = repo("main");
  assert.ok(checkClientRepoCommand("git push", onMain));
  assert.ok(checkClientRepoCommand("git push origin main", repo("profiili/x")));
  assert.ok(checkClientRepoCommand("git push origin HEAD:main", repo("profiili/x")));
  assert.ok(checkClientRepoCommand("git push origin HEAD:refs/heads/master", repo("profiili/x")));
  assert.ok(checkClientRepoCommand(`cd ${onMain} && git push`, os.tmpdir()));
  assert.ok(checkClientRepoCommand(`git -C ${onMain} push`, os.tmpdir()));
});

test("allows pushes to a branch of its own", () => {
  const branch = repo("profiili/uusi-jarjestelma");
  assert.equal(checkClientRepoCommand("git push -u origin profiili/uusi-jarjestelma", branch), null);
  assert.equal(checkClientRepoCommand("git push", branch), null);
  assert.equal(checkClientRepoCommand("git push origin HEAD:profiili/x", repo("main")), null);
});

test("refuses merges", () => {
  const root = repo("profiili/x");
  assert.ok(checkClientRepoCommand("gh pr merge 3 --squash", root));
  assert.ok(checkClientRepoCommand("gh api -X PUT repos/o/vibekoodaus/pulls/3/merge", root));
});

test("leaves other repositories alone", () => {
  assert.equal(checkClientRepoCommand("git push origin main", os.tmpdir()), null);
});

test("refuses edits to the installed profile only", () => {
  const home = os.homedir();
  assert.ok(
    checkInstalledProfileEdit(
      path.join(home, ".claude", "plugins", "cache", "example-vibekoodaus", "vibekoodaus-profiili", "1.0.0", "skills", "vibekoodaus-profiili", "SKILL.md"),
    ),
  );
  assert.ok(
    checkInstalledProfileEdit(
      path.join(home, ".claude", "plugins", "marketplaces", "example-vibekoodaus", "plugins", "vibekoodaus-profiili", "skills", "vibekoodaus-profiili", "SKILL.md"),
    ),
  );
  assert.equal(
    checkInstalledProfileEdit(path.join(home, "work", "vibekoodaus", "plugins", "vibekoodaus-profiili", "skills", "vibekoodaus-profiili", "SKILL.md")),
    null,
  );
  assert.equal(checkInstalledProfileEdit(path.join(home, "work", "app", "src", "index.ts")), null);
});
