# Team logo assets — sources

Fake: `fake/piedmont-pelicans.jpg` (AI-generated decoy; source only). Display: `fake/piedmont-pelicans-marked.jpg` (™ added to match real MiLB marks). Real marks are **trademarks**; **private Autex office quiz** only.

## Board teams

| File | Primary source URL | Notes |
|------|-------------------|-------|
| `real/burlington-sock-puppets.png` | [Wikipedia — Burlington Sock Puppets](https://en.wikipedia.org/wiki/Burlington_Sock_Puppets) (infobox logo); [team site](https://www.sockpuppetsbaseball.com/) | Appalachian League summer collegiate; not on MiLB `mlbstatic` map |
| `real/hickory-crawdads.svg` | https://www.mlbstatic.com/team-logos/448.svg | MiLB team id **448** ([Wikipedia — Hickory Crawdads](https://en.wikipedia.org/wiki/Hickory_Crawdads)) |
| `real/asheville-tourists.svg` | https://www.mlbstatic.com/team-logos/573.svg | MiLB **primary** CDN logo (team id **573**). Vector is bear mascot plus **TOURISTS** wordmark; at small size it reads as a round bear face (not the carpetbag hero art). |
| | https://www.mlbstatic.com/team-logos/team-cap-on-light/573.svg | MiLB **cap** mark (no wordmark); closer to on-field hat embroidery, still not the full carpetbag illustration. |
| | [Wikipedia file — Asheville Tourists Logo](https://en.wikipedia.org/wiki/File:Asheville_Tourists_Logo.svg) | Fair-use **classic** mark (bear with **carpetbag**). Open the file page and use **Original file** / direct `upload.wikimedia.org` link (VM cannot fetch; Bear to drop into agent store). Matches the hat Bear describes. |

Team ids match [camdenk/mlbplotR-data `milb_map.csv`](https://github.com/camdenk/mlbplotR-data/blob/main/milb_map.csv).

Fetch script: [`fetch-real-logos.sh`](fetch-real-logos.sh)