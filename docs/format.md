# Game format

Each tile is a **set** of six clues. A **family** groups sets that cannot appear together on the board. Each family has [one JSON file](editing.md#families-and-sets).

**Historical note:** Broadcast **Jeopardy!** uses buzzers, dollars, and answer-as-question rules. Autex nights use **written answers**, **self-scoring**, and a **host-led** grid (see below). We are closer to a pub quiz than televised Jeopardy!.

## How a night runs

1. Pick a tile. The host reads the short presenter-only introduction to tell players what to write.
2. The host presents all six clues in order. Players write answers on paper (pens, no phones), solo or in pairs with one combined score.
3. The host reveals the answers. Players score their own sheets and the host settles disputes.
4. Scoring removes the played tile. Repeat until the board is empty or time runs out.

## How a family runs

**Deal:** The game picks one random unplayed set per family. Up to nine families appear on the board (3x3); the rest wait in a queue. Each tile shows the set title and one to three difficulty dots. The dots do not affect selection, play order or points.

**After scoring:** Another random unplayed set from the same family takes the same slot. When that family has no sets left, the first family in the queue fills the slot (first in, first out). If the queue is empty, the slot stays empty.

**Shuffle** (button, **S** or **0**) redeals the board, then randomly picks and opens a tile. Each family keeps its selected set, even if it returns to the queue. Played sets stay out.

**Start a new night** keeps the board and played history. **Reset game** clears both and starts over. The game uses fresh browser storage; older saves remain separate.

### Scoring (default)

- **1 point per correct answer** for ordinary one-word clues (adjustable on the night).
- **[Bi/Di and Poly](#greek-roots-scoring)**: **1 point per correct word** (partial credit).
- Rank order in the bank is for **host pacing**, not Jeopardy dollar values.

### Greek roots scoring

The set determines how many words players write:

| Set | Words per answer | Max points per clue |
|-----|------------------|---------------------|
| Mono, ISO or Hyper | One answer, including phrases such as isopropyl alcohol | 1 |
| Bi/Di | **2** (both genuine **bi-** or **di-** words) | 2 |
| Poly | **3** (all genuine **poly-** words) | 3 |

Mark each word right or wrong; do not require all words for any partial credit.

### Greek roots coherent phrases

**Bi/Di** and **Poly** use [multi-word answers that name one thing](../ideas/greek-roots.md):

- Words form a single **noun phrase** (modifiers + **head noun**), not a shopping list.
- The clue describes **that thing**; the bank’s **Image idea** column is what you could project.
- Reject combinations where the head noun cannot take the modifiers (e.g. binoculars cannot be *bilingual*).
- **People** clues (e.g. Pacific **polyglot**): use **light cartoon** art; respectful toward Autex’s Pacific workforce — see row notes in the bank.

Accept **reasonable spelling** unless the category says otherwise; macrons optional on paper if the English answer is clear.

Note anything awkward on paper under **Paper answers** in the [ideas bank](../ideas/README.md).

### Paper-answer rules (bank-wide)

- **Answers** must be writable in **English** (words, proper names, numerals). Non-Latin script may appear **on screen as the clue only** (e.g. endonyms); players still write the **English** country or place name.
- **Lyric blanks** and **tongue-twister** puzzles: scored answers are **short words or numbers** — fine on paper.
- **Multi-word answers** when the category defines them (e.g. [Bi/Di and Poly](#greek-roots-scoring)); see **per-word scoring** above.
- Avoid clues whose only scored answer is **symbols**, bare yes/no, or **very long official titles** unless the host accepts a **short labelled form** (noted in the category file).

#### Answer length on paper

Answers should be easy to write down, preferably one word, sometimes two or three. Include accepted short forms in the answer itself.

**Choices:** Players write only the letter. The game shuffles the [options](editing.md#choices), assigns letters and saves the order. The reveal shows the letter and item (e.g. `C, Piedmont Pelicans`). A choice counts as one clue, even with several images.

## Category families (bank)

The [family files](../data/categories/) define the playable sets. Research for one family can span several [ideas files](../ideas/):

- `greek-roots.json` groups [Mono, Bi/Di and Poly](../ideas/greek-roots.md) with [ISO](../ideas/iso.md) and [Hyper](../ideas/hyper.md).
- `math.json` includes [Geometry](../ideas/geometry.md) alongside Shapes and patterns, Mathematicians, Name the equation and Famous problems.
- `carolina.json` groups [Carolina places](../ideas/carolina-places.md) with [Carolinaese](../ideas/carolinaese.md).

<a id="stage-format-spot-the-fake"></a>

### Spot the fake

1. Host reads the choices aloud or projects labelled options (terms, titles, names or logos).
2. **Exactly one** item is **invented** or not attested; the rest are real within the category rules.
3. Players write **only the letter** of the fake ([answer length on paper](#answer-length-on-paper)).
4. **1 point** per row if correct; no partial credit for listing reals.
5. Keep verification in `ideas/`. Use `hostNotes` for brief reveal cues about the real items.
6. **Fakes must match the real items' tells** so nothing gives them away: **™** marks, wordmark style, image format and background, and similar production cues. If reals show a small trademark, the fake needs one in the same place and scale.

### Animals with human traits (answer style)

Family bank: [`human-traits-animals.md`](../ideas/human-traits-animals.md).

- Each prompt is a **short descriptive question** (one tight sentence is fine) that should point to **one** species.
- Mark **close synonyms** only (e.g. `Orca / killer whale`), listed inline in the answer.
- If a second species fits, tighten the clue instead of adding more answers.
- Use each species once across playable sets, even when the behaviours differ.

## Cultural nods (country family)

When the room includes players from specific home countries, tuck a **gimme** in the **Countries** family (not hard cells):

| Player home | Nod (Dec 2026 roster) | Where |
|-------------|------------------------|--------|
| China | China in Chinese script | [Endonyms](../ideas/countries.md) |
| Malaysia | Jalur Gemilang | [Flags](../ideas/countries.md) |

**Family rule:** no country or territory scores twice across playable sets in this family. Tie-break spares may repeat; document swaps in `ideas/`.

## What we do not do

- No **answer-as-question** inversion (Jeopardy-style).
- No buzzer race; clues are **heard** and **written** unless a category twist says otherwise (e.g. tongue twisters).
- Answers in normal written English unless the category defines otherwise.

## Clues

- **Short prompts**, not full sentences (e.g. `Heaviest parrot`, not "Which bird is the heaviest parrot?").
- Put variants in the answer, brief presenter cues in `hostNotes` and sources in `ideas/`.
- **Image-clued** and **animated (GIF)** clues: the on-screen asset is the clue; the bank may store a brief host line (see below).

## Category type: image-clued

The **image is shown on screen** (projector / slide). Players answer from what they see; the host may add a short verbal prompt listed in the bank.

**Assets:**

- Store files under **`assets/<category-slug>/`** (e.g. [`assets/flags/`](../assets/flags/)).
- Prefer **SVG**; **PNG** acceptable when SVG is unavailable.
- In the category Markdown, each clue row records **Image**, **Source**, and **Licence / usage** (or point to [`assets/<category>/SOURCES.md`](../assets/flags/SOURCES.md)).

**Populate assets:** Cloud Agent VMs may not reach Wikimedia; run fetch scripts on a machine with open egress before the event.

### Animated (GIF) clues

Same as image-clued, but the file is a **looped GIF** (or short silent video). Motion carries information (timing, rhythm).

- Example: [`assets/poly/polyrhythmic-polygons.gif`](../assets/poly/SOURCES.md) (Poly: **Polychromic Polyrhythmic Polygons**).

**Private office trivia:** Indigenous and cultural flags often have **copyright or protocol conditions** beyond generic Creative Commons. Record them in the bank; internal Autex nights only unless wider permission.

**People / gender:** If the category asks for **people** by name, apply the [30/30 gender rule](#people-in-categories-gender-balance).

## Category type: hidden category word

For a hidden pattern, use a title and spoken introduction that tell players what to give without naming the root.

**Morpheme rule:** Each scored answer must contain the hidden affix as a **genuine root** (Greek **μόνος** *monos*; Latin **bi-**; Greek **di-**; Greek **πολύς** *poly*; etc.), not a **letter coincidence**. Reject **biology** (*bios* = life), **digital** (*digit*), **bin** (storage), **dinosaur**, and similar traps documented per family.

**Curve balls:** Real dictionary words only; mark in the bank (pronunciation hide, buried root, hidden Latin like **biscuit** ← *bis coctus*).

## Spares (ideas bank)

In `ideas/`, keep spares separate from playable sets:

| Section | Purpose |
|---------|---------|
| **Hard spares (tie-breakers / head-to-head)** | 2–4 genuinely hard, fact-checked clues. |
| **Easy or medium spares** (optional) | Softer swap-ins; clearly labelled. |

Hard spares count toward the [people-category gender rule](#people-in-categories-gender-balance) when answers are people.

## People in categories (gender balance)

Any category whose clues or answers are **people** (real or fictional) must meet **both**:

- at least **30% male**, and
- at least **30% female**

Count **per category file** in [`ideas/`](../ideas/) and again for clues on **each event's** lineup. Non-person rows do not count. **Hard spares** count in the bank audit.

## Audience and tone

Mostly Kiwi women under 30 with design degrees, plus some older members, men, overseas staff, and experienced designers without degrees.

- Lean on knowledge a **New Zealander** is likely to have; avoid US-centric defaults.
- Still aim to be **challenging**, not parochial trivia for its own sake.
- Prefer **NZ English** spelling and correct **macrons** in written materials (e.g. kākāpō, Māui).

## Files in this repo

| Location | Purpose |
|----------|---------|
| [`data/categories/`](../data/categories/) | Playable sets and spares, one file per family |
| [`ideas/`](../ideas/) | Research and fact-check notes |
| [`assets/`](../assets/) | Images/GIFs for image-clued categories |
| [`events/`](../events/) | One file per night: which families and clue IDs run |
| [`docs/format.md`](format.md) | This document |

See [`ideas/README.md`](../ideas/README.md) for clue fields and **Used** tracking.