#!/usr/bin/env bash
# Country silhouettes from mapsicon on GitHub (when Commons is unreachable).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p outlines
BASE="https://raw.githubusercontent.com/djaiss/mapsicon/master/all"

style_outline() {
  local file="$1"
  if grep -q '<path' "$file" 2>/dev/null; then
    sed -i 's/fill="#[^"]*"/fill="#1a1a1a"/g; s/fill:[^;]*;/fill:#1a1a1a;/g' "$file" || true
  fi
}

download_outline() {
  local out="$1" code="$2"
  curl -fsSL "$BASE/${code}/vector.svg" -o "outlines/${out}"
  style_outline "outlines/${out}"
  echo "wrote outlines/${out}"
}

download_outline italy.svg it
download_outline madagascar.svg mg
download_outline cuba.svg cu
download_outline sri-lanka.svg lk
download_outline malta.svg mt
download_outline bahrain.svg bh
download_outline tonga.svg to
download_outline samoa.svg ws
download_outline chile.svg cl
download_outline iceland.svg is

echo "Tasmania outline is committed manually as outlines/tasmania.svg"
echo "Done."