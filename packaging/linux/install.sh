#!/bin/sh
# Installs Lurkn for your account, or takes it away again: ./install.sh [--remove]
set -eu
from=$(cd "$(dirname "$0")" && pwd)
prefix="${PREFIX:-$HOME/.local}"
id=io.github.lnkzw.lurkn

if [ "${1:-}" = "--remove" ]; then
    rm -f "$prefix/bin/lurkn" "$prefix/lib/lurkn/libwgpu_native.so" "$prefix/share/applications/$id.desktop" \
        "$prefix/share/icons/hicolor/128x128/apps/$id.png" "$prefix/share/icons/hicolor/256x256/apps/$id.png"
    rm -rf "$prefix/lib/lurkn/previous"
    rmdir "$prefix/lib/lurkn" 2>/dev/null || true
    echo "Removed. Settings and whispers are still in ~/.local/share/lurkn-blood."
    exit 0
fi

# The original Lurkn may be installed under the same name.
if [ -e "$prefix/bin/lurkn" ] && [ "${1:-}" != "--replace" ]; then
    echo "$prefix/bin/lurkn is there already. Run ./install.sh --replace to replace it." >&2
    exit 1
fi
# The version before stays, laid out so that it still starts: lib/lurkn/previous/bin/lurkn.
if [ -e "$prefix/bin/lurkn" ] && [ -e "$prefix/lib/lurkn/libwgpu_native.so" ]; then
    old="$prefix/lib/lurkn/previous"
    rm -rf "$old"
    mkdir -p "$old/bin" "$old/lib/lurkn"
    cp -L "$prefix/bin/lurkn" "$old/bin/lurkn"
    cp "$prefix/lib/lurkn/libwgpu_native.so" "$old/lib/lurkn/libwgpu_native.so"
fi
# Each file is put beside its place and moved there, so that no half of one is ever started.
install -Dm644 "$from/lib/lurkn/libwgpu_native.so" "$prefix/lib/lurkn/libwgpu_native.so.new"
mv -f "$prefix/lib/lurkn/libwgpu_native.so.new" "$prefix/lib/lurkn/libwgpu_native.so"
install -Dm755 "$from/bin/lurkn" "$prefix/bin/lurkn.new"
mv -f "$prefix/bin/lurkn.new" "$prefix/bin/lurkn"
for size in 128x128 256x256; do
    install -Dm644 "$from/share/icons/hicolor/$size/apps/$id.png" "$prefix/share/icons/hicolor/$size/apps/$id.png"
done
mkdir -p "$prefix/share/applications"
sed "s|^Exec=.*|Exec=\"$prefix/bin/lurkn\"|" "$from/share/applications/$id.desktop" >"$prefix/share/applications/$id.desktop"
echo "Installed to $prefix. Start Lurkn from your menu, or with $prefix/bin/lurkn."
