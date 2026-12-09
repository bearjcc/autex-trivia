# Game format

Autex design team trivia uses a **Jeopardy-style board**: categories as columns, clues as cells with **escalating point values**. Teams **choose** category and value before the clue is revealed.

## Pub-night scoring

Most rounds are **pub-night style**, not buzzer quiz:

- Everyone writes answers on **their own paper** (pens; no phones).
- Players may sit as **solo** or in **2-person teams** (one combined score per pair). Host collects or marks sheets at the end of each round.
- **Category and value** still follow the Jeopardy-style ladder above; only the **response mode** differs (written, not fastest-hand).
- Accept **reasonable spelling** unless the category says otherwise; macrons optional on paper if the English answer is clear.

Each category file notes anything **awkward on paper** under **Paper answers** (see bank audit in PR / [`ideas/README.md`](../ideas/README.md)).

### Paper-answer rules (bank-wide)

- **Answers** must be writable in **English** (words, proper names, numerals). Non-Latin script may appear **on screen as the clue only** (e.g. place-name endonyms); players still write the **English** country or place name.
- **Lyric blanks** and **tongue-twister** puzzles: scored answers are **short words or numbers** — fine on paper.
- **Two-word answers** are fine when the category defines them (e.g. [Double Poly](../ideas/poly.md#double-poly-bonus--variant)); see **per-word scoring** below.
- Avoid boarding answers that are **only** symbols, yes/no without a written word, or **very long official titles** unless the host accepts a **short labelled form** (noted in the category file).

## Cultural nods (country-based categories)

When the room includes players from specific home countries, include a **deliberate gimme or nod** per player in **country-based** categories (flags, place names, etc.):

| Player home | Nod (Dec 2026 roster) | Where |
|-------------|------------------------|--------|
| China | **中国** → **China** | [`place-names-r2-01`](../ideas/place-names.md) |
| Malaysia | **Jalur Gemilang** → **Malaysia** only | [`flags-r1-03`](../ideas/flags.md) |

Do not replace hard cells with freebies; tuck nods at a **fairly easy** rung and document traps (e.g. Malaysia vs US lookalike).

## What we do not do

- No **answer-as-question** inversion (no "What is…?" framing required).
- Answers are given in normal written or spoken English (pub-night: **written** unless a round says otherwise).

## Rounds

### Round 1

- Several categories (typically five).
- Each category has clues ranked **easiest → hardest** (e.g. 100 → 500 points, or 1 → 5 if you prefer small numbers on the night).
- **Player-chosen difficulty:** the team picks category and value before the clue is read.

### Round 2

- **Same point values and difficulty ladder** as Round 1 for equivalent ranks (see [Point scale](#point-scale-suggested)).
- **Category twist:** echo a Round 1 **theme** with a shift (e.g. *Superlative animals* → *NZ animals*), or a paired category mode (e.g. name the thing → name the person).
- **Never reuse Round 1 items:** on a given night, Round 2 must use **fresh clues** — not the same facts, eponyms, leaders, or cells as Round 1, including flipped or rephrased versions of the same item.
- Same board mechanics otherwise (player-chosen category and value).

## Clues

- **Short prompts**, not full sentences (e.g. `Heaviest parrot`, not "Which bird is the heaviest parrot?").
- Optional host notes in the ideas bank cover wording caveats, accepted alternates, and sources.
- **Image-clued** and **animated (GIF)** clues are exceptions: the on-screen asset is the clue; the ideas file may store a longer host line (see below).

## Category type: image-clued

The **image is shown on screen** (projector / slide). Players answer from what they see; the host may add a short verbal prompt listed in the bank.

**Assets:**

- Store files under **`assets/<category-slug>/`** (e.g. [`assets/flags/`](../assets/flags/)).
- Prefer **SVG**; **PNG** acceptable when SVG is unavailable.
- In the category Markdown, each clue row records:
  - **Image** — repo path (e.g. `assets/flags/samoa.svg`)
  - **Source** — where the file came from (e.g. Wikimedia Commons file page URL)
  - **Licence / usage** — licence text or a link, plus any **non-CC** restrictions (Indigenous flags, government symbols, etc.)

**Populate assets:** Cloud Agent VMs may not reach Wikimedia; run [`assets/flags/fetch-from-commons.sh`](../assets/flags/fetch-from-commons.sh) on a machine with open egress before the event, then commit binaries if your repo policy allows.

### Animated (GIF) clues

Same rules as **image-clued**, but the file is a **looped GIF** (or short silent video treated like a GIF on slides). The motion carries information (timing, before/after, rhythm).

- Store under **`assets/<category-slug>/`** (e.g. [`assets/poly/polyrhythmic-polygons.gif`](../assets/poly/SOURCES.md)).
- In the bank row, set **Image** to the repo path and **Notes** to what players should infer from the loop (hosts still avoid giving away the answer in speech).
- Prefer **small file size** and **high contrast** for projectors; loop seamlessly.

**Private office trivia:** Indigenous and cultural flags often have **copyright or protocol conditions** beyond generic Creative Commons. Record them in the bank and use only for internal Autex nights unless you obtain wider permission.

**People / gender:** If the category asks for **designer or leader names** (not only places or design titles), apply the [30/30 gender rule](#people-in-categories-gender-balance). Prefer twists that name **designs, nations, or groups** when balance is awkward.

## Category type: hidden category word

Some categories keep the **column title secret** until someone solves it. The host reads only the **prompt**; players infer the theme from answers.

**Morpheme rule:** Each scored answer must contain the hidden word as a **genuine root or affix** (Greek **ὑπέρ** *hyper* "over, beyond"; Greek **ἴσος** *isos* "equal", etc.), not a **letter coincidence** inside unrelated etymology. Examples to **reject**: **Edison** (from *Ed* + personal name, not *iso*); **poison**, **comparison**, **disorder** (accidental *iso* letter runs); COVID **iso** from **isolation** (Latin *insula*, not Greek *isos*). Document etymology in the category file; host can cite dictionary or Wikipedia if challenged.

**Typical pattern:** Prefix at the start of one word (`Hyperactive`, `Isotonic`, …), obvious when spoken.

**Curve balls (one per board, optional hard spares):** Real dictionary words only — not multi-word phrase letter-spans. Mark in the bank. Common types:

1. **Pronunciation** — morpheme matches at the start in spelling, but speech hides it (e.g. **Hyperion**, named from the same *hyper* root; [`ideas/hyper.md`](../ideas/hyper.md)).
2. **Root not lead syllable** — morpheme is real but buried after another prefix (e.g. **Anisotropic**: *an-* + *iso-* + *-tropic*; [`ideas/iso.md`](../ideas/iso.md)).

**Acronyms:** Allowed only when the letters **stand for a name that derives from the morpheme** (e.g. camera **ISO** from the International Organization for Standardization, whose short name was chosen from Greek *isos* "equal"). Note the link in **Notes**; treat as optional if pronunciation is "eye-ess-oh".

**Round 2 twist (idea):** Paired category with the **opposite** prefix (e.g. *Hypo* after *Hyper*). Fresh clues only; same morpheme rule; watch **traps** (e.g. *hypodermic* is **hypo**, not hyper).

### Double Poly (bonus / variant)

One prompt; scored answer is **two words**, each a genuine **poly-** morpheme word (see [`ideas/poly.md`](../ideas/poly.md#double-poly-bonus--variant)).

**Per-word scoring (optional on paper):** Players write both words. Award **1 point per correct word** (0, 1, or 2 per clue). If you still use the Jeopardy ladder, each word can count as **half the cell value** (host rounds or keeps halves — note on the night). Do **not** double the ladder values; one clue, two partial marks max.

**R1 overlap:** Avoid double-poly pairs that repeat **both** Round 1 board answers unless the night uses Double Poly **instead of** standard Poly R1; the bank marks conflicts.

## Spares (ideas bank)

Every category file in [`ideas/`](../ideas/) includes:

| Section | Purpose |
|---------|---------|
| **Hard spares (tie-breakers / head-to-head)** | 2–4 **genuinely hard**, fact-checked clues with short prompts and sources in **Notes**. |
| **Easy or medium spares** (optional) | Softer swap-ins; label clearly so hosts do not confuse them with hard spares. |

Hard spares still count toward the [people-category gender rule](#people-in-categories-gender-balance) when the category is about people.

## People in categories (gender balance)

Any category whose clues or answers are **people** (real or fictional) must meet **both**:

- at least **30% male**, and
- at least **30% female**

Count **per category** in the [`ideas/`](../ideas/) bank when adding or swapping clues, and again for the clues actually on **each event's board** (if you drop or substitute rows for the night). Non-person clues in the same category (places, objects, concepts) do not count toward the ratio; only rows where the scored answer is a person.

If a subset of the bank is used (e.g. five of nine leaders), the chosen set must still pass the rule. Spare rows kept off the board are excluded from the event check. **Hard spares** that name people **do** count when auditing the full category bank.

## Audience and tone

Mostly Kiwi women under 30 with design degrees, plus some older members, men, overseas staff, and experienced designers without degrees.

- Lean on knowledge a **New Zealander** is likely to have; avoid US-centric defaults.
- Still aim to be **challenging**, not parochial trivia for its own sake.
- Prefer **NZ English** spelling and correct **macrons** in written materials (e.g. kākāpō, Māui).

## Point scale (suggested)

Same scale **both rounds** (adjust on the night if the room wants faster play; **rank order** matters more than the exact numbers).

| Rank in category | Points |
|------------------|--------|
| 1 (easiest)      | 100    |
| 2                | 200    |
| 3                | 300    |
| 4                | 400    |
| 5                | 500    |

Categories with more than five cells extend the ladder (e.g. 600 …) using the same step.

## Files in this repo

| Location | Purpose |
|----------|---------|
| [`ideas/`](../ideas/) | Question bank, one Markdown file per category (incl. [hidden category word](format.md#category-type-hidden-category-word) types) |
| [`assets/`](../assets/) | Images for [image-clued](format.md#category-type-image-clued) categories |
| [`events/`](../events/) | One file per trivia night: which categories and clues are on the board |
| [`docs/format.md`](format.md) | This document |

See [`ideas/README.md`](../ideas/README.md) for how each clue is recorded and how **Used** is updated after an event is finalised.