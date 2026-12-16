# autex-trivia

Plain Markdown workspace for **Autex** design team trivia nights. Edit question data in **`data/categories/`**; host from the repo root on GitHub Pages or a local static server.

## Quick links

| What | Where |
|------|-------|
| Game format (families & stages) | [docs/format.md](docs/format.md) |
| Question bank | [ideas/](ideas/) |
| Nights and lineups | [events/](events/) |
| First night (draft) | [events/event1.md](events/event1.md) |
| Projector host (static) | [index.html](index.html) — JSON in [data/categories/](data/categories/); see [docs/editing.md](docs/editing.md) |
| Visual rules (projector + presenter) | [docs/DESIGN.md](docs/DESIGN.md) |
| Host runbook (Pages + Windows launcher) | [docs/editing.md](docs/editing.md#host-runbook-projector) |
| Data / asset checks | `node tools/check-data.mjs`, `node tools/validate-assets.mjs` |
| Unit tests | `node --test site/*.test.mjs` |

## Workflow

1. **Draft and fact-check** in [`ideas/`](ideas/) (see [ideas/README.md](ideas/README.md)) and record night lineups in [`events/`](events/).
2. **Publish to the host** by editing [`data/categories/`](data/categories/) (six questions per stage) and listing new files in [`data/categories.json`](data/categories.json); see [docs/editing.md](docs/editing.md).
3. **Verify** with `node tools/check-data.mjs`, `node tools/validate-assets.mjs`, and `node --test site/*.test.mjs`.

## Format in brief

**Category grid** (default nine tiles, 3x3): pick a stage, host reads six clues, self-score, sequel or refill. **Families** may run up to three stages. Written answers on paper (solo or pairs). **1 point** per answer by default. Details: [docs/format.md](docs/format.md).