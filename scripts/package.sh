#!/bin/sh
# Builds what a release offers, in build/dist: scripts/package.sh 0.2.0-alpha.1
set -eu
version="${1:?usage: scripts/package.sh VERSION}"
. "$(dirname "$0")/env.sh"
case "$version" in *[!0-9A-Za-z.-]*) echo "Not a version: $version" >&2; exit 1;; esac

name="lurkn-$version-linux-x86_64"
dist=build/dist
out="$dist/$name"
rm -rf "$out"
mkdir -p "$out/bin" "$out/lib/lurkn" "$out/blood"

# The library lies beside the program wherever both are put.
LURKN_RPATH='$ORIGIN/../lib/lurkn' blood build lurkn.app.main -o "$out/bin/lurkn" --release
strip "$out/bin/lurkn"
says=$(LD_LIBRARY_PATH="$HOME/.local/wgpu-native/lib" "$out/bin/lurkn" --version)
[ "$says" = "lurkn $version" ] || { echo "The program says \"$says\": set VERSION in packages/core/update.blood." >&2; exit 1; }
cp "$HOME/.local/wgpu-native/lib/libwgpu_native.so" "$out/lib/lurkn/"
strip --strip-unneeded "$out/lib/lurkn/libwgpu_native.so"

id=io.github.lnkzw.lurkn
install -Dm644 "packaging/linux/$id.desktop" "$out/share/applications/$id.desktop"
for size in 128x128 256x256; do
    install -Dm644 "packaging/linux/$size.png" "$out/share/icons/hicolor/$size/apps/$id.png"
done
install -m755 packaging/linux/install.sh "$out/install.sh"
cp LICENSE packaging/THIRD_PARTY.md "$out/"
cp "$HOME/.blood/default/LICENSE" "$HOME/.blood/default/THIRD-PARTY-NOTICES.md" "$out/blood/"

# A home folder in the program would find the library here and nowhere else.
if readelf -d "$out/bin/lurkn" | grep -E 'R(UN)?PATH' | grep -v 'ORIGIN'; then
    echo "The program looks for its library in the wrong place." >&2; exit 1
fi
newest=$(objdump -T "$out/bin/lurkn" "$out/lib/lurkn/libwgpu_native.so" | grep -o 'GLIBC_[0-9.]*' | sort -Vu | tail -1)
if [ "$(printf '%s\nGLIBC_2.39\n' "$newest" | sort -V | tail -1)" != GLIBC_2.39 ]; then
    echo "Needs $newest; Ubuntu 24.04 has 2.39." >&2; exit 1
fi

tar -C "$dist" --owner=0 --group=0 -czf "$dist/$name.tar.gz" "$name"
(cd "$dist" && sha256sum "$name.tar.gz" >SHA256SUMS)
sum=$(cut -d' ' -f1 "$dist/SHA256SUMS")
sed -e "s/@VERSION@/$version/" -e "s/@SHA256@/$sum/" packaging/aur/PKGBUILD.in >"$dist/PKGBUILD"
ls -lh "$dist"
