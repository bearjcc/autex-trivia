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