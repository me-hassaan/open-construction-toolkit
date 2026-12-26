# Open Construction Toolkit

An early-stage open-source Python toolkit for construction estimators, quantity surveyors, and engineering teams. It makes basic takeoffs and commercial arithmetic reproducible rather than hiding assumptions in spreadsheets.

## Features

- Theoretical member mass for CHS, RHS, SHS, flat steel, plates and solid round bars.
- Rectangular concrete volume, with separate net and waste-adjusted quantities.
- Preliminary single- and three-phase AC voltage-drop calculations using user-supplied cable data.
- CSV BOQ validation: required fields, duplicate IDs, positive quantities, valid rates, optional stated-amount reconciliation.
- Editable XLSX quotations with line, subtotal, tax and total formulas.

## Quick start

Python 3.10 or later:

```sh
python -m pip install .
construction-toolkit steel CHS --width 219 --thickness 8 --length 6 --count 2
construction-toolkit concrete --length 1.2 --width 1.2 --depth 0.5 --count 4 --waste 5
construction-toolkit boq examples/sample_boq.csv --tax 15 --currency SAR --xlsx quote.xlsx
construction-toolkit voltage-drop --phases 3 --voltage 400 --current 80 --length 50 --resistance 0.4 --reactance 0.08 --pf 0.85
python -m unittest discover -s tests -v
```

The sample quantities, rates and tax are illustrative, not a market quotation or tax recommendation.

## CSV input

Required column names: `item,description,unit,quantity,unit_rate`. An optional `amount` column is checked against independently recomputed amounts. Unit prices must be supplied by the user in the selected currency. Tax is optional and defaults to zero. Subtotal is the sum of individually rounded line amounts; tax is rounded separately using decimal half-up rounding. Excel formulas recalculate when opened in a compatible spreadsheet program.

## Formulas and limits

- Steel mass: cross-sectional area (mm²) × 10⁻⁶ × density (kg/m³) × length (m) × count. Default density is 7,850 kg/m³. Rectangular hollow sections use sharp-corner geometry, not manufacturer's rounded sections. Excludes bolts, welds, coating, allowances and connections. Use certified section tables for procurement.
- Concrete: rectangular length × width × depth × count. Order quantity adds user-controlled waste; no deduction for voids or embedded objects.
- AC voltage drop (lagging PF): K × I × L(km) × (R cos φ + X sin φ), where K=2 (single-phase) or √3 (balanced three-phase). Use conductor resistance at operating temperature, appropriate reactance, and one-way circuit length. Use phase-to-phase voltage for three-phase percentage. Optional ampacity check compares current only against a user-supplied corrected ampacity.
- This toolkit does **not** perform cable sizing, fault-current design, protection coordination, structural capacity, building-code compliance, or engineering certification. Qualified professionals must independently verify selection, inputs, and applicable standards.

## Status and maintenance

Version 0.1.0 is an initial release. Adoption and production performance are not yet established. Feedback, reproducible bug reports and contributions are welcome. See CONTRIBUTING.md.

MIT licensed. No client drawings, confidential rates or personal records are included.


## Browser demo

The [browser toolkit](docs/README.md) offers interactive steel, concrete, voltage-drop and BOQ calculators without installation. Open `docs/index.html` alongside `docs/app.js` in a modern browser. See the [validation examples and limitations](docs/VALIDATION.md). Run `node docs/app.test.js` to reproduce the browser calculation tests.


## Advanced engineering web suite

[Open the live engineering dashboard](https://me-hassaan.github.io/open-construction-toolkit/) | [Advanced module documentation](docs/ADVANCED.md)

The web suite now includes masonry and mortar takeoff, roof/slab quantities, shape illustrations, steel, electrical load and cable candidate screening, pipe hydraulics, PLC/SCADA I/O and CPU/HMI family planning, cable/tray takeoff, and CSV/XLSX BOQ import, rate matching and export. It runs locally in the browser: uploaded BOQs are not sent to a server. The built-in Saudi material benchmarks have limited coverage, are dated and sourced; custom local rate cards can be imported. Unmatched items remain unpriced. Treat all calculations as preliminary, not approved engineering design or binding quotations.

Run advanced regression checks: `node docs/suite.test.js`. Independent pilot feedback is welcome in [issue #1](https://github.com/me-hassaan/open-construction-toolkit/issues/1).


## Open Construction Pro

[Live Pro dashboard](https://me-hassaan.github.io/open-construction-toolkit/index.html?v=4) | [Implementation and acceptance checklist](docs/PRO-ROADMAP.md)

The expanded browser toolkit provides 51 calculation tools, including a searchable 42-calculator quantity and cost catalog, selected BOQ transfers, local project snapshots and JSON backups. A conservative Excel rate-only copy scans visible sheets and proposes exact matches for pre-existing blank numeric rate cells. It leaves existing values and formulas intact, rejects unsupported workbook types, and requires review and recalculation in Excel. No universal live-market pricing or engineering certification is implied.

Regression suite: `node docs/pro.test.js`. The project remains an early-stage open-source tool; independent engineering verification and real pilot feedback are welcome.
