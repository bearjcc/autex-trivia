# autex-trivia

Plain Markdown workspace for **Autex** design team trivia nights. No app, no build step: edit on GitHub, host reads from the event file.

## Quick links

| What | Where |
|------|-------|
| Game rules and rounds | [docs/format.md](docs/format.md) |
| Question ideas (by category) | [ideas/](ideas/) |
| Nights and lineups | [events/](events/) |
| First night (draft) | [events/event1.md](events/event1.md) |

## Workflow

1. **Collect** — add rows to a category under [`ideas/`](ideas/) (or start a new category file; see [ideas/README.md](ideas/README.md)).
2. **Assign** — create or edit an file under [`events/`](events/) (e.g. `event2.md`) linking categories and clue IDs for Round 1 and Round 2.
3. **Lock** — when the board is final, set **Used** on each played clue and set the event **Status** to `final`.

## Format in brief

Jeopardy-style **categories** and **player-chosen** escalating values; **short prompts**; **no** answer-as-question inversion. Round 2 uses the **same points and difficulty ladder** as Round 1, with a **category twist** (fresh clues, same theme shift). People categories: ≥30% male and ≥30% female on the bank and each board. Details: [docs/format.md](docs/format.md).