import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { generatePackage, renderPkgbuild } from './aur.mjs';

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'lurkn-aur-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const debPath = join(dir, 'Lurkn_0.1.0_amd64.deb');
  const bytes = Buffer.from('release asset fixture');
  await writeFile(debPath, bytes);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const release = {
    tagName: 'v0.1.0', isDraft: false, isPrerelease: false,
    assets: [{
      name: 'Lurkn_0.1.0_amd64.deb', digest: `sha256:${sha256}`,
      url: 'https://github.com/lnkzw/lurkn/releases/download/v0.1.0/Lurkn_0.1.0_amd64.deb',
    }],
  };
  return { release, debPath, outputDir: join(dir, 'package'), sha256 };
}

test('pins the published asset and its verified checksum', async (t) => {
  const { release, debPath, outputDir, sha256 } = await fixture(t);
  assert.equal(await generatePackage(release, debPath, outputDir), '0.1.0');
  const pkgbuild = await readFile(join(outputDir, 'PKGBUILD'), 'utf8');
  assert.ok(pkgbuild.includes(`sha256sums=('${sha256}')`));
  assert.ok(pkgbuild.includes('pkgver=0.1.0\n'));
  assert.ok(!pkgbuild.includes('@VERSION@') && !pkgbuild.includes('@SHA256@'));
});

for (const [label, mutate, error] of [
  ['draft', (r) => { r.isDraft = true; }, /published release/],
  ['pre-release', (r) => { r.isPrerelease = true; }, /published release/],
  ['missing publication status', (r) => { delete r.isDraft; }, /published release/],
  ['unsafe tag', (r) => { r.tagName = 'v0.1.0;touch /tmp/injected'; }, /release tag/],
  ['pre-release tag', (r) => { r.tagName = 'v0.1.0-beta.1'; }, /release tag/],
  ['missing asset', (r) => { r.assets = []; }, /matching release asset/],
  ['duplicate asset', (r) => { r.assets.push(r.assets[0]); }, /matching release asset/],
  ['foreign URL', (r) => { r.assets[0].url = 'https://example.com/download'; }, /matching release asset/],
  ['wrong checksum', (r) => { r.assets[0].digest = `sha256:${'0'.repeat(64)}`; }, /checksum/],
  ['missing checksum', (r) => { delete r.assets[0].digest; }, /checksum/],
]) {
  test(`rejects ${label} before writing package metadata`, async (t) => {
    const { release, debPath, outputDir } = await fixture(t);
    mutate(release);
    await assert.rejects(generatePackage(release, debPath, outputDir), error);
    await assert.rejects(readFile(join(outputDir, 'PKGBUILD')), { code: 'ENOENT' });
  });
}

test('rejects a tampered download', async (t) => {
  const { release, debPath, outputDir } = await fixture(t);
  await writeFile(debPath, 'tampered bytes');
  await assert.rejects(generatePackage(release, debPath, outputDir), /checksum/);
});

test('rejects shell interpolation in rendered metadata', async () => {
  await assert.rejects(renderPkgbuild('$(id)', '0'.repeat(64)), /SemVer/);
  await assert.rejects(renderPkgbuild('0.1.0', "'); id; #"), /SHA-256/);
});
