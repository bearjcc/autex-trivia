# Game format

Autex design team trivia uses a **Jeopardy-style board**: categories as columns, clues as cells with **escalating point values**. Players **choose** which clue to attempt and at what value within a category.

## What we do not do

- No **answer-as-question** inversion (no "What is…?" framing required).
- Answers are given in normal spoken form.

## Rounds

### Round 1

- Several categories (typically five).
- Each category has clues ranked **easiest → hardest** (e.g. 100 → 500 points, or 1 → 5 if you prefer small numbers on the night).
- **Player-chosen difficulty:** the team picks category and value before the clue is read.

### Round 2

- **Double the difficulty and the points** for equivalent ranks (e.g. 200 → 1000).
- **Ideal twist:** echo a Round 1 **theme** with a shift (e.g. *Superlative animals* → *NZ animals*).
- **Never reuse Round 1 items:** on a given night, Round 2 must use **fresh clues** — not the same facts, eponyms, leaders, or cells as Round 1, including flipped or rephrased versions of the same item.
- Same board mechanics; values are just scaled up.

## Clues

- **Short prompts**, not full sentences (e.g. `Heaviest parrot`, not "Which bird is the heaviest parrot?").
- Optional host notes in the ideas bank cover wording caveats, accepted alternates, and sources.

## Category type: hidden category word

Some categories keep the **column title secret** until someone solves it. The host reads only the **prompt**; players infer the theme from answers.

**Rule:** Each scored **answer** contains the category word **`hyper`** (or the Round 2 opposite, e.g. **`hypo`**) as a **contiguous substring**, usually at the **start** of one word (`Hyperactive`, `Hyperbole`, `Hyperlink`, …), and usually **heard** when the answer is spoken.

**Curve balls (one per board, optional spares):** The category link is fair on the page but **not** obvious out loud or across a space. Mark them in the bank. Types:

1. **Pronunciation** — spelling matches the prefix, but speech does not (e.g. **Hyperion** hy-PEER-ee-ən, not "HY-per-ion"; Greek **ὑπέρ**, "above"). Host frames: spelling counts for the game; etymology backs the link if challenged ([`ideas/hyper.md`](../ideas/hyper.md)).
2. **Letter-span** — **`h-y-p-e-r`** in order but **not** as one word prefix, e.g. across a word break (`pushy person` → …`hy` … `per`…). Keep as spares unless you want a second twist.

**Round 2 twist (idea):** Paired category with the **opposite** prefix (e.g. *Hypo* after *Hyper*). Fresh clues only; watch **traps** (e.g. *hypodermic* is **hypo**, not hyper).

## People in categories (gender balance)

Any category whose clues or answers are **people** (real or fictional) must meet **both**:

- at least **30% male**, and
- at least **30% female**

Count **per category** in the [`ideas/`](../ideas/) bank when adding or swapping clues, and again for the clues actually on **each event's board** (if you drop or substitute rows for the night). Non-person clues in the same category (places, objects, concepts) do not count toward the ratio; only rows where the scored answer is a person.

If a subset of the bank is used (e.g. five of nine leaders), the chosen set must still pass the rule. Spare rows kept off the board are excluded from the event check.

## Audience and tone

Mostly Kiwi women under 30 with design degrees, plus some older members, men, overseas staff, and experienced designers without degrees.

- Lean on knowledge a **New Zealander** is likely to have; avoid US-centric defaults.
- Still aim to be **challenging**, not parochial trivia for its own sake.
- Prefer **NZ English** spelling and correct **macrons** in written materials (e.g. kākāpō, Māui).

## Point scale (suggested)

| Rank in category | Round 1 | Round 2 |
|------------------|---------|---------|
| 1 (easiest)      | 100     | 200     |
| 2                | 200     | 400     |
| 3                | 300     | 600     |
| 4                | 400     | 800     |
| 5                | 500     | 1000    |

Adjust on the night if the room wants faster play; the **rank order** matters more than the exact numbers.

## Files in this repo

| Location | Purpose |
|----------|---------|
| [`ideas/`](../ideas/) | Question bank, one Markdown file per category (incl. [hidden category word](format.md#category-type-hidden-category-word) types) |
| [`events/`](../events/) | One file per trivia night: which categories and clues are on the board |
| [`docs/format.md`](format.md) | This document |

See [`ideas/README.md`](../ideas/README.md) for how each clue is recorded and how **Used** is updated after an event is finalised.