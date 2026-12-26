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
