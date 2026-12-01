# Rungs

An app sits on one rung. The rung decides where it runs, what it may touch and who must look at
it before other people rely on it. Choose the lowest rung that does the job, and move up only
when the app needs it. Moving up is a change of its own: re-read this file and do what the new
rung requires before anyone uses the new capability.

| Rung | What it is | Where | Before others use it |
|---|---|---|---|
| 0 | A calculator, checklist or small tracker; data typed in by hand; nothing happens when nobody has it open | A Claude Artifact in the chat; no repository | Nothing beyond the rules below |
| 1 | A tool only its maker uses, on their own computer (processing files, a one-person helper) | A repository in `profile.github.org`, run locally | It is not shared; sharing makes it rung 2 |
| 2 | Used by other people (also people outside the company: "A public app"), or reads the company's systems, or runs on a schedule | The profile's platform (`references/platforms/`) | Tests, the fresh look (`review.md`), the platform's live checks, the user's own test; `app.yaml` names the owner |
| 3 | Writes to a business system in `profile.systems`, handles personal data beyond colleagues' names and work addresses, moves money, or the whole company depends on it | Same as rung 2 | Everything on rung 2, and a person in `profile.contacts.review` has looked at it and said yes; record who and when in `app.yaml` `review` |

## Rung 0: Artifacts

- Only data the company already allows in Claude chats (`profile.data.artifacts`). An Artifact's
  shared storage is not in the EU and is visible to everyone the Artifact is shared with.
- No schedule, no server-side secret, no calls to the company's systems except through the
  viewer's own connectors.

## Moving to the platform

An Artifact that outgrows rung 0 gets worked around inside the chat, and the workaround is where
data leaks or quietly disappears. So propose the move the first time the work needs one of:
- something to happen when nobody has it open (a reminder, a nightly report);
- a key or a company system the viewer's own connectors do not reach, an AI call included;
- data `profile.data.artifacts` does not allow, or data that must stay in the EU or be kept
  reliably for longer than the chat;
- several people working on the same records, each seeing only what they may, or people outside
  the company using it.

A rung 1 tool that others start to need moves the same way. Propose it once, in plain words: what
the current form cannot do, what changes (it is built on the Code tab of the Claude desktop app
and runs on the company's own platform behind the company login), and that the Artifact so far is
the starting point of the definition. Then, on the Code tab, check the user's access to the
platform (the platform file, "The user's access") before the first deploy. If the user wants to
stay in the Artifact, keep it within rung 0 and say what it will not do.

## A public app

An app that customers or other outsiders use without logging in (a booking page, a QR payment, an
order form), with a staff side behind the company login. Anyone on the internet can send it
requests, so a mistake is found by strangers, not colleagues.

- It is at least rung 2. It is rung 3 when the public side takes payments, collects personal
  data (names, phone numbers, email addresses of customers) or writes to a business system.
- Ask in the definition which pages are public and which are for staff; everything for staff is
  behind the platform login (the platform file's "A public app").
- The fresh look (`review.md`) is done before the first public release, not only before rung 2.

## Rung 3: the review

The review exists because a mistake here reaches people and systems outside the app, and nobody
in the company can catch it. It is not a formality and it does not move to the user:

- Ask the person in `profile.contacts.review` through `human-steps.md`, with the repository, what
  the app writes and where, and the result of the fresh look.
- Until they answer, the app may run in a test environment of the business system or with writes
  switched off, never against production data.
- A write to a business system is built so that it can be checked before it happens (a preview
  of what will change) and traced afterwards (who, when, what).
