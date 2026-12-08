---
name: vibekoodaus-profiili
description: >
  <Company>'s profile for the vibe-coding plugin: platform account, business systems, contacts
  and data rules. Read by the skill sovelluskehitys at the start of every app session; not used
  on its own.
---

# <Company>: vibe-coding profile

Values for the generic skill `sovelluskehitys`. The keys are explained in that skill's
`references/profile.md`. Change it only through a pull request to `<Org>/vibekoodaus`, as that
file's "Changing the profile" says.

```yaml
language: fi
identity:
  kind: google-workspace          # or microsoft-365
  domains: [example.fi]
contacts:
  owner: { name: ..., email: ..., github: ... }  # approves describing changes to this profile
  development: null               # or { name: ..., email: ..., can: [repositories, review] }
  silon: { name: "<person>, Silon Oy", channel: "<email or request route>" }  # the technical contact users may ask
  review: [silon]                 # who reviews rung 3 apps
github:
  org: <Org>
platform:
  name: cloudflare
  account:
    account_id: <id>
    access_team_domain: <team>.cloudflareaccess.com
    access_policy: <name of the company-wide policy>
    alert_from: ops-watch@valvonta.example.fi
    alert_to: [<contact>, <Silon>]
  postgres: null                  # or { provider: ..., region: ... }
systems: []                       # - name: ERP
                                  #   owner: <who>
                                  #   read: "<how apps read it, which identity>"
                                  #   write: none | "<rule, test environment, who approves>"
repositories: []                  # - repo: <Org>/<repo>
                                  #   staging: { address: ..., deploy: "<how a branch gets there>" }  # or null when there is none
                                  #   production: { by: silon, route: "<e.g. PR to main, then the deploy workflow>" }  # by: silon | development | client
ai: null                          # or { provider: openrouter, keys: "one per app, credit limit, created by <contact>", data: "zero data retention on" }
data:
  artifacts: "<what may go into Claude Artifacts>"
  forbidden: [health data]
```
