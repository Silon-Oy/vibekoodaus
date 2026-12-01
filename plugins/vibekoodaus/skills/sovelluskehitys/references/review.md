# The fresh look

Start a subagent with no conversation history. Give it the repository path and this file, and
ask it to report findings with file and line, most serious first, without fixing anything. It
looks for what the builder stops seeing:

1. **Login**: the app contains no login code of its own; identity comes only from the platform's
   verified token (on Cloudflare the Access token check in
   `references/platforms/cloudflare.md`); without the platform settings the app refuses every
   request, or in a public app every staff request.
2. **Permissions**: every read and write that a role should not have is refused on the server,
   with a test; nothing relies on hidden buttons, the URL or a value the browser sends.
3. **Secrets**: none in the repository, the browser bundle, logs or error messages.
4. **Data**: no business data committed; personal data limited to what the definition needs;
   nothing from `profile.data.forbidden`; data about people goes to an AI only as SKILL.md allows.
5. **Business systems**: what is written, where, by which identity; a preview before writing and a
   trace after (rung 3).
6. **Jobs**: every scheduled job fails loudly and someone is alerted; no one-off scripts left.
7. **Platform**: the platform file's per-app rules (on Cloudflare the config guard passes and the
   Access application covers the app's addresses).
8. **Public routes** (a public app): nothing for staff is reachable outside the login-protected
   prefix; public routes validate input, are rate-limited and return single rows by unguessable
   tokens with only the fields the page needs.
9. **Dependencies**: maintained, no known vulnerabilities, no strong copyleft licence unless the
   profile allows it.

Tell the user in plain language what was found and what you changed; record the date in `app.yaml`
under `review.fresh_look`.
