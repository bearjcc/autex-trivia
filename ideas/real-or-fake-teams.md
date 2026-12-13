# Real or made up? US team names

**Spot the fake:** themed lists of **three** US sports team names. Bear asks: **Which team is made up?** Each set has **two real** (mostly MiLB) absurd names + **one invented** fake that sounds **less silly or equally plausible**. **1 point** per row.

**Host intro:** Kiwis hear **All Blacks** and think “surely a joke”; Americans often think the same about real minor-league brands. This column is the rug-pull the other way. **Reverse** for any Americans: NZ national nicknames **All Blacks** (rugby), **Tall Blacks** (men’s basketball), **Black Sticks** (hockey), **Wheel Blacks** (wheelchair rugby), **Ice Blacks** (ice hockey) are all **real** (NZ Olympic / governing-body usage).

**Verified as of:** December 2026 (MLB/MiLB public team lists; fakes checked for absence at pro/collegiate summer levels).

**Note:** **Carolina Mudcats** (Zebulon, NC) are **not** on the default board (Bear asked to drop them); see spares if needed.

**Stages:** Stage 1 only — five sets.

## Logo round (optional slide per set)

Show **three logos** left-to-right in the same order as the name prompt. Paths are repo-relative; binaries live under [`assets/teams/`](../assets/teams/) (see [`SOURCES.md`](../assets/teams/SOURCES.md)). Run [`fetch-real-logos.sh`](../assets/teams/fetch-real-logos.sh) on a machine with open egress if `real/` files are missing.

**Host note:** **Fake** logos are **AI-generated** decoys (not official marks). **Real** logos are **team trademarks**; show only for this **private office quiz**, not public or marketing use.

## Stage 1 set — which team is made up?

| ID | Theme | Prompt (three names) | Logos (L → R) | Answer (fake) | Diff | Used | Notes |
|----|-------|----------------------|---------------|---------------|------|------|-------|
| real-or-fake-s1-01 | Carolinas (Bear home) | **Burlington Sock Puppets** · **Hickory Crawdads** · **Piedmont Pelicans** | `real/burlington-sock-puppets.png` · `real/hickory-crawdads.svg` · `fake/piedmont-pelicans.jpg` | Piedmont Pelicans | 1 | | **Fake:** **Piedmont Pelicans** — no MiLB/affiliated team by this name (Dec 2026 corpus check). **Real:** **Burlington Sock Puppets** — summer collegiate baseball, **Appalachian League**, **Burlington, NC** (home **Burlington Athletic Stadium**, nickname **Sockville**); rebrand from **Burlington Royals** (2021); name nods to **Burlington textile / hosiery** history. **Host:** Bear’s **brother lives near Burlington**; Autex makes **textiles** — quick “sock mill” nod if the room wants it. **Hickory Crawdads** — Single-A, Hickory, NC (Carolina League). |
| real-or-fake-s1-02 | Food mascots | **Montgomery Biscuits** · **Lehigh Valley IronPigs** · **Cedar Rapids Crackers** | `real/montgomery-biscuits.svg` · `real/lehigh-valley-ironpigs.svg` · `fake/cedar-rapids-crackers.jpg` | Cedar Rapids Crackers | 2 | | **Fake:** **Cedar Rapids Crackers** — plausible but **not** the real name (**Cedar Rapids Kernels**, MiLB). **Real:** **Montgomery Biscuits** — Double-A, Alabama. **Lehigh Valley IronPigs** — Triple-A, Pennsylvania (pig-iron pun). |
| real-or-fake-s1-03 | Animals (silly) | **Rocket City Trash Pandas** · **Akron RubberDucks** · **Boise River Beavers** | `real/rocket-city-trash-pandas.svg` · `real/akron-rubberducks.svg` · `fake/boise-river-beavers.jpg` | Boise River Beavers | 3 | | **Fake:** **Boise River Beavers** — invented; MiLB team is **Boise Hawks** (not this name). **Real:** **Trash Pandas** — Double-A, Madison, AL area. **RubberDucks** — Double-A, Akron, OH. |
| real-or-fake-s1-04 | More Carolinas | **Greensboro Grasshoppers** · **Charleston RiverDogs** · **Myrtle Beach Mermen** | `real/greensboro-grasshoppers.svg` · `real/charleston-riverdogs.svg` · `fake/myrtle-beach-mermen.jpg` | Myrtle Beach Mermen | 4 | | **Fake:** **Myrtle Beach Mermen** — **Myrtle Beach Pelicans** is real; “Mermen” is not a listed franchise. **Real:** **Grasshoppers** — High-A, Greensboro, NC. **RiverDogs** — Single-A, Charleston, SC. |
| real-or-fake-s1-05 | Internet-famous / hard | **Savannah Bananas** · **Amarillo Sod Poodles** · **Norfolk Tugboats** | `real/savannah-bananas.png` · `real/amarillo-sod-poodles.svg` · `fake/norfolk-tugboats.jpg` | Norfolk Tugboats | 5 | | **Fake:** **Norfolk Tugboats** — **Norfolk Tides** is Triple-A; “Tugboats” not found. **Real:** **Savannah Bananas** — exhibition / Banana Ball (Savannah, GA; viral). **Sod Poodles** — Double-A, Amarillo, TX (2019 rebrand). |

## Hard spares

| Theme | Prompt | Answer | Notes |
|-------|--------|--------|-------|
| Carolina swap-in | **Kannapolis Cannon Ballers** · **Asheville Tourists** · **Zebulon Mudcats** | Zebulon Mudcats | **Fake:** “Zebulon Mudcats” wrong city hack — real club is **Carolina Mudcats**, Zebulon NC (High-A); spare only if Bear wants the Mudcats lore back as a decoy name. **Reals:** **Cannon Ballers**, **Tourists** (Dec 2026 MiLB names). |
| Triple-A swap-in | **Durham Bulls** · **Charlotte Knights** · **Raleigh Rail Riders** | Raleigh Rail Riders | **Fake:** **Raleigh Rail Riders** — invented (no such MiLB club). **Reals:** **Durham Bulls** — Triple-A, Durham, NC (*Bull Durham*). **Charlotte Knights** — Triple-A, Charlotte, NC. |
| Food | **El Paso Chihuahuas** · **Richmond Flying Squirrels** · **Hartford Sourdough** | Hartford Sourdough | **Hartford Yard Goats** is real; “Sourdough” fake. |

## Sources

| Topic | Reference |
|-------|-----------|
| Burlington Sock Puppets | [Wikipedia — Burlington Sock Puppets](https://en.wikipedia.org/wiki/Burlington_Sock_Puppets); Appalachian League |
| MiLB names | MLB/MiLB team APIs and published 2025 roster maps (e.g. camdenk/mlbplotR `milb_map.csv`) |
| Logo files | [`assets/teams/SOURCES.md`](../assets/teams/SOURCES.md) |
| Savannah Bananas | Savannah Bananas / Banana Ball official site |
| NZ “Blacks” nicknames | NZ Rugby, Basketball NZ, Hockey NZ, Wheel Blacks, NZIHF |