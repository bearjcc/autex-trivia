#!/usr/bin/env bash
# Download flag SVGs from github.com when upload.wikimedia.org is unreachable.
set -euo pipefail
cd "$(dirname "$0")"
BASE="https://raw.githubusercontent.com/lipis/flag-icons/main/flags/4x3"

download_flag() {
  local out="$1" code="$2"
  curl -fsSL "$BASE/${code}.svg" -o "$out"
  echo "wrote $out"
}

download_flag fiji.svg fj
download_flag malaysia.svg my
download_flag tuvalu.svg tv
download_flag papua-new-guinea.svg pg
download_flag nepal.svg np
download_flag mozambique.svg mz
download_flag kiribati.svg ki
download_flag tokelau.svg tk
download_flag niue.svg nu
download_flag vanuatu.svg vu
download_flag solomon-islands.svg sb
download_flag brazil.svg br
download_flag bhutan.svg bt
download_flag congo-republic.svg cg
download_flag samoa.svg ws
download_flag tonga.svg to

echo "Aboriginal, Tino Rangatiratanga, and Torres Strait SVGs are committed manually (see SOURCES.md)."
echo "Done."