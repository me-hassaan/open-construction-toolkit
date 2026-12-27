#!/usr/bin/env bash
set -euo pipefail
mkdir -p artifacts
if [[ -x .venv/browsers/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell ]]; then
  export PLAYWRIGHT_BROWSERS_PATH="$PWD/.venv/browsers"
fi
url=http://127.0.0.1:8765/
if ! curl -fs "$url" >/dev/null; then
  python -m http.server 8765 --bind 127.0.0.1 --directory docs >artifacts/server.log 2>&1 &
  server=$!
  trap 'kill "$server" || true' EXIT
fi
curl -fsS --retry 5 --retry-connrefused "$url" | cmp - docs/index.html
failed=0
for suite in v6_e2e accessibility visual; do
  if ! python "tests/browser/$suite.py" 2>&1 | tee "artifacts/$suite.log"; then
    failed=1
    if [[ ${GITHUB_ACTIONS:-} == true ]]; then
      # Expose diagnostics even when access to the Actions log store is restricted.
      details=$(tail -15 "artifacts/$suite.log" | tr '\n' ' ' | cut -c1-1200)
      echo "::error title=$suite::${details//%/%25}"
    fi
  fi
done
exit "$failed"
