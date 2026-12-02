# Swiss Pillar 3a (Säule 3a) 2026/2027 Retroactive Buyback Rules & 26-Canton Tax Dataset

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Open-source TypeScript tax-savings engine and structured CSV/JSON datasets for **Switzerland's 2026 Pillar 3a retroactive buyback reform (BVV 3)** across all **26 cantons** and **50 major municipalities**.

> **Interactive Web Calculator (DE / FR / EN, no login, no broker forms):** [3aCalc.ch](https://3acalc.ch/en/) · [Live Open Data Portal](https://3acalc.ch/daten/)

---

## Why This Exists

Starting **January 1, 2026**, Swiss taxpayers can for the first time retroactively buy back missed Pillar 3a contribution gaps (looking back up to 10 years, with **2025** as the first eligible gap year). In 2026, an employee with a Pillar 2 pension fund (Pensionskasse) can deduct:

| Year | Ordinary Limit (with PK) | Ordinary Limit (without PK, max 20% net income) | Max Retroactive Buyback / Year | Max Combined 2026 Deduction |
| :--- | ---: | ---: | ---: | ---: |
| **2025** *(first eligible gap year)* | CHF 7'258 | CHF 36'288 | — | — |
| **2026** *(first buyback year)* | CHF 7'258 | CHF 36'288 | CHF 7'258 | **CHF 14'516** |
| **2027** | CHF 7'373 | CHF 36'864 | CHF 7'373 | **CHF 14'746** |

Key statutory BVV 3 constraints modeled in [`src/rules.ts`](src/rules.ts):
- Only gaps arising from **2025 onward** are eligible for retroactive buyback.
- You must pay the **full ordinary current-year contribution first** before executing a retroactive buyback.
- Each gap year may be closed via a **single payment** (no splitting a single gap across multiple partial buybacks).
- No retroactive buybacks are permitted once an ordinary Pillar 3a retirement withdrawal has started (from 5 years prior to reference retirement age).

---

## Included Datasets (`data/`)

| File | Scope | Description |
| :--- | :--- | :--- |
| [`data/swiss-pillar-3a-cantons-2026.csv`](data/swiss-pillar-3a-cantons-2026.csv) | 26 cantons × 7 income tiers | Marginal tax rates (single & married), 2026 double-deduction (`CHF 14'516`) tax savings, capital withdrawal tax on `CHF 100'000`, and church tax add-on. |
| [`data/swiss-pillar-3a-cantons-2026.json`](data/swiss-pillar-3a-cantons-2026.json) | 26 cantons (nested JSON) | Full piecewise marginal tax curves and multilingual metadata (DE/FR/EN). |
| [`data/swiss-pillar-3a-municipalities-2026.csv`](data/swiss-pillar-3a-municipalities-2026.csv) | 50 Swiss municipalities | Municipal tax multipliers and canton mapping. |

---

## Quick Start (Node.js 22+, Zero Dependencies)

```bash
git clone https://github.com/zuozizhen/swiss-pillar-3a-2026-rules.git
cd swiss-pillar-3a-2026-rules
npm run demo
```

### Sample Output (`CHF 120'000` Taxable Income, Single, No Church Tax, `CHF 14'516` Double Deduction)

| Canton | Tax Savings (2026 Double) | Effective Marginal Rate | Net Advantage (after est. withdrawal tax) |
| :--- | ---: | ---: | ---: |
| **Neuchâtel (NE)** | CHF 5'310 | 36.6% | CHF 4'395 |
| **Vaud (VD)** | CHF 5'209 | 35.9% | CHF 4'265 |
| **Geneva (GE)** | CHF 5'173 | 35.6% | CHF 4'244 |
| **Bern (BE)** | CHF 5'001 | 34.5% | CHF 4'014 |
| **Zurich (ZH)** | CHF 4'169 | 28.7% | CHF 3'443 |
| **Schwyz (SZ)** | CHF 2'867 | 19.8% | CHF 2'373 |
| **Zug (ZG)** | CHF 2'635 | 18.2% | CHF 2'185 |

---

## Methodology Note: Why Piecewise Integration Beats Flat Marginal Rates

Multiplying `CHF 14'516` by a single point marginal tax rate slightly overestimates tax savings because a CHF 14.5k deduction shifts taxable income downward along the cantonal tax curve. [`calculateDeductionSavings()`](src/taxEngine.ts) integrates the cantonal marginal tax curve across **6 equal slices** from `taxableIncome` down to `taxableIncome - deductionAmount`, then subtracts estimated capital withdrawal tax (`Kapitalleistungssteuer`) to estimate net lifetime tax advantage.

Try interactive scenarios—including BVV 3 single-payment forfeiture checks, canton-move timing comparisons, municipality-level Steuerfuss adjustments, and Pillar 3a vs. ETF simulations—at **[https://3acalc.ch/en/](https://3acalc.ch/en/)**.

---

## Official Sources & Disclaimer

- [BSV — Beiträge an die Säule 3a](https://www.bsv.admin.ch/de/beitrag-3-sauele)
- [Swiss Federal Council 2027 Pillar 3a Limits](https://www.admin.ch/de/newnsb/6ck3kzVxBNQ4)

This dataset and engine are provided for educational and planning purposes under the MIT License and do not constitute formal Swiss tax advice. Pull requests correcting specific Gemeinde multipliers are very welcome!
