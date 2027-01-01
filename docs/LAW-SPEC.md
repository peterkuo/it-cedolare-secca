# LAW-SPEC: Italy 2026 Cedolare Secca Rental Flat Tax (21% / 10% / 26% Short-Term) (`it-cedolare-secca`)

## 1. Metadata & Effective Window
- **App Slug**: `it-cedolare-secca`
- **Jurisdiction**: Italy (IT — Agenzia delle Entrate)
- **Statute / Scheme**: D.Lgs. 23/2011 Art. 3 & Legge di Bilancio 2024/2026 — 21% Canone Libero (4+4), 10% Canone Concordato (3+2 / Studenti), Short-Term Rentals (<= 30 Days): 21% on 1st Designated Property & 26% on 2nd Property (Max 2 Properties Non-Business in 2026); Zero Imposta di Registro & Bollo; 2026 Ordinary IRPEF Comparison (23% / 33% / 43%)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); exact integer cents (`moneyDigits: 2`), rounded `HALF_UP` to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Agenzia delle Entrate (agenziaentrate.gov.it) | Cedolare secca — Aliquote 21 % (canone libero) e 10 % (canone concordato), esenzione imposta di registro e bollo | https://www.agenziaentrate.gov.it/portale/web/guest/schede/fabbricatiterreni/cedolare-secca |
| S2 | Agenzia delle Entrate (agenziaentrate.gov.it) | Locazioni brevi (<= 30 giorni) — Cedolare secca 21 % sul primo immobile e 26 % dal secondo immobile (max 2 immobili non imprenditoriali 2026) | https://www.agenziaentrate.gov.it/portale/web/guest/schede/fabbricatiterreni/locazioni-brevi |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `contractCategory` | enum | `canone_libero` \| `canone_concordato` \| `affitto_breve_1` \| `affitto_breve_2plus` | `canone_libero` | `canone_libero` / `affitto_breve_1` = `21%`; `canone_concordato` = `10%`; `affitto_breve_2plus` = `26%`. |
| `annualGrossRentEur` | money | `0.00` .. `5000000.00` | `12000.00` | Gross annual rental income in exact cents (`100%` taxable under cedolare secca, no 5% lump-sum deduction). |
| `otherAnnualIrpefEur` | money | `0.00` .. `5000000.00` | `28000.00` | Other annual IRPEF taxable income for marginal 2026 IRPEF comparison (23% <= €28k, 33% €28k–€50k, 43% > €50k). |
| `addizionaliRate` | enum | `0` \| `150` \| `200` \| `300` | `200` | Regional + municipal surtax estimate in basis points (0%, 1.5%, 2.0%, 3.0%) applied to IRPEF taxable rent. |
| `includeBollo` | enum | `yes` \| `no` | `yes` | Include €16.00 Imposta di Bollo on registered contracts (`canone_libero` / `canone_concordato`); €0.00 for short-term <= 30 days. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Canone Libero (4+4)**: **`21%`** flat Cedolare Secca; Ordinary IRPEF base **`95%`**; Ordinary Imposta di Registro **`2%`** on `100%` gross rent (min €67.00 total, 50% landlord share).
2. **Canone Concordato (3+2 / Studenti)**: **`10%`** flat Cedolare Secca; Ordinary IRPEF base **`66.5%`** (5% + 30% extra deduction); Ordinary Imposta di Registro **`2%`** on `70%` gross rent (min €67.00 total, 50% landlord share).
3. **Affitti Brevi (<= 30 days)**: **`21%`** on 1st designated property (`affitto_breve_1`); **`26%`** on 2nd property (`affitto_breve_2plus`, max 2 properties non-business in 2026); Ordinary IRPEF base **`95%`**; **`€0.00`** Imposta di Registro & Bollo.
4. **Registration Tax & Stamp Duty under Cedolare Secca**: **`€0.00`** (vs `2%` annual registration tax under ordinary IRPEF).
5. **2026 Legge di Bilancio IRPEF Brackets**: `23%` up to `€28,000.00`; `33%` from `€28,000.01` to `€50,000.00`; `43%` above `€50,000.00`.

### 3.3 Exact Calculation Algorithm
```text
ratePct = { canone_libero: 21, canone_concordato: 10, affitto_breve_1: 21, affitto_breve_2plus: 26 }[contractCategory]
cedolareTaxEur = round2(annualGrossRentEur * ratePct / 100)
netAnnualRentEur = annualGrossRentEur - cedolareTaxEur
cedolareRegTaxEur = 0
ordinaryRegTax2PctEur = round2(annualGrossRentEur * 2 / 100)
irpefTaxableBaseEur = round2(annualGrossRentEur * (canone_concordato ? 6650 : 9500) / 10000)
ordinaryMarginalIrpefEur = irpef2026(otherAnnualIrpefEur + irpefTaxableBaseEur) - irpef2026(otherAnnualIrpefEur)
ordinaryAddizionaliEur = round2(irpefTaxableBaseEur * addizionaliBps / 10000)
ordinaryRegTotalEur = (isRegistered && annualGrossRentEur > 0) ? max(67.00, round2(annualGrossRentEur * regBasePct / 100 * 2 / 100)) : 0
ordinaryRegLandlordEur = round2(ordinaryRegTotalEur / 2)
ordinaryBolloEur = (isRegistered && includeBollo == 'yes' && annualGrossRentEur > 0) ? 16.00 : 0
ordinaryTotalCostEur = ordinaryMarginalIrpefEur + ordinaryAddizionaliEur + ordinaryRegLandlordEur + ordinaryBolloEur
annualSavingsEur = ordinaryTotalCostEur - cedolareTaxEur
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Canone libero €12,000/yr -> 21% = €2,520.00 tax, net €9,480.00)**: `contractCategory=canone_libero, annualGrossRentEur=12000.00, cedolareTaxEur=2520.00, netAnnualRentEur=9480.00` (S1).
2. **Case 2 (Canone concordato €12,000/yr -> 10% = €1,200.00 tax, net €10,800.00)**: `contractCategory=canone_concordato, annualGrossRentEur=12000.00, cedolareTaxEur=1200.00, netAnnualRentEur=10800.00` (S1).
3. **Case 3 (Short-term rental 1st property €20,000/yr -> 21% = €4,200.00 tax, net €15,800.00)**: `contractCategory=affitto_breve_1, annualGrossRentEur=20000.00, cedolareTaxEur=4200.00, netAnnualRentEur=15800.00` (S2).
4. **Case 4 (Short-term rental 2nd property €20,000/yr -> 26% = €5,200.00 tax, net €14,800.00)**: `contractCategory=affitto_breve_2plus, annualGrossRentEur=20000.00, cedolareTaxEur=5200.00, netAnnualRentEur=14800.00` (S2).
5. **Case 5 (Registration tax saved vs ordinary 2% on €15,000/yr -> €300.00/yr -> €0.00 under cedolare secca)**: `contractCategory=canone_libero, annualGrossRentEur=15000.00, ordinaryRegTax2PctEur=300.00, cedolareRegTaxEur=0.00` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found `calc.js` matches Cases 1–2 and €0 Cedolare registro, but omits `affitto_breve_1`, rounds `monthlyRent` to integers causing €20,000/yr to become €20,004/yr, and cites 2nd–4th property in `locales.js`. | S1, S2 |
| 2027-01-01 | calculator-kit-v1.2-upgrade | `verified-enacted-in-force` | Added `affitto_breve_1` (21%, €0 registro/bollo), switched to exact integer-cent `annualGrossRentEur` without monthly rounding, aligned 2026 max 2 non-business short-term properties wording in `locales.js`, and upgraded to `calculator-kit v1.2` with 34 hand-calculated Oracles. | S1, S2 |
