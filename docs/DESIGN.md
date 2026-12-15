# Design rules

The projector is read from the back of a meeting room, six metres or more away. The look borrows from a TV quiz board and a good slide deck: one big thing per screen, a strong grid, nothing decorative.

## Colour

| Token | Value | Use |
|-------|-------|-----|
| `--bg` | `#0c1d3a` | Navy background on every screen |
| `--tile` | `#1b4689` | Board tiles, score cells, primary buttons |
| `--tile-back` | `#112a52` | Tiles not yet revealed, shuffle bar, quiet buttons |
| `--rule` | `#2c5290` | Hairlines: question divider, score rows |
| `--text` | `#ffffff` | All text on the projector |
| `--accent` | `#ffdd57` | State only (see below) |

Yellow is the only accent and it always means something:

- difficulty dots (one to three)
- the revealed answer
- the leading team on the scoreboard
- the tile the shuffle is landing on
- hover and keyboard focus for the host

If yellow appears and it is not one of those, remove it. No gradients, glows, shadows or translucent panels.

## Type

Self-hosted in `site/fonts/` (SIL Open Font License, see `OFL.txt`), so the offline launcher needs no internet.

- **Barlow Condensed Bold** for anything that is a label or a number: tiles, category names, the answer, scores, buttons.
- **Barlow SemiBold** for the question.
- **Barlow Regular** for answer options, so the question stays the hero.

Sizes are in `vh` so a 720p and a 1080p projector look the same. Rough sizes: tile labels up to 7.4vh (fitted per board), question 7.4vh, options up to 6.4vh (shrunk until none wraps), answer 13vh, category intro 16vh. Copy is sentence case. No all-caps labels.

## Screens

- **Board.** The 3x3 grid is the hero. Navy gaps between tiles act as grid lines. Difficulty dots sit centred under each label. Shuffle is a quiet full-width bar under the grid with white text.
- **Category intro.** Dots and the category name, centred, nothing else. Host intro notes go to the presenter only.
- **Question.** Category in the top left, small. Question at the top, centred, over a full-width rule. Options centred in the space below, letters bold and lined up in columns. Three options stack in one column; four sit in two.
- **Logo grid.** Unrevealed slots are dark tiles. Each press reveals one logo.
- **Answer.** One press reveals it. Wrong options fade, the right one turns yellow. Text answers appear in large yellow at the bottom.
- **Scores.** Rows separated by rules, round points in the middle column (the host types over them; the underline shows only on hover or focus), totals in blue cells. The leader's cell turns yellow.
- **Presenter.** Answer and note bullets are the hero on the left. A small copy of what the room sees sits on the right. Category, question number and timer are quiet in the top bar. Back and Next are fixed bottom right with the next step beside them.

## Motion

Two movements, both meaning "something was revealed":

- **Flip.** Tiles flip in when revealed on the board; the category card and reveal cards flip in.
- **Score tick.** A total pops slightly when it changes.

Answer reveals and option dimming fade over 0.4s. With `prefers-reduced-motion`, flips become short fades and the tick is off.

## Boxes and labels

- One container level. No cards inside panels.
- Rules only where they separate content: question from options, score rows, the presenter's two columns.
- At most three state pills on a screen. Today there is one: "On screen" in the presenter when the answer is showing.
- Nothing on the projector explains how to use the app. Help lives in Settings (H).
