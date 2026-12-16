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
  Hookit latautuvat jokaiselle, jolla plugin on, myös Coworkissa ja muussa kuin sovellustyössä.
  Siksi komentohook ajetaan vain komennoille, joista sillä on sääntö (`if`), eikä hook, joka ei
  käynnisty (Node puuttuu), estä työtä (`"onFailure": "continue"`). Uusi sääntö tarvitsee myös
  oman `if`-ehdon; `hooks-config.test.mjs` tarkistaa molemmat.

- `plugins/vibekoodaus/skills/sovelluskehitys/SKILL.md` ja referenssit `rungs.md` (portaat 0–3),
  `human-steps.md` (kuka auttaa, kun oikeus puuttuu), `review.md` (tuore katse),
  `profile.md` (profiilin ja `app.yaml`:n avaimet).
- `assets/vibekoodaus-profiili.template.md`: asiakkaan profiiliskillin pohja.
  `assets/app.template.yaml`: sovelluksen `app.yaml`-pohja.
  `assets/fresh-start/`: hook, joka tulee jokaiseen sovellusrepoon ja kertoo Claudelle session
  alussa, jos paikallinen kopio on vanhentunut (testit: `hooks/main-freshness.test.mjs`).

Linjaukset: pohjarepoja ei tehdä, vaan Claude rakentaa repon skillin ja alustaohjeen sääntöjen
pohjalta. Asiakas voi kehittää myös olemassa olevia palveluja (esim. ERP), mutta vain profiilin
`repositories`-listaamia, ja stagingin kautta silloin, kun palvelulla sellainen on.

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
