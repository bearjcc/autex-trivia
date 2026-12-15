# Autex trivia host (projector UI)

Open **[../index.html](../index.html)** from a static server (not `file://`). GitHub Pages uses the repo root; locally:

```bash
cd ..   # repo root
python3 -m http.server 8080
```

Scripts in `site/` implement the host. Category content is loaded from `data/categories/` via `load-data.js`.

Optional: `node tools/check-data.mjs` from repo root.