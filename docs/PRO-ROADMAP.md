# Open Construction Pro — phase 1 (2026-12-27)

## Implemented
- 42 declarative takeoff and cost calculators across civil, finishes, steel, electrical, plumbing, mechanical, fire protection, automation and commercial work.
- Searchable trade filters, explicit formulas, input validation, example defaults, selected-quantity transfer into the existing BOQ. Existing 9 calculation modules plus BOQ desk remain available.
- Named local project snapshots with JSON import/export; current BOQ rows, rates and location are retained. Custom rate-card files and original workbook formats are not saved.
- 42 numerical test examples and invalid-input checks; local snapshot round-trip checks. Run `node docs/pro.test.js` alongside existing tests. These are regression checks, not independent certification.
- Existing CSV/XLSX import, exact rate matching and exports remain. Phase 2 adds a conservative reviewed rate-only XLSX copy with original non-target ZIP payloads retained. Only pre-existing blank numeric rate cells are eligible; protection, macros, signatures and external links are excluded. Recalculate in Excel after export.

## Acceptance checklist (not a completion percentage)
| Workstream | Status / remaining acceptance requirements |
|---|---|
| Civil, RCC, steel, finishes | Expanded preliminary quantity takeoffs; BBS bend rules, structural sizing, complex geometry and independent verification outstanding |
| Electrical and solar | Expanded material counts and PV nameplate quantities; protective-device coordination, verified cable data, solar energy and string design outstanding |
| Mechanical, plumbing, fire | Expanded straight duct, pipe, insulation and count takeoff; verified HVAC load, hydraulic and fire design outstanding |
| Automation | Existing I/O planner plus motor, instrument, terminals and network counts; verified manufacturer SKU/firmware compatibility and complete catalog outstanding |
| Commercial and BOQ | Rate analysis and labour/equipment/transport estimates; conservative rate-only XLSX copy across visible sheets (tested on supported layouts); full workbook editing, multi-currency, supplier comparison, verified local market rates outstanding |
| Drawings | PDF/CAD measurement and automatic takeoff outstanding |
| Project management | Local project snapshots only; programme, progress, cashflow, procurement, user roles and cloud backup outstanding |
| Reporting | Existing CSV/XLSX; professional PDF reports and company branding outstanding |
| UX and internationalization | Searchable library, shared UI, responsive layout; multilingual and accessibility audit outstanding |
| Security and quality | Local processing and regression tests; authentication, multi-user authorization, independent engineering validation and pilot feedback outstanding |

No market-rate, code-compliance or product compatibility claims are added by this phase. Users must supply approved inputs, design and actual supplier rates. Avoid adding alternate quantities (e.g. duct area and mass) twice to the BOQ. Project snapshots can contain commercially sensitive data; use trusted devices and keep backups private.
