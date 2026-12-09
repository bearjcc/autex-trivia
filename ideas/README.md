# Ideas bank

One file per **category**. Bear and assistants add prompts here before assigning them to an event.

## Clue fields

Each clue is a table row (or equivalent list) with:

| Field | Meaning |
|-------|---------|
| **ID** | Stable id: `family-slug-sN-NN` (e.g. `te-reo-s2-03`, `countries-s1-02`) or legacy `category-NN` |
| **Prompt** | Short prompt (not a full sentence); **image-clued** categories may use a brief host line while the picture is on screen |
| **Answer** | What scores; include acceptable variants in **Notes** if needed |
| **Diff** | Difficulty rank within the category: `1` = easiest in that set, higher = harder |
| **Used** | Empty until played; then event id (e.g. `event1`) or `—` if dropped |
| **Notes** | Wording caveats, accepted answers, sources, host asides |
| **Image** | For [image-clued](../docs/format.md#category-type-image-clued) categories: repo path under `assets/` |

Record **source** and **licence** per image in the category file or [`assets/<category>/SOURCES.md`](../assets/flags/SOURCES.md).

## Pub night and paper answers

Scoring is **written** on paper (solo or **2-person teams**); see [docs/format.md](../docs/format.md#pub-night-scoring). Each category file has a **Paper answers** line; awkward cells are called out there (e.g. film italics in made-in-nz).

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

## Category index

| File | Category | Notes |
|------|----------|-------|
| [superlative-animals.md](superlative-animals.md) | Superlative animals (not extinct) | Round 1 candidate |
| [nz-animals.md](nz-animals.md) | NZ animals | Round 2 twist on superlatives; 7 clues, usually pick 5 |
| [world-leaders.md](world-leaders.md) | World leaders | 9 slots, L→C / C→L; verified Dec 2026; gender-balanced |
| [sci-fi-fantasy.md](sci-fi-fantasy.md) | Sci-fi & fantasy | **Round 1** pair — [made-in-nz.md](made-in-nz.md); person-balance on board |
| [made-in-nz.md](made-in-nz.md) | Made in NZ | **Round 2** twist; 8 clues; tougher location rungs |
| [geometry.md](geometry.md) | Geometry | Round 1; possible R2 twist: Geometry in design (idea only) |
| [named-in-honour.md](named-in-honour.md) | Named in honour | **R1** name thing (9) + **R2** name person (10); separate items |
| [warriors.md](warriors.md) | One NZ Warriors | **R1** men's club (8) + **R2** NRLW twist (8) |
| [place-names.md](place-names.md) | Place names | **R1** te reo → English (8) + **R2** country endonyms (9); show R2 on screen |
| [music.md](music.md) | Music | **R1** name artist (8) + **R2** lyric blanks (8); NZ/global mix |
| [hyper.md](hyper.md) | Hyper (hidden category word) | 7 board; **Hyperion** pronunciation curve; **Hypergolic** hard spare; morpheme rule |
| [iso.md](iso.md) | Iso (hidden category word) | 8 board; **ISO** optional; **Anisotropic** closer; hard: anisocoria, diisocyanate |
| [poly.md](poly.md) | Poly (hidden category word) | **R1** Double Poly pairs (8, per-word scoring) + **R2** **Mono** (8); GIF `assets/poly/`; singles retired to spares |
| [tongue-twisters.md](tongue-twisters.md) | Tongue twisters | **R1** host reads (8) + **R2** team reader or lip-sync twist (8); logic/math in the twister |
| [flags.md](flags.md) | Flags | **Image-clued**; **R1** flags (8) + **R2** outline maps (8); `assets/flags/` + `outlines/` |
| [geometry-diagrams.md](geometry-diagrams.md) | Geometry diagrams | Placeholder; Bear-supplied solve-for-**x** images; pairs with geometry |