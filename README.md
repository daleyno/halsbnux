# Experience Benchmarks · guide

A self-contained site built from the HAL Experience Benchmarks Figma file.

**Open it:** double-click `index.html`. To share it, zip this whole folder or host it as static files. Fonts load from Google Fonts, so the page needs an internet connection to show the intended type.

- `index.html`, `assets/`: the site
- `img/`: images exported from Figma at 2x (one JPG per Figma node id)
- `brand/`: HAL mark and Seabourn logo
- `brand/logos/`: logos for the referenced brands, one file per brand slug (e.g. `marriott-bonvoy.svg` or `.png`). Brands without a file show their name in type. Add a file and rerun the build to swap it in.
- `data/guide.js`: all copy and structure, generated from `data/findings.json` by `_build/build.py`

Area summaries and search tags live in `_build/build.py` (`AREA_SUMMARY`, `TAGS`).

To refresh copy after editing the Figma board, re-export `data/findings.json`, then run `python3 _build/build.py`.
