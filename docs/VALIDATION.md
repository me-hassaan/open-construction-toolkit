# Initial validation and known limitations

The initial Python suite contains 10 passing test cases; the browser-calculation suite contains 12 passing assertions. Both were run locally during development. GitHub workflow execution is separately visible in the repository Actions tab.

| Example | Independent expected result |
| --- | --- |
| CHS 219 × 8, 2 × 6 m, density 7850 kg/m³ | π × 8 × (219−8) × 0.00785 × 12 = 499.543 kg |
| RHS 100 × 50 × 5, sharp corners, 1 m | (5000−3600) × 0.00785 = 10.99 kg |
| Concrete 1 × 2 × 0.5, 3 items, 10% waste | 3.0 m³ net; 3.3 m³ order |
| Single-phase 230 V, 20 A, 100 m, 2 Ω/km, PF 1 | 8 V; 3.478% |
| BOQ line 1 × 1.005 | 1.01 after decimal half-up rounding |

These are deterministic arithmetic checks, not client acceptance, certification, field validation, or evidence of external adoption. For electrical or structural design, obtain independent professional verification.

## Reporting a verified issue

Record calculator, input values and units, expected result and basis, observed result, and version. Use anonymized examples only.
