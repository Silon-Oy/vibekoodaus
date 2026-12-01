#!/usr/bin/env node
// PreToolUse hook for shell commands. Two guards:
// 1. A D1 Time Travel restore overwrites the whole database, and Wrangler
//    answers its own confirmation with yes in a non-interactive shell, so the
//    user is asked here instead.
// 2. A Wrangler deploy is refused when wrangler.jsonc would let requests
//    bypass Cloudflare Access or does not name the account.
// 3. In the client's plugin repository, a push to the main branch and a merge
//    are refused: a profile change takes effect only when a person merges it.
// Written in Node so it runs the same on macOS and Windows.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { checkClientRepoCommand } from "./client-repo.mjs";
import { checkConfigFile } from "./wrangler-config.mjs";

function respond(decision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: decision, permissionDecisionReason: reason },
    }),
  );
  process.exit(0);
}

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0); // Not our input format; let the normal permission flow decide.
}
const command = String(input?.tool_input?.command ?? "");
const cwd = String(input?.cwd ?? process.cwd());

if (/\bd1\s+time-travel\s+restore\b/.test(command)) {
  respond(
    "ask",
    "Palautus korvaa koko tietokannan aiemmalla tilalla, ja kaikki sen jälkeen tallennettu katoaa. " +
      "Kysy käyttäjältä lupa tähän palautukseen ja kerro, mihin hetkeen palautetaan ja millä kirjanmerkillä palautuksen voi perua.",
  );
}

const clientRepoRefusal = checkClientRepoCommand(command, cwd);
if (clientRepoRefusal) respond("deny", clientRepoRefusal);

const deploy = /\bwrangler(@[\w.-]+)?\s+(deploy|versions\s+deploy|publish)\b/.test(command);
if (deploy) {
  const configArg = command.match(/(?:-c|--config)[ =]("[^"]+"|'[^']+'|\S+)/);
  const candidates = configArg
    ? [configArg[1].replace(/^["']|["']$/g, "")]
    : ["wrangler.jsonc", "wrangler.json"];
  const file = candidates.map((f) => path.resolve(cwd, f)).find((f) => existsSync(f));
  if (!file) {
    respond("deny", "Julkaisu pysäytettiin: wrangler.jsonc-tiedostoa ei löytynyt, joten asetuksia ei voitu tarkistaa.");
  }
  const errors = checkConfigFile(file);
  if (errors.length) {
    respond("deny", `Julkaisu pysäytettiin, koska asetukset päästäisivät sovellukseen kirjautumisen ohi tai väärälle tilille:\n${errors.join("\n")}`);
  }
}
process.exit(0);
