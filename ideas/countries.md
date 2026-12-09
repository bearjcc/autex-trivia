# Countries (family)

**Family:** [Stage 1](#stage-1-set--flag) flag → [Stage 2](#stage-2-set--outline-map) outline → [Stage 3](#stage-3-set--endonym) endonym (script on screen). [Image-clued](../docs/format.md#category-type-image-clued).

**Not all answers are UN member states:** accept **peoples / territories** where noted.

**Verified as of:** 9 December 2026.

**Family rule:** no **country or territory** answered twice across Stages 1–3 on the main boards (see overlap notes below).

**Cultural nods:** **Malaysia** Stage 1 · **China** Stage 3 ([format.md](../docs/format.md#cultural-nods-country-family)).

**Paper answers:** English country/territory names; macrons where the bank uses them ([format.md](../docs/format.md#paper-answer-rules-bank-wide)).

**Event assignment:** none yet.

## Stage 1 set — flag

| ID | Host prompt (optional) | Answer | Image | Diff | Used | Notes |
|----|------------------------|--------|-------|------|------|-------|
| countries-s1-01 | Name the country | Fiji | `assets/flags/fiji.svg` | 1 | | Pacific warm-up |
| countries-s1-02 | Name the country | Brazil | `assets/flags/brazil.svg` | 2 | | |
| countries-s1-03 | Name the country | Malaysia | `assets/flags/malaysia.svg` | 3 | | **Cultural nod** — **Malaysia** only; stripe/canton trap vs US |
| countries-s1-04 | Name the country | Niue | `assets/flags/niue.svg` | 4 | | NZ realm |
| countries-s1-05 | Name the country | Tuvalu | `assets/flags/tuvalu.svg` | 5 | | |
| countries-s1-06 | Name the country | Vanuatu | `assets/flags/vanuatu.svg` | 6 | | |
| countries-s1-07 | Name the country | Papua New Guinea | `assets/flags/papua-new-guinea.svg` | 7 | | |
| countries-s1-08 | Name this flag (official name) | Tino Rangatiratanga | `assets/flags/tino-rangatiratanga.svg` | 8 | | Not a UN state; flag's official name only |

### Stage 1 hard spares (flags)

| Host prompt | Answer | Image | Notes |
|-------------|--------|-------|-------|
| Name the country | Nepal | `assets/flags/nepal.svg` | Non-rectangular flag |
| Name the country | Mozambique | `assets/flags/mozambique.svg` | |
| Name the country | Kiribati | `assets/flags/kiribati.svg` | |
| Name the territory | Tokelau | `assets/flags/tokelau.svg` | NZ territory |
| Name the country | Solomon Islands | `assets/flags/solomon-islands.svg` | |
| Name the country | Bhutan | `assets/flags/bhutan.svg` | Flag spare only — **not** on Stage 2 board (outline spare is Malta/Bahrain) |
| Name the people | Torres Strait Islander peoples | `assets/flags/torres-strait.svg` | [SOURCES.md](../assets/flags/SOURCES.md) |
| Name the country (trap) | Republic of the Congo | `assets/flags/congo-republic.svg` | Not DRC |
| Name the people | Australian Aboriginal peoples | `assets/flags/aboriginal.svg` | |

### Stage 1 easy spares (flags)

| Host prompt | Answer | Notes |
|-------------|--------|-------|
| Name the country | Samoa | Cafeteria flag — too easy for Stage 1 default |
| Name the country | Tonga | Same |
| Name the country or territory | Cook Islands | | |

## Stage 2 set — outline map

Silhouette on screen; **English** country/territory name. **No overlap** with Stage 1 answers above.

| ID | Host prompt | Answer | Image | Diff | Used | Notes |
|----|-------------|--------|-------|------|------|-------|
| countries-s2-01 | Name the country (outline) | Italy | `assets/flags/outlines/italy.svg` | 1 | | Boot shape |
| countries-s2-02 | Name the country (outline) | Madagascar | `assets/flags/outlines/madagascar.svg` | 2 | | **Not Japan** — **日本** reserved for Stage 3 endonym |
| countries-s2-03 | Name the state / island (outline) | Tasmania | `assets/flags/outlines/tasmania.svg` | 3 | | **Tasmania** only |
| countries-s2-04 | Name the country (outline) | Samoa | `assets/flags/outlines/samoa.svg` | 4 | | Samoa flag is Stage 1 **easy spare** only |
| countries-s2-05 | Name the country (outline) | Cuba | `assets/flags/outlines/cuba.svg` | 5 | | |
| countries-s2-06 | Name the country (outline) | Chile | `assets/flags/outlines/chile.svg` | 6 | | |
| countries-s2-07 | Name the country (outline) | Iceland | `assets/flags/outlines/iceland.svg` | 7 | | |
| countries-s2-08 | Name the country (outline) | Sri Lanka | `assets/flags/outlines/sri-lanka.svg` | 8 | | |

### Stage 2 hard spares (outlines)

| Host prompt | Answer | Image | Notes |
|-------------|--------|-------|-------|
| Name the country (outline) | Malta | `assets/flags/outlines/malta.svg` | |
| Name the country (outline) | Bahrain | `assets/flags/outlines/bahrain.svg` | |
| Name the country (outline) | Tonga | `assets/flags/outlines/tonga.svg` | Add fetch when needed; not Fiji |

## Stage 3 set — endonym

Show **native name in script**; write **country in English**. Optional host subset 4–6 clues.

| ID | Prompt (on screen) | Answer | Diff | Used | Notes |
|----|-------------------|--------|------|------|-------|
| countries-s3-01 | 中国 | China | 1 | | **Cultural nod** — **Zhōngguó** |
| countries-s3-02 | 日本 | Japan | 2 | | **Nippon** / **Nihon**; no Japan outline on Stage 2 |
| countries-s3-03 | Ελλάδα | Greece | 3 | | **Elláda** |
| countries-s3-04 | Россия | Russia | 4 | | **Rossiya** |
| countries-s3-05 | 한국 | Korea | 5 | | Usually **South Korea** in NZ context |
| countries-s3-06 | भारत | India | 6 | | **Bhārat** |
| countries-s3-07 | ประเทศไทย | Thailand | 7 | | **Prathet Thai** |
| countries-s3-08 | España | Spain | 8 | | |

### Stage 3 hard spares (endonyms)

| Prompt (on screen) | Answer | Notes |
|--------------------|--------|-------|
| ישראל | Israel | **Yisrael** |
| ᑲᓇᑕ | Canada | **Kanata** (Inuktitut) |
| مصر | Egypt | **Miṣr** |
| Հայաստան | Armenia | **Hayastan** |
| ኢትዮጵያ | Ethiopia | **Ītyōṗṗyā** |

## Asset checklist

1. [`assets/flags/fetch-from-commons.sh`](../assets/flags/fetch-from-commons.sh) — Stage 1 flags.
2. [`assets/flags/fetch-outlines.sh`](../assets/flags/fetch-outlines.sh) — Stage 2 outlines (incl. **Madagascar**).
3. Full-screen images; crop busy locator maps to silhouette.

## Legacy

[`flags.md`](flags.md) and former [`place-names.md`](place-names.md) endonym section redirect here. IDs **`flags-r1-*`** → **`countries-s1-*`**, **`flags-r2-*`** → **`countries-s2-*`**, **`place-names-r2-*`** → **`countries-s3-*`**.