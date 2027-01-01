'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "it-cedolare-secca",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IT",
    "jurisdiction": "Italy (Agenzia delle Entrate)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Agenzia delle Entrate (D.Lgs. 23/2011 Art. 3 & Legge di Bilancio 2026)",
    "officialUrl": "https://www.agenziaentrate.gov.it/portale/web/guest/schede/fabbricatiterreni/cedolare-secca",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Rome",
    "sources": [
      "Agenzia delle Entrate — Cedolare secca: 21% Canone Libero (4+4), 10% Canone Concordato (3+2 / Studenti), esenzione Imposta di Registro (2%) e Imposta di Bollo.",
      "Agenzia delle Entrate — Locazioni brevi (<= 30 giorni): 21% sul primo immobile designato e 26% sul secondo immobile (max 2 immobili in regime non imprenditoriale nel 2026)."
    ],
    "exclusions": [
      "Does not model commercial leases, IMU property tax, ISTAT inflation rent indexing forgone under Cedolare Secca, or personal IRPEF tax deductions (e.g. renovation/medical credits).",
      "In 2026, leasing 3 or more short-term rental properties (<= 30 days) is presumed a business activity (Partita IVA) and falls outside non-business Cedolare Secca."
    ],
    "assumptions": [
      "All EUR amounts are computed in exact integer cents (1 EUR = 100 cents) with HALF_UP rounding to 2 decimal places.",
      "Ordinary IRPEF comparison models 2026 Legge di Bilancio brackets (23% <= €28,000, 33% €28,000–€50,000, 43% > €50,000), 95% taxable base (66.5% for Canone Concordato), user-selected regional+municipal surtax, and 50% landlord share of Imposta di Registro (min €67.00 total) + €16.00 Bollo for registered contracts."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "it-cedolare-secca-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "it2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "contractCategory",
      "type": "enum",
      "options": [
        "canone_libero",
        "canone_concordato",
        "affitto_breve_1",
        "affitto_breve_2plus"
      ],
      "default": "canone_libero",
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualGrossRentEur",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "12000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "otherAnnualIrpefEur",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "28000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "addizionaliRate",
      "type": "enum",
      "options": [
        "0",
        "150",
        "200",
        "300"
      ],
      "default": "200",
      "privacy": "private",
      "required": true
    },
    {
      "id": "includeBollo",
      "type": "enum",
      "options": [
        "yes",
        "no"
      ],
      "default": "yes",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "it2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "twelve": "12",
      "twentyThree": "23",
      "thirtyThree": "33",
      "fortyThree": "43",
      "hundred": "100",
      "tenThousand": "10000",
      "irpefBracket1Cents": "2800000",
      "irpefBracket2Cents": "5000000",
      "minRegistroCents": "6700",
      "bolloCents": "1600",
      "validContractTable": {
        "canone_libero": "1",
        "canone_concordato": "1",
        "affitto_breve_1": "1",
        "affitto_breve_2plus": "1"
      },
      "cedolareRatePctTable": {
        "canone_libero": "21",
        "canone_concordato": "10",
        "affitto_breve_1": "21",
        "affitto_breve_2plus": "26"
      },
      "irpefBaseBpsTable": {
        "canone_libero": "9500",
        "canone_concordato": "6650",
        "affitto_breve_1": "9500",
        "affitto_breve_2plus": "9500"
      },
      "regBasePctTable": {
        "canone_libero": "100",
        "canone_concordato": "70",
        "affitto_breve_1": "0",
        "affitto_breve_2plus": "0"
      },
      "isRegisteredTable": {
        "canone_libero": "1",
        "canone_concordato": "1",
        "affitto_breve_1": "0",
        "affitto_breve_2plus": "0"
      },
      "addizionaliBpsTable": {
        "0": "0",
        "150": "150",
        "200": "200",
        "300": "300"
      },
      "validAddizTable": {
        "0": "1",
        "150": "1",
        "200": "1",
        "300": "1"
      },
      "includeBolloTable": {
        "yes": "1",
        "no": "0"
      },
      "validBolloTable": {
        "yes": "1",
        "no": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "guardRent",
      "op": "round.clamp",
      "args": [
        "$in.annualGrossRentEur"
      ],
      "hardMin": "0",
      "hardMax": "500000000",
      "errorField": "annualGrossRentEur"
    },
    {
      "id": "guardOtherIncome",
      "op": "round.clamp",
      "args": [
        "$in.otherAnnualIrpefEur"
      ],
      "hardMin": "0",
      "hardMax": "500000000",
      "errorField": "otherAnnualIrpefEur"
    },
    {
      "id": "contractValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validContractTable",
        "$in.contractCategory"
      ]
    },
    {
      "id": "guardContract",
      "op": "round.clamp",
      "args": [
        "$n.contractValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "contractCategory"
    },
    {
      "id": "addizValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validAddizTable",
        "$in.addizionaliRate"
      ]
    },
    {
      "id": "guardAddiz",
      "op": "round.clamp",
      "args": [
        "$n.addizValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "addizionaliRate"
    },
    {
      "id": "bolloValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBolloTable",
        "$in.includeBollo"
      ]
    },
    {
      "id": "guardBollo",
      "op": "round.clamp",
      "args": [
        "$n.bolloValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "includeBollo"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "hasRent",
      "op": "logic.gt",
      "args": [
        "$in.annualGrossRentEur",
        "$p.zero"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "cedolareRatePctRaw",
      "op": "lookup.exact",
      "args": [
        "$p.cedolareRatePctTable",
        "$in.contractCategory"
      ],
      "requires": [
        "$n.guardContract"
      ]
    },
    {
      "id": "cedolareRatePct",
      "op": "math.add",
      "args": [
        "$n.cedolareRatePctRaw",
        "$p.zero"
      ]
    },
    {
      "id": "irpefBaseBps",
      "op": "lookup.exact",
      "args": [
        "$p.irpefBaseBpsTable",
        "$in.contractCategory"
      ],
      "requires": [
        "$n.guardContract"
      ]
    },
    {
      "id": "regBasePct",
      "op": "lookup.exact",
      "args": [
        "$p.regBasePctTable",
        "$in.contractCategory"
      ],
      "requires": [
        "$n.guardContract"
      ]
    },
    {
      "id": "isRegNum",
      "op": "lookup.exact",
      "args": [
        "$p.isRegisteredTable",
        "$in.contractCategory"
      ],
      "requires": [
        "$n.guardContract"
      ]
    },
    {
      "id": "isRegistered",
      "op": "logic.eq",
      "args": [
        "$n.isRegNum",
        "$p.one"
      ]
    },
    {
      "id": "addizBps",
      "op": "lookup.exact",
      "args": [
        "$p.addizionaliBpsTable",
        "$in.addizionaliRate"
      ],
      "requires": [
        "$n.guardAddiz"
      ]
    },
    {
      "id": "bolloNum",
      "op": "lookup.exact",
      "args": [
        "$p.includeBolloTable",
        "$in.includeBollo"
      ],
      "requires": [
        "$n.guardBollo"
      ]
    },
    {
      "id": "bolloEnabled",
      "op": "logic.eq",
      "args": [
        "$n.bolloNum",
        "$p.one"
      ]
    },
    {
      "id": "cedolareTaxEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualGrossRentEur",
        "$n.cedolareRatePct",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardRent",
        "$n.guardContract"
      ]
    },
    {
      "id": "netAnnualRentEur",
      "op": "math.sub",
      "args": [
        "$in.annualGrossRentEur",
        "$n.cedolareTaxEur"
      ]
    },
    {
      "id": "cedolareMonthlyNetEur",
      "op": "math.divRound",
      "args": [
        "$n.netAnnualRentEur",
        "$p.twelve"
      ]
    },
    {
      "id": "cedolareRegTaxEur",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "ordinaryRegTax2PctRaw",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualGrossRentEur",
        "$p.two",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "ordinaryRegTax2PctEur",
      "op": "logic.if",
      "args": [
        "$n.hasRent",
        "$n.ordinaryRegTax2PctRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "regBaseAmount",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualGrossRentEur",
        "$n.regBasePct",
        "$p.hundred"
      ]
    },
    {
      "id": "regComputed",
      "op": "math.mulDivRound",
      "args": [
        "$n.regBaseAmount",
        "$p.two",
        "$p.hundred"
      ]
    },
    {
      "id": "regWithFloor",
      "op": "math.max",
      "args": [
        "$n.regComputed",
        "$p.minRegistroCents"
      ]
    },
    {
      "id": "regApplies",
      "op": "logic.and",
      "args": [
        "$n.isRegistered",
        "$n.hasRent"
      ]
    },
    {
      "id": "ordinaryRegTotalEur",
      "op": "logic.if",
      "args": [
        "$n.regApplies",
        "$n.regWithFloor",
        "$n.zeroVal"
      ]
    },
    {
      "id": "ordinaryRegLandlordEur",
      "op": "math.divRound",
      "args": [
        "$n.ordinaryRegTotalEur",
        "$p.two"
      ]
    },
    {
      "id": "bolloApplies",
      "op": "logic.and",
      "args": [
        "$n.regApplies",
        "$n.bolloEnabled"
      ]
    },
    {
      "id": "ordinaryBolloRaw",
      "op": "logic.if",
      "args": [
        "$n.bolloApplies",
        "$p.bolloCents",
        "$n.zeroVal"
      ]
    },
    {
      "id": "ordinaryBolloEur",
      "op": "math.add",
      "args": [
        "$n.ordinaryBolloRaw",
        "$p.zero"
      ]
    },
    {
      "id": "irpefTaxableBaseEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualGrossRentEur",
        "$n.irpefBaseBps",
        "$p.tenThousand"
      ],
      "requires": [
        "$n.guardRent",
        "$n.guardContract"
      ]
    },
    {
      "id": "totalIrpefIncome",
      "op": "math.add",
      "args": [
        "$in.otherAnnualIrpefEur",
        "$n.irpefTaxableBaseEur"
      ],
      "requires": [
        "$n.guardOtherIncome"
      ]
    },
    {
      "id": "beforeB1",
      "op": "math.min",
      "args": [
        "$in.otherAnnualIrpefEur",
        "$p.irpefBracket1Cents"
      ],
      "requires": [
        "$n.guardOtherIncome"
      ]
    },
    {
      "id": "beforeCap2",
      "op": "math.min",
      "args": [
        "$in.otherAnnualIrpefEur",
        "$p.irpefBracket2Cents"
      ]
    },
    {
      "id": "beforeB2Diff",
      "op": "math.sub",
      "args": [
        "$n.beforeCap2",
        "$p.irpefBracket1Cents"
      ]
    },
    {
      "id": "beforeB2",
      "op": "math.max",
      "args": [
        "$n.beforeB2Diff",
        "$p.zero"
      ]
    },
    {
      "id": "beforeB3Diff",
      "op": "math.sub",
      "args": [
        "$in.otherAnnualIrpefEur",
        "$p.irpefBracket2Cents"
      ]
    },
    {
      "id": "beforeB3",
      "op": "math.max",
      "args": [
        "$n.beforeB3Diff",
        "$p.zero"
      ]
    },
    {
      "id": "beforeW1",
      "op": "math.mul",
      "args": [
        "$n.beforeB1",
        "$p.twentyThree"
      ]
    },
    {
      "id": "beforeW2",
      "op": "math.mul",
      "args": [
        "$n.beforeB2",
        "$p.thirtyThree"
      ]
    },
    {
      "id": "beforeW3",
      "op": "math.mul",
      "args": [
        "$n.beforeB3",
        "$p.fortyThree"
      ]
    },
    {
      "id": "beforeW12",
      "op": "math.add",
      "args": [
        "$n.beforeW1",
        "$n.beforeW2"
      ]
    },
    {
      "id": "beforeWTotal",
      "op": "math.add",
      "args": [
        "$n.beforeW12",
        "$n.beforeW3"
      ]
    },
    {
      "id": "irpefBeforeEur",
      "op": "math.divRound",
      "args": [
        "$n.beforeWTotal",
        "$p.hundred"
      ]
    },
    {
      "id": "afterB1",
      "op": "math.min",
      "args": [
        "$n.totalIrpefIncome",
        "$p.irpefBracket1Cents"
      ]
    },
    {
      "id": "afterCap2",
      "op": "math.min",
      "args": [
        "$n.totalIrpefIncome",
        "$p.irpefBracket2Cents"
      ]
    },
    {
      "id": "afterB2Diff",
      "op": "math.sub",
      "args": [
        "$n.afterCap2",
        "$p.irpefBracket1Cents"
      ]
    },
    {
      "id": "afterB2",
      "op": "math.max",
      "args": [
        "$n.afterB2Diff",
        "$p.zero"
      ]
    },
    {
      "id": "afterB3Diff",
      "op": "math.sub",
      "args": [
        "$n.totalIrpefIncome",
        "$p.irpefBracket2Cents"
      ]
    },
    {
      "id": "afterB3",
      "op": "math.max",
      "args": [
        "$n.afterB3Diff",
        "$p.zero"
      ]
    },
    {
      "id": "afterW1",
      "op": "math.mul",
      "args": [
        "$n.afterB1",
        "$p.twentyThree"
      ]
    },
    {
      "id": "afterW2",
      "op": "math.mul",
      "args": [
        "$n.afterB2",
        "$p.thirtyThree"
      ]
    },
    {
      "id": "afterW3",
      "op": "math.mul",
      "args": [
        "$n.afterB3",
        "$p.fortyThree"
      ]
    },
    {
      "id": "afterW12",
      "op": "math.add",
      "args": [
        "$n.afterW1",
        "$n.afterW2"
      ]
    },
    {
      "id": "afterWTotal",
      "op": "math.add",
      "args": [
        "$n.afterW12",
        "$n.afterW3"
      ]
    },
    {
      "id": "irpefAfterEur",
      "op": "math.divRound",
      "args": [
        "$n.afterWTotal",
        "$p.hundred"
      ]
    },
    {
      "id": "ordinaryMarginalIrpefEur",
      "op": "math.sub",
      "args": [
        "$n.irpefAfterEur",
        "$n.irpefBeforeEur"
      ]
    },
    {
      "id": "ordinaryAddizionaliEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.irpefTaxableBaseEur",
        "$n.addizBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "ordTaxPlusAddiz",
      "op": "math.add",
      "args": [
        "$n.ordinaryMarginalIrpefEur",
        "$n.ordinaryAddizionaliEur"
      ]
    },
    {
      "id": "ordPlusReg",
      "op": "math.add",
      "args": [
        "$n.ordTaxPlusAddiz",
        "$n.ordinaryRegLandlordEur"
      ]
    },
    {
      "id": "ordinaryTotalCostEur",
      "op": "math.add",
      "args": [
        "$n.ordPlusReg",
        "$n.ordinaryBolloEur"
      ]
    },
    {
      "id": "ordinaryNetAnnualRentEur",
      "op": "math.sub",
      "args": [
        "$in.annualGrossRentEur",
        "$n.ordinaryTotalCostEur"
      ]
    },
    {
      "id": "annualSavingsEur",
      "op": "math.sub",
      "args": [
        "$n.ordinaryTotalCostEur",
        "$n.cedolareTaxEur"
      ]
    },
    {
      "id": "safeRentDenom",
      "op": "logic.if",
      "args": [
        "$n.hasRent",
        "$in.annualGrossRentEur",
        "$p.one"
      ]
    },
    {
      "id": "csEffRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.cedolareTaxEur",
        "$p.tenThousand",
        "$n.safeRentDenom"
      ]
    },
    {
      "id": "cedolareEffRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasRent",
        "$n.csEffRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "ordEffRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ordinaryTotalCostEur",
        "$p.tenThousand",
        "$n.safeRentDenom"
      ]
    },
    {
      "id": "ordinaryEffRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasRent",
        "$n.ordEffRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "cedolareWins",
      "op": "logic.gt",
      "args": [
        "$n.annualSavingsEur",
        "$p.zero"
      ]
    },
    {
      "id": "otherIsZero",
      "op": "logic.eq",
      "args": [
        "$in.otherAnnualIrpefEur",
        "$p.zero"
      ],
      "requires": [
        "$n.guardOtherIncome"
      ]
    },
    {
      "id": "incapienzaStep1",
      "op": "logic.and",
      "args": [
        "$n.otherIsZero",
        "$n.hasRent"
      ]
    },
    {
      "id": "incapienzaWarning",
      "op": "logic.and",
      "args": [
        "$n.incapienzaStep1",
        "$n.cedolareWins"
      ]
    }
  ],
  "outputs": [
    {
      "id": "cedolareRatePct",
      "ref": "$n.cedolareRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "cedolareTaxEur",
      "ref": "$n.cedolareTaxEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "netAnnualRentEur",
      "ref": "$n.netAnnualRentEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "cedolareMonthlyNetEur",
      "ref": "$n.cedolareMonthlyNetEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "cedolareRegTaxEur",
      "ref": "$n.cedolareRegTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryRegTax2PctEur",
      "ref": "$n.ordinaryRegTax2PctEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryRegTotalEur",
      "ref": "$n.ordinaryRegTotalEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryRegLandlordEur",
      "ref": "$n.ordinaryRegLandlordEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryBolloEur",
      "ref": "$n.ordinaryBolloEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "irpefTaxableBaseEur",
      "ref": "$n.irpefTaxableBaseEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryMarginalIrpefEur",
      "ref": "$n.ordinaryMarginalIrpefEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryAddizionaliEur",
      "ref": "$n.ordinaryAddizionaliEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryTotalCostEur",
      "ref": "$n.ordinaryTotalCostEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ordinaryNetAnnualRentEur",
      "ref": "$n.ordinaryNetAnnualRentEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualSavingsEur",
      "ref": "$n.annualSavingsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "cedolareEffRateBps",
      "ref": "$n.cedolareEffRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "ordinaryEffRateBps",
      "ref": "$n.ordinaryEffRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "cedolareWins",
      "ref": "$n.cedolareWins",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "incapienzaWarning",
      "ref": "$n.incapienzaWarning",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
