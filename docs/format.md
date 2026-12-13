# Game format

Autex design team trivia uses **category families** in the bank: many families have **three stages** (easy → harder → very hard). On the night, a **category grid** drives play; each tile is one **stage** of one family (not the whole family at once).

**Historical note:** Broadcast **Jeopardy!** uses buzzers, dollars, and answer-as-question rules. Autex nights use **written answers**, **self-scoring**, and a **host-led** grid (see below). We are closer to a pub quiz than televised Jeopardy!.

## How a night runs

1. A **category grid** is on screen. **Someone picks a tile** (any unused slot).
2. The host reads **all of that category’s questions one by one** (**up to five** per stage; see [stage rules](#stage-rules-within-a-category)) while players write answers on **paper** (pens; no phones), **solo** or in **2-person teams** (one combined score per pair).
3. When that category **stage** is finished, the host goes through the answers; **players score their own sheets** (host confirms disputes if needed).
4. Back at the grid, the **played tile is removed**. If that family has a **next stage** (S1 → S2, or S2 → S3), put the **sequel tile** in the **same slot**. If there is no next stage, fill the slot with a **fresh category** from the pool (another family’s Stage 1, or an unplayed stage already queued).
5. **Repeat** until the grid is empty or time runs out.

**Grid size** is configurable in the host app and slide deck. A **default suggestion** is **nine tiles** (3×3); treat that as a repo default, not a fixed Bear decision.

**Tile labels:** Each tile shows that stage’s **on-air title** from the category file (see [`ideas/README.md`](../ideas/README.md)). **Sequel** stages append the stage number, e.g. **Got to Be NC 2**, **Countries 3**.

**Stage 3 optional:** If S2 goes well, the **S3 sequel tile** can appear in that slot; if the room struggled, skip S3 and refill with something else. An **S3 sequel tile may sit unpicked** on the grid; that is fine.

## Stage rules (within a category)

When a tile is picked, the host runs **that stage only**:

1. Host introduces the category (column title may stay secret for [hidden-word](#category-type-hidden-category-word) types until the pattern emerges).
2. Read **up to five** clues **in difficulty order** (`Diff` 1 → higher) from the bank row for that **stage** only.
3. **Stage 2** (sequel tile): harder twist on the same family; **fresh scored answers** (no repeat from Stage 1 in that family), except [Animals with human traits](#animals-with-human-traits-answer-style) where the same species may recur when the clue describes different behaviour.
4. **Stage 3** (sequel tile, optional): **up to five** very hard clues; host offers this tile **only if the room did well** on S1–S2; otherwise leave it unpicked or swap the slot. Unused Stage 3 rungs stay in the bank as **spares**. Some families use a different **stage format** in Stage 3 only (see [Spot the fake](#stage-format-spot-the-fake)); Stages 1–2 keep that family’s usual format.

**Board cap:** Every stage keeps a **maximum of five** clues on the default board (see [`ideas/`](ideas/) — cut rows move to that family's spares, not deleted). A **spot-the-fake** row counts as **one clue** even though the host reads several terms.

### Scoring (default)

- **1 point per correct answer** for ordinary one-word clues (adjustable on the night).
- **[Counting roots](#counting-roots-scoring)** and other multi-word morpheme clues: **1 point per correct word** (partial credit).
- Rank order in the bank is for **host pacing**, not Jeopardy dollar values.

### Counting roots scoring

In [`counting-roots.md`](../ideas/counting-roots.md), each stage fixes how many words players write:

| Stage | Root | Words per answer | Max points per clue |
|-------|------|------------------|---------------------|
| 1 | Mono | **1** | 1 |
| 2 | Bi / Di | **2** (both genuine **bi-** or **di-** words) | 2 |
| 3 | Poly | **3** (all genuine **poly-** words) | 3 |

Mark each word right or wrong; do not require all words for any partial credit.

### Counting roots coherent phrases

Stages **2** and **3** of [counting roots](../ideas/counting-roots.md) use **multi-word answers that name one thing**:

- Words form a single **noun phrase** (modifiers + **head noun**), not a shopping list.
- The clue describes **that thing**; the bank’s **Image idea** column is what you could project.
- Reject combinations where the head noun cannot take the modifiers (e.g. binoculars cannot be *bilingual*).
- **People** clues (e.g. Pacific **polyglot**): use **light cartoon** art; respectful toward Autex’s Pacific workforce — see row notes in the bank.

Accept **reasonable spelling** unless the category says otherwise; macrons optional on paper if the English answer is clear.

Each category file notes anything **awkward on paper** under **Paper answers** (see [`ideas/README.md`](../ideas/README.md)).

### Paper-answer rules (bank-wide)

- **Answers** must be writable in **English** (words, proper names, numerals). Non-Latin script may appear **on screen as the clue only** (e.g. endonyms); players still write the **English** country or place name.
- **Lyric blanks** and **tongue-twister** puzzles: scored answers are **short words or numbers** — fine on paper.
- **Multi-word answers** when the category defines them (e.g. [Counting roots](#counting-roots-scoring)); see **per-word scoring** above.
- Avoid clues whose only scored answer is **symbols**, bare yes/no, or **very long official titles** unless the host accepts a **short labelled form** (noted in the category file).

#### Free-write answer length

For clues where players **write the answer itself** (not a letter choice), keep paper quick — **Jeopardy!**-style:

- Prefer **one word**; **two or three words** occasionally when the fact needs it.
- If the scored answer would be **longer than three words**, **rephrase** or accept a **short labelled form** in **Notes** (e.g. **NRC** for noise reduction coefficient, **√2** or **root 2** for the square root of 2).
- **Translate-it** clues (e.g. Carolinaese): accept a **short English gist** (1–3 words), not a full sentence; longer glosses stay in host **Notes**.
- **Audit fix:** turning a long free-write clue into a **pick-one (A/B/C/D)** question is allowed when the fact still fits four options (see below).

This **1–3 word limit applies only to free-write answers**. It does **not** cap how long each **option label** may be on a pick-one row.

#### Pick-one questions (A / B / C / D)

**Spot-the-fake**, **multiple choice**, and any row where players pick **one of several listed options**:

1. Label options **A**, **B**, **C**, **D** (and **E** only if the bank lists five options on that row).
2. Players write **only the letter** on paper.
3. The **answer key** records **letter + item**, e.g. `C, Piedmont Pelicans` (host reads both when revealing).
4. **Option text** may be **long phrases**, *Who Wants to Be a Millionaire*–style — e.g. full team names, town names, or menu items — because players never copy the phrase. **Do not shorten option labels** just to satisfy the free-write length rule.

The host app shows letters on listed options, on **multi-image reveals** (e.g. four logos **A–D**), and on the answer screen.

## Category families (bank)

| Family | Stage 1 | Stage 2 | Stage 3 | Bank |
|--------|---------|---------|---------|------|
| **Counting roots** | Mono (1 word) | Bi / Di (2 words) | Poly (3 words) | [`counting-roots.md`](../ideas/counting-roots.md) |
| **Countries** | Flag | Outline map | Endonym | [`countries.md`](../ideas/countries.md) |
| **Te reo** | Everyday words | Place names → English | Place-name meanings | [`te-reo.md`](../ideas/te-reo.md) |
| **Superlative animals** | Global extremes | NZ animals | *TBD* | [`superlative-animals.md`](../ideas/superlative-animals.md), [`nz-animals.md`](../ideas/nz-animals.md) |
| **Sci-fi on screen** | Sci-fi & fantasy | Made in NZ | *TBD* | [`sci-fi-fantasy.md`](../ideas/sci-fi-fantasy.md), [`made-in-nz.md`](../ideas/made-in-nz.md) |
| **Geometry** | Vocabulary | *TBD* | *TBD* | [`geometry.md`](../ideas/geometry.md) |
| **Named in honour** | Name the thing | Name the person | Hard eponyms (person) | [`named-in-honour.md`](../ideas/named-in-honour.md) |
| **Warriors** | Men's NRL | NRLW | *TBD* | [`warriors.md`](../ideas/warriors.md) |
| **Music** | Name artist | Lyric blank | *TBD* | [`music.md`](../ideas/music.md) |
| **Hyper** | hyper- words | *TBD* (hypo-) | *TBD* | [`hyper.md`](../ideas/hyper.md) |
| **Iso** | iso- words | *TBD* | Buried **iso** (optional) | [`iso.md`](../ideas/iso.md) |
| **Tongue twisters** | Host reads | Team reader twist | *TBD* | [`tongue-twisters.md`](../ideas/tongue-twisters.md) |
| **World leaders** | Leader → country | Country + role → leader | Hard leaders | [`world-leaders.md`](../ideas/world-leaders.md) (Stage 3 in file) |
| **Animals with human traits** | Tool use, self-awareness, grief | Farms, tool manufacture, rhyme in song | Mutualism with fishers, historic orca | [`human-traits-animals.md`](../ideas/human-traits-animals.md) |
| **Design deep cuts** | Type, print, UX terms | Acoustics specs, curves, signage | G3 continuity, Class-A surfacing | [`design-deep-cuts.md`](../ideas/design-deep-cuts.md) |
| **Got to Be NC** (Carolinaese) | Translate: y’all, buggy… | Translate: cattywampus… | Spot the fake (5 sets) | [`carolinaese.md`](../ideas/carolinaese.md) |
| **In My Mind I'm Going to Carolina** (places) | Spot the fictional (5 place sets + 1 team-logo twist) | — | — | [`carolina-places.md`](../ideas/carolina-places.md) |

Stage 3 **TBD** rows are intentional gaps; the ideas file holds a one-line suggestion until Bear commissions a full set.

### Stage format: Spot the fake

Reusable **stage** mechanic (any family; first use: [Carolinaese](../ideas/carolinaese.md) Stage 3).

1. Host reads **3–4** items aloud, or projects options labelled **A–D** (terms, titles, names, logos — whatever the bank specifies).
2. **Exactly one** item is **invented** or not attested; the rest are real within the category rules.
3. Players write **only the letter** of the fake ([pick-one rules](#pick-one-questions-a--b--c--d)); option phrases may be long on paper.
4. **1 point** per row if correct; no partial credit for listing reals.
5. Bank **Notes** must include: verification that the fake is **not** a real term/product; **one-line host reveal** for each real item (meaning, who/what it is).

Document fakes with how they were checked (e.g. DARE, product menu, web corpus). Other families may adopt the same format in Stage 2 or 3 by stating it in the category file header.

### Animals with human traits (answer style)

Family bank: [`human-traits-animals.md`](../ideas/human-traits-animals.md).

- Each prompt is a **short descriptive question** (one tight sentence is fine) that should point to **one** species.
- Mark **close synonyms** only (e.g. **orca** / **killer whale**), listed in that row’s **Notes**.
- No wide “name any animal that…” ACCEPT lists; if players argue a second species, the clue text should be tightened in the bank, not expanded at the table.
- **Same species** may score on multiple clues in one night when the behaviours differ (e.g. ant fungus-farming vs tandem-running teaching; bottlenose dolphin on different clues).

## Cultural nods (country family)

When the room includes players from specific home countries, tuck a **gimme** in the **Countries** family (not hard cells):

| Player home | Nod (Dec 2026 roster) | Where |
|-------------|------------------------|--------|
| China | **中国** → **China** | [`countries` Stage 3](../ideas/countries.md#stage-3-set--endonym) |
| Malaysia | **Jalur Gemilang** → **Malaysia** | [`countries` Stage 1](../ideas/countries.md#stage-1-set--flag) |

**Family rule:** no **country or territory** scores twice in the same family across Stages 1–3 (main boards). Tie-break spares may repeat; document swaps in the family file.

## What we do not do

- No **answer-as-question** inversion (Jeopardy-style).
- No buzzer race; clues are **heard** and **written** unless a category twist says otherwise (e.g. tongue twisters).
- Answers in normal written English unless the category defines otherwise.

## Clues

- **Short prompts**, not full sentences (e.g. `Heaviest parrot`, not "Which bird is the heaviest parrot?").
- Optional host notes in the ideas bank cover wording caveats, accepted alternates, and sources.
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

- Example: [`assets/poly/polyrhythmic-polygons.gif`](../assets/poly/SOURCES.md) (Counting roots Stage 3 — **Polychromic Polyrhythmic Polygons**).

**Private office trivia:** Indigenous and cultural flags often have **copyright or protocol conditions** beyond generic Creative Commons. Record them in the bank; internal Autex nights only unless wider permission.

**People / gender:** If the category asks for **people** by name, apply the [30/30 gender rule](#people-in-categories-gender-balance).

## Category type: hidden category word

Some families keep the **theme word secret** until players spot the pattern. The host reads only the **prompt**; players infer the morpheme from answers.

**Morpheme rule:** Each scored answer must contain the hidden affix as a **genuine root** (Greek **μόνος** *monos*; Latin **bi-**; Greek **di-**; Greek **πολύς** *poly*; etc.), not a **letter coincidence**. Reject **biology** (*bios* = life), **digital** (*digit*), **bin** (storage), **dinosaur**, and similar traps documented per family.

**Curve balls:** Real dictionary words only; mark in the bank (pronunciation hide, buried root, hidden Latin like **biscuit** ← *bis coctus*).

**Counting roots** runs **Mono → Bi/Di → Poly** in one family ([`counting-roots.md`](../ideas/counting-roots.md)): answer length matches the stage (1 / 2 / 3 words); Stages 2–3 follow [coherent noun phrases](#counting-roots-coherent-phrases); [per-word scoring](#counting-roots-scoring).

## Spares (ideas bank)

Every category file includes:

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
| [`ideas/`](../ideas/) | Question bank (categories and families) |
| [`assets/`](../assets/) | Images/GIFs for image-clued categories |
| [`events/`](../events/) | One file per night: which families and clue IDs run |
| [`docs/format.md`](format.md) | This document |

See [`ideas/README.md`](../ideas/README.md) for clue fields and **Used** tracking.