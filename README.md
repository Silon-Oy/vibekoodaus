# Silonin yleinen vibekoodausplugin

Plugin ohjaa sovellusten tekemistä Clauden kanssa yrityksissä, joissa käyttäjä ei ole ohjelmoija.
Asiakaskohtainen profiili kertoo muun muassa alustan, tilin ja sen, onko asiakkaalla
kehityskontaktia.

## Tila

Rakenteilla. Valmiina:

- `plugins/vibekoodaus/skills/sovelluskehitys/references/platforms/cloudflare.md`: oletusalustan
  (Cloudflare Workers + D1 + Access) ohje. Kirjoitettu koesovelluksen
  `Silon-Oy/vibekoodaus-cloudflare-poc` havainnoista.
- `plugins/vibekoodaus/hooks/`: hook, joka kysyy luvan ennen D1-kannan palautusta ja estää
  julkaisun, jos `wrangler.jsonc` päästäisi kirjautumisen ohi tai ei nimeä tiliä.
  `wrangler-config.mjs` on tarkistuksen kanoninen versio; koesovelluksen kopio korvataan sillä.

- `plugins/vibekoodaus/skills/sovelluskehitys/SKILL.md` ja referenssit `rungs.md` (portaat 0–3),
  `human-steps.md` (kuka auttaa, kun oikeus puuttuu), `review.md` (tuore katse),
  `profile.md` (profiilin ja `app.yaml`:n avaimet).
- `assets/vibekoodaus-profiili.template.md`: asiakkaan profiiliskillin pohja.
  `assets/app.template.yaml`: sovelluksen `app.yaml`-pohja.

Linjaukset: pohjarepoja ei tehdä, vaan Claude rakentaa repon skillin ja alustaohjeen sääntöjen
pohjalta. Asiakas voi kehittää myös olemassa olevia palveluja (esim. ERP), mutta vain profiilin
`repositories`-listaamia ja vain stagingin kautta.

Puuttuu: jakaminen ja luovutus, säännöllinen tietoturvatarkistus ja muut alustaohjeet (Cloud Run,
Azure).

## Asiakkaan käyttöönotto

Plugin on kaikille asiakkaille sama. Asiakaskohtaisia ovat vain alustatili ja profiili.

1. **Lähtötiedot**: tunnistautuminen (Google tai Microsoft), GitHub-organisaatio (tarkista ensin,
   onko sellainen jo), liiketoimintajärjestelmät omistajineen ja luku- ja kirjoitussääntöineen,
   kehityskontakti, kielletyt tiedot ja OpenRouter-organisaatio. Avaimet: `references/profile.md`.
2. **Alustatili**: `references/platforms/cloudflare.md`, luku "One-time account setup".
3. **Asiakkaan plugin-repo** `<org>/vibekoodaus` (yksityinen):
   - `.claude-plugin/marketplace.json` pohjasta `assets/client-marketplace.template.json`. Tämä
     plugin lukitaan julkaistuun versioon (`ref` ja `sha`).
   - `plugins/vibekoodaus-profiili/`: `.claude-plugin/plugin.json` ja
     `skills/vibekoodaus-profiili/SKILL.md` pohjasta `assets/vibekoodaus-profiili.template.md`.
   - `.github/pull_request_template.md`: profiilimuutoksen pohja (mitä muuttuu, kumpaa lajia,
     miksi, kuka hyväksyy; `references/profile.md`, "Changing the profile").
   - Tarkista: `claude plugin validate .`
4. **Jakelu käyttäjille**: asiakkaan Claude-organisaation hallinnassa (Organization settings ›
   Claude Code › Managed settings) `extraKnownMarketplaces`-kohtaan asiakkaan repo ja
   `enabledPlugins`-kohtaan molemmat pluginit, ja luettelolle automaattinen päivitys
   (`"autoUpdate": true`), jotta yhdistetty profiilimuutos tulee käyttöön ilman käyttäjän toimia.
   Käyttäjä kirjautuu GitHubiin (`gh auth login` ja
   `gh auth setup-git`, koska repo on yksityinen) ja asentaa pluginit Code-välilehdellä
   (Plugins › Browse plugins). Ei vielä todennettu asiakkaalla.

5. **Chatin skill**: plugin toimii vain Code-välilehdellä, joten tavalliseen Claude-chattiin
   (Artifactit) tulee oma pieni skill `vibekoodaus-chat` pohjasta
   `assets/chat-skill.template.md`. Se tallennetaan asiakkaan repoon `chat-skill/` ja ladataan
   zip-tiedostona asiakkaan Claude-organisaation asetuksiin (Skills). Koko yleistä skilliä ei
   ladata sinne, koska organisaation skillit näkyvät myös Code-välilehdellä ja skill latautuisi
   kahdesti.

**Asiakas, jonka Claude-työtila synkkaa jo marketplacen GitHubista** (repo, jonka tarkistaa
`Silon-Oy/claude-marketplace-tools`): kohdat 3–5 tehdään siihen repoon eikä erilliseen
`<org>/vibekoodaus`-repoon.
- Tämä plugin kopioidaan repoon lukittuna (`tools/repo.json`, `vendored`: `repo`, `path`, `ref`,
  `sha`) ja päivitetään tarkistimen `--vendor`-valinnalla. claude.ai synkkaa vain repon omat
  `./plugins/<nimi>`-kansiot, joten git-subdir-lähde ei käy.
- Profiili on oma pluginsa, joka rakennetaan repon lähteestä kuten muutkin. Profiilin tekstiin
  kirjoitetaan repo ja lähteen polku, koska ne poikkeavat oletuksesta.
- Pluginien Install-taso on Available to install. Synkattu plugin näkyy myös chatissa, joten
  erillistä chatin skilliä ei tehdä. Code-välilehdelle pluginit asennetaan samasta reposta.
- Ei vielä todennettu: hyväksyykö synkka hookit sisältävän pluginin, ja tuleeko synkattu plugin
  Code-välilehdelle ilman erillistä asennusta.

**Uusi versio**: nosta `plugin.json`:n versio, merkitse julkaisu `claude plugin tag
plugins/vibekoodaus` ja päivitä asiakkaiden repoissa `ref` ja `sha` pull requestilla. Jos `rungs.md`:n luvut "Rung 0"
tai "Moving to the platform" muuttuvat, päivitä myös chatin skillin pohja ja asiakkaiden
chatin skillit, ja lataa ne uudelleen. Repo on
julkinen, joten tänne ei kirjoiteta asiakkaiden nimiä, tilitunnuksia eikä muita asiakastietoja.

## Hookin testaus

```sh
cd plugins/vibekoodaus
printf '%s' '{"tool_input":{"command":"npx wrangler d1 time-travel restore x --bookmark=y"},"cwd":"."}' | node hooks/guard-commands.mjs
node --test hooks/*.test.mjs
```
