#!/usr/bin/env node
// Refuses a Wrangler config that would let requests reach the Worker without
// passing Cloudflare Access. Used by the pre-deploy hook (guard-commands.mjs)
// and runnable in CI.
//
// Usage: node wrangler-config.mjs <wrangler.jsonc>...
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Removes // and /* */ comments and trailing commas outside strings.
function parseJsonc(text) {
  let out = "";
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];
    if (inString) {
      out += c;
      if (c === "\\") out += text[++i] ?? "";
      else if (c === '"') inString = false;
    } else if (c === '"') {
      inString = true;
      out += c;
    } else if (c === "/" && next === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      out += "\n";
    } else if (c === "/" && next === "*") {
      i += 2;
      while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i++;
    } else {
      out += c;
    }
  }
  return JSON.parse(out.replace(/,(\s*[}\]])/g, "$1"));
}

// Each rule returns an error message, or null when the config passes.
const rules = [
  (c) => (typeof c.account_id === "string" && c.account_id ? null : '"account_id" puuttuu: julkaisu voisi osua toisen asiakkaan tilille'),
  (c) => (c.workers_dev === false ? null : '"workers_dev": false puuttuu: *.workers.dev-osoite ohittaisi Accessin'),
  (c) => (c.preview_urls === false ? null : '"preview_urls": false puuttuu: esikatseluosoitteet ohittaisivat Accessin'),
  // A Worker without routes (e.g. one that only runs on a schedule) has no
  // address at all once workers_dev and preview_urls are off.
  (c) =>
    (c.routes ?? []).every((r) => r && r.custom_domain === true)
      ? null
      : "Reittien pitää olla custom domain -reittejä, jotka Access suojaa (ei zone-reittejä tai kuvioita)",
  (c) => {
    // Require both in every environment explicitly, whatever Wrangler inherits.
    const bad = Object.entries(c.env ?? {}).filter(([, e]) => e.workers_dev !== false || e.preview_urls !== false);
    return bad.length ? `Ympäristöt ${bad.map(([n]) => n).join(", ")}: workers_dev ja preview_urls pitää olla false` : null;
  },
];

export function checkConfigFile(file) {
  let config;
  try {
    config = parseJsonc(readFileSync(file, "utf8"));
  } catch (err) {
    return [`${file}: ei voi lukea (${err.message})`];
  }
  return rules.map((rule) => rule(config)).filter(Boolean).map((e) => `${file}: ${e}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2);
  const errors = files.flatMap(checkConfigFile);
  for (const e of errors) console.error(e);
  if (errors.length) process.exit(1);
  console.log(`OK: ${files.length} config(s)`);
}
