#!/usr/bin/env bash
# Download country/territory outline SVGs for Countries family Stage 2 (silhouette maps).
# Run where upload.wikimedia.org is reachable. Natural Earth 110m is PD alternative:
# https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p outlines

download() {
  local file="$1" url="$2"
  curl -fsSL "$url" -o "outlines/$file"
  echo "wrote outlines/$file"
}

# Wikimedia Commons location / locator map SVGs (verify licence on each file page).
download italy.svg "https://upload.wikimedia.org/wikipedia/commons/1/13/Italy_location_map.svg"
download madagascar.svg "https://upload.wikimedia.org/wikipedia/commons/3/3f/Madagascar_location_map.svg"
download tasmania.svg "https://upload.wikimedia.org/wikipedia/commons/2/29/Tasmania_location_map.svg"
download samoa.svg "https://upload.wikimedia.org/wikipedia/commons/2/28/Samoa_location_map.svg"
download cuba.svg "https://upload.wikimedia.org/wikipedia/commons/7/7d/Cuba_location_map.svg"
download chile.svg "https://upload.wikimedia.org/wikipedia/commons/5/5d/Chile_location_map.svg"
download iceland.svg "https://upload.wikimedia.org/wikipedia/commons/7/7a/Iceland_location_map.svg"
download sri-lanka.svg "https://upload.wikimedia.org/wikipedia/commons/1/11/Sri_Lanka_location_map.svg"
# Hard spares
download malta.svg "https://upload.wikimedia.org/wikipedia/commons/5/5e/Malta_location_map.svg"
download bahrain.svg "https://upload.wikimedia.org/wikipedia/commons/8/89/Bahrain_location_map.svg"
download bhutan.svg "https://upload.wikimedia.org/wikipedia/commons/4/49/Bhutan_location_map.svg"

echo "Done. See SOURCES.md outlines section."