#!/bin/sh
# Everything that must hold before a commit. The same script runs in CI.
set -eu
. "$(dirname "$0")/env.sh"
mkdir -p build

echo "== check"; blood check
# None of these needs another's result, so they run side by side. Each keeps its own log, which
# shows when it is done.
logs=$(mktemp -d); trap 'rm -rf "$logs"' EXIT
gate() { name=$1; shift; { "$@" >"$logs/$name" 2>&1 && echo ok || echo failed; } >"$logs/$name.end" & }
# Exit code 1 on warnings; advice is printed but does not fail.
gate lint blood lint --format=compact
gate dead blood lint --dead --entry lurkn.app.main --entry lurkn.app.preview.main
gate pages python3 -I scripts/check-pages.py
gate words python3 -I scripts/check-words.py
gate build blood build lurkn.app.main -o build/lurkn --dev
blood test && tests=ok || tests=failed
wait
bad=0; [ "$tests" = ok ] || bad=1
for name in lint dead pages words build; do
    end=$(cat "$logs/$name.end")
    echo "== $name: $end"
    if [ "$end" = ok ]; then grep -v advice "$logs/$name" | tail -3 || true; else grep -v advice "$logs/$name" || true; bad=1; fi
done
[ "$bad" = 0 ] || { echo "A gate failed."; exit 1; }
echo "All gates passed."
