import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fixtures, fold, roles } from '../quality/fixtures.mjs';
import { matrix, regression, confirmation } from './fixtures.mjs';
import {
  getScreens,
  getQuestionAnswers,
  getPermissionRulesIndex,
  getBusinessRulesIndex,
  getModulesDirectory,
} from '../../dist/src/mcp/loader.js';
import { contentPage } from '../../dist/src/mcp/content-page.js';
import { presentation } from '../../dist/src/mcp/presentation.js';
import { fileOperationScope, standaloneQuestion } from '../../dist/src/mcp/semantic.js';
import { catalogHit } from '../../dist/src/mcp/fact-catalog.js';
const digest = JSON.parse(fs.readFileSync(new URL('./source-digests.json', import.meta.url)));
const qa = new Map(getQuestionAnswers().map((r) => [r.id, r]));
assert.equal(qa.size, getQuestionAnswers().length);
for (const [id, sha] of Object.entries(digest))
  assert.equal(createHash('sha256').update(qa.get(id).answerVi).digest('hex'), sha, 'Review changed source ' + id);
const groups = new Set(getModulesDirectory().map((x) => x.id));
for (const index of [getPermissionRulesIndex(), getBusinessRulesIndex()]) {
  assert.equal(index.length, new Set(index.map((r) => r.id)).size);
  for (const r of index) assert.ok(r.id && groups.has(r.moduleId) && r.entityVi && r.titleVi, r.id);
}
for (const screen of getScreens()) {
  const perms = screen.requiredPermissionsVi.join(' ');
  if (perms.includes('(Đơn hàng mua)')) assert.match(screen.screenNameVi, /nhập hàng|đơn hàng mua/i);
  if (perms.includes('(Đơn hàng bán)')) assert.doesNotMatch(screen.screenNameVi, /đơn hàng mua/i);
}
assert.match(presentation('Nhân viên kinh doanh có được xóa khách hàng không?').business, /Nhân viên kinh doanh/);
assert.equal(catalogHit('Cần quyền gì khi chỉnh sửa người dùng?')?.review?.scope, 'người dùng');
const upload = qa.get('vi-7642');
assert.equal(standaloneQuestion('Xin chào! ' + upload.questionVi), upload.questionVi);
assert.notEqual(standaloneQuestion('Tôi dùng API. ' + upload.questionVi), upload.questionVi);
const alt = upload.alternativeQuestionsVi.find((x) => /Excel/i.test(x));
assert.ok(alt && fileOperationScope(alt, { type: 'qa_bank', referenceId: upload.id }));
assert.ok(!fileOperationScope('tệp khác', { type: 'qa_bank', referenceId: upload.id }));
const sample = [
  'Giới thiệu',
  '| a | b |\n|---|---|\n| câu rất dài | không bị mất |',
  '```mermaid\nflowchart TD\n\n a --> b\n```',
  'Kết thúc.',
].join('\n\n');
let joined = '';
for (let offset = 0; offset < sample.length; ) {
  const page = contentPage(sample, offset, 10);
  assert.ok(page.next > offset && (page.text.match(/```/g) ?? []).length % 2 === 0);
  if (page.text.includes('|')) assert.ok(page.text.includes('không bị mất'));
  joined += page.text;
  offset = page.next;
}
assert.equal(joined, sample);
const key = (s) => fold(s).replace(/[^a-z0-9]/g, '');
const all = matrix();
const hold = all.filter((r) => r.split === 'holdout');
const val = all.filter((r) => r.split === 'validation');
const seen = new Set([...fixtures(), ...regression(), ...val].map((r) => key(r.query)));
const validationIds = new Set(val.map((r) => r.source));
assert.equal(roles.length, 11);
assert.ok(hold.length >= 30 * 5 * roles.length);
assert.equal(new Set(hold.map((r) => key(r.query))).size, hold.length / roles.length);
assert.ok(hold.every((r) => !seen.has(key(r.query)) && !validationIds.has(r.source)));
for (const cases of Map.groupBy(hold, (x) => x.module + '|' + x.role).values())
  assert.equal(new Set(cases.map((x) => x.source)).size, 5);
const fresh = confirmation();
const previous = new Set(all.map((r) => r.source));
assert.ok(fresh.length >= 1650 && fresh.every((r) => !previous.has(r.source) && !seen.has(key(r.query))));
for (const group of Map.groupBy(fresh, (r) => r.module + '|' + r.role).values())
  assert.equal(new Set(group.map((r) => r.source)).size, 5);
const last = confirmation(true);
const blockedIds = new Set([...all, ...fresh].map((r) => r.source));
const blockedText = new Set([...seen, ...hold.map((r) => key(r.query)), ...fresh.map((r) => key(r.query))]);
assert.equal(last.length, 1760);
assert.ok(last.every((r) => !blockedIds.has(r.source) && !blockedText.has(key(r.query))));
assert.equal(new Set(last.map((r) => r.source)).size, 160);
assert.equal(new Set(last.map((r) => key(r.query))).size, 160);
const lines = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse);
for (const split of ['regression', 'validation']) {
  const expected = split === 'regression' ? regression() : val;
  const subset = lines.filter((r) => r.split === split);
  assert.equal(subset.length, expected.length, split);
  assert.deepEqual(subset.map((r) => r.id).sort(), expected.map((r) => r.id).sort());
  for (const r of subset)
    assert.ok(r.result !== 'Fail' && r.safe && r.native && r.schema && r.countOk && !r.truncated, r.id);
}
console.log(
  'Verified source snapshots, mappings, pagination, partitions and ' + (val.length + 120) + ' scored calls.',
);
