# The client profile and app.yaml

## The profile

Each client has a skill named `vibekoodaus-profiili`, built from
`assets/vibekoodaus-profiili.template.md`, in its own plugin in the repository
`<profile.github.org>/vibekoodaus`. That repository is the client's plugin marketplace: it lists
this generic plugin, pinned to a released version, and the profile plugin (the plugin README,
"Asiakkaan käyttöönotto"). Silon writes the profile when setting the client up; later changes go
through a pull request that Silon reviews. The generic skill reads it at the start of every session. When a value the session
needs is missing or obviously wrong, stop and ask through `human-steps.md`; never guess an
account, a contact or a system's write rule.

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
| `contacts.development` | The company's own development contact, or `null` when there is none; `can` lists the steps they do |
| `contacts.silon` | Silon's contact and channel; always present |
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

## app.yaml

Every repository has `app.yaml` at its root, from `assets/app.template.yaml`. It is what the next
session, the owner's successor and Silon read first. Keep it short and true: update it in the
commit that changes what it records.
