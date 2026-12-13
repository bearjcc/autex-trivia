#!/usr/bin/env bash
# Download primary MiLB logos from MLB static CDN into real/.
# Run on a machine where www.mlbstatic.com and upload.wikimedia.org are reachable
# (Cloud Agent VM egress blocks those hosts; same pattern as assets/flags/).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
REAL="$ROOT/real"
mkdir -p "$REAL"
cd "$REAL"

mlb() {
  local file="$1" id="$2"
  curl -fsSL "https://www.mlbstatic.com/team-logos/${id}.svg" -o "$file"
  echo "wrote $file (mlbstatic team ${id})"
}

# Board teams (MiLB via mlbplotR milb_map.csv team_id_num)
mlb hickory-crawdads.svg 448
mlb montgomery-biscuits.svg 421
mlb lehigh-valley-ironpigs.svg 1410
mlb rocket-city-trash-pandas.svg 559
mlb akron-rubberducks.svg 402
mlb greensboro-grasshoppers.svg 477
mlb charleston-riverdogs.svg 233
mlb amarillo-sod-poodles.svg 5368

# Not in MiLB CDN — fetch manually (see SOURCES.md)
if [[ "${FETCH_NON_MILB:-0}" == 1 ]]; then
  curl -fsSL "https://upload.wikimedia.org/wikipedia/en/thumb/8/8e/Burlington_Sock_Puppets_logo.svg/512px-Burlington_Sock_Puppets_logo.svg.png" \
    -o burlington-sock-puppets.png || true
  curl -fsSL "https://upload.wikimedia.org/wikipedia/en/thumb/4/4a/Savannah_Bananas_logo.png/512px-Savannah_Bananas_logo.png" \
    -o savannah-bananas.png || true
fi

# Hard spares (optional)
if [[ "${FETCH_SPARES:-0}" == 1 ]]; then
  mlb durham-bulls.svg 234
  mlb charlotte-knights.svg 494
  mlb kannapolis-cannon-ballers.svg 487
  mlb el-paso-chihuahuas.svg 4904
  mlb richmond-flying-squirrels.svg 3410
fi

echo "Done. See SOURCES.md for attribution and non-MiLB teams."