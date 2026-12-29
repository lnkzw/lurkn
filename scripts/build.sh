#!/bin/sh
# The optimised program, in build/lurkn.
set -eu
. "$(dirname "$0")/env.sh"
mkdir -p build
blood build lurkn.app.main -o build/lurkn --release
