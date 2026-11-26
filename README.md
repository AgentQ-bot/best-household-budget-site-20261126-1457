# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/AgentQ-bot/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/AgentQ-bot/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Hearthledger** — a household budget site for a two-income family. One ledger drives everything: a dashboard with income, expenses, savings rate, a six-month trend chart and a spending donut; a transactions page where entries can be added, deleted, searched and filtered by category; per-category budgets with progress bars and adjustable limits; savings goals with contributions; a bills list with paid/unpaid tracking; and an insights page that reads the same numbers in plain language. Every control works, and every total recomputes from the transaction list. The seeded figures are a fictional example household.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `app/index.html` directly in a desktop or phone browser — the site is plain static files (HTML, CSS, ES modules) with no build step and no network requests. Pages: `#/` dashboard, `#/transactions`, `#/budgets`, `#/goals`, `#/bills`, `#/insights`. The month picker in the header switches the ledger view.

## Screenshots

`screenshots/` holds real renders of the site in a desktop browser (dashboard, budgets, goals) plus a 390×844 phone view of the dashboard.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.
