#!/bin/sh
# Puts wgpu-native and a Clang wrapper for it under ~/.local/wgpu-native (Linux x86_64).
# Blood's window library needs both; nothing outside that folder is touched.
set -eu
version=v29.0.1.1
sum=95a4d90c071005a98d03eab348beaa6b07e16eb00d1dcdb9f8348f75eb97ec5a
prefix="$HOME/.local/wgpu-native"

if [ ! -e "$prefix/lib/libwgpu_native.so" ]; then
    tmp=$(mktemp -d)
    trap 'rm -rf "$tmp"' EXIT
    curl -fsSL -o "$tmp/w.zip" \
        "https://github.com/gfx-rs/wgpu-native/releases/download/$version/wgpu-linux-x86_64-release.zip"
    echo "$sum  $tmp/w.zip" | sha256sum -c - >/dev/null
    unzip -q "$tmp/w.zip" -d "$tmp/x"
    mkdir -p "$prefix"
    cp -r "$tmp/x/include" "$tmp/x/lib" "$prefix/"
fi

# In a folder named bin: Blood lets a package read only system headers and those beside the
# compiler, which is <prefix>/include for a compiler in <prefix>/bin.
mkdir -p "$prefix/bin"
cat > "$prefix/bin/wgpu-clang" <<'W'
#!/bin/sh
# A bare version probe takes no link flags.
case "$*" in -v|--version|"-v "*) exec clang "$@";; esac
prefix="$HOME/.local/wgpu-native"
# -fno-vectorize: Clang 23.1 miscompiles some of Blood's loops when it vectorizes them.
# LURKN_RPATH: where a packaged program looks for the library, see scripts/package.sh.
exec clang -fno-vectorize -DUI_LINUX_HAS_WGPU=1 -I"$prefix/include" -L"$prefix/lib" -Wl,-rpath,"${LURKN_RPATH:-$prefix/lib}" "$@"
W
chmod +x "$prefix/bin/wgpu-clang"
echo "export BLOOD_CC=$prefix/bin/wgpu-clang"
