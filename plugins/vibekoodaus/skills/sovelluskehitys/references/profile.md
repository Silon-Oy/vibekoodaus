# The client profile and app.yaml

## The profile

Each client has a skill named `vibekoodaus-profiili`, built from
`assets/vibekoodaus-profiili.template.md`, in its own plugin in the client's plugin marketplace.
Usually that is the repository `<profile.github.org>/vibekoodaus`, which lists this generic plugin
pinned to a released version and the profile plugin. A client whose Claude workspace already syncs
a marketplace from GitHub carries both there instead, this plugin as a copy of a released version
(the plugin README, "Asiakkaan käyttöönotto"). The profile names its repository and, when that
repository builds its plugins from a source, where the profile's source is. Silon writes the
profile when setting the client up; later changes follow "Changing the profile" below. The generic skill reads it at the start of every session.
Never guess an account, a contact or a system's rule the profile does not give.

Two keys need a check before Silon writes them:
- **`github.org`**: ask the client whether it already has a GitHub organisation, possibly under
  another name, and check a candidate with `gh api orgs/<name>`. Create one only when there is
  none. Silon is an owner of it, so it can do the steps in `human-steps.md`.
- **`ai`**: OpenRouter on its standard tier, with zero data retention switched on in the
  organisation's privacy settings and one key per app with a credit limit. A client that requires
  processing only in the EU needs OpenRouter's Business tier; agree that before writing the key.

| Key | Meaning |
|---|---|
| `language` | Language of explanations, UI and documentation |
| `identity` | `google-workspace` or `microsoft-365`, and the company's email domains |
| `contacts.owner` | The company's person who answers for the profile and approves describing changes to it (name, email, GitHub login) |
| `contacts.development` | The company's own development contact, or `null` when there is none; `can` lists the steps they do |
| `contacts.silon` | Silon's contact person and channel; always present. Users are pointed to them at technical steps when there is no development contact |
| `contacts.review` | Who reviews rung 3 apps: the development contact, Silon, or both |
| `github.org` | The company's GitHub organisation |
| `platform.name` | The platform file in `references/platforms/` |
| `platform.account` | The platform account (Cloudflare: `account_id`, Access team domain, the company-wide Access policy, alert sender and recipients) |
| `platform.postgres` | Provider and region for apps that need Postgres, or `null` |
| `systems` | The company's business systems: owner, how apps may read, whether and how they may write |
| `repositories` | Existing services the company may change (SKILL.md, "An existing service"): the repository; `staging` (its address, and how a branch gets there); `production` (`by`: `silon`, `development` or `client`, and the `route`). A service without a staging is not listed |
| `ai` | The company's AI service (`provider`), who creates an app's key and with what limit (`keys`), and its data setting (`data`); or `null` |
| `data.artifacts` | What data may go into rung 0 Artifacts |
| `data.forbidden` | Data no app may handle |

## Changing the profile

The profile changes only through a pull request a person merges. A session proposes; it never
edits the installed profile, and never uses a value before the change is merged and the user's
plugins have updated. Otherwise a request ("add write access to the accounting system") would
grant itself.

**Propose a change when** the user names a system `systems` lacks; an app needs more than the
profile allows (a read, a write, a data kind); a value proves wrong (a contact who has left, an
alert address that bounces, an account id that does not match); an existing service has a staging
but is missing from `repositories`; or the user states a company rule the profile lacks. Tell the
user what is missing and why, and go on under the current profile meanwhile.

**Who approves:**
- *Describing or tightening*: a new system with `read: none` and `write: none`, a corrected owner
  or contact, a new forbidden data kind, a narrower rule. `contacts.owner` approves.
- *Granting*: any new or wider read or write rule, a `repositories` entry or its `production`, and
  any change to `ai`, `platform`, `identity`, `github` or `contacts.review`, or a forbidden data
  kind removed. Someone in `contacts.review` approves. When unsure, it is granting.

**How:** in a clone of the repository the profile names, on a branch `profiili/<topic>`, change
the YAML where the profile says (its source, when the repository builds its plugins, and then run
that build), raise the version in `plugins/vibekoodaus-profiili/.claude-plugin/plugin.json` so
installs see an update, and open a pull request, with the repository's template when it has one:
what changes, which kind, why, and who approves. A user who cannot push opens an issue there with the same content. The plugin's
hook refuses a push to the main branch, a merge, and an edit to the installed profile.

## app.yaml

Every repository has `app.yaml` at its root, from `assets/app.template.yaml`. It is what the next
session, the owner's successor and Silon read first. Keep it short and true: update it in the
commit that changes what it records.
