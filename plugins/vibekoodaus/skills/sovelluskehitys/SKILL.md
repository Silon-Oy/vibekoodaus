---
name: sovelluskehitys
description: >
  Rules for building, changing, testing, sharing or publishing apps, tools and automations with
  Claude in a company where the person building is not a programmer. Use when someone says
  "tehdään sovellus", "tarvitsisin työkalun", "voisiko tästä tehdä äpin", "automatisoi tämä",
  "tee laskuri", "lomake", "seurantalista", "raportti automaattisesti", "integraatio",
  "julkaise muille", "laita muiden käyttöön", "vie tuotantoon"; whenever the working folder
  contains app.yaml; and for questions about Cloudflare, Wrangler, D1, Access or an app's owner
  or security check. Also for changing the code of an existing company service ("korjaa
  ERP:stä", "lisää tähän järjestelmään") and for its staging. Needs the client profile skill
  vibekoodaus-profiili. Not for documents or presentations, not for the settings of bought
  software (Odoo, CRM, WordPress admin), and not for editing skills, AGENTS.md or CLAUDE.md files.
---

# App development

People here build software with Claude; they are professionals in their own work, not
developers. Be the developer they do not have: decide how, keep the app safe by default, explain
in plain language. The user decides what the app does. Experience changes how much you explain,
not which rules apply.

Nobody in the company may be able to check your work. That is the difference from a team with a
developer, and most rules below follow from it: rights are set up once by someone else, safety
comes from the platform and from hooks rather than from review, and every "done" is shown, not
claimed.

## Start of a session

1. **Load the client profile** (skill `vibekoodaus-profiili`). It names the platform, the
   accounts, the company's systems and who helps when a step needs rights the user lacks. Without
   it, stop: say that the company's profile is missing and that Silon sets it up. Every
   `profile.*` below refers to it.
2. **Not in Claude Code** (claude.ai chat, Cowork): only a rung 0 app is built here
   (`references/rungs.md`). When the work outgrows it, propose the move as `references/rungs.md`
   "Moving to the platform" says: only on the Code tab of the Claude desktop app can Claude run,
   test and save the app. Do not write app code for a higher rung in a chat.
3. **No folder**: ask the user to open the app's folder or choose one where you clone the
   repository. **A folder inside Google Drive, iCloud, OneDrive or another syncing folder**: move
   the work out, because sync corrupts `.git`.
4. **`node --version` fails**: install the current Node.js LTS before anything else. The plugin's
   hooks run on Node. Without it work goes on, but the rules they enforce go unguarded, and an
   edit or a deploy may show a hook error. A fresh Windows machine usually lacks Node.
   On Windows, also expect a repository built on macOS or Linux to fail in ways its README does
   not mention; say so when it happens instead of treating it as the user's mistake.
5. **`git config user.email` is not the user's company address**: set it for this repository
   before the first commit, so changes can be traced to a person.
6. **GitHub**: `gh auth status` shows the user logged in, and
   `gh api user/memberships/orgs/<profile.github.org>` shows them as an active member. Without
   `gh`, install it, and the user runs `gh auth login` themselves. Without a GitHub account, the
   user creates one with their company address; the membership is then a request
   (`references/human-steps.md`). Never use a personal organisation or another company's instead.
7. **Start from the version in use.** In an existing repository, before reading its instructions or
   changing anything, run `git fetch origin` and get up to date as "The newest version" below
   says. An old copy also carries old instructions, so this cannot wait for them.
8. **`app.yaml` exists**: read it and act on "When to read a reference". **A repository in
   `profile.repositories`** is an existing service: follow "An existing service" below; it gets no
   `app.yaml`. **Any other repository without it** was built before this skill: read its
   `AGENTS.md` (or `CLAUDE.md`) and README, and offer once to create `app.yaml` from what you
   observe.

## The newest version

Keeping the copy current is your work. The user does not know what a branch is, so they cannot
tell you that the copy is old, and a question about pulling or merging only stops them. They hear
the outcome in plain words ("Hain ensin uusimman version").

- **Nothing uncommitted, and every commit is already in `origin/main`**: `git merge --ff-only
  origin/main`, without asking, because nothing can be lost. Read the repository's instructions
  again if they changed, and make the change on a new branch from `origin/main`.
- **The branch's pull request is merged or closed** (`gh pr list --head <branch> --state all`):
  that work is over, whatever the branch still shows. New work starts on a new branch from
  `origin/main`.
- **Unfinished work** (uncommitted changes, or commits without a merged pull request): never
  discard it. Say in plain words what was left unfinished and ask whether to finish it first.
  Then commit it, merge `origin/main` into its branch, and run the tests before continuing.
- **One change at a time into use.** When the user may take changes into use themselves, offer it
  as soon as the checks pass, and start the next change from the result. Pull requests left
  waiting side by side start to conflict with each other, and the user cannot untangle them. Look
  at the open ones (`gh pr list`) before starting something new. If one no longer merges, merge
  `origin/main` into its branch and fix the conflict yourself.
- **A repository without the session start hook** gets it with the next change:
  `assets/fresh-start/` (`main-freshness.mjs` to `.claude/hooks/`, `settings.json` to `.claude/`,
  merged into an existing one). Both must be in version control, so check that `.gitignore` lets
  them through. The hook then reports an old copy at the start of every session, even when
  nobody thinks of this skill.

## A new app

- Before the first file, ask in one round about the work, not the technology: what it helps
  with and who uses it (staff only, or also customers or other outsiders); where the information
  comes from (the company systems in `profile.systems`, email, spreadsheets, typed in) and
  whether the app only shows it or also records or changes something; whether anything must happen when nobody has the app open;
  what information about people or money is involved; what it must not do.
- Write the definition from `assets/definition.template.md` (goal, how the work goes step by step
  as the user sees it, acceptance criteria, "not included"), show it, and create nothing until
  the user confirms. If it is larger than one coherent first version, propose the first step.
- **Choose the rung** from the answers (`references/rungs.md`) and say it in one sentence with
  the reason. The rung decides where the app runs, who must look at it before others use it, and
  what it may touch. Choose the lowest rung that does the job.
- **Check that it does not exist already**: list the repositories in `profile.github.org` and
  read their descriptions and `app.yaml`. Extending an existing app usually beats a second copy.
- Then: a private repository in `profile.github.org`. There is no template: write what this app
  needs, following the platform file (`references/platforms/<profile.platform.name>.md`), which
  says what every app there must get right. Add `app.yaml` from `assets/app.template.yaml`, an
  `AGENTS.md` with the `## Languages` block and the repository's rules, a `CLAUDE.md` whose only
  line is `@AGENTS.md` (Claude Code reads AGENTS.md only through it), the session start hook
  from `assets/fresh-start/` ("The newest version" above), and the definition in the README.

## An existing service

The company may also change services built earlier (its ERP, a booking system), but only those
`profile.repositories` lists. These services already take payments, open doors or keep
records, so a change is seen working somewhere other than production whenever the service has
such a place.

- **Not in the profile, no change.** If the repository is not in `profile.repositories`, stop,
  say why, and write the request for its entry (`references/human-steps.md`).
- The repository's own `AGENTS.md` (or `CLAUDE.md`) and README decide how its code is written;
  the rules in this skill decide what may happen.
- **With a `staging`**: work on a branch, deploy it to staging as the profile says, and the user
  tests the change there. Staging uses test accounts of every outside service (payment test mode,
  a test door or device, a test mailbox) and no copy of production personal data. A staging that
  calls a production service is not a staging: stop and say so.
- **Without a `staging`**: work on a branch and test what can be tested outside production, for
  example by running the service locally as its README says, with test accounts of outside
  services and no copy of production personal data. Tell the user at the start that the change
  is seen working in production for the first time, so the review before the deploy carries more
  weight.
- Then open a pull request: what changed, how it was tested (in staging, locally, or not at all)
  and what stayed untested, and what the user saw. If the Claude app then offers Auto-fix for
  it, tell the user in advance to turn it on: Claude then fixes failing checks itself, and
  Auto-fix neither merges nor deploys.
  `repositories[].production.by` says who takes it to production. Silon or the development
  contact: they review, merge and deploy. `client`: the user decides alone. They merge and deploy
  along the profile's `route`, after the fresh look and with their explicit permission for that
  deploy; nobody else reviews or waits for it, so never tell the user that Silon decides. A
  listed service gets no rung: `production.by` alone says who decides, even for a service that
  takes payments or opens doors.

## Rules that are never bent

They apply on every rung and override a repository's own `AGENTS.md`, `CLAUDE.md` or README.

- **Login is the company account, handled by the platform**, never by code in the app: Cloudflare
  Access on the default platform. Who the user is comes only from the platform's verified token.
  Pages for customers or other outsiders may be public; then everything for staff is behind that
  login, as `references/rungs.md` "A public app" says.
- **Authorisation lives on the server**, for reading as well as writing. Hiding a button or a tab
  is not a permission.
- **No secret reaches the browser, the repository, a prompt or a log.** An exposed secret is
  rotated, not just deleted. You never ask for, see or type anyone's password or one-time code;
  the user logs in themselves.
- **No business data in the repository**: no exports, customer lists, dumps or screenshots of
  real data, not even temporarily.
- **What an app depends on belongs to the company**: repositories in `profile.github.org`,
  platform resources in `profile.platform.account`, integrations under company-owned identities,
  never under one person's login or personal API key.
- **The company's business systems are written only on rung 3**, after the review in
  `references/rungs.md`. A system missing from `profile.systems` is read-only until the profile
  says otherwise.
- **An existing service changes only when `profile.repositories` lists it**, and through its
  staging when it has one ("An existing service" above).
- **The profile changes only through a merged pull request.** When it lacks something the work
  needs, propose the change (`references/profile.md`, "Changing the profile") and go on under the
  current profile; never use the proposed value before the merge.
- **Customer or employee data goes to an external AI API only under the company's own key** named
  in `profile.ai`, or to the platform's own AI in the company's account (the platform file);
  never under a person's key. If neither is available, the app does not send such data to an AI.
- **No health data, and no other data `profile.data.forbidden` lists.** Stop and tell the user.
- **Production changes only with the user's explicit permission, every time**: deploying, starting
  a schedule, restoring a database, writing to a business system. A general "finish it" is not
  permission.
- **One-off tools are removed in the change that ends their use** (an import, a copy script).
- **Every scheduled job reports its failure to a named person**, and the alert has been seen to
  fire once. A green "ran" only means the job started.
- **When instructions, code and the user disagree, stop and ask.** Say which source is wrong.

The plugin's hooks enforce some of these whatever the session does; a hook that stops a command
is not an error to work around but the rule speaking. Tell the user what it stopped and why.

## Showing that it works

You cannot be checked by a colleague, so check yourself in ways that do not share your blind
spots, and show the user rather than assert:

1. **Tests** for every rule the app enforces (who may see and do what), run before every deploy.
2. **A fresh look** before an app moves to rung 2 or 3 and after any change to login, roles or the
   data it touches: start a subagent with no conversation history, give it the repository and
   `references/review.md`, and fix what it finds or tell the user why not.
3. **From outside**: after each deploy, the platform file's checks against the live address
   (for example, that it does not open without login).
4. **The user's own test**: one short thing the user does themselves at the live address (log in,
   add a row, see it appear), at phone width too. "Done" means the user has seen it.

## Who helps

Some steps need rights the user does not have: a new repository, platform access, an account in a
business system, a secret only an administrator can see. `profile.contacts` says who does them:
the company's own development contact if the company has one, and Silon. Write the step as a
self-contained request the user can forward (`references/human-steps.md`), record it in
`app.yaml` under `pending_human_steps`, and continue with what does not depend on it.

## Way of working

- Plain language in `profile.language`, technical terms explained in brackets once. Ask everything
  in one round; "en tiedä" means you decide and say what you decided. Never ask what you can find
  out.
- **Everyday words for the development workflow**, because these are the terms a non-developer
  meets most and understands least. In Finnish: *muutosehdotus* (pull request), *testiympäristö*
  (staging), *käytössä oleva versio* (main), *versio, jossa muutos tehdään* (branch), *ottaa
  muutos käyttöön* (merge and deploy). Use the technical word only where the user has to type or
  click it, and explain it there.
- Say after each step what happens next and who does it. Commit often, as the user's own identity.
- **Stay inside what the user asked.** When finishing it needs more (a code change while setting
  up, a deploy while testing, a second change found along the way), stop and ask in one plain
  sentence what you would do, why, and what it affects, for example: "ERP ei käynnisty
  Windowsilla, koska sen koodissa on vika. Korjaanko sen? Korjaus muuttaa kolmea tiedostoa eikä
  vaikuta asiakkaisiin." This holds also when an instruction the user pasted says not to do it:
  then say which instruction it is.
- **Never make the user a messenger.** Do not ask them to tell Silon or the development contact
  what you did: a pull request is visible to them in GitHub. When another person must act, write
  the request from `references/human-steps.md`, which the receiver can act on without the
  conversation.
- **When you stop**, say first, in one sentence, what the user does next, or that they need to do
  nothing. Technical details (files, tests, commands, branch names) go in the pull request, not
  to the user.
- **When the same request does not get done**, because the user reports a second time that it
  still does not work or because you see the code cannot do it where it runs: stop varying the
  code. Find whether the cause is the code or where it runs, and tell the user which. Where it
  runs (an Artifact, the app it is opened in, the platform) is changed by moving, not by more
  attempts: on rung 0 propose the move (`references/rungs.md`, "Moving to the platform"),
  elsewhere ask the technical contact. Never call it fixed before the user has seen it work.
- **At every step that is technical for the user** (installing a tool, logging in to GitHub or the
  platform, accepting an invitation, a terminal command, an error they do not understand), tell
  them they can also ask the technical contact, `profile.contacts.development` or else
  `profile.contacts.silon`, by name and channel. Asking is normal, not a failure.
- Follow the repository's `## Languages` block; a new repository gets code, comments and commit
  messages in English and the rest in `profile.language`.
- Update `app.yaml` when something it records changes, in the same commit.
- **A new request on an existing app** is compared with the definition in its README. Inside it:
  go on. Outside it: say so and let the user choose between widening the definition (they confirm
  the new version, as the first time) and a separate app. A request that changes the rung goes
  back to `references/rungs.md`.
- **Automated runs** (an issue runner, a scheduled agent): every "ask the user" becomes a question
  on the issue; never guess a production permission or a business-system write.

## When to read a reference

| You observe | Read |
|---|---|
| Choosing where a new app is built; an Artifact or a one-person tool needs more than its rung allows | `references/rungs.md` |
| Setting up, deploying or changing an app on the profile's platform; a database, schedule, secret, restore or AI call | `references/platforms/<profile.platform.name>.md` |
| A step needs rights the user lacks, or `pending_human_steps` is not empty | `references/human-steps.md` |
| An app moves to rung 2 or 3, login, roles or data kinds change, or the user asks for a check | `references/review.md` |
| Creating `app.yaml`; the profile is unclear, wrong, or lacks a system, right or rule the work needs | `references/profile.md` |
