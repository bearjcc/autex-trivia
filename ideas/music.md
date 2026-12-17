# Music

Pop and NZ hits for the Autex design team (mostly Kiwi women under 30, plus some older, male, or overseas players).

**Family:** Music — **Stage 1** [name the artist](#stage-1-set--name-the-artist) · **Stage 2** [lyric blank](#stage-2-set--complete-the-lyrics) · **Stage 3** *TBD*.

**Not duplicated:** Warriors crowd victory chant lives in [warriors.md](warriors.md) — do not reuse here.

**Lyrics:** A short couplet per clue (two sung lines). **Verify** against the artist or label text before play. The couplet must fit one song. Blank is **not** the song title word.

**Stage 2 lyric audit (Dec 2026):** Lines checked against mirrored lyric corpora on GitHub (Genius blocked from Cloud Agent egress). Full source lines in the [R2 verification table](#r2-lyric-verification-full-source-lines).

**Gender balance (lead vocalist, each round):** count **male-fronted** vs **female-fronted** (solo or dominant lead; mixed bands noted). Target **≥30%** each per round. **Lorde** appears **once** on the R1 board only.

**Paper answers:** Stage 1 artist names and Stage 2 **single-word lyric blanks** — writable English ([format.md](../docs/format.md#paper-answer-rules-bank-wide)).

**Event assignment:** none yet.

## Stage 1 set — name the artist

Prompt = **song title** (year optional). Answer = **artist** (accept featured artists only where noted).

**Five** clues · ~half **NZ** / half **global** · **3 female-fronted / 2 male-fronted** on board.

| ID          | Prompt                         | Answer        | Lead | Diff | Used | Why this rank                                                          | Source                                                                |
| ----------- | ------------------------------ | ------------- | ---- | ---- | ---- | ---------------------------------------------------------------------- | --------------------------------------------------------------------- |
| music-r1-01 | *Royals* (2013)                | Lorde         | f    | 1    |      | NZ breakout                                                            | [Genius](https://genius.com/Lorde-royals-lyrics)                      |
| music-r1-02 | *How Bizarre* (1995)           | OMC           | m    | 2    |      | NZ singalong                                                           | [Genius](https://genius.com/Omc-how-bizarre-lyrics)                   |
| music-r1-03 | *Crazy in Love* (2003)         | Beyoncé       | f    | 3    |      | Global staple                                                          | [Genius](https://genius.com/Beyonce-crazy-in-love-lyrics)             |
| music-r1-04 | *Don't Dream It's Over* (1986) | Crowded House | m    | 4    |      | NZ heritage                                                            | [Genius](https://genius.com/Crowded-house-dont-dream-its-over-lyrics) |
| music-r1-05 | *Sway* (1997)                  | Bic Runga     | f    | 5    |      | **Curve ball**                                                         | [Genius](https://genius.com/Bic-runga-sway-lyrics)                    |
| music-r1-06 | *Team* (2013)                  | Lorde         | f    | 6    |      | Promoted from hard spares Dec 2026 (second Lorde slot off default R1). | [Genius](https://genius.com/Lorde-team-lyrics)                        |

## Stage 2 set — complete the lyrics

**Different songs** from Stage 1. Prompt = a couplet with **___**; answer = missing word. Song named in notes only (host can say "from *[title]*").

**Five** clues · **2 female-fronted / 3 male-fronted** on board.

| ID          | Prompt (couplet)                                                                                                     | Answer  | Song (not on R1)                                    | Lead | Diff | Used | Notes                                                                       | Source                                                                                                                                                          |
| ----------- | -------------------------------------------------------------------------------------------------------------------- | ------- | --------------------------------------------------- | ---- | ---- | ---- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| music-r2-01 | Up in the club, we just broke up. If you liked it then you should have put a ___ on it                               | ring    | *Single Ladies (Put a Ring on It)* — Beyoncé        | f    | 1    |      |                                                                             | [SingleLadies.txt](https://raw.githubusercontent.com/coelho-cassi/AVA/master/Text2Emotion/Lyrics/SingleLadies.txt)                                              |
| music-r2-02 | But you didn't have to ___ me off. Make out like it never happened and that we were nothing                          | cut     | *Somebody That I Used to Know* — Gotye feat. Kimbra | m    | 2    |      |                                                                             | [0675](https://raw.githubusercontent.com/imrituraj/music-sentimental-analysis-lyrics/master/happy_songs_lyrics/0675_Somebody%20That%20I%20Used%20to%20Know.txt) |
| music-r2-03 | I got you, that's all I ___. I won't forget, that's a whole lot                                                      | want    | *I Got You* — Split Enz                             | m    | 3    |      | NZ. Chorus only; "I got you" alone fits other songs.                        | [Neil Finn](https://www.neilfinn.com/i-got-you)                                                                                                                 |
| music-r2-04 | Thunder only happens when it's ___. Players only love you when they're playing                                       | raining | *Dreams* — Fleetwood Mac                            | f    | 4    |      |                                                                             | [14972.txt](https://raw.githubusercontent.com/mathigatti/pop-lyrics-dataset/master/lyrics/fleetwood-mac/14972.txt)                                              |
| music-r2-05 | Don't stray, don't ever go away. I should be much too ___ for this                                                   | smart   | *Sway* — Bic Runga                                  | f    | 5    |      | **Curve ball.** "When I was a broken soul" is The Perishers, not this song. | [Bic Runga archive](https://alwaysontherun.net/bicrunga.htm)                                                                                                    |
| music-r2-06 | You can dance, you can jive, having the time of your ___. See that girl, watch that scene, digging the dancing queen | life    | *Dancing Queen* — ABBA                              | f    | 6    |      | Promoted from hard spares Dec 2026.                                         | [ABBA](https://abbasite.com/tracks/dancing-queen/)                                                                                                              |

### Stage 2 lyric verification (full source lines)

Fetched Dec 2026 (Genius/AZLyrics not reachable from agent VM; GitHub lyric mirrors used).

| ID          | Artist             | Song                           | Full source lines used for clue                                                                                        | Verified via                                                                                                                                                    |
| ----------- | ------------------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| music-r2-01 | Beyoncé            | *Single Ladies*                | Up in the club, we just broke up / If you liked it then you should have put a ring on it                               | [SingleLadies.txt](https://raw.githubusercontent.com/coelho-cassi/AVA/master/Text2Emotion/Lyrics/SingleLadies.txt)                                              |
| music-r2-02 | Gotye feat. Kimbra | *Somebody That I Used to Know* | But you didn't have to cut me off / Make out like it never happened and that we were nothing                           | [0675](https://raw.githubusercontent.com/imrituraj/music-sentimental-analysis-lyrics/master/happy_songs_lyrics/0675_Somebody%20That%20I%20Used%20to%20Know.txt) |
| music-r2-03 | Split Enz          | *I Got You*                    | I got you, that's all I want / I won't forget, that's a whole lot                                                      | [Neil Finn](https://www.neilfinn.com/i-got-you)                                                                                                                 |
| music-r2-04 | Fleetwood Mac      | *Dreams*                       | Thunder only happens when it's raining / Players only love you when they're playing                                    | [14972.txt](https://raw.githubusercontent.com/mathigatti/pop-lyrics-dataset/master/lyrics/fleetwood-mac/14972.txt)                                              |
| music-r2-05 | Bic Runga          | *Sway*                         | Don't stray, don't ever go away / I should be much too smart for this                                                  | [Bic Runga archive](https://alwaysontherun.net/bicrunga.htm)                                                                                                    |
| music-r2-06 | ABBA               | *Dancing Queen*                | You can dance, you can jive, having the time of your life / See that girl, watch that scene, digging the dancing queen | [ABBA](https://abbasite.com/tracks/dancing-queen/)                                                                                                              |

The old "broken soul" line is *Sway* by The Perishers, not Bic Runga. Prince *Kiss* and Crowded House *Weather With You* stay in [hard spares](#hard-spares-tie-breakers--head-to-head).

**Board moves (Dec 2026):** **music-r2-03** *Team* / moon, **music-r2-07** *Wuthering Heights*, **music-r2-08** *Green Light* / it → [hard spares](#hard-spares-tie-breakers--head-to-head) (too hard or too guessable). Backfilled with Gotye, *Dreams*, Bic *Sway*.

## Stage 3 — TBD

**Suggestion:** Optional **hard lyric spares** (*Team*, *Wuthering Heights*, *Green Light*) or **album title** from artist (new clues, no reuse).

## Hard spares (tie-breakers / head-to-head)

| Prompt (one line)                                                | Answer | Song                               | Lead | Notes / source                               |
| ---------------------------------------------------------------- | ------ | ---------------------------------- | ---- | -------------------------------------------- |
| Now bring my boys in, their skin in craters like the ___         | moon   | *Team* — Lorde                     | f    | Second verse; was **music-r2-03**            | [Lorde.tsv](https://raw.githubusercontent.com/MatheusFreitag/lyrics-exploration-lorde/master/data/Lorde.tsv) |
| Heathcliff, it's me, I'm Cathy, I've come home, I'm so ___       | cold   | *Wuthering Heights* — Kate Bush    | f    | Was **music-r2-07**; merge lines for host    | [15494.txt](https://raw.githubusercontent.com/ChrVas/MYE003-Information-Retrieval/master/data/15494.txt)     |
| I'm waiting for it, that green light, I want ___                 | it     | *Green Light* — Lorde              | f    | Was **music-r2-08**; blank too easy on board | [Lorde.tsv](https://raw.githubusercontent.com/MatheusFreitag/lyrics-exploration-lorde/master/data/Lorde.tsv) |
| You can dance, you can jive, having the time of your ___         | life   | *Dancing Queen* — ABBA             | f    | Was **r2-02**                                |
| You don't have to be cool to rule my ___                         | world  | *Kiss* — Prince                    | m    | Was **r2-04**                                |
| Julius Caesar and the Roman Empire couldn't conquer the blue ___ | sky    | *Weather With You* — Crowded House | m    | Was **r2-06**                                |

## Easy or medium spares (off board)

| Prompt                                | Answer                   | Notes                                       |
| ------------------------------------- | ------------------------ | ------------------------------------------- |
| *Somebody That I Used to Know* (2011) | Gotye                    | Accept **Gotye feat. Kimbra**; Kimbra is NZ |
| *Moonshine* (2005)                    | Savage                   | NZ; distinct from Warriors victory chant    |
| *Pony* (1996)                         | Ginuwine                 | 90s R&B — older/global                      |
| *Running Up That Hill* (1985)         | Kate Bush                | *Stranger Things* revival                   |
| *Slice of Heaven* (1986)              | Dave Dobbyn (with Herbs) | Revisit lyric line before boarding          |
| *Glitter* (2019)                      | Benee                    | Confirm chorus on Genius before use         |
| *Blinding Lights* (2019)              | The Weeknd               | Was **r1-02**                               |
| *Supalonely* (2019)                   | Benee                    | Was **r1-04**                               |
| *Don't Forget Your Roots* (2011)      | Six60                    | Was **r1-06**                               |
