# Music

Pop and NZ hits for the Autex design team (mostly Kiwi women under 30, plus some older, male, or overseas players).

**Proposed use:** Round 1 [**Name the artist**](#round-1-set--name-the-artist) + Round 2 twist [**Complete the lyrics**](#round-2-set--complete-the-lyrics) (fresh songs only; [format.md](../docs/format.md)).

**Not duplicated:** Warriors crowd victory chant lives in [warriors.md](warriors.md) — do not reuse here.

**Lyrics:** One short quoted line per clue (~fair dealing). **Verify** against Genius (or label text) before play. Blank is **not** the song title word.

**R2 lyric audit (Dec 2026):** Lines checked against mirrored lyric corpora on GitHub (Genius blocked from Cloud Agent egress). Full source lines recorded in the [R2 verification table](#r2-lyric-verification-full-source-lines) below.

**Gender balance (lead vocalist, each round):** count **male-fronted** vs **female-fronted** (solo or dominant lead; mixed bands noted). Target **≥30%** each per round.

**Event assignment:** none yet.

## Round 1 set — name the artist

Prompt = **song title** (year optional). Answer = **artist** (accept featured artists only where noted).

Eight clues · ~half **NZ** / half **global** · **4 male-fronted / 4 female-fronted**.

| ID | Prompt | Answer | Lead | Diff | Used | Why this rank | Source |
|----|--------|--------|------|------|------|---------------|--------|
| music-r1-01 | *Royals* (2013) | Lorde | f | 1 | | Ubiquitous NZ breakout for this age group | [Genius](https://genius.com/Lorde-royals-lyrics) · [AudioCulture](https://www.audioculture.co.nz/artists/lorde) |
| music-r1-02 | *Blinding Lights* (2019) | The Weeknd | m | 2 | | Streaming-era global staple | [Genius](https://genius.com/The-weeknd-blinding-lights-lyrics) |
| music-r1-03 | *How Bizarre* (1995) | OMC | m | 3 | | NZ one-hit singalong; older players remember it | [Genius](https://genius.com/Omc-how-bizarre-lyrics) · [AudioCulture](https://www.audioculture.co.nz/artists/omc) |
| music-r1-04 | *Supalonely* (2019) | Benee | f | 4 | | NZ + TikTok-era; younger skew | [Genius](https://genius.com/Benee-supalonely-lyrics) · [AudioCulture](https://www.audioculture.co.nz/artists/benee) |
| music-r1-05 | *Crazy in Love* (2003) | Beyoncé | f | 5 | | Global; features Jay-Z | [Genius](https://genius.com/Beyonce-crazy-in-love-lyrics) |
| music-r1-06 | *Don't Forget Your Roots* (2011) | Six60 | m | 6 | | NZ stadium-band era; slightly older millennials | [Genius](https://genius.com/Six60-dont-forget-your-roots-lyrics) · [AudioCulture](https://www.audioculture.co.nz/artists/six60) |
| music-r1-07 | *Don't Dream It's Over* (1986) | Crowded House | m | 7 | | NZ heritage + global; Neil Finn lead | [Genius](https://genius.com/Crowded-house-dont-dream-its-over-lyrics) · [AudioCulture](https://www.audioculture.co.nz/artists/crowded-house) |
| music-r1-08 | *Sway* (1997) | Bic Runga | f | 8 | | Strong NZ recognition; slightly less instant than *Royals* for under-30s | [Genius](https://genius.com/Bic-runga-sway-lyrics) · [AudioCulture](https://www.audioculture.co.nz/artists/bic-runga) |

## Round 2 set — complete the lyrics

**Different songs** from Round 1. Prompt = one line with **___**; answer = missing word(s). Song named in notes only (host can say "from *[title]*").

Eight clues · **4 male-fronted / 4 female-fronted** · difficulty = how likely this room finishes the line.

| ID | Prompt (one line) | Answer | Song (not on R1) | Lead | Diff | Used | Notes | Source |
|----|-------------------|--------|------------------|------|------|------|-------|--------|
| music-r2-01 | If you liked it then you should have put a ___ on it | ring | *Single Ladies (Put a Ring on It)* — Beyoncé | f | 1 | | Also sung as "shoulda" on some releases | [Genius](https://genius.com/Beyonce-single-ladies-put-a-ring-on-it-lyrics) · [corpus](https://github.com/coelho-cassi/AVA/blob/master/Text2Emotion/Lyrics/SingleLadies.txt) |
| music-r2-02 | You can dance, you can jive, having the time of your ___ | life | *Dancing Queen* — ABBA | f | 2 | | Hooks older players | [Genius](https://genius.com/Abba-dancing-queen-lyrics) · [corpus](https://github.com/NickLargey/TextMiningAssignment3/blob/main/Training%20Songs/Pop/Dancing%20Queen.txt) |
| music-r2-03 | Now bring my boys in, their skin in craters like the ___ | moon | *Team* — Lorde | f | 3 | | NZ; second verse, not the "on each other's team" hook | [Genius](https://genius.com/Lorde-team-lyrics) · [corpus](https://github.com/MatheusFreitag/lyrics-exploration-lorde/blob/master/data/Lorde.tsv) |
| music-r2-04 | You don't have to be cool to rule my ___ | world | *Kiss* — Prince | m | 4 | | Chorus | [Genius](https://genius.com/Prince-kiss-lyrics) · [corpus](https://github.com/francois-codes/happikaraoke/blob/master/songs-library/Prince-kiss.txt) |
| music-r2-05 | I got you, and that's all I ___ | want | *I Got You* — Split Enz | m | 5 | | NZ; opens the song (not "you got me") | [Genius](https://genius.com/Split-enz-i-got-you-lyrics) · [corpus](https://github.com/NickLargey/TextMiningAssignment3/blob/main/Training%20Songs/Rock/I%20Got%20You.txt) · [AudioCulture](https://www.audioculture.co.nz/artists/split-enz) |
| music-r2-06 | Everywhere you go, you always take the weather with ___ | you | *Weather With You* — Crowded House | m | 6 | | NZ; replaces unverified *Slice of Heaven* "funky ride" line | [Genius](https://genius.com/Crowded-house-weather-with-you-lyrics) · [corpus](https://github.com/ChrVas/MYE003-Information-Retrieval/blob/master/data/28429.txt) · [AudioCulture](https://www.audioculture.co.nz/artists/crowded-house) |
| music-r2-07 | Heathcliff, it's me, I'm Cathy, I've come home, I'm so ___ | cold | *Wuthering Heights* — Kate Bush | f | 7 | | Host may merge chorus onto one line; some transcripts split before "cold" | [Genius](https://genius.com/Kate-bush-wuthering-heights-lyrics) · [corpus](https://github.com/ChrVas/MYE003-Information-Retrieval/blob/master/data/15494.txt) |
| music-r2-08 | I'm waiting for it, that green light, I want ___ | it | *Green Light* — Lorde | f | 8 | | NZ; different song from *Team*; not on R1 | [Genius](https://genius.com/Lorde-green-light-lyrics) · [corpus](https://github.com/MatheusFreitag/lyrics-exploration-lorde/blob/master/data/Lorde.tsv) |

### R2 lyric verification (full source lines)

Fetched Dec 2026 (Genius/AZLyrics not reachable from agent VM; GitHub lyric mirrors used).

| ID | Artist | Song | Full source line used for clue | Verified via |
|----|--------|------|----------------------------------|--------------|
| music-r2-01 | Beyoncé | *Single Ladies* | If you liked it then you should have put a ring on it | [SingleLadies.txt](https://raw.githubusercontent.com/coelho-cassi/AVA/master/Text2Emotion/Lyrics/SingleLadies.txt) |
| music-r2-02 | ABBA | *Dancing Queen* | You can dance, you can jive, having the time of your life | [Dancing Queen.txt](https://raw.githubusercontent.com/NickLargey/TextMiningAssignment3/main/Training%20Songs/Pop/Dancing%20Queen.txt) |
| music-r2-03 | Lorde | *Team* | Now bring my boys in, their skin in craters like the moon | [Lorde.tsv](https://raw.githubusercontent.com/MatheusFreitag/lyrics-exploration-lorde/master/data/Lorde.tsv) (*Team* row) |
| music-r2-04 | Prince | *Kiss* | You don't have to be cool to rule my world | [Prince-kiss.txt](https://raw.githubusercontent.com/francois-codes/happikaraoke/master/songs-library/Prince-kiss.txt) |
| music-r2-05 | Split Enz | *I Got You* | I got you, and that's all I want | [I Got You.txt](https://raw.githubusercontent.com/NickLargey/TextMiningAssignment3/main/Training%20Songs/Rock/I%20Got%20You.txt) |
| music-r2-06 | Crowded House | *Weather With You* | Everywhere you go, you always take the weather with you | [28429.txt](https://raw.githubusercontent.com/ChrVas/MYE003-Information-Retrieval/master/data/28429.txt) |
| music-r2-07 | Kate Bush | *Wuthering Heights* | Heathcliff, it's me, I'm cathy, I've come home / I'm - so cold, let me in your window | [15494.txt](https://raw.githubusercontent.com/ChrVas/MYE003-Information-Retrieval/master/data/15494.txt) (lowercase "cathy" in file) |
| music-r2-08 | Lorde | *Green Light* | I'm waiting for it, that green light, I want it | [Lorde.tsv](https://raw.githubusercontent.com/MatheusFreitag/lyrics-exploration-lorde/master/data/Lorde.tsv) (*Green Light* row) |

**Removed after audit (could not confirm from fetched text):**

- *I Got You* — "I got you, and you got me" (wrong; hook is **that's all I want**).
- *Slice of Heaven* — "Gonna take you on a funky ride" (no matching line in reachable corpora).
- *Glitter* — "covered in glitter and gloss" (not found in reachable corpora).

## Optional extras (off board)

| Prompt | Answer | Notes |
|--------|--------|-------|
| *Somebody That I Used to Know* (2011) | Gotye | Accept **Gotye feat. Kimbra**; Kimbra is NZ |
| *Moonshine* (2005) | Savage | NZ; distinct from Warriors victory chant |
| *Pony* (1996) | Ginuwine | 90s R&B — older/global |
| *Running Up That Hill* (1985) | Kate Bush | *Stranger Things* revival |
| *Slice of Heaven* (1986) | Dave Dobbyn (with Herbs) | Revisit lyric line before boarding |
| *Glitter* (2019) | Benee | Confirm chorus on Genius before use |
| *Green Light* spare (Lorde) | Lorde | Second Lorde in R2; swap for another NZ f if you want only one Lorde |