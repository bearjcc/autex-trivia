# One New Zealand Warriors (NZ Warriors)

NRL rugby league club. Autex and the Warriors share payroll, parties, marketing, and clinicians; audience has **some** insider context but is not mostly hardcore league.

**Proposed use:** Round 1 (men's club) + Round 2 twist [**Warriors NRLW**](#round-2-set--warriors-nrlw) (women's team and return). Fresh clues in Round 2 only ([format.md](../docs/format.md)).

**Fact-check note:** Structured data in this file was checked against Rugby League Project via the [uselessnrlstats](https://github.com/uselessnrlstats/uselessnrlstats) CSV mirror on **10 December 2026** (NRL/NRLW through **2025**). There is **no 2026 season** in that scrape. Anything marked **UNCERTAIN** must be re-checked on [warriors.kiwi](https://www.warriors.kiwi/) before play.

**Gender balance (person answers, whole file):** Round 1 men — Andrew Webster, James Fisher-Harris; Round 2 — Apii Nicholls-Pualau, Patricia Maliepo, Ron Griffiths, Eric Watson (**4 men / 4 women** among person rows).

**Event assignment:** none yet.

## Round 1 set — men's club

Eight clues. **Diff** easiest first.

| ID | Prompt | Answer | Diff | Used | Notes / source |
|----|--------|--------|------|------|----------------|
| warriors-r1-01 | NRL team based in Penrose, Auckland | New Zealand Warriors | 1 | | Accept **Warriors**. Team row: [team_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrl/team_data.csv) |
| warriors-r1-02 | Year of first ARL/NRL top-grade season | 1995 | 2 | | Debut as **Auckland Warriors** 10 March 1995 vs Brisbane. [match_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrl/match_data.csv) (ARL 1995 Round 1) |
| warriors-r1-03 | Sponsored name of the Warriors' home ground | Go Media Stadium | 3 | | Accept **Mt Smart Stadium**. Venue id 6 in [venue_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrl/venue_data.csv). **UNCERTAIN:** naming-rights start date (verify with club) |
| warriors-r1-04 | Acoustics company that owns the Warriors | Autex Group | 4 | | Accept **Autex Industries**. **UNCERTAIN:** public timeline for majority/full acquisition (verify internally or [warriors.kiwi](https://www.warriors.kiwi/) news before event) |
| warriors-r1-05 | 2002 grand final opponent | Sydney Roosters | 5 | | Warriors lost 8–30. [match_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrl/match_data.csv) (NRL 2002 Grand Final) |
| warriors-r1-06 | 2011 grand final opponent | Manly Warringah Sea Eagles | 6 | | Accept **Manly**. Warriors lost 10–12. Same source (NRL 2011 Grand Final) |
| warriors-r1-07 | Men's head coach from 2023 | Andrew Webster | 7 | | Coach id 23457 from 2023 Round 1. [coach_match_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrl/coach_match_data.csv) |
| warriors-r1-08 | Men's NRL captain through 2025 (per RLP) | James Fisher-Harris | 8 | | Captain flag all 2025 matches sampled incl. elimination final. **UNCERTAIN:** captaincy in **2026** — confirm before play. [player_match_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrl/player_match_data.csv) |

## Round 2 set — Warriors NRLW

Twist: **women's team** (history, return, names). Eight **new** clues (not Round 1 repeats). **Diff** easiest first; points ×2 on the night.

| ID | Prompt | Answer | Diff | Used | Notes / source |
|----|--------|--------|------|------|----------------|
| warriors-r2-01 | Warriors NRLW captain in 2025 | Apii Nicholls-Pualau | 1 | | Captain all 2025 rounds sampled. [nrlw/player_match_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrlw/player_match_data.csv) |
| warriors-r2-02 | Warriors NRLW head coach in 2025 | Ron Griffiths | 2 | | Coach id 33995. [nrlw/coach_match_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrlw/coach_match_data.csv) |
| warriors-r2-03 | First calendar year Warriors fielded an NRLW team | 2018 | 3 | | [nrlw/match_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrlw/match_data.csv) (NRLW 2018 Round 1) |
| warriors-r2-04 | NRLW seasons Warriors sat out before 2025 return | 4 | 4 | | Gap **2021–2024** (no Warriors fixtures in RLP NRLW data). Last prior season **2020** |
| warriors-r2-05 | Auckland-born Warriors NRLW try-scorer (2025) | Patricia Maliepo | 5 | | Born Auckland; played 2025 squad. [nrlw/player_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrlw/player_data.csv) |
| warriors-r2-06 | Former majority owner before Autex era | Eric Watson | 6 | | **UNCERTAIN:** sale dates — verify before play; not in RLP CSV |
| warriors-r2-07 | 2025 NRLW round-1 opponent | Sydney Roosters (W) | 7 | | Accept **Roosters**. Lost 6–30 away. [nrlw/match_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrlw/match_data.csv) |
| warriors-r2-08 | Warriors' primary jersey green (RLP team colour) | Green | 8 | | Hex **#05a655** in [team_logos.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrl/team_logos.csv); accept **green** |

## Optional extras (off board)

| Prompt | Answer | Notes |
|--------|--------|-------|
| Telco in the club's commercial branding | One New Zealand Warriors | Accept **One NZ Warriors**. **UNCERTAIN:** exact rebrand date from Vodafone Warriors |
| 2025 men's elimination-final opponent | Penrith Panthers | Lost 8–24 at Go Media Stadium. [match_data.csv](https://github.com/uselessnrlstats/uselessnrlstats/blob/main/cleaned_data/nrl/match_data.csv) (NRL 2025 Elim Final) |