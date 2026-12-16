# Editing trivia data

The game reads JSON from `data/categories/`. Keep research, citations and editorial notes in `ideas/`, outside the game.

## Families and sets

Keep sets that must never share a board in **one family file**. For example, `counting-roots.json` groups ISO, Mono, Bi/Di and Poly. `carolina.json` groups Carolina places and Carolinaese.

To add a family, copy `data/categories/_template.json` to `data/categories/<id>.json`. Use a stable lowercase slug for `id` and add the filename to `files` in `data/categories.json`.

To add a set, give it a unique lowercase slug under `sets` in the existing file. Use letters, digits and single hyphens, as in `bi-di`.

Example with one playable set:

```json
{
  "id": "counting-roots",
  "sets": {
    "mono": {
      "title": "Mono",
      "difficulty": 1,
      "hostIntro": "Each answer contains the Greek root for one.",
      "questions": [
        { "prompt": "In one colour", "answer": "Monochrome / monochromatic" },
        { "prompt": "A solo speech", "answer": "Monologue" },
        { "prompt": "A single unchanging pitch", "answer": "Monotone" },
        { "prompt": "Someone who speaks only one language", "answer": "Monoglot" },
        { "prompt": "A train on a single rail", "answer": "Monorail" },
        { "prompt": "Known by just one name", "answer": "Mononymous" }
      ]
    }
  },
  "spares": { "hard": [], "easy": [] }
}
```

Every set needs:

- `title`: the tile text, with no sequence number.
- `difficulty`: integer `1`, `2` or `3`. This controls the dots only, never the deal or score.
- `hostIntro`: a short line for the host to read aloud telling players what to give. Only the presenter sees it.
- `questions`: exactly six clues in play order.

Optional `spares.hard` and `spares.easy` use the same clue format. The game never deals spares.

## Clues

Write a short `prompt` and one complete `answer` string. Include accepted variants inline, as in `Monochrome / monochromatic`. Avoid em dashes. A single `image` path relative to the repo root can accompany or replace the prompt when there are no options.

```json
{
  "image": "assets/flags/fiji.svg",
  "answer": "Fiji",
  "hostNotes": ["The shield shows sugar cane, coconut, bananas and a dove."]
}
```

Use `hostNotes` only for brief presenter cues, one string per bullet. Omit it if there is nothing useful to say.

## Choices

Always include a `prompt` with `options`. Use at least two choices, either all strings or all labelled images. Put images on the options, not the clue.

```json
{
  "prompt": "Which country has Suva as its capital?",
  "options": ["Fiji", "Samoa", "Tonga"],
  "answer": "Fiji"
}
```

```json
{
  "prompt": "Which flag shows a dove?",
  "options": [
    { "text": "Fiji", "image": "assets/flags/fiji.svg" },
    { "text": "Samoa", "image": "assets/flags/samoa.svg" },
    { "text": "Tonga", "image": "assets/flags/tonga.svg" }
  ],
  "answer": "Fiji"
}
```

Copy exactly one option's text into `answer`, never a letter. The game shuffles the options, assigns letters and saves that order so the letters stay the same through the reveal and on reload.

## Check your work

Keep questions and answers unique across all playable sets, even within one family. Never reverse a clue to make another one. The checker counts each `/` answer variant separately. A different image or set of choices makes a different question.

Review warnings about names or phrases in longer prompts. Remove any that give away an answer. Spares and host notes are outside the duplicate check.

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

1. **Teams**: enter names, then Continue. Self-score each set on the scores screen.
2. **Board**: press Space or Right, or click the empty background to flip tiles. Click a revealed tile to play.
3. **Questions**: read the presenter intro aloud. Space / Right advances; Left goes back. Image choices need extra steps per image. Answers: Space to reveal, Space for next.
4. **Shuffle**: use the button or **S** / **0** when available. A returning family keeps its selected set.
5. **Settings (H)**: host notes, edit teams, fix scores, export/import progress. **Start a new night** keeps the board and played history. **Reset game** clears both and deals again.
6. **Refresh**: the browser resumes from `localStorage`. The set-based game starts with fresh storage. Older saves remain separate.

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