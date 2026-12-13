#!/usr/bin/env bash
# Download board team logos into real/.
# Run where www.mlbstatic.com and upload.wikimedia.org are reachable
# (Cloud Agent VM egress may block those hosts; same pattern as assets/flags/).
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

mlb hickory-crawdads.svg 448
mlb asheville-tourists.svg 573

curl -fsSL "https://upload.wikimedia.org/wikipedia/en/thumb/8/8e/Burlington_Sock_Puppets_logo.svg/512px-Burlington_Sock_Puppets_logo.svg.png" \
  -o burlington-sock-puppets.png
echo "wrote burlington-sock-puppets.png (Wikipedia)"

echo "Done. See SOURCES.md for attribution."