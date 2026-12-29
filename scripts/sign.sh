#!/bin/sh
# Signs a built package, so that installed programs take it as an update: scripts/sign.sh 0.2.0-alpha.1
# Writes UPDATE and UPDATE.sig beside it; both belong into the release. The key stays on the
# computer of whoever releases, never in this repository or in CI. Losing it means that no
# installed program can be updated again; whoever else has it can sign for all of them.
set -eu
version="${1:?usage: scripts/sign.sh VERSION}"
key="${LURKN_UPDATE_KEY:-$HOME/.config/lurkn-release/update-key.pem}"
cd "$(dirname "$0")/.."
file="build/dist/lurkn-$version-linux-x86_64.tar.gz"
[ -r "$key" ] || { echo "No key at $key." >&2; exit 1; }

# The program has to know this key, or it would refuse its own updates.
public=$(openssl pkey -in "$key" -pubout -outform DER | tail -c 32 | od -An -v -tx1 | tr -d ' \n')
known=$(sed -n '/UPDATE_KEY/,/^]/p' packages/core/update.blood | grep -o '0x[0-9a-f][0-9a-f]' | sed 's/0x//' | tr -d '\n')
[ "$public" = "$known" ] || { echo "packages/core/update.blood names another key." >&2; exit 1; }

sum=$(sha256sum "$file" | cut -d' ' -f1)
printf 'lurkn-update 1\nversion %s\nlinux-x86_64 %s %s\n' "$version" "$sum" "$(stat -c %s "$file")" >build/dist/UPDATE
openssl pkeyutl -sign -rawin -inkey "$key" -in build/dist/UPDATE | od -An -v -tx1 | tr -d ' \n' >build/dist/UPDATE.sig
cat build/dist/UPDATE
