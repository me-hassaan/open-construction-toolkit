# Contributing

1. Open an issue describing a genuine calculation error, useful feature, or documentation improvement. Include units, assumptions and a minimal reproducible sample; never submit private client data.
2. Fork and create a branch. Keep calculation functions independent of the CLI.
3. Add a test with an independently computed expected result and invalid-input coverage.
4. Run `python -m unittest discover -s tests -v`.
5. Open a pull request explaining the change and limitations.

Maintainers should review units, edge cases, reproducibility and documentation before merging. Engineering design claims require appropriate independent verification. Do not use fabricated usage metrics, stars, or reviews.
