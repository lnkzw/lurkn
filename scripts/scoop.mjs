import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyReleaseAsset } from './release-asset.mjs';

const templateUrl = new URL('../packaging/scoop/lurkn.json.in', import.meta.url);

export async function renderManifest(version, sha256) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)
      || !/^[a-f0-9]{64}$/.test(sha256)) {
    throw new Error('Expected a plain SemVer version and a SHA-256 checksum.');
  }
  return (await readFile(templateUrl, 'utf8'))
    .replaceAll('@VERSION@', version)
    .replaceAll('@SHA256@', sha256);
}

// NSIS archives contain the executable plus installer helpers. Scoop only
// extracts them, so it must never offer an installer-based in-app update.
export async function verifyScoopExecutable(executablePath) {
  const executable = await readFile(executablePath);
  if (!executable.includes(Buffer.from('lurkn-package-manager'))) {
    throw new Error('This Lurkn build predates package-manager detection; release a new build before publishing Scoop.');
  }
}

export async function generateManifest(release, installerPath, executablePath, outputDir) {
  const { version, sha256 } = await verifyReleaseAsset(release, installerPath, 'x64-setup.exe');
  await verifyScoopExecutable(executablePath);
  const manifest = await renderManifest(version, sha256);
  await mkdir(outputDir, { recursive: true });
  await writeFile(join(outputDir, 'lurkn.json'), manifest);
  return version;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [releasePath, installerPath, executablePath, outputDir, ...extra] = process.argv.slice(2);
    if (!releasePath || !installerPath || !executablePath || !outputDir || extra.length) {
      throw new Error('Usage: node scripts/scoop.mjs release.json SETUP.exe EXTRACTED_lurkn.exe OUTPUT_DIR');
    }
    const release = JSON.parse(await readFile(releasePath, 'utf8'));
    const version = await generateManifest(release, installerPath, executablePath, outputDir);
    console.log(`Prepared Scoop manifest ${version} in ${outputDir}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
