#!/usr/bin/env bash
# Download flag SVGs from Wikimedia Commons into this directory.
# Run where upload.wikimedia.org is reachable (Agent VM egress may block it).
set -euo pipefail
cd "$(dirname "$0")"

download() {
  local file="$1" url="$2"
  curl -fsSL "$url" -o "$file"
  echo "wrote $file"
}

download samoa.svg "https://upload.wikimedia.org/wikipedia/commons/3/31/Flag_of_Samoa.svg"
download tonga.svg "https://upload.wikimedia.org/wikipedia/commons/9/9e/Flag_of_Tonga.svg"
download fiji.svg "https://upload.wikimedia.org/wikipedia/commons/b/ba/Flag_of_Fiji.svg"
download brazil.svg "https://upload.wikimedia.org/wikipedia/commons/0/05/Flag_of_Brazil.svg"
download malaysia.svg "https://upload.wikimedia.org/wikipedia/commons/6/66/Flag_of_Malaysia.svg"
download congo-republic.svg "https://upload.wikimedia.org/wikipedia/commons/9/92/Flag_of_the_Republic_of_the_Congo.svg"
download dr-congo.svg "https://upload.wikimedia.org/wikipedia/commons/6/6f/Flag_of_the_Democratic_Republic_of_the_Congo.svg"
download bhutan.svg "https://upload.wikimedia.org/wikipedia/commons/9/91/Flag_of_Bhutan.svg"
download cook-islands.svg "https://upload.wikimedia.org/wikipedia/commons/3/35/Flag_of_the_Cook_Islands.svg"
download torres-strait.svg "https://upload.wikimedia.org/wikipedia/commons/1/1c/Flag_of_the_Torres_Strait_Islanders.svg"
download tino-rangatiratanga.svg "https://upload.wikimedia.org/wikipedia/commons/7/77/Flag_of_Tino_Rangatiratanga.svg"
download aboriginal.svg "https://upload.wikimedia.org/wikipedia/commons/3/3f/Australian_Aboriginal_Flag.svg"
download nepal.svg "https://upload.wikimedia.org/wikipedia/commons/9/9b/Flag_of_Nepal.svg"
download mozambique.svg "https://upload.wikimedia.org/wikipedia/commons/d/d0/Flag_of_Mozambique.svg"
download kiribati.svg "https://upload.wikimedia.org/wikipedia/commons/d/d3/Flag_of_Kiribati.svg"
download tokelau.svg "https://upload.wikimedia.org/wikipedia/commons/8/8e/Flag_of_Tokelau.svg"
download niue.svg "https://upload.wikimedia.org/wikipedia/commons/0/01/Flag_of_Niue.svg"
download tuvalu.svg "https://upload.wikimedia.org/wikipedia/commons/3/38/Flag_of_Tuvalu.svg"
download vanuatu.svg "https://upload.wikimedia.org/wikipedia/commons/b/bc/Flag_of_Vanuatu.svg"
download papua-new-guinea.svg "https://upload.wikimedia.org/wikipedia/commons/e/e3/Flag_of_Papua_New_Guinea.svg"
download solomon-islands.svg "https://upload.wikimedia.org/wikipedia/commons/7/74/Flag_of_the_Solomon_Islands.svg"

echo "Done. See SOURCES.md for licence notes."