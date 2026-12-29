#!/bin/sh
# Everything that must hold before a commit. The same script runs in CI.
set -eu
. "$(dirname "$0")/env.sh"

echo "== check"; blood check
# Exit code 1 on warnings; advice is printed but does not fail.
echo "== lint"; blood lint --format=compact
echo "== dead code"; blood lint --dead --entry lurkn.app.main --entry lurkn.app.preview.main >/dev/null
echo "== page scripts"; python3 -I scripts/check-pages.py
echo "== words"; python3 -I scripts/check-words.py
echo "== test"; blood test
echo "== build"; mkdir -p build; blood build lurkn.app.main -o build/lurkn --dev
echo "All gates passed."
