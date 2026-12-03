import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const read = async f => JSON.parse(await readFile(new URL(f, root), 'utf8'));
const release = await read('data/release/published-2026-12-03-chuyen-ke.json');
const approval = await read('data/release/publication-approval-2026-12-03-chuyen-ke.json');
const prior = await read('data/release/published-2026-11-05-deepening.json');
const earlier = await Promise.all(['published-2026-10-28', 'published-2026-11-01', 'published-2026-11-01-supplement', 'published-2026-11-02-enrichment', 'published-2026-11-04-festivals', 'published-2026-11-04-ca-dao'].map(f => read(`data/release/${f}.json`)));
const before = new Map(); for (const r of [...earlier, prior]) for (const a of r.articles) before.set(a.id, a);

test('release 2026-12-03 is locked by its approval and self-review is stated', () => {
  assert.equal(createHash('sha256').update(JSON.stringify(release)).digest('hex'), approval.release_payload_sha256);
  assert.equal(approval.authority, 'owner_delegation');
  assert.match(approval.authorization, /làm dày nội dung thêm bài/);
  assert.match(approval.authorization, /không phải phê duyệt học thuật/);
});

test('twelve new dossiers, each with 7-10 sourced sections and at least 4 sources', () => {
  const fresh = release.articles.filter(a => !before.has(a.id));
  assert.equal(fresh.length, 12);
  for (const a of fresh) {
    assert.ok(a.sections.length >= 7 && a.sections.length <= 10, a.id);
    assert.ok(new Set(a.claims.map(c => c.source_id)).size >= 4, a.id);
    assert.ok(a.sections.every(s => s.sourceIds.length > 0), a.id);
  }
});

test('eight deepened dossiers keep id, slug and approved images, and grow by 2+ sections and 2+ sources', () => {
  const deep = release.articles.filter(a => before.has(a.id));
  assert.equal(deep.length, 8);
  for (const a of deep) {
    const o = before.get(a.id);
    assert.equal(a.slug, o.slug, a.id);
    assert.deepEqual(a.media, o.media, a.id);
    assert.ok(a.sections.length >= o.sections.length + 2, `${a.id} sections`);
    assert.ok(new Set(a.claims.map(c => c.source_id)).size >= new Set(o.claims.map(c => c.source_id)).size + 2, `${a.id} sources`);
  }
});

test('reused source ids keep their name, URL and type, and say they were reused', () => {
  const old = new Map(); for (const r of [...earlier, prior]) for (const s of r.sources) old.set(s.id, s);
  for (const s of release.sources) if (old.has(s.id)) {
    const o = old.get(s.id);
    assert.deepEqual([s.name, s.url, s.source_type], [o.name, o.url, o.source_type], s.id);
    assert.match(s.source_version, /dùng lại trong đợt 03\/12\/2026/, s.id);
  }
});
