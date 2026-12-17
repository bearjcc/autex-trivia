# Ideas bank

One file per **category**. Bear and assistants add prompts here before assigning them to an event.

## Clue fields

Each clue is a table row (or equivalent list) with:

| Field      | Meaning                                                                                                                 |
| ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| **ID**     | Stable id: `family-slug-sN-NN` (e.g. `te-reo-s2-03`, `countries-s1-02`)                                                 |
| **Prompt** | Short prompt (not a full sentence); **image-clued** categories may use a brief host line while the picture is on screen |
| **Answer** | What scores; include acceptable variants in **Notes** if needed                                                         |
| **Diff**   | Difficulty rank within the category: `1` = easiest in that set, higher = harder                                         |
| **Used**   | Empty until played; then event id (e.g. `event1`) or `—` if dropped                                                     |
| **Notes**  | Wording caveats, accepted answers, sources, host asides                                                                 |
| **Image**  | For [image-clued](../docs/format.md#category-type-image-clued) categories: repo path under `assets/`                    |

Record **source** and **licence** per image in the category file or [`assets/<category>/SOURCES.md`](../assets/flags/SOURCES.md).

## Families and stages

In the bank, each **family** may have **Stage 1 → Stage 2 → optional Stage 3** (difficulty ramp). On the night, each **grid tile** is **one stage**; sequels replace the same slot after that stage is scored (see [How a night runs](../docs/format.md#how-a-night-runs)). **Default board: six clues per stage** in the host build; extras live in that family's spares. **On-air title** on the tile; sequels labelled **Title 2**, **Title 3** (e.g. **Got to Be NC 2**).

## Paper answers

Scoring is **written** on paper (solo or **2-person teams**); default **1 point** per answer. See [docs/format.md](../docs/format.md#scoring-default). Answers are **easy to write down**, preferably **one word**, sometimes **two or three** (think **Jeopardy!**); **pick-one** rows use **A–D** and players write the **letter** only — [Paper-answer rules](../docs/format.md#paper-answer-rules-bank-wide). Each category file has a **Paper answers** line; awkward cells are called out there (e.g. film italics in made-in-nz).

## People categories (gender balance)

If clues or scored answers are **people** (real or fictional), the full category in the bank and every **event board** subset must include at least **30% male** and at least **30% female** (count only person rows). See [docs/format.md](../docs/format.md).

## Adding a category

1. Create `ideas/your-category-slug.md` (lowercase, hyphens).
2. Copy the table header from an existing category file.
3. Link the category from the event file when it is assigned.

## Marking clues as used

When an event lineup is **final**:

1. Open the category file(s) listed in [`events/`](../events/).
2. Set **Used** to that event's id for every clue on the board.
3. In the event file, set **Status** to `final` and tick any checklist items.

If an event is still tentative (e.g. "pick 5 of 7"), leave **Used** blank for unchosen clues and note the gap in the event file.

## Spare sections (every category file)

Each `ideas/*.md` category ends with:

1. **Hard spares (tie-breakers / head-to-head)** — 2–4 genuinely hard, sourced clues (short prompts; facts in **Notes**).
2. **Easy or medium spares** (optional) — clearly labelled swap-ins; not interchangeable with hard spares.

Hard spares count toward the [30% gender rule](../docs/format.md#people-in-categories-gender-balance) when answers are people. See [docs/format.md](../docs/format.md#spares-ideas-bank).

## Family index

See [docs/format.md](../docs/format.md#category-families-bank). Tiles are **one stage each**; sequels follow the same family order when earned.

| File                                                                              | Family / category             | Stages                                                        |
| --------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------- |
| [te-reo.md](te-reo.md)                                                            | **Te reo**                    | S1 everyday · S2 place names · S3 meanings                    |
| [countries.md](countries.md)                                                      | **Countries**                 | S1 flag · S2 outline · S3 endonym                             |
| [december-holidays.md](december-holidays.md)                                      | December holidays             | S1 greetings, S2 carols, S3 history and symbols               |
| [general-knowledge.md](general-knowledge.md)                                      | General knowledge             | Food and drink, Everyday science, Culture and idioms          |
| [Greek roots](greek-roots.md), [ISO](iso.md), [Hyper](hyper.md)                   | **Greek roots**               | Mono, Bi/Di, Poly, ISO, Hyper                                 |
| [superlative-animals.md](superlative-animals.md) · [nz-animals.md](nz-animals.md) | Superlatives                  | S1 · S2                                                       |
| [sci-fi-fantasy.md](sci-fi-fantasy.md) · [made-in-nz.md](made-in-nz.md)           | Sci-fi on screen              | S1 · S2                                                       |
| [named-in-honour.md](named-in-honour.md)                                          | Named in honour               | S1 thing · S2 person · S3 person (hard)                       |
| [design-deep-cuts.md](design-deep-cuts.md)                                        | **Design deep cuts**          | S1 familiar · S2 harder · S3 surfacing / print                |
| [Carolinaese](carolinaese.md), [places](carolina-places.md)                       | **Carolina**                  | Words, Carolina odd one out, places and team logos            |
| [warriors.md](warriors.md)                                                        | Warriors                      | S1 men's · S2 NRLW                                            |
| [music.md](music.md)                                                              | Music                         | S1 artist · S2 lyrics                                         |
| [world-leaders.md](world-leaders.md)                                              | World leaders                 | S1 L→C · S2 C→L                                               |
| [tongue-twisters.md](tongue-twisters.md)                                          | Tongue twisters               | S1 · S2                                                       |
| [Geometry](geometry.md), [diagrams](geometry-diagrams.md)                         | Maths                         | Geometry, diagrams placeholder                                |
| [history.md](history.md)                                                          | History                       | S1 ancient civilisations, S2 First Nations, S3 the world wars |
| [human-traits-animals.md](human-traits-animals.md)                                | **Animals with human traits** | S1 familiar · S2 harder · S3 helps humans / obscure           |
