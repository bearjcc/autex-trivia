# Team logo assets — sources

**Dec 2026:** Fake logos are committed under `fake/`. Real MiLB binaries may be absent until [`fetch-real-logos.sh`](fetch-real-logos.sh) is run where `www.mlbstatic.com` (and for two teams, Wikimedia) is reachable. Cloud Agent egress blocks those hosts.

## Fake logos (AI-generated)

| File | Notes |
|------|-------|
| `fake/piedmont-pelicans.jpg` | Generated for trivia; not an official mark |
| `fake/cedar-rapids-crackers.jpg` | Same |
| `fake/boise-river-beavers.jpg` | Same |
| `fake/myrtle-beach-mermen.jpg` | Same |
| `fake/norfolk-tugboats.jpg` | Same |

## Real logos — board teams

| File (expected) | Primary source URL | Notes |
|-----------------|-------------------|-------|
| `real/burlington-sock-puppets.png` or `.svg` | [Wikipedia — Burlington Sock Puppets](https://en.wikipedia.org/wiki/Burlington_Sock_Puppets) (infobox logo); [Appalachian League / team site](https://www.sockpuppetsbaseball.com/) | Not on MiLB `mlbstatic` map (summer collegiate). Prefer current primary mark from team or league press kit. |
| `real/hickory-crawdads.svg` | https://www.mlbstatic.com/team-logos/448.svg | MiLB team id **448**; also [Wikipedia — Hickory Crawdads](https://en.wikipedia.org/wiki/Hickory_Crawdads) |
| `real/montgomery-biscuits.svg` | https://www.mlbstatic.com/team-logos/421.svg | Team id **421**; [Wikipedia — Montgomery Biscuits](https://en.wikipedia.org/wiki/Montgomery_Biscuits) |
| `real/lehigh-valley-ironpigs.svg` | https://www.mlbstatic.com/team-logos/1410.svg | Team id **1410**; [Wikipedia — Lehigh Valley IronPigs](https://en.wikipedia.org/wiki/Lehigh_Valley_IronPigs) |
| `real/rocket-city-trash-pandas.svg` | https://www.mlbstatic.com/team-logos/559.svg | Team id **559**; [Wikipedia — Rocket City Trash Pandas](https://en.wikipedia.org/wiki/Rocket_City_Trash_Pandas) |
| `real/akron-rubberducks.svg` | https://www.mlbstatic.com/team-logos/402.svg | Team id **402**; [Wikipedia — Akron RubberDucks](https://en.wikipedia.org/wiki/Akron_RubberDucks) |
| `real/greensboro-grasshoppers.svg` | https://www.mlbstatic.com/team-logos/477.svg | Team id **477**; [Wikipedia — Greensboro Grasshoppers](https://en.wikipedia.org/wiki/Greensboro_Grasshoppers) |
| `real/charleston-riverdogs.svg` | https://www.mlbstatic.com/team-logos/233.svg | Team id **233**; [Wikipedia — Charleston RiverDogs](https://en.wikipedia.org/wiki/Charleston_RiverDogs) |
| `real/savannah-bananas.png` | [Savannah Bananas](https://thebananas.com/) official media; [Wikipedia — Savannah Bananas](https://en.wikipedia.org/wiki/Savannah_Bananas) | Exhibition / Banana Ball; not MiLB `mlbstatic` |
| `real/amarillo-sod-poodles.svg` | https://www.mlbstatic.com/team-logos/5368.svg | Team id **5368**; [Wikipedia — Amarillo Sod Poodles](https://en.wikipedia.org/wiki/Amarillo_Sod_Poodles) |

Team ids and CDN URLs align with [camdenk/mlbplotR-data `milb_map.csv`](https://github.com/camdenk/mlbplotR-data/blob/main/milb_map.csv).

### Licence / usage

Real marks are **trademarks** of the respective teams and leagues. Use only for **private Autex office trivia**, not public marketing. Fake logos are **AI-generated** decoys.

## Hard spares (optional)

| File | Primary source URL |
|------|-------------------|
| `real/durham-bulls.svg` | https://www.mlbstatic.com/team-logos/234.svg |
| `real/charlotte-knights.svg` | https://www.mlbstatic.com/team-logos/494.svg |
| `real/kannapolis-cannon-ballers.svg` | https://www.mlbstatic.com/team-logos/487.svg |
| `real/el-paso-chihuahuas.svg` | https://www.mlbstatic.com/team-logos/4904.svg |
| `real/richmond-flying-squirrels.svg` | https://www.mlbstatic.com/team-logos/3410.svg |

Fetch spares: `FETCH_SPARES=1 ./fetch-real-logos.sh`