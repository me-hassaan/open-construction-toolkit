"""Run axe against the rendered entry points in clean browser contexts."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

results = {}
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    for route in ("index.html", "basic.html"):
        for width in (1440, 820, 390):
            page = browser.new_page(viewport={"width": width, "height": 900})
            page.goto("http://127.0.0.1:8765/" + route)
            page.add_script_tag(path="tests/browser/node_modules/axe-core/axe.min.js")
            results[f"{route}-{width}"] = page.evaluate("async () => (await axe.run()).violations")
            page.close()
    browser.close()

Path("artifacts").mkdir(exist_ok=True)
Path("artifacts/axe.json").write_text(json.dumps(results, indent=2))
blocked = False
for key, violations in results.items():
    for issue in violations:
        print(key, issue["impact"], issue["id"], len(issue["nodes"]))
        blocked |= issue["impact"] in ("serious", "critical")
if blocked:
    raise SystemExit("Serious or critical accessibility findings in artifacts/axe.json")
