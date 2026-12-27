# Browser toolkit

Open `index.html` next to `app.js` in a modern browser, or use the GitHub Pages demo when deployed. No account, upload, dependencies, analytics or server is required for calculations.

- Steel mass: CHS, RHS, SHS, flat/plate and solid round.
- Concrete volume: net and user-entered waste.
- BOQ: editable line items, exact decimal cent rounding, duplicate-item check, optional tax and CSV export. Exported CSV can be opened in Excel; tax and summary totals remain on-screen. The Python CLI independently creates XLSX quotations with formulas.
- Voltage drop: preliminary AC estimate from supplied cable data, not a cable sizing recommendation.

Run the JavaScript calculation checks with Node.js:

```sh
node docs/app.test.js
```

## Feedback and maintenance

Please file a GitHub issue with an example input, expected output, observed result, units and version. Do not share private project drawings, supplier quotations or customer information. Useful independent checks include steel section tables, hand calculations for concrete volume, BOQ arithmetic reconciliation, and electrical examples reviewed by an appropriately qualified engineer.

Next priorities: independent user testing, accessible keyboard navigation improvements, CSV import, expanded regression cases, multilingual labels, and documented validation against independently sourced engineering examples. These are planned improvements, not claims of existing adoption.

## V6+ workspace

The Overview derives its figures from browser-local project snapshots and the current in-memory estimate. Saved project names are unique in the existing storage model; the active estimate supersedes its saved version on the dashboard. Costs are priced subtotals, not VAT-adjusted grand totals, and are grouped by currency. No live pricing or cloud account is implied.

All 51 existing calculator entry points are searchable. BOQ sheets share a project location and tax basis; export CSV/XLSX for the active sheet or save/export project JSON for all sheets. Existing version-1 project snapshots are accepted unchanged; extra sheets use an optional field. Undo/redo is session-local and covers BOQ rows, location and added sheets. Local PDF preview uses the browser PDF viewer; CAD, IFC, model takeoff, remote notifications, cloud accounts and arbitrary reference workbook template generation are not implemented. The existing Excel rate-only workflow remains available.

Browser integration test: serve `docs/` on port 8765 and run `python tests/browser/v6_e2e.py` with Playwright and Chromium installed. Screenshots and sample outputs are generated in `artifacts/`; the test uses synthetic estimates only.
