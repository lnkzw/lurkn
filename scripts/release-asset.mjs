import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

// Metadata comes from `gh release view --json tagName,isDraft,isPrerelease,assets`.
export async function verifyReleaseAsset(release, assetPath, suffix) {
  if (release.isDraft !== false || release.isPrerelease !== false) {
    throw new Error('Packaging requires a published release, not a draft or pre-release.');
  }
  const version = release.tagName?.replace(/^v/, '');
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)
      || release.tagName !== `v${version}`) {
    throw new Error('Expected a release tag like v0.1.0.');
  }
  const name = `Lurkn_${version}_${suffix}`;
  const assets = release.assets?.filter((asset) => asset.name === name) ?? [];
  const url = `https://github.com/lnkzw/lurkn/releases/download/v${version}/${name}`;
  if (assets.length !== 1 || assets[0].url !== url || basename(assetPath) !== name) {
    throw new Error('Release must contain the matching release asset from lnkzw/lurkn.');
  }
  const sha256 = createHash('sha256').update(await readFile(assetPath)).digest('hex');
  if (assets[0].digest !== `sha256:${sha256}`) {
    throw new Error('Downloaded release file does not match the GitHub asset checksum.');
  }
  return { version, sha256 };
}
