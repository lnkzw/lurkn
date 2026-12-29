# Sourced by the other scripts.
PATH="$HOME/.blood/bin:$PATH"
: "${BLOOD_CC:=$HOME/.local/wgpu-native/bin/wgpu-clang}"
export PATH BLOOD_CC
[ -x "$BLOOD_CC" ] || { echo "No $BLOOD_CC. Run scripts/setup-wgpu.sh first." >&2; exit 1; }
cd "$(dirname "$0")/.."
