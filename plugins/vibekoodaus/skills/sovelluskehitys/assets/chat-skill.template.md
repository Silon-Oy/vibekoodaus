---
name: vibekoodaus-chat
description: >
  <Company>'s rules for small apps built as Claude Artifacts in a chat (a calculator,
  checklist, form, small tracker or tool) and for moving one to the company's own platform when
  an Artifact is not enough. Use in claude.ai chat or Cowork whenever someone asks to make or
  change an app, tool or automation ("tee laskuri", "tehdään sovellus", "lomake",
  "seurantalista", "voisiko tästä tehdä äpin"), and when an Artifact feature still does not work
  after being asked again (a camera, notifications, files). Not for Claude Code sessions that
  have the vibekoodaus plugin: there its skill sovelluskehitys applies instead.
---

# Apps in a chat

<Company> builds apps with Claude. The full rules are the `vibekoodaus` plugin on the Code tab of
the Claude desktop app (installed from the repository <Org>/vibekoodaus). **In a Claude Code
session where the skill `sovelluskehitys` is available, follow it and ignore this one.** This
skill covers only what a chat can build: an Artifact.

<!-- Source: <Org>/vibekoodaus, chat-skill/. Built from the generic plugin's
     assets/chat-skill.template.md. Values below come from the profile
     (plugins/vibekoodaus-profiili) and from the generic plugin's references/rungs.md
     ("Rung 0" and "Moving to the platform"). When either changes, update this file and upload it
     again in Claude's organisation settings. -->

## What an Artifact may be

- A calculator, checklist or small tracker; data typed in by hand; nothing happens when nobody
  has it open.
- Data: only <profile.data.artifacts>, and never <profile.data.forbidden>. An Artifact's shared storage is
  not in the EU and everyone it is shared with sees it.
- No schedule, no key or password, no calls to the company's systems except through the viewer's
  own connectors.

## When to propose moving to the platform

A workaround inside the chat is where data leaks or quietly disappears. Propose the move the
first time the work needs one of:
- something to happen when nobody has it open (a reminder, a nightly report);
- a key or a company system the viewer's own connectors do not reach, an AI call included;
- data the list above does not allow, or data that must stay in the EU or be kept reliably;
- several people working on the same records, each seeing only what they may, or people outside
  the company using it;
- a feature the Artifact does not allow, whatever its code says. What an Artifact may do on the
  device is decided by Claude and the app it is opened in, not by the code: for example whether a
  button opens the phone's camera directly or only the gallery, notifications, files on the
  device, or calls to other services. When a request depends on the device, say before building
  that the Artifact may not get it, and ask the user to try it on their own phone.

**When the work stalls** (the user reports a second time that the same thing still does not
work), do not try a third variation of the code. Find whether the cause is the code or the
Artifact: code that would work in an ordinary web page but not in the Artifact points to the
Artifact. If it is the Artifact, say so plainly, what would work on the platform instead (an
ordinary web page in the phone's browser, for the camera) and how sure you are. Never call it
fixed before the user has seen it work.

## How to propose it

In plain <profile.language>, once per need:
- what the Artifact cannot do here;
- what changes: the app is built on the Code tab of the Claude desktop app, runs on <Company>'s own
  platform account and opens with the company login; the Artifact so far is the starting
  point of its definition;
- what the user needs first: the Claude desktop app, a GitHub account with their
  company address and membership in <Org>, the two plugins from <Org>/vibekoodaus (its README),
  and later an invitation to the company's platform account. The
  Code tab checks these and guides each step.

Do not write app code for the platform in the chat. If the user wants to stay in the Artifact,
keep it within the limits above and say what it will not do.

## Technical help

At every step that is technical for the user (installing the desktop app or a tool, a GitHub or
Cloudflare login, an invitation, an error they do not understand), tell them they can ask
<profile.contacts.development, else profile.contacts.silon: name and channel>. Asking is normal, not a failure.
