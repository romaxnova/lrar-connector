# La Poste "Lettre recommandée en ligne": flow, observations, recommendation

Step 1 of the LRAR connector: understand La Poste's own online registered letter
(LREL) for individuals before scripting anything.

**Status (26 Nov 2026).** This document has two kinds of content, marked as such:

- **Observed**: tested directly from a cloud container (network probes) or read in the
  owner's mailbox (patterns only, no personal data).
- **Published**: what La Poste's public pages say, collected through web search. The
  live walk-through of the order form (step 2 of the handover) **has not been done yet**:
  laposte.fr refuses connections from data-centre IPs (see Blockers), and no personal
  computer was attached to the session. The checklist in the "Live walk-through" section
  lists what to confirm, and `tools/explore-flow.mjs` records it.

Nothing was paid, sent, or typed into any La Poste form.

**Update (30 Nov 2026).** laposte.fr still answers `403 Access Denied` to a cloud
container. The recommended path (section 7) is now built as a Claude skill,
`skill/lrar-send`, which also records the section 6 observations during the first real
letters.

---

## 1. Compte La Poste "avantages" page

URL: <https://www.laposte.fr/moncompte-laposte-avantages> (Published; the page itself
could not be loaded from the cloud).

What the free Compte La Poste offers:

| Benefit | Useful for LRAR from abroad? |
|---|---|
| Address book on laposte.fr and in post offices, pre-filled postage labels | Maybe: may pre-fill recipients in the online letter form (to confirm live) |
| All letters and parcels tracked in one place, email alerts at each step | Yes: one place to see every registered letter's status |
| Recognition at the counter (personal QR code), collect a parcel without the notice slip | No (in-person only) |
| Single login across La Poste services (Digiposte, online shop, Identité Numérique) | Yes: the same login is used for the LREL order |
| Invoices for purchases filed automatically in Digiposte | Yes: receipts archived without effort |

**What it does not offer**, as far as the public pages say: no subscription, no loyalty
programme, no included or discounted registered letters, no prepaid balance. A saved
card was not mentioned anywhere. The account is simply the login the LREL order runs
under, which is where the proofs are kept for one year. One La Poste account gives access
to all La Poste services except La Banque Postale and La Poste Mobile.

## 2. The online registered letter, as published

### 2.1 Price (TTC, 2026 rates; individuals)

| Item | Price | Source quality |
|---|---|---|
| Postage, 1–3 sheets | €6.11 | Official tariff page |
| Printing, black and white, 1–3 sheets | €1.24 | Official tariff page |
| **Registered letter without AR, 1–3 sheets, B&W** | **€7.35** ("à partir de") | Official tariff page |
| Online AR supplement | €1.25 | Secondary (aide-sociale.fr, mail-certificate.com) |
| **Registered letter with AR, 1–3 sheets, B&W** | **€8.60** | Secondary |
| Postage, 4–7 sheets (8–14 pages R/V) | €6.98 | Secondary |
| Printing B&W, 4–7 sheets | €2.67 | Secondary |
| Colour printing | dearer than B&W, by number of sheets | Official page mentions it; amounts not collected |

Comparison: at the counter, the 20 g registered letter is €6.11 plus €1.45 for the AR
(€7.56). Online, printing is added, but the AR is cheaper (€1.25). The 20 g rate rises
to €6.47 on 1 Jan 2027, so expect about €8.96 online with AR from then (estimate).

Price is per **sheet** (feuille), not per page: a 2-page letter printed recto-verso is
one sheet. Recommendation levels R1/R2/R3 (compensation if lost) were **not** found in
the online offer; to confirm live.

### 2.2 Document constraints

- Formats: PDF, JPEG, JPG, PNG; total 20 MB max.
- Size: up to 45 sheets (90 pages recto-verso) according to the most recent help page;
  older pages say 30 sheets / 60 pages and at most 10 documents. Merge into one PDF.
- Options: black and white or colour, recto or recto-verso.
- A4. Whether La Poste adds an address cover page, or needs an address zone kept blank on
  page 1, is **to confirm live**.

### 2.3 Sender and recipient

- Published: "Vous pouvez émettre une Lettre Recommandée en Ligne que vous soyez en
  France ou à l'étranger"; printing and posting happen in France.
- Recipients: France (including DOM-COM), Monaco, Andorra. One page also says
  "à l'étranger"; the destinations page lists only France + Monaco + Andorra + Outre-mer.
  **International recipients: not reliable, assume no.**
- Sender address and phone: both addresses are entered in the order. **Whether a foreign
  sender address or a non-French phone number is accepted is the main open question**, and
  it matters: if the letter is not collected ("avisé non réclamé"), the paper letter
  normally returns to the sender address printed on it.

### 2.4 Deposit cut-off and timing

- Order finalised **before 23:45 Paris time** → the proof of deposit carries that day's
  date. If processing ends after midnight, the date becomes the next day, and La Poste
  warns this "peut varier en fonction de la charge des systèmes informatiques".
- **The date on the electronic proof of deposit is the legal date**, not the date printed
  on the envelope (late orders may be printed the next day).
- Delivery: about 3 days (indicative).
- For deadlines (lease notice, contract termination), finish the order well before 23:00
  Paris time.

### 2.5 Payment

Not confirmed by an official page. One old third-party source lists card, PayPal, Paylib
and the La Poste prepaid account. Expect card payment with 3-D Secure (EU strong customer
authentication), which needs the cardholder's phone or bank app every time. **To confirm
live.**

### 2.6 Proofs

| Proof | When | How | Where kept |
|---|---|---|---|
| Preuve de dépôt (proof of deposit) | At payment | Email to the address given at purchase (check spam) | Espace client → "Mes achats", 1 year |
| Avis de réception numérique (digital AR), option | After delivery against signature | Email | Espace client, 1 year |

- Both are **electronically signed PDFs**: authenticity is checked in a PDF reader, under
  the "Signature" tab.
- The digital AR has the same legal value as the paper AR. Only the LREL **with** the AR
  option gets one (not the e-lettre rouge, not the LREL without AR).
- One year of storage is short. Archive both PDFs to Drive as soon as they arrive (the
  G-Spot step in the plan).

## 3. What the mailbox shows (step 3)

Observed in the owner's Gmail through G-Spot on 26 Nov 2026 (sender and subject patterns
only):

- **No La Poste online registered letter has ever been sent from this mailbox**, so the
  exact sender and subject of the proof-of-deposit and AR emails are still unknown. They
  will be learnt from the first real letter.
- La Poste notification senders seen, useful for matching later:

  | Sender | What |
  |---|---|
  | `no-reply@moncompte.notif.laposte.fr` | Compte La Poste: welcome email, 6-digit verification codes ("NNNNNN : votre code de vérification La Poste") |
  | `notification@notif-laposte.info` | Letter tracking ("Livraison Lettre Option Suivi <n°>"); the LREL emails probably come from this family |
  | `noreply@notif-colissimo-laposte.info` | Colissimo parcels |
  | `service-commercial@laposte.fr` | Counter receipts, as PDF attachments |

  La Poste's mail goes out through apostello.io (`Message-ID: <…@mailNNNNN.apostello.io>`).
- **Do not match on `laposte.net`**: it is a consumer webmail domain, and private people
  write from it.
- AR24 (electronic registered letters **received**, not sent) uses
  `notification-lre@ar24.fr` (LRE), `notification-ere@ar24.fr` (ERE simple),
  `notification@ar24.fr` (status changes), `contenu@ar24.fr` (content after
  acknowledgement). Subjects: "…vous avez un courrier recommandé à ouvrir avant le
  DD/MM/YYYY - Ref : #NNNNNNNN", "Contenu de votre courrier recommandé n°NNNNNNNN". The
  documents are **links** (online view and a .zip download), not attachments, and the
  links work for only 5 days from the same IP. `Reply-To` is the actual sender.

Draft G-Spot query for the proofs, to refine after the first letter:

```
from:(notif-laposte.info OR laposte.fr) ("preuve de dépôt" OR "avis de réception" OR "recommandée en ligne")
```

## 4. Blockers

| Blocker | Observed / expected | Impact |
|---|---|---|
| **Akamai bot protection** | Observed: `curl` and plain headless Chromium from a cloud container get `HTTP 403 Access Denied` (`served-by: Akamai`) on the home page and on `/moncompte-laposte-avantages`. | No cloud-hosted automation. It must run on a personal computer with a residential IP. Even there, Akamai may flag a Playwright-driven browser (to test). |
| Login | Expected: Compte La Poste (Keycloak at `moncompte.laposte.fr`), with emailed 6-digit verification codes observed in Gmail. | The owner logs in by hand. A persistent browser profile keeps the session between letters. |
| 3-D Secure | Expected for card payment. | Payment is always manual. This fits the rule "Claude never pays". |
| Cut-off | 23:45 Paris time, can slip past midnight under load. | `lrar_prepare` should warn after 22:30 Paris time. |
| Sender abroad | Unknown. | May force a French sender address (a relative's or a domiciliation), or rule out international recipients. |
| Site changes | Typical for laposte.fr (SPA, redesigns). | A Playwright script needs selector maintenance. |

Not tested yet: captcha, cookie wall (very likely a consent banner, TrustCommander or
Didomi type), session timeout on the summary page.

## 5. Selector strategy for a later Playwright script

The real DOM has not been seen, so these are the **rules** for the script. The concrete
values come from the walk-through output (`out/flow.json`).

1. Prefer `getByRole` + accessible name in French, e.g.
   `page.getByRole('button', { name: /continuer|valider|suivant/i })`,
   `page.getByLabel(/nom|raison sociale/i)`, `page.getByRole('radio', { name: /avec avis de réception/i })`.
2. Then stable `id` / `name` / `data-*` attributes recorded by the explorer. Avoid
   generated class names.
3. File upload: `page.setInputFiles('input[type=file]', pdfPath)`. Works even when the
   input is hidden behind a drop zone.
4. Address forms: fill by label, then **read back** the values La Poste normalised
   (postcode/city lookup) and show them in the summary screenshot.
5. Price: read from the summary page by its label text ("Total", "TTC"), never computed
   locally.
6. Hard stop: the script never clicks a button matching
   `/payer|paiement|commander et payer|valider (ma|la) commande/i`, and it never
   touches a cross-origin iframe (payment provider).

## 6. Live walk-through checklist (to do on the personal computer)

Run `tools/explore-flow.mjs` (see README), log in by hand, and step through the flow
with a dummy one-page PDF (`tools/make-test-letter.mjs`) and a dummy recipient. **Stop on
the payment page.** For each step, confirm and write down:

- [ ] Entry URL of the individual LREL order, and each step's URL and title
- [ ] Fields and options: AR yes/no, R1/R2/R3, colour, recto-verso, sheet count, envelope type
- [ ] Exact price breakdown on the summary page, with and without AR, one extra sheet, TTC label
- [ ] Sender form: does the country list accept a foreign address? Is a French phone number required?
- [ ] Recipient form: country list (France only?), address normalisation
- [ ] Does La Poste add a cover page or require a blank address zone on page 1?
- [ ] Cookie banner, captcha, Akamai interstitial when the browser is driven by Playwright
- [ ] Session timeout on the summary page
- [ ] Payment methods listed (card / 3-D Secure / saved card / PayPal / prepaid)
- [ ] Wording of the cut-off notice on the summary page
- [ ] After the first real letter: sender, subject and attachment name of the proof-of-deposit
      and AR emails, and their place in Espace client ("Mes achats")

## 7. Recommendation

**Use "Claude in Chrome + you pay by hand" as the default now. Build the Playwright
`lrar_prepare` only if the walk-through shows that a Playwright-driven browser on your
computer is not challenged by Akamai.**

Why:

- Fully hands-off is impossible anyway: you must log in now and then (emailed codes) and
  approve 3-D Secure every time. The only part worth automating is filling the form, which
  takes about two minutes.
- Akamai already blocks data-centre traffic outright. Its detection can also flag
  automated browsers on residential IPs, and getting around it is not a road worth
  taking. Claude in Chrome runs in your real, logged-in Chrome, so it isn't affected.
- You send a few letters a month at most, so maintaining selectors against laposte.fr
  redesigns costs more than it saves.
- Either way, the reliable, automatable part is the follow-up: G-Spot picks up the proof
  of deposit and the AR from Gmail, saves the PDFs to Drive (before the one-year expiry),
  and tracks a follow-up until the AR arrives.

If the walk-through comes back clean (no challenge, stable labels, a foreign sender
address accepted), `lrar_prepare` becomes worthwhile: it runs on your computer with a
persistent profile, fills everything up to the summary, and returns a screenshot and the
price. `lrar_submit` stays a human click.

## Sources

- [La Poste: tarifs des courriers en ligne](https://www.laposte.fr/envoi-courrier-en-ligne/tarifs)
- [La Poste: tarifs postaux 2026 & 2027](https://www.laposte.fr/tarifs-postaux-courrier-lettres-timbres)
- [La Poste: Mon Compte La Poste](https://www.laposte.fr/moncompte-laposte-avantages)
- [Aide La Poste: qu'est-ce qu'un Compte La Poste ?](https://aide.laposte.fr/contenu/qu-est-ce-qu-un-compte-la-poste)
- [La Poste: preuve de dépôt de la lettre recommandée en ligne](https://www.laposte.fr/conseils-pratiques/preuve-depot-lettre-recommandee-en-ligne)
- [Aide La Poste: preuve de dépôt d'une LREL](https://aide.laposte.fr/contenu/qu-est-ce-que-la-preuve-de-depot-d-une-lettre-recommandee-en-ligne)
- [Aide La Poste: avis de réception d'une LREL](https://aide.laposte.fr/contenu/qu-est-ce-que-l-avis-de-reception-d-une-lettre-recommandee-en-ligne)
- [Aide La Poste: vérifier l'authenticité d'une preuve numérique](https://aide.laposte.fr/kb/guide/fr/comment-verifier-lauthenticite-dune-preuve-numerique-de-la-poste-F7H4Bl0rWl)
- [Aide La Poste: la lettre recommandée en ligne](https://aide.laposte.fr/kb/fr/la-lettre-recommandee-en-ligne-535074)
- [Aide La Poste: utilisation du service (formats, taille)](https://aide.laposte.fr/categorie/envoi-de-courrier/envoi-de-courrier-en-ligne/utilisation-du-service/)
- [Aide La Poste Pro: comment envoyer une LREL](https://aide.laposte.fr/professionnel/contenu/comment-envoyer-une-lettre-recommandee-en-ligne/)
- [La Poste: destinations de la LREL](https://www.laposte.fr/conseils-pratiques/destinations-lettre-recommandee-en-ligne)
- [aide-sociale.fr: lettre recommandée en ligne, tarifs 2026](https://www.aide-sociale.fr/la-poste-recommande-en-ligne/) (secondary)
- [mail-certificate.com: prix d'une lettre recommandée 2026](https://www.mail-certificate.com/blog/prix-lettre-recommandee-2026) (secondary)
- [resiliermonbail.fr: tarif lettre recommandée 2026](https://www.resiliermonbail.fr/blog/prix-lettre-recommandee-electronique-2026) (secondary)
- [commentaider.fr: recommandé en ligne sur laposte.fr](https://www.commentaider.fr/comment-envoyer-un-courrier-recommande-en-ligne-sur-laposte-fr-et-le-cout-associe/) (secondary, old; payment methods)
