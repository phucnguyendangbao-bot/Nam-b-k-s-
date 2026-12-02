import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dossierPhotoLibrary, dossierPhotos, sectionPhotos } from '../lib/dossier-photos.ts';
import { imagePathAllowed, permitsCommercialMedia } from '../lib/editorial-model.ts';

const root = new URL('../', import.meta.url);
async function jsonFiles(dir) {
  const out = [];
  for (const e of await readdir(new URL(dir, root), { withFileTypes: true })) {
    const rel = `${dir}${e.name}`;
    if (e.isDirectory()) out.push(...await jsonFiles(`${rel}/`));
    else if (e.name.endsWith('.json')) out.push(rel);
  }
  return out;
}
// Mọi tiêu đề mục có trong dữ liệu đã duyệt, theo mã hồ sơ.
const headings = new Map();
for (const f of [...await jsonFiles('data/'), 'lib/editorial-bundle.json', 'lib/research-seed.json']) {
  const j = JSON.parse(await readFile(new URL(f, root), 'utf8'));
  for (const a of j.articles ?? []) for (const s of a.sections ?? []) {
    if (!headings.has(a.id)) headings.set(a.id, new Set());
    headings.get(a.id).add(s.heading);
  }
}

test('dossier photos are local, licensed for reuse, attributed and match their bytes', async () => {
  for (const [key, p] of Object.entries(dossierPhotoLibrary)) {
    assert.ok(imagePathAllowed(p.url), `${key}: ${p.url}`);
    // CC BY / CC BY-SA theo cùng danh sách với ảnh tư liệu; CC0 trỏ về văn bản CC0; phạm vi công cộng trỏ về trang tệp nêu căn cứ.
    const ok = permitsCommercialMedia(p.license_name, p.license_url)
      || (p.license_name === 'CC0' && p.license_url === 'https://creativecommons.org/publicdomain/zero/1.0/')
      || (p.license_name === 'Public domain' && p.license_url === p.source_url);
    assert.ok(ok, `${key}: ${p.license_name} ${p.license_url}`);
    assert.ok(p.author && p.source_url.startsWith('https://commons.wikimedia.org/wiki/File:') && p.caption && p.alt && p.modifications, key);
    assert.ok(['tu-lieu', 'minh-hoa'].includes(p.kind), key);
    if (p.kind === 'minh-hoa') assert.match(p.caption, /minh họa|ở |chợ nổi|Lễ Vu Quy|lì xì/i, `${key}: minh họa phải nói rõ ảnh là gì, chụp ở đâu`);
    const bytes = await readFile(new URL(`public${p.url}`, root));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), p.sha256, key);
  }
});

test('each photo is used once, and every section it is pinned to exists', () => {
  const used = new Map();
  for (const [id, entry] of Object.entries(dossierPhotos)) {
    for (const k of [entry.cover, ...(entry.sections ?? []).map(s => s.photo)].filter(Boolean)) {
      assert.ok(dossierPhotoLibrary[k], `${id}: unknown photo ${k}`);
      assert.ok(!used.has(k), `${k} used by ${used.get(k)} and ${id}`); used.set(k, id);
    }
    const hs = [...(headings.get(id) ?? [])];
    for (const s of entry.sections ?? []) {
      assert.ok(hs.some(h => h.normalize('NFC').startsWith(s.after.normalize('NFC'))), `${id}: no section starts with "${s.after}"`);
    }
    assert.equal(sectionPhotos(id, hs).size, (entry.sections ?? []).length, `${id}: two photos pinned to one section`);
  }
  assert.ok(used.size >= Object.keys(dossierPhotoLibrary).length, 'every photo in the library is placed');
});
