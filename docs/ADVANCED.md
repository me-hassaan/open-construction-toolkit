# Engineering Estimation Suite — advanced preview

Open the [live browser suite](https://me-hassaan.github.io/open-construction-toolkit/). The original calculators remain available at basic.html and the Python package is unchanged.

## Modules

- Wall / masonry: bricks and blocks, mortar and plaster, cement bags, sand, labour/rate breakdown.
- Roof slab: approved thickness and reinforcement geometry, concrete, rebar quantities, formwork, nominal-mix estimate and ready-mix estimate.
- Geometric solids: illustrated cube, cuboid, cylinder, cone, sphere, mass and material cost.
- Steel sections: CHS, RHS, SHS, plates, flats and solid rounds.
- Electrical load / energy and cable selection screening with user-verified candidate data.
- Mechanical pipe screening with supplied friction factors, inside diameters and service/material guidance.
- PLC / SCADA: device signal schedule, spare capacity, onboard I/O, expansion modules, product-family and documented CPU/HMI examples.
- Cable tray takeoff: cable length allowances, tray sections and supports.
- BOQ desk: first-sheet XLSX or CSV import, editable location and currency, exact normalized description/unit matching, custom rate cards, missing-rate flags, CSV and formula-based XLSX exports.

## Pricing evidence

The built-in card is a *limited* set of VAT-inclusive national Saudi retail material averages for October 2026. Source: https://kamyeklaf.sa/en/material-prices.php (secondary compilation of GASTAT data). National figures are not specific city quotes, fully installed rates, or guaranteed current prices. Additional tax is blocked for inclusive/unknown-tax rates. Import an independently verified city/country rate card for other locations/currencies. No guessing of mismatches or automatic currency conversion. Existing uploaded rates are preserved; only blank rate cells are matched. New exports do not retain the original workbook formatting or formulas. Formula inputs in uploaded XLSX use stored cached results only. Not all BOQ formats, merged headers, multiple sheets or legacy XLS are supported.

## Hardware and engineering limits

Product-family information is linked to Siemens, Schneider Electric and Rockwell Automation sources in the PLC planner. Exact CPU/expansion hardware, firmware, licensing, point types, power budget, safety and networks must be confirmed in the manufacturer engineering tool. Illustrative electrical and mechanical candidate data is not a certified sizing table. These modules perform arithmetic and preliminary screening, not code certification or final cable, structural, pipe, pressure-vessel, or safety-system design.

## Development validation

Run:
```sh
node docs/app.test.js
node docs/suite.test.js
python -m unittest discover -s tests -v
```
The XLSX writer creates an independent workbook with literal text cells, formula-based line amounts, subtotal and tax. Source and status travel with each row. Open in a spreadsheet application to recalculate. Independent professional verification and genuine pilot user feedback are still needed.
