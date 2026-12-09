# Music

Pop and NZ hits for the Autex design team (mostly Kiwi women under 30, plus some older, male, or overseas players).

**Family:** Music — **Stage 1** [name the artist](#stage-1-set--name-the-artist) · **Stage 2** [lyric blank](#stage-2-set--complete-the-lyrics) · **Stage 3** *TBD*.

**Not duplicated:** Warriors crowd victory chant lives in [warriors.md](warriors.md) — do not reuse here.

**Lyrics:** One short quoted line per clue (~fair dealing). **Verify** against Genius (or label text) before play. Blank is **not** the song title word.

**Stage 2 lyric audit (Dec 2026):** Lines checked against mirrored lyric corpora on GitHub (Genius blocked from Cloud Agent egress). Full source lines in the [R2 verification table](#r2-lyric-verification-full-source-lines).

**Gender balance (lead vocalist, each round):** count **male-fronted** vs **female-fronted** (solo or dominant lead; mixed bands noted). Target **≥30%** each per round. **Lorde** appears **once** on the R1 board only.

**Paper answers:** Stage 1 artist names and Stage 2 **single-word lyric blanks** — writable English ([format.md](../docs/format.md#paper-answer-rules-bank-wide)).

**Event assignment:** none yet.

## Stage 1 set — name the artist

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

## Stage 2 set — complete the lyrics

**Different songs** from Stage 1. Prompt = one line with **___**; answer = missing word(s). Song named in notes only (host can say "from *[title]*").

Eight clues · **4 male-fronted / 4 female-fronted** · difficulty = how likely this room finishes the line.

| ID | Prompt (one line) | Answer | Song (not on R1) | Lead | Diff | Used | Notes | Source |
|----|-------------------|--------|------------------|------|------|------|-------|--------|
| music-r2-01 | If you liked it then you should have put a ___ on it | ring | *Single Ladies (Put a Ring on It)* — Beyoncé | f | 1 | | Also sung as "shoulda" on some releases | [Genius](https://genius.com/Beyonce-single-ladies-put-a-ring-on-it-lyrics) · [corpus](https://github.com/coelho-cassi/AVA/blob/master/Text2Emotion/Lyrics/SingleLadies.txt) |
| music-r2-02 | You can dance, you can jive, having the time of your ___ | life | *Dancing Queen* — ABBA | f | 2 | | Hooks older players | [Genius](https://genius.com/Abba-dancing-queen-lyrics) · [corpus](https://github.com/NickLargey/TextMiningAssignment3/blob/main/Training%20Songs/Pop/Dancing%20Queen.txt) |
| music-r2-03 | But you didn't have to ___ me off | cut | *Somebody That I Used to Know* — Gotye feat. Kimbra | m | 3 | | NZ feature (Kimbra); blank is chorus hook | [Genius](https://genius.com/Gotye-somebody-that-i-used-to-know-lyrics) · [corpus](https://raw.githubusercontent.com/imrituraj/music-sentimental-analysis-lyrics/master/happy_songs_lyrics/0675_Somebody%20That%20I%20Used%20to%20Know.txt) |
| music-r2-04 | You don't have to be cool to rule my ___ | world | *Kiss* — Prince | m | 4 | | Chorus | [Genius](https://genius.com/Prince-kiss-lyrics) · [corpus](https://github.com/francois-codes/happikaraoke/blob/master/songs-library/Prince-kiss.txt) |
| music-r2-05 | I got you, and that's all I ___ | want | *I Got You* — Split Enz | m | 5 | | NZ; opens the song (not "you got me") | [Genius](https://genius.com/Split-enz-i-got-you-lyrics) · [corpus](https://github.com/NickLargey/TextMiningAssignment3/blob/main/Training%20Songs/Rock/I%20Got%20You.txt) · [AudioCulture](https://www.audioculture.co.nz/artists/split-enz) |
| music-r2-06 | Julius Caesar and the Roman Empire couldn't conquer the blue ___ | sky | *Weather With You* — Crowded House | m | 6 | | NZ; verse image (not the "weather with you" tail) | [Genius](https://genius.com/Crowded-house-weather-with-you-lyrics) · [corpus](https://raw.githubusercontent.com/ChrVas/MYE003-Information-Retrieval/master/data/28429.txt) |
| music-r2-07 | Thunder only happens when it's ___ | raining | *Dreams* — Fleetwood Mac | f | 7 | | Stevie Nicks lead single | [Genius](https://genius.com/Fleetwood-mac-dreams-lyrics) · [corpus](https://raw.githubusercontent.com/mathigatti/pop-lyrics-dataset/master/lyrics/fleetwood-mac/14972.txt) |
| music-r2-08 | When I was a broken ___ | soul | *Sway* — Bic Runga | f | 8 | | NZ; verse (not title hook "sway") | [Genius](https://genius.com/Bic-runga-sway-lyrics) · [corpus](https://raw.githubusercontent.com/NickLargey/TextMiningAssignment3/main/Training%20Songs/Pop/Sway.txt) |

### Stage 2 lyric verification (full source lines)

Fetched Dec 2026 (Genius/AZLyrics not reachable from agent VM; GitHub lyric mirrors used).

| ID | Artist | Song | Full source line used for clue | Verified via |
|----|--------|------|----------------------------------|--------------|
| music-r2-01 | Beyoncé | *Single Ladies* | If you liked it then you should have put a ring on it | [SingleLadies.txt](https://raw.githubusercontent.com/coelho-cassi/AVA/master/Text2Emotion/Lyrics/SingleLadies.txt) |
| music-r2-02 | ABBA | *Dancing Queen* | You can dance, you can jive, having the time of your life | [Dancing Queen.txt](https://raw.githubusercontent.com/NickLargey/TextMiningAssignment3/main/Training%20Songs/Pop/Dancing%20Queen.txt) |
| music-r2-03 | Gotye feat. Kimbra | *Somebody That I Used to Know* | But you didn't have to cut me off | [0675_Somebody That I Used to Know.txt](https://raw.githubusercontent.com/imrituraj/music-sentimental-analysis-lyrics/master/happy_songs_lyrics/0675_Somebody%20That%20I%20Used%20to%20Know.txt) |
| music-r2-04 | Prince | *Kiss* | You don't have to be cool to rule my world | [Prince-kiss.txt](https://raw.githubusercontent.com/francois-codes/happikaraoke/master/songs-library/Prince-kiss.txt) |
| music-r2-05 | Split Enz | *I Got You* | I got you, and that's all I want | [I Got You.txt](https://raw.githubusercontent.com/NickLargey/TextMiningAssignment3/main/Training%20Songs/Rock/I%20Got%20You.txt) |
| music-r2-06 | Crowded House | *Weather With You* | Julius Caesar and the Roman Empire / Couldn't conquer the blue sky | [28429.txt](https://raw.githubusercontent.com/ChrVas/MYE003-Information-Retrieval/master/data/28429.txt) |
| music-r2-07 | Fleetwood Mac | *Dreams* | Thunder only happens when it's raining | [14972.txt](https://raw.githubusercontent.com/mathigatti/pop-lyrics-dataset/master/lyrics/fleetwood-mac/14972.txt) |
| music-r2-08 | Bic Runga | *Sway* | When I was a broken soul | [Sway.txt](https://raw.githubusercontent.com/NickLargey/TextMiningAssignment3/main/Training%20Songs/Pop/Sway.txt) |

**Board moves (Dec 2026):** **music-r2-03** *Team* / moon, **music-r2-07** *Wuthering Heights*, **music-r2-08** *Green Light* / it → [hard spares](#hard-spares-tie-breakers--head-to-head) (too hard or too guessable). Backfilled with Gotye, *Dreams*, Bic *Sway* verse.

## Stage 3 — TBD

**Suggestion:** Optional **hard lyric spares** (*Team*, *Wuthering Heights*, *Green Light*) or **album title** from artist (new clues, no reuse).

## Hard spares (tie-breakers / head-to-head)

| Prompt (one line) | Answer | Song | Lead | Notes / source |
|-------------------|--------|------|------|----------------|
| Now bring my boys in, their skin in craters like the ___ | moon | *Team* — Lorde | f | Second verse; was **music-r2-03** | [Lorde.tsv](https://raw.githubusercontent.com/MatheusFreitag/lyrics-exploration-lorde/master/data/Lorde.tsv) |
| Heathcliff, it's me, I'm Cathy, I've come home, I'm so ___ | cold | *Wuthering Heights* — Kate Bush | f | Was **music-r2-07**; merge lines for host | [15494.txt](https://raw.githubusercontent.com/ChrVas/MYE003-Information-Retrieval/master/data/15494.txt) |
| I'm waiting for it, that green light, I want ___ | it | *Green Light* — Lorde | f | Was **music-r2-08**; blank too easy on board | [Lorde.tsv](https://raw.githubusercontent.com/MatheusFreitag/lyrics-exploration-lorde/master/data/Lorde.tsv) |

## Easy or medium spares (off board)

| Prompt | Answer | Notes |
|--------|--------|-------|
| *Somebody That I Used to Know* (2011) | Gotye | Accept **Gotye feat. Kimbra**; Kimbra is NZ |
| *Moonshine* (2005) | Savage | NZ; distinct from Warriors victory chant |
| *Pony* (1996) | Ginuwine | 90s R&B — older/global |
| *Running Up That Hill* (1985) | Kate Bush | *Stranger Things* revival |
| *Slice of Heaven* (1986) | Dave Dobbyn (with Herbs) | Revisit lyric line before boarding |
| *Glitter* (2019) | Benee | Confirm chorus on Genius before use |