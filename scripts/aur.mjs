import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyReleaseAsset } from './release-asset.mjs';

const templateUrl = new URL('../packaging/aur/PKGBUILD.in', import.meta.url);
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export async function renderPkgbuild(version, sha256) {
  if (!versionPattern.test(version) || !/^[a-f0-9]{64}$/.test(sha256)) {
    throw new Error('Expected a plain SemVer version and a SHA-256 checksum.');
  }
  return (await readFile(templateUrl, 'utf8'))
    .replaceAll('@VERSION@', version)
    .replaceAll('@SHA256@', sha256);
}

// release.json is the output of `gh release view --json
// tagName,isDraft,isPrerelease,assets`; never infer a public release from a tag.
export async function generatePackage(release, debPath, outputDir) {
  const { version, sha256 } = await verifyReleaseAsset(release, debPath, 'amd64.deb');
  const pkgbuild = await renderPkgbuild(version, sha256);
  await mkdir(outputDir, { recursive: true });
  await writeFile(join(outputDir, 'PKGBUILD'), pkgbuild);
  return version;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [releasePath, debPath, outputDir, ...extra] = process.argv.slice(2);
    if (!releasePath || !debPath || !outputDir || extra.length) {
      throw new Error('Usage: node scripts/aur.mjs release.json Lurkn_VERSION_amd64.deb OUTPUT_DIR');
    }
    const release = JSON.parse(await readFile(releasePath, 'utf8'));
    const version = await generatePackage(release, debPath, outputDir);
    console.log(`Prepared lurkn-bin ${version} in ${outputDir}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
