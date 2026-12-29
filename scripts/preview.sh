#!/bin/sh
# Draws every view with made-up data into build/preview/*.png. Needs a GPU driver, no account.
set -eu
. "$(dirname "$0")/env.sh"
mkdir -p build/preview
blood build lurkn.app.preview.main -o build/lurkn-preview --dev
build/lurkn-preview build/preview
