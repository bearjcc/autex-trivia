# Real or made up? US team names

**Spot the fake:** one prompt of **four** US sports team names (and optional logos). Bear asks: **Which team is made up?** **Three are real** (Carolinas / Appalachian League / MiLB) **+ one invented** fake that sounds equally plausible. **1 point**.

**Host intro:** Kiwis hear **All Blacks** and think “surely a joke”; Americans often think the same about real minor-league brands. This column is the rug-pull the other way. **Reverse** for any Americans: NZ national nicknames **All Blacks** (rugby), **Tall Blacks** (men’s basketball), **Black Sticks** (hockey), **Wheel Blacks** (wheelchair rugby), **Ice Blacks** (ice hockey) are all **real** (NZ Olympic / governing-body usage).

**Verified as of:** December 2026 (MLB/MiLB public team lists; fakes checked for absence at pro/collegiate summer levels).

**Stages:** Stage 1 only — **one** question.

## Logos (optional)

Show **four logos** left-to-right in the same order as the name prompt. Paths are under [`assets/teams/`](../assets/teams/) (see [`SOURCES.md`](../assets/teams/SOURCES.md)).

**Host note:** **Piedmont Pelicans** logo is **AI-generated**. Real logos are **team trademarks**; show only for this **private office quiz**, not public or marketing use.

## Stage 1 — which team is made up?

| ID | Prompt (four names) | Logos (L → R) | Answer (fake) | Diff | Used | Notes |
|----|---------------------|---------------|---------------|------|------|-------|
| real-or-fake-s1-01 | **Burlington Sock Puppets** · **Hickory Crawdads** · **Asheville Tourists** · **Piedmont Pelicans** | `real/burlington-sock-puppets.png` · `real/hickory-crawdads.svg` · `real/asheville-tourists.svg` · `fake/piedmont-pelicans.jpg` | Piedmont Pelicans | 1 | | **Fake:** **Piedmont Pelicans** — no MiLB/affiliated team by this name (Dec 2026 corpus check). **Real:** **Burlington Sock Puppets** — summer collegiate, **Appalachian League**, **Burlington, NC** (nickname **Sockville**); rebrand 2021; name nods to **Burlington textile / hosiery** — **Autex textiles** nod if the room wants it. **Host:** Bear’s **brother lives in Burlington** and watches the Sock Puppets. **Hickory Crawdads** — Single-A, Hickory, NC. **Host:** Bear’s **parents live in Hickory** and watch the Crawdads. **Asheville Tourists** — High-A, Asheville, NC; mascot **bear with a carpetbag** (primary logo adds **TOURISTS** wordmark). **Host:** Bear **lived in Asheville**, watched the Tourists; sometimes wears a **Tourists cap to work** — bear + carpetbag, **no team name on the hat** — optional hint: “look at my hat.” |

## Spares (names only; no logo pack)

Former board sets and swaps — **three names, one fake** each.

| Theme | Prompt | Answer | Notes |
|-------|--------|--------|-------|
| Food mascots | **Montgomery Biscuits** · **Lehigh Valley IronPigs** · **Cedar Rapids Crackers** | Cedar Rapids Crackers | **Fake:** **Cedar Rapids Crackers** — real name **Cedar Rapids Kernels**. |
| Animals (silly) | **Rocket City Trash Pandas** · **Akron RubberDucks** · **Boise River Beavers** | Boise River Beavers | **Fake:** MiLB team is **Boise Hawks**. |
| More Carolinas | **Greensboro Grasshoppers** · **Charleston RiverDogs** · **Myrtle Beach Mermen** | Myrtle Beach Mermen | **Fake:** real club is **Myrtle Beach Pelicans**. |
| Internet-famous | **Savannah Bananas** · **Amarillo Sod Poodles** · **Norfolk Tugboats** | Norfolk Tugboats | **Fake:** Triple-A club is **Norfolk Tides**. |
| Carolina Mudcats decoy | **Kannapolis Cannon Ballers** · **Asheville Tourists** · **Zebulon Mudcats** | Zebulon Mudcats | **Fake:** real **Carolina Mudcats**, Zebulon NC. |
| Triple-A NC | **Durham Bulls** · **Charlotte Knights** · **Raleigh Rail Riders** | Raleigh Rail Riders | **Fake:** no such MiLB club. |
| Food | **El Paso Chihuahuas** · **Richmond Flying Squirrels** · **Hartford Sourdough** | Hartford Sourdough | **Hartford Yard Goats** is real. |

**Note:** **Carolina Mudcats** (Zebulon, NC) are **not** on the default board.

## Sources

| Topic | Reference |
|-------|-----------|
| Burlington Sock Puppets | [Wikipedia — Burlington Sock Puppets](https://en.wikipedia.org/wiki/Burlington_Sock_Puppets); Appalachian League |
| Asheville Tourists | [Wikipedia — Asheville Tourists](https://en.wikipedia.org/wiki/Asheville_Tourists) |
| MiLB names | MLB/MiLB team APIs and [camdenk/mlbplotR `milb_map.csv`](https://github.com/camdenk/mlbplotR-data/blob/main/milb_map.csv) |
| Logo files | [`assets/teams/SOURCES.md`](../assets/teams/SOURCES.md) |
| NZ “Blacks” nicknames | NZ Rugby, Basketball NZ, Hockey NZ, Wheel Blacks, NZIHF |