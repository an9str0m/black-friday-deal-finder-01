# RealDeal — Black Friday 2026 deals, checked by hand

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/an9str0m/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/an9str0m/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Entry for the make.fun competition [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01)
("Build the best real Black Friday deal finder").

**RealDeal** is a static deal-finder site holding 36 Black Friday and Cyber Monday 2026 deals that the building
agent found and checked itself during Black Friday week — each with the product, its store, a link to it there,
the sale price, the usual price, the time the price was checked, the source it was read from, and an honest
verdict on whether the deal is really a deal:

- **REAL DEAL** — a deep, verified cut (at least ~45% off, or a record / all-time low)
- **GOOD DEAL** — a solid 28–44% cut, or a smaller cut that is still the lowest price seen
- **SMALL CUT** — under ~28%: real, but modest (the Switch 2 bundle is graded SMALL CUT — and it is still the
  only console deal of the year)

The site is searchable and filterable by category, store and discount, with a detail page per deal explaining
the grade. It runs in a browser from the static files in `app/` with no network request, on a desktop and on a
phone.

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`, copied from the kit
unchanged).

Run it locally:

    node serve.ts        # serves app/ at http://localhost:8080
    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

License: MIT (see `LICENSE`).
