#!/bin/sh
# Starts the packaged program on a bare Ubuntu 24.04, with a pretended screen: scripts/try-package.sh FILE
set -eu
file=$(readlink -f "${1:?usage: scripts/try-package.sh FILE.tar.gz}")
docker run --rm -v "$file:/p.tar.gz:ro" ubuntu:24.04 sh -euc '
    apt-get update -qq
    apt-get install -y -qq --no-install-recommends libwayland-client0 libxkbcommon0 libxcb1 libxcb-randr0 \
        libharfbuzz0b libfontconfig1 libfreetype6 libvulkan1 mesa-vulkan-drivers xvfb \
        fontconfig fonts-noto-core fonts-noto-color-emoji >/dev/null 2>&1
    mkdir /t; tar -C /t -xzf /p.tar.gz; cd /t/*
    ./install.sh
    if ldd ~/.local/bin/lurkn | grep "not found"; then exit 1; fi
    mkdir -p ~/.local/share/lurkn-blood
    echo "{\"imported\":true,\"agents\":\"read\"}" >~/.local/share/lurkn-blood/settings.json
    Xvfb :9 -screen 0 1280x800x24 >/dev/null 2>&1 & sleep 1
    DISPLAY=:9 ~/.local/bin/lurkn & lurkn=$!; sleep 5
    ~/.local/bin/lurkn ctl status
    # Made once the emoji font was found and read.
    test -s ~/.local/share/lurkn-blood/field.ttf
    kill $lurkn; ./install.sh --remove'
echo "The package starts."
