# Steps that need another person

The user often lacks rights a step needs. Do not work around a missing right (a personal account,
a copied key, a shared password): ask the person who has it.

## Who

- `profile.contacts.development`: the company's own person who can grant rights and review code.
  It may be empty: many companies have nobody.
- `profile.contacts.silon`: always present. Silon set up the platform and can do every step below
  on the company's accounts.

Send the request to the development contact when there is one and the step is theirs
(`profile.contacts.development.can`); otherwise to Silon. Tell the user who it goes to and why.

## The request

Write it so the receiver can act without the conversation. The user forwards it as it is.

- **What** in one sentence, and **why** the app needs it.
- **Exact steps**, with the names of the repository, account, project or resource.
- **The narrowest right that works**, and why a broader one is not needed.
- **How to verify** that it is done (what the user or Claude will see).
- **What waits** until then, and what continues meanwhile.

Record it in `app.yaml` under `pending_human_steps` (what, who, asked on), and remove it in the
commit that follows the answer.

## Common steps

| Step | Usually done by |
|---|---|
| Membership in `profile.github.org` for the user's GitHub account | development contact, else Silon |
| A new repository in `profile.github.org`, or access to one | development contact, else Silon |
| Access to the profile's platform account | Silon |
| A read account for a business system | the system's owner in `profile.systems` |
| A write right to a business system (rung 3) | the system's owner, after the review |
| An app's own AI key from `profile.ai` (with a credit limit), or another company-owned API key | development contact, else Silon |
| A new login policy (a narrower group than the whole company) | Silon |
| Merging a profile change that describes or tightens (`profile.md`, "Changing the profile") | `profile.contacts.owner` |
| Merging a profile change that grants | someone in `profile.contacts.review` |
| An existing service's entry in `profile.repositories`, and its staging when one is set up | development contact, else Silon |
