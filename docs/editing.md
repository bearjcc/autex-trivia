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
  "hostNotes": [
    "Fiji: Pacific republic, Suva is the capital"
  ]
}
```

`hostNotes` is an **array of short strings** (presenter shows them as bullets). Keep each line scannable at a glance (about twelve words; cue words first). Put accepted spellings, the memory cue, and why each pick-one option is real or fake here. A plain string still loads in older exports, but new edits should use an array.

Optional `editorNotes` (same array shape) is for repo editors only: promotion history, spare IDs, audit paper trails. It is never shown in the game or presenter UI.

Do not use em dashes in question copy; use a comma, colon, full stop, or parentheses.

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
  "hostNotes": [
    "Fake phrase: FAKE, why it is made up",
    "Real phrase: real, short cue",
    "Another real one: real, short cue"
  ]
}
```

List the fake or correct option first and mark it clearly (`FAKE` or `real`). One bullet per option, using each option’s label text.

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

## Run locally (developers)

GitHub Pages serves over HTTP. Optional: `python3 -m http.server 8080` from the repo root, or `npm run test:subpath` to mimic the `/autex-trivia/` project-site path.

## Host runbook (projector)

### Path A — GitHub Pages (online)

1. Merge PR #1 into **`main`** (if not already).
2. GitHub repo **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, branch **`main`**, folder **`/` (root)**. Save; wait for the green Pages deploy (usually 1–3 minutes).
3. Open **`https://bearjcc.github.io/autex-trivia/`** (note the **`/autex-trivia/`** subpath; bookmark this URL, not the repo root on github.com).
4. Full screen Chrome or Edge (F11). The site loads JSON from `data/` under that subpath; no build step.

**Private repo:** Pages on a private repo needs **GitHub Pro** (personal) or **Team/Enterprise** (org). Without that, use Path B.

### Path B — Windows laptop, nothing to install

1. Get the files: **Code → Download ZIP** on GitHub (or `git pull` if you use git). Extract the ZIP so `index.html` and `start-trivia.bat` sit in the same folder.
2. Double-click **`start-trivia.bat`** (uses built-in PowerShell; no Python or Node).
3. Your browser opens **`http://localhost:8777/index.html`** (or the next free port). Leave the black PowerShell window open; close it to stop the server.
4. Full screen the browser tab. Works offline once the tab has loaded.

**Do not** double-click `index.html` directly. If you do, you will see a one-line message to use `start-trivia.bat` instead.

### Playing the game

1. **Teams** — names, then Continue. Self-score each category on the scores screen.
2. **Board** — Space, Right, or click empty navy to flip tiles; click a category when its tile is showing.
3. **Questions** — Space / Right advances; Left goes back. Pick-one / logo grids need extra steps per image. Answers: Space to reveal, Space for next.
4. **Shuffle** — button or **S** / **0** on the board when available.
5. **Settings (H)** — host notes, edit teams, fix scores, export/import progress, **Reset game**, **Start a new night**.
6. **Refresh** — progress is in browser `localStorage`; reload should resume. Export JSON from Settings before risky experiments.

### Two screens (projector + laptop)

1. On the PC, **Win+P** → **Extend** so the projector and laptop are separate displays.
2. Open the game on the **projector** window and press **F11** there. Press **P** on that window (same keypress; do not use Settings first) to open **presenter.html** on the laptop.
3. Use the presenter window for answers, host notes, and **Next** / **Back**; the audience screen never shows answers early. Close the presenter tab any time; the game works as before.

### Checks before the room (optional, for editors)

```bash
node tools/check-data.mjs
node tools/validate-assets.mjs
node --test site/*.test.mjs
node site/test-subpath.mjs
```