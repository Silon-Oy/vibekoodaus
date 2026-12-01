#!/usr/bin/env node
// PreToolUse hook for file edits: refuses edits to the installed copy of the company profile.
import { readFileSync } from "node:fs";
import { checkInstalledProfileEdit } from "./client-repo.mjs";

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0); // Not our input format; let the normal permission flow decide.
}
const filePath = input?.tool_input?.file_path ?? input?.tool_input?.notebook_path;
const reason = filePath ? checkInstalledProfileEdit(String(filePath)) : null;
if (reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
    }),
  );
}
process.exit(0);
