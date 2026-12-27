# Candidate review and release

## Reproduce

From the repository root in the published cloud, activate the Python 3.12 environment with `source .venv/bin/activate`. Refresh QA tools when needed.

```sh
python -m pip install --upgrade pip
python -m pip install -e . playwright==1.66.1 bandit pip-audit
npm ci --prefix tests/browser --ignore-scripts --no-audit
```

Cloud uses installed Chromium via the published Playwright browser path. On fresh Linux runners use `python -m playwright install --with-deps chromium`. Run with assertions enabled.

```sh
set -e
python -m pip check
python -m unittest discover -s tests -v
for suite in docs/{app,suite,pro}.test.js; do node "$suite"; done
bandit -r construction_toolkit
pip-audit --local --skip-editable
npm audit --prefix tests/browser --audit-level=high
bash tests/browser/run.sh
```

The runner starts or reuses the docs server on port 8765. Inspect fresh artifacts and axe.json. CI adds Python 3.10 and uses Node 22. Bandit covers the Python package. Review first-party JS and workflow changes manually. Audit the editable app via its installed dependencies. Axe blocks serious and critical violations on both entry pages. Review other findings manually.

## Independent sessions

Give each reviewer the exact PR SHA, diff, acceptance criteria and clean synthetic fixtures. Start separate read-only sessions without the author's conclusions. Each returns role, reviewer/session identity, SHA, environment, scope, expected and observed results, commands, evidence paths, severity, omissions and disposition. Post reports on the PR. Require all four reports for the final revision. Recheck relevant findings after every fix and confirm unchanged evidence against the final diff.

- Functional QA operates Playwright as a user. Inventory every route, control, button, link, form and calculator. Verify visible outcomes, invalid and boundary inputs, imports including supplier files and workbook preservation, downloads, undo, persistence, legacy restore and console/network errors. Record uncovered flows and test manually. A default recalculation checks wiring only.
- Engineering QA derives independent expected values from cited authoritative references with edition, units, assumptions and tolerances. Check conversions, limits, diagrams, material quantities, BOQ rounding, tax and exported formulas including spreadsheet recalculation. Require qualified review for safety-sensitive design claims.
- UI/UX QA inspects actual desktop, tablet and mobile screenshots against owner-approved V6+ charcoal and amber references, keyboard navigation, focus, labels, contrast and overflow. The 96x96 overview samples detect broad changes only. Review full images. Replace samples only with explicit owner approval and before/after evidence.
- Code/security QA checks diffs, tests, workflow permissions, dependencies, validation, error handling, unsafe rendering, spreadsheet injection and preservation of unrelated projects and workbook cells. Independently reproduce fixes.

Treat data loss, unsafe or incorrect engineering results, serious security/accessibility defects and broken core workflows as blockers. Escalate uncertainty. Document lower risks and require owner acceptance. CI cannot authenticate AI reviews. The owner must verify these reports before approving.

## GitHub administrator checklist

1. Settings → Rules → Rulesets. Target main, active, no bypass including admins. Require PRs, at least one approval, code owner review, stale approval dismissal, approval after the most recent reviewable push and resolved conversations. Block force pushes and deletions. Require up-to-date branches and the GitHub Actions check `quality` from Tests (depends on both Python versions, browser-tests, browser-v6 and security). Select after first successful run. Protect QA and workflow files via CODEOWNERS. Keep auto-merge and merge queues disabled.
2. The owner must review and merge manually. GitHub forbids self-approval. For owner-authored PRs use a separate authorized PR author or independent maintainer with recorded owner consent and compatible CODEOWNERS rules before proceeding. Never bypass a blocked review.
3. Before merging any website change check Settings → Pages. Branch publishing can deploy on merge. Switch to GitHub Actions with a separately reviewed manual workflow_dispatch only, main ref and exact reviewed SHA, successful required checks and protected github-pages environment. No deploy workflow is added here. Require @me-hassaan as the sole environment reviewer, main only, disable admin bypass. Prevent self-review and have another authorized maintainer dispatch. If unavailable keep deployment disabled. Restrict pages:write and id-token:write to that deployment job. Verify with a non-production rehearsal before trusting enforcement.
