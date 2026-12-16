# autex-trivia

**Autex** design team trivia nights. Edit questions in `data/categories/` and host from the repo root on GitHub Pages or a local static server.

## Quick links

| What | Where |
|------|-------|
| Game format (families and sets) | [docs/format.md](docs/format.md) |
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
2. **Publish** one JSON file per family in [`data/categories/`](data/categories/), with six questions per set. List new files in [`data/categories.json`](data/categories.json). See [editing instructions](docs/editing.md).
3. **Verify** with `node tools/check-data.mjs`, `node tools/validate-assets.mjs`, and `node --test site/*.test.mjs`.

## Format in brief

Pick a tile, answer six clues on paper (solo or in pairs), then self-score. The default is **1 point** per correct answer.

The 3x3 board shows at most one random unplayed set per family. After scoring, another random unplayed set from that family takes the same slot. Once the family runs out, the first family in the queue takes its place. See [game format](docs/format.md).