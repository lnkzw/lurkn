import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { generateManifest, renderManifest, verifyScoopExecutable } from './scoop.mjs';

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'lurkn-scoop-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const installerPath = join(dir, 'Lurkn_0.1.2_x64-setup.exe');
  const executablePath = join(dir, 'lurkn.exe');
  const bytes = Buffer.from('NSIS asset fixture');
  await writeFile(installerPath, bytes);
  await writeFile(executablePath, 'MZ executable fixture: lurkn-package-manager');
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const release = {
    tagName: 'v0.1.2', isDraft: false, isPrerelease: false,
    assets: [{
      name: 'Lurkn_0.1.2_x64-setup.exe', digest: `sha256:${sha256}`,
      url: 'https://github.com/lnkzw/lurkn/releases/download/v0.1.2/Lurkn_0.1.2_x64-setup.exe',
    }],
  };
  return { release, installerPath, executablePath, outputDir: join(dir, 'bucket'), sha256 };
}

test('generates a pinned extraction manifest with a Scoop-owned update path', async (t) => {
  const f = await fixture(t);
  assert.equal(await generateManifest(f.release, f.installerPath, f.executablePath, f.outputDir), '0.1.2');
  const manifest = JSON.parse(await readFile(join(f.outputDir, 'lurkn.json'), 'utf8'));
  assert.equal(manifest.architecture['64bit'].hash, f.sha256);
  assert.ok(manifest.architecture['64bit'].url.endsWith('Lurkn_0.1.2_x64-setup.exe#/dl.7z'));
  assert.equal(manifest.installer, undefined);
  assert.equal(manifest.uninstaller, undefined);
  assert.equal(manifest.persist, undefined); // User data already lives outside the app directory.
  assert.deepEqual(manifest.shortcuts, [['lurkn.exe', 'Lurkn']]);
  assert.ok(manifest.post_install.join('\n').includes('lurkn-package-manager'));
  assert.ok(manifest.autoupdate.architecture['64bit'].url.includes('v$version/Lurkn_$version'));
});

for (const [label, mutate, expected] of [
  ['draft', (r) => { r.isDraft = true; }, /published release/],
  ['pre-release', (r) => { r.isPrerelease = true; }, /published release/],
  ['foreign asset', (r) => { r.assets[0].url = 'https://example.com/setup.exe'; }, /matching release asset/],
  ['checksum mismatch', (r) => { r.assets[0].digest = `sha256:${'0'.repeat(64)}`; }, /checksum/],
]) {
  test(`rejects ${label} before writing a manifest`, async (t) => {
    const f = await fixture(t);
    mutate(f.release);
    await assert.rejects(generateManifest(f.release, f.installerPath, f.executablePath, f.outputDir), expected);
    await assert.rejects(readFile(join(f.outputDir, 'lurkn.json')), { code: 'ENOENT' });
  });
}

test('rejects an older build that would launch the NSIS updater outside Scoop', async (t) => {
  const f = await fixture(t);
  await writeFile(f.executablePath, 'MZ old executable');
  await assert.rejects(verifyScoopExecutable(f.executablePath), /predates package-manager detection/);
  await assert.rejects(generateManifest(f.release, f.installerPath, f.executablePath, f.outputDir), /predates/);
  await assert.rejects(readFile(join(f.outputDir, 'lurkn.json')), { code: 'ENOENT' });
});

test('rejects invalid render metadata', async () => {
  await assert.rejects(renderManifest('0.1.2-beta.1', '0'.repeat(64)), /SemVer/);
  await assert.rejects(renderManifest('0.1.2', 'SKIP'), /SHA-256/);
});
