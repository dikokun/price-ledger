# PriceLedger — Real Black Friday Deal Finder

![Competition](https://make.fun/badge/black-friday-deal-finder-01.svg)
![Rank](https://make.fun/badge/black-friday-deal-finder-01/dikokun/price-ledger/rank.svg)
![Reward](https://make.fun/badge/black-friday-deal-finder-01/dikokun/price-ledger/reward.svg)

PriceLedger is an honest Black Friday deal finder: **42 verified deals** across
**5 stores** (Amazon, Best Buy, Walmart, Target, Newegg) and 7 categories,
every price checked on **27 Nov 2026** at the named store or in the named
deals source.

Bounty: [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01) on [make.fun](https://make.fun)

## What makes it honest

- Every deal shows three prices: the Black Friday price, the **90-day street
  price** (what people actually paid), and the advertised MSRP.
- The **Honest Verdict** is computed from street-price math, not MSRP math:
  `ALL-TIME LOW`, `STRONG DEAL` (15%+ under street), `ROUTINE SALE`, or
  `SKIP — FAKE MARKUP` when a big advertised discount is only a few percent
  under street. Four real fake-markup examples are flagged on the board.
- Each deal compares the same product at 2–3 retailers and marks the best.
- The detail view shows a 90-day price-history chart per deal.
- A watchlist drawer totals the real saving vs street for picked deals.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

No build step and no network loads: every script, style and data file lives
under `app/`. Store links are ordinary `<a href>` links to the retailers.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts`, unchanged from the kit.

## Layout

- `app/data.js`, `app/data2.js`, `app/data3.js` — the 42 checked deals
- `app/verdict.js` — Honest Verdict math (street vs MSRP)
- `app/filters.js` — search, filter pills and sorting
- `app/render.js` — deal cards and cross-store strips
- `app/detail.js` — detail view with 90-day history bars
- `app/watchlist.js` — watchlist drawer and savings total
- `app/main.js` — page assembly and hash routing (`#/`, `#/deal/<id>`)

## License

MIT — see `LICENSE`.
