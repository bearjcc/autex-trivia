# Autex trivia host (static)

Office projector host for category-grid trivia. Matches [docs/format.md](../docs/format.md#how-a-night-runs).

## Run

Open **`site/index.html`** in a browser (double-click or `file://` path). No server or build required to play.

## Regenerate question data

After editing `ideas/*.md` tables:

```bash
node site/build-data.mjs
```

Commits **`site/data.js`** (parsed board rows only; spares and internal columns are not exported).

## Progress

- Saved in **localStorage** after every step (grid, mid-category, pool order).
- **Settings** (gear or **H**): host notes toggle, export/import JSON, reset with confirm.

## Assets

Image paths in `data.js` are relative to `site/` (e.g. `../assets/flags/...`). Keep the repo layout intact when copying to a laptop.