# Cloudflare: Workers + D1 + Access

The default platform for new clients. The app runs on Workers, its data is in D1 (SQLite) in the
EU jurisdiction, and Cloudflare Access logs people in with the company's Google or Microsoft
accounts before any request reaches the app. The app contains no login code. That removes the
failure that was most serious in earlier client audits: apps that opened without login, or with a
home-made login that checked too little.

Everything here was verified on Silon's own account with a proof-of-concept app. There is no
template repository: each app is written for its own needs, and this file says what every app on
the platform must get right.

## One-time account setup

Done once per client by Silon or the development contact named in the client profile. Without it
the first app cannot be published. The account belongs to the client; Silon works in it as a
member.

1. **Account id into the profile.** A Wrangler login sees every account the person can reach
   (Silon's login sees several clients), so every `wrangler.jsonc` names `account_id`
   explicitly. Without it a deploy can land in another client's account.
2. **workers.dev subdomain.** Cron triggers refuse to deploy until the account has one, even
   when every app has its own workers.dev address switched off. Create it once
   (`PUT /accounts/{id}/workers/subdomain`); it exposes nothing by itself.
3. **Zero Trust and a login method.**
   - Google Workspace: an OAuth client in the client's own Google Cloud project, consent screen
     audience **Internal** (only the client's accounts can sign in), redirect URI
     `https://<team>.cloudflareaccess.com/cdn-cgi/access/callback`, added in Access as the
     **Google** login method. Google shows the client secret only once; the person creating the
     client pastes it into Access. Claude never types it.
   - Microsoft 365: Microsoft Entra ID as the login method. Not yet verified on a real tenant
     (see the end).
   - One-time PIN by email stays available as a fallback login.
4. **A reusable Access policy for the whole company** ("emails ending in @<domain>"). An app
   whose data is narrower gets its own, narrower policy.
5. **Alert email.** Email Service sending onboarded on a subdomain such as
   `valvonta.<domain>`. All its DNS records, including a strict DMARC record, go on that
   subdomain, so the company's own mail on the root domain is untouched. Recipients are verified
   destination addresses: the profile's contact and Silon. Sending to verified addresses works
   on the Workers Free plan.
6. **The account watcher (`ops-watch`).** Silon deploys it from
   `Silon-Oy/vibekoodaus-cloudflare-poc` (`ops-watch/`), once with an account API token that can only
   read: D1 Read, Account Analytics Read, Workers Metadata Read-Only. Then prove it: deploy once
   with the cron at every minute and the size threshold at 1 byte, wait for the email, and
   deploy the normal settings again. A `wrangler secret put` that says "Success" proves nothing;
   the watcher's log does (Workers › ops-watch › Observability).

## The user's access

Checked when an app moves to this platform (`rungs.md`, "Moving to the platform"), not at every
session start. Work on the repository, the tests and `wrangler dev` go on meanwhile; none of them
needs an account.

1. `npx wrangler whoami` lists `profile.platform.account.account_id`: ready.
2. Not logged in: the user runs `npx wrangler login`, which opens the browser. They sign in
   themselves.
3. No Cloudflare login, or the account is not in the list: request access
   (`human-steps.md`, "Access to the profile's platform account"). Cloudflare emails an invitation
   to the user's company address; accepting it creates their Cloudflare login, with a password
   they choose. Walk them through it step by step, then step 2.

## Per app

**Before the first file**, decide D1 or Postgres. Choose Postgres from the start when the app
mirrors ERP data, runs heavy reports, or has many people writing at the same time. D1 queues
writes, and moving later is more work than starting right. The watcher catches the apps that
grow unexpectedly. Everything else starts on D1.

**`wrangler.jsonc`** must have:
- `account_id` from the profile.
- `workers_dev: false` and `preview_urls: false`, and only `custom_domain` routes. Both
  addresses would reach the app without Access. The plugin's hook refuses `wrangler deploy` when
  the config breaks this or lacks `account_id`. CI runs the same check from a copy of the
  plugin's `hooks/wrangler-config.mjs` in the app's `scripts/`; when the plugin's version
  changes, replace the copy. The hook reads `wrangler.jsonc` from the session's working
  directory or the file named with `-c`, so deploy from the app's directory or pass `-c`.
- D1 created with `wrangler d1 create <name> --jurisdiction=eu`. The jurisdiction cannot be added
  later. Check it: the D1 API returns `"jurisdiction": "eu"` for the database.
- `observability.enabled: true`, so failures can be read afterwards.

**Order of the first deploy:**
1. Create the D1 database, apply `migrations/d1`, deploy. With `ACCESS_TEAM_DOMAIN` and
   `ACCESS_AUD` empty the app refuses every request (403). That is the intended state.
2. Create the Access application in Zero Trust (a public app: see "A public app"): destination
   the app's hostname **and** the Worker itself (destination type Workers, "production and preview URLs"), policy as decided in
   the definition. Two layers: the Worker destination covers its own addresses even if a config
   guard is ever bypassed.
3. Read the application's AUD tag from the login redirect, which needs no dashboard access:
   `curl -s -o /dev/null -w '%{redirect_url}' https://<host>/` contains `kid=<AUD>`. Set
   `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`, deploy again.
4. Verify: the hostname answers `302` to `<team>.cloudflareaccess.com`, the workers.dev address
   answers `404`, and a request with a forged `Cf-Access-Jwt-Assertion` header answers `403`.
   Then the user logs in once and sees their own address on the page.

**Who the user is** comes only from the verified Access token: never from a form field, a header
the browser sets, or the URL. The Worker verifies the `Cf-Access-Jwt-Assertion` header on every
request with a maintained JWT library (`jose`): the signature against
`https://<team>/cdn-cgi/access/certs`, issuer `https://<team>`, audience `ACCESS_AUD`, and an
`email` claim present. It answers 403 when verification fails, and to every request while
`ACCESS_TEAM_DOMAIN` or `ACCESS_AUD` is empty. Tests cover a missing, a forged and a
wrong-audience token. Roles are a table in the app's own database keyed by
that email, checked on the server for every action that reads or writes data the role should not
have. Access answers "is this a company account"; the app still answers "may this person do this".

**Data layer.** The app talks to the repository interface only. Each table has a D1 schema and a
Postgres schema, and each change has a migration in both `migrations/d1` and `migrations/pg`.
The repository tests run against both, in CI against a Postgres service. A Postgres side that no
test exercises rots unnoticed, and the move becomes a rewrite exactly when it is needed.

**Scheduled jobs** are cron triggers. A job that fails throws, so the invocation is recorded as
failed; the watcher alerts on every failed cron run and on a schedule that has not run for a
day. A job that catches its own error and returns looks successful to everyone.

**Secrets** go in with `wrangler secret put`, typed or piped by the person who has the value.
After setting one, run the code that uses it once and read the log. A secret set through the
clipboard has been seen to store a wrong value while Wrangler reported success.

**AI calls** go from the Worker, never from the browser.
- Transcription and embeddings: try Workers AI first (the `ai` binding). It runs in the client's
  own account, so it needs no key and adds no new processor of personal data. Models:
  https://developers.cloudflare.com/workers-ai/models/. Before choosing it, run a real recording
  or text in `profile.language` through it and let the user judge the result.
- Everything else, and what Workers AI does not do well enough: the service in `profile.ai`,
  with the app's own key (`human-steps.md`) set as a secret. Check once that the OpenRouter
  organisation allows only zero-data-retention endpoints.
- Every call has a timeout, and a failed call shows the user an error, not an empty result.

## A public app

An app that customers or other people outside the company use without logging in, with a staff
side behind the company login (`rungs.md`, "A public app"). Everything above applies, and what it
says about every request applies to every staff route. The differences:

- **Access covers only the staff paths.** Put everything staff use under one prefix, pages and
  API alike (for example `/admin`). The Access application's destination is the hostname with
  that path. Do not add the Worker destination: it would put the whole app behind the login.
  `workers_dev` and `preview_urls` stay `false`.
- **The Worker's own check is what protects the staff side; Access in front is the second
  layer.** One middleware on the prefix verifies the Access token for every staff route, and no
  staff route is reachable outside the prefix. A path that slips past Access's matching (another
  case, an encoded slash, a trailing segment) still gets 403 from the Worker.
- **Public routes never read the Access header** and never return staff data.
- **Every public route that writes or sends** (an order, a form, an email) validates its input
  on the server, is rate-limited (the Workers Rate Limiting binding), and, when a person submits
  it, is protected by Turnstile. A public route does not list rows; it returns one row found by
  an unguessable token (random, not a sequential id), and only the fields the page needs.
- **Customers have no login in the app.** If the definition needs customer accounts, stop: it is
  a rung 3 design question for `profile.contacts.review`.
- **Checks after each deploy**, in addition to the ones above: a public page answers 200 without
  login; a staff page answers 302 to `<team>.cloudflareaccess.com`; a staff API call with a forged
  `Cf-Access-Jwt-Assertion` answers 403, also with the prefix in another case and with an encoded
  slash.

## Changing data and restoring

D1 Time Travel restores a whole database to an earlier point. Its retention depends on the plan:
https://developers.cloudflare.com/d1/reference/time-travel/

- **Before any one-off write to production data** (an import, a fix run by hand, a migration
  that rewrites rows), take a bookmark: `wrangler d1 time-travel info <db> --json` and write it
  in the pull request or the user's notes. Restore to that bookmark, not to a time: a restore by
  timestamp landed before the rows it was meant to keep.
- **Restore only with the user's explicit permission, each time.** In a non-interactive shell
  Wrangler answers its own "overwrite the whole database?" question with yes, so nothing stops
  an agent but the rule. The plugin's hook stops `wrangler d1 time-travel restore` and asks.
- A restore prints the bookmark to undo it. Give it to the user with the result.

## Moving a database to Postgres

When the watcher warns about size or slow queries, or the definition changes:
1. Create the Postgres database in an EU region with the provider in the client profile, and
   apply `migrations/pg`.
2. `wrangler hyperdrive create` with its connection string; add the `HYPERDRIVE` binding.
3. Copy the data with a one-off script that reads D1 through Wrangler's `getPlatformProxy` and
   writes through the Postgres schema. It converts types through the schemas, refuses a target
   table that already has rows, copies in batches inside one transaction, resets each serial
   sequence (without that the next insert collides with row 1), and compares row counts at the
   end.
4. Switch `DB_BACKEND` to `postgres`, deploy, and check the app as the user.
5. Delete the copy script in the same change. A one-off script left in place is the easiest way
   to destroy production data later.

Local development against Postgres through Hyperdrive needs a connection string with a password
(`localConnectionString`), even when the local server would not ask for one.

## Known traps

- The `account_id` in a `wrangler.jsonc` overrides `CLOUDFLARE_ACCOUNT_ID`. A command such as
  `wrangler d1 create` run in a folder whose config names another account creates the resource
  there. Run account-level commands with `-c` pointing at the config of the account you mean.

- Analytics names a cron run's event type `cron`, not `scheduled` as the handler is called.
- A new Worker appears in analytics as `__unknown__` for a while, so the first alerts for a new
  app may not name it.
- `@cloudflare/vitest-pool-workers` is deprecated; tests use `@cloudflare/vitest-plugin`.
  Installing it with npm 10 needs `--legacy-peer-deps`.
- Changes to cron schedules can take minutes to take effect; a test that waits for a cron run
  waits for at least that long before deciding it failed.

## Not yet verified

- Login with Microsoft Entra ID: verify with the first Microsoft client before promising it.
- A public app with Access on a path only: verify the checks in "A public app" on the first one
  before promising it.
- Moving to Postgres against a hosted EU Postgres (verified locally only).
- AI calls: Workers AI transcription in Finnish, and OpenRouter's zero-data-retention setting.
- The plugin's hooks on Windows.
