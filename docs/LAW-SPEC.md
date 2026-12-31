# LAW-SPEC: Italy 2026 Cedolare Secca Rental Flat Tax (21% / 10% / 26% Short-Term) (`it-cedolare-secca`)

## 1. Metadata & Effective Window
- **App Slug**: `it-cedolare-secca`
- **Jurisdiction**: Italy (IT — Agenzia delle Entrate)
- **Statute / Scheme**: D.Lgs. 23/2011 Art. 3 & Legge di Bilancio 2024/2026 — 21% Canone Libero (4+4), 10% Canone Concordato (3+2 / Studenti), Short-Term Rentals (<= 30 Days): 21% on 1st Designated Property & 26% on 2nd Property (Max 2 Properties Non-Business in 2026); Zero Imposta di Registro & Bollo
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Agenzia delle Entrate (agenziaentrate.gov.it) | Cedolare secca — Aliquote 21 % (canone libero) e 10 % (canone concordato), esenzione imposta di registro e bollo | https://www.agenziaentrate.gov.it/portale/web/guest/schede/fabbricatiterreni/cedolare-secca |
| S2 | Agenzia delle Entrate (agenziaentrate.gov.it) | Locazioni brevi (<= 30 giorni) — Cedolare secca 21 % sul primo immobile e 26 % dal secondo immobile | https://www.agenziaentrate.gov.it/portale/web/guest/schede/fabbricatiterreni/locazioni-brevi |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `contractCategory` | enum | `canone_libero` \| `canone_concordato` \| `affitto_breve_1` \| `affitto_breve_2plus` | `canone_libero` | `canone_libero` / `affitto_breve_1` = `21%`; `canone_concordato` = `10%`; `affitto_breve_2plus` = `26%`. |
| `annualGrossRentEur` | number | `>= 0` | `12000` | Gross annual rental income (`100%` taxable under cedolare secca, no 5% lump-sum deduction). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Canone Libero (4+4)**: **`21%`** flat.
2. **Canone Concordato (3+2 / Studenti)**: **`10%`** flat.
3. **Affitti Brevi (<= 30 days)**: **`21%`** on 1st designated property; **`26%`** on 2nd property.
4. **Registration Tax & Stamp Duty**: **`€0.00`** (vs `2%` annual registration tax under ordinary IRPEF).

### 3.3 Exact Calculation Algorithm
```text
rate = { canone_libero: 0.21, canone_concordato: 0.10, affitto_breve_1: 0.21, affitto_breve_2plus: 0.26 }[contractCategory]
cedolareTaxEur = round2(annualGrossRentEur * rate)
netAnnualRentEur = round2(annualGrossRentEur - cedolareTaxEur)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Canone libero €12,000/yr -> 21% = €2,520.00 tax, net €9,480.00)**: `contractCategory=canone_libero, annualGrossRentEur=12000, cedolareTaxEur=2520, netAnnualRentEur=9480` (S1).
2. **Case 2 (Canone concordato €12,000/yr -> 10% = €1,200.00 tax, net €10,800.00)**: `contractCategory=canone_concordato, annualGrossRentEur=12000, cedolareTaxEur=1200, netAnnualRentEur=10800` (S1).
3. **Case 3 (Short-term rental 1st property €20,000/yr -> 21% = €4,200.00 tax)**: `contractCategory=affitto_breve_1, annualGrossRentEur=20000, cedolareTaxEur=4200` (S2).
4. **Case 4 (Short-term rental 2nd property €20,000/yr -> 26% = €5,200.00 tax, net €14,800.00)**: `contractCategory=affitto_breve_2plus, annualGrossRentEur=20000, cedolareTaxEur=5200, netAnnualRentEur=14800` (S2).
5. **Case 5 (Registration tax saved vs ordinary 2% on €15,000/yr -> €300.00/yr -> €0 under cedolare secca)**: `annualGrossRentEur=15000, ordinaryRegTax2Pct=300, cedolareRegTax=0` (S1).

## 5. Uncertainties & Open Questions
- **Runtime Audit (`MISMATCH`, `MED`)**: `calc.js` matches Cases 1 (€2,520 tax, €9,480 net), 2 (€1,200 tax, €10,800 net), and €0 Cedolare registration tax in Case 5, but omits an `affitto_breve_1` (21% with €0 registro/bollo) option in `CONTRACT_SPECS`, rounds `monthlyRent` to integers in `normalizeConfig` so €20,000/yr in Cases 3–4 becomes €20,004/yr (€4,200.84 and €5,201.04 tax) with whole-euro `formatEur` display in `app.js`, and states 2nd–4th property instead of max 2 properties in `locales.js`.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found `calc.js` matches Cases 1–2 and €0 Cedolare registro, but omits `affitto_breve_1`, rounds `monthlyRent` to integers causing €20,000/yr to become €20,004/yr, and cites 2nd–4th property in `locales.js`. | S1, S2 |
