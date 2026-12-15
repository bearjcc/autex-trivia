# Editing trivia data

The game reads **JSON in `data/categories/`** at runtime. Files under `ideas/` are research and fact-check notes; they are not loaded by the host.

## Files

| File | Purpose |
|------|---------|
| `data/categories.json` | Manifest: list of category filenames (GitHub Pages cannot list folders) |
| `data/categories/<id>.json` | One category family (stages + spares) |
| `data/categories/_template.json` | Copy this to start a new category (not in the manifest) |

## Add a question to a stage

Open the category JSON. Each stage (`s1`, `s2`, `s3`) must have **exactly six** questions in order.

```json
{
  "prompt": "Name the country",
  "answer": "Fiji",
  "images": ["assets/flags/fiji.svg"],
  "hostNotes": "Optional host-only line"
}
```

Omit keys you do not need (`accept`, `images`, `hostNotes`, etc.).

## Add a stage

In the same category file, add a new stage key with six questions. Sequel tiles label automatically as **Title 2**, **Title 3** (override with a `label` on that stage object if needed):

```json
"stages": {
  "s1": [ "..." ],
  "s2": [ "..." ]
}
```

## Add a category

1. Copy `data/categories/_template.json` to `data/categories/my-topic.json`.
2. Set `id` (lowercase, hyphenated, stable forever) and `title` (on-air tile label for stage 1).
3. Fill `stages.s1` with six questions.
4. Add `"my-topic.json"` to the `files` array in `data/categories.json`.

## Pick-one (text options)

The projector **shuffles option order on each page load**. Letters A, B, C are assigned after shuffling. Write `options` in any order; set `answer` to the **exact text** of the correct option.

```json
{
  "kind": "pick-one",
  "lead": "Which one is made up?",
  "options": [
    { "text": "Fake phrase" },
    { "text": "Real phrase" },
    { "text": "Another real one" }
  ],
  "answer": "Fake phrase",
  "hostNotes": "Why the fake is fake"
}
```

## Spot-the-fake (logo or image grid)

Same shuffle rule: option text and image stay together; answer is the correct **name text**.

```json
{
  "kind": "spot-the-fake",
  "lead": "Which team name is made up?",
  "options": [
    { "text": "Team A", "image": "assets/teams/real/example.png" },
    { "text": "Team B", "image": "assets/teams/fake/example.png" }
  ],
  "answer": "Team B"
}
```

Image paths are relative to the **repo root** (same as on GitHub Pages).

## Spares

Optional `spares.hard` and `spares.easy` arrays use the same question shape. They are for the bank only (not auto-dealt).

## Check your work

Optional (not a build step):

```bash
node tools/check-data.mjs
```

## Run locally

GitHub Pages serves over HTTP. From the repo root:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/` (same layout as `https://<user>.github.io/autex-trivia/`).

## Host runbook (projector)

1. Open the site full screen in Chrome or Edge (F11). Use `http://localhost:8080/` locally, or your GitHub Pages URL after deploy.
2. **Teams** — enter team names, Continue. Scores are self-entered per category round on the scores screen.
3. **Board** — Space, Right arrow, or click empty navy area to flip tiles. Click a category to start (after its tile is revealed).
4. **Inside a category** — Space / Right: next step. Category intro, then each question. **Pick-one / image grids**: extra steps reveal each image first. **Answers pass**: Space once to show the answer (wrong options fade; correct turns yellow), again for the next question.
5. **Back** — Left arrow steps back within the category (including un-revealing an answer).
6. **Shuffle** — white Shuffle button (or **S** / **0** on the board) when at least one unused category remains. Skips landed tile animation with another Space.
7. **Settings (H)** — host notes toggle, edit teams, fix past round scores, export/import progress JSON, **Reset game** (new grid; archives teams/scores), **Start a new night** (keeps teams, clears rounds and board).
8. **Refresh** — progress is saved in `localStorage` (`autex-trivia-host-v1`). A reload mid-game should resume; use Settings export if you want a backup before experimenting.
9. **Mistakes** — use Left arrow during questions/answers; edit round scores under Settings; Reset only if you need a clean grid.

### Publish for Thursday (Bear)

1. Merge [PR #1](https://github.com/bearjcc/autex-trivia/pull/1) into `main` (do not use the agent branch on the night unless you prefer it).
2. **GitHub Pages** — repo **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, branch **`main`**, folder **`/` (root)**. Save.
3. URL — `https://bearjcc.github.io/autex-trivia/` (project site for repo `bearjcc/autex-trivia`).
4. **Private repo** — GitHub Pages for a **private** repository needs **GitHub Pro** (personal) or **GitHub Team/Enterprise** (org). Without that plan, Pages will not serve the site to guests. **Fallback**: on the hosting laptop, `git pull` then `python3 -m http.server 8080` from the repo root and open `http://localhost:8080/` on the projector (stay on Wi‑Fi; no internet required except loading the tab once).

### Checks before the room

```bash
node tools/check-data.mjs
node tools/validate-assets.mjs
node --test site/*.test.mjs
```

Optional (needs `npm install` and Chrome): `PLAYWRIGHT_EXECUTABLE_PATH=/path/to/chrome node site/check-pickone-layout.mjs` and `node site/e2e-full-game.mjs` with `python3 -m http.server 8777` running.