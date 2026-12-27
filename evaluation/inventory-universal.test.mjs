import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const file = path.resolve('evaluation/inventory-universal.mjs');
const api = fs.existsSync(file) ? await import(pathToFileURL(file)) : {};
const dataset = () => ({
  manifest: { version: '1.0.0', generatedAt: '2026-01-01' },
  modules: [
    { id: 'a', nameVi: 'Kho', subFeaturesVi: ['Phiếu', 'PHIẾU'] },
    { id: 'b', nameVi: 'Quỹ', subFeaturesVi: ['Phiếu'] },
  ],
  rules: [
    { id: 'r1', moduleId: 'a', entityVi: 'Phiếu', category: 'validation', rulesVi: ['Tên bắt buộc'] },
    {
      id: 'r2',
      moduleId: 'a',
      entityVi: 'Hàng',
      category: 'calculation',
      formulaVi: ['Tổng bằng số lượng nhân giá'],
    },
  ],
  permissions: [
    { id: 'p1', moduleId: 'b', entityVi: 'Phiếu', actionVi: 'Tạo', requiredSystemPermissionsVi: ['Tạo phiếu'] },
  ],
  qa: [
    { id: 'vi-123', moduleNameVi: 'Kho', questionVi: 'Phiếu cần điều kiện gì?', answerVi: 'Phải được duyệt.' },
  ],
});
const build = (...args) => {
  assert.ok(api.buildInventory, 'Expected an inventory builder');
  return api.buildInventory(...args);
};

test('counts scoped features once, retains additional entities and all 35 checks without leaking across modules', () => {
  const data = build(dataset());
  assert.equal(data.counts.catalogFeatures, 2);
  assert.equal(data.counts.features, 3);
  assert.equal(data.counts.extras, 1);
  assert.equal(data.dimensions.length, 35);
  assert.equal(data.summary.denominator, 105);
  const [stock, cash] = ['a', 'b'].map((id) => data.features.find((f) => f.moduleId === id && f.catalog));
  assert.equal(stock.cells.validation, 'VERIFIED_PARTIAL');
  assert.equal(stock.cells.required, 'VERIFIED_PARTIAL');
  assert.equal(cash.cells.validation, 'MISSING');
  assert.equal(cash.cells.creation, 'MISSING', 'permission to create is not a creation flow');
  assert.deepEqual(stock.refs.qa, ['vi-123']);
  assert.equal(cash.refs.qa, undefined);
  assert.equal(data.summary.VERIFIED_COMPLETE, 0);
});

test('excludes only explicit N/A from coverage and rejects unrecognized statuses', () => {
  assert.ok(api.summarize);
  const report = api.summarize(['NOT_APPLICABLE', 'MISSING', 'STALE', 'VERIFIED_PARTIAL', 'VERIFIED_COMPLETE']);
  assert.equal(report.denominator, 4);
  assert.equal(report.VERIFIED_COMPLETE, 1);
  assert.equal(api.summarize(['NOT_APPLICABLE']).denominator, 0);
  assert.throws(() => api.summarize(['OK']));
});

test('readiness needs measured evidence on the same feature, and skipped rows do not count', () => {
  const attempts = [
    {
      id: 'qa',
      module: 'Kho',
      feature: 'Phiếu',
      role: 'QA_TESTER',
      source: 'r1',
      sourceIds: ['r1'],
      reference: true,
      kind: 'test_cases',
      result: 'Pass',
    },
    {
      id: 'uat',
      module: 'Kho',
      feature: 'Phiếu',
      role: 'IMPLEMENTATION_CONSULTANT',
      source: 'r1',
      sourceIds: ['r1'],
      reference: true,
      kind: 'uat',
      result: 'SKIPPED',
    },
    {
      id: 'dev',
      module: 'Kho',
      feature: 'Phiếu',
      role: 'DEVELOPER',
      source: 'p1',
      sourceIds: ['p1'],
      reference: true,
      result: 'Pass',
    },
  ];
  const data = build(dataset(), { attempts });
  assert.equal(data.audiences.length, 11);
  assert.equal(data.audiences.find((r) => r.role === 'QA_TESTER').features, 1);
  assert.equal(data.audiences.find((r) => r.role === 'DEVELOPER').features, 0);
  assert.equal(data.features.find((f) => f.moduleId === 'a' && f.catalog).cells.uat, 'NOT_VERIFIED');
  assert.equal(data.features.find((f) => f.moduleId === 'b').cells.audience, 'NOT_VERIFIED');
  assert.equal(data.measurements.passed, 1);
});

test('source drift flags the right module for review without copying code, private identifiers or paths', () => {
  assert.ok(api.classifySource);
  const signal = api.classifySource(
    'src/components/Stock/PrivateExample/Form.tsx',
    'const secretNeverExport = "hidden"; featureFlag; validate(); permission; axios; status_id;',
  );
  for (const kind of ['screen', 'validation', 'permission', 'api', 'status', 'flag'])
    assert.ok(signal.kinds.includes(kind), kind);
  assert.doesNotMatch(JSON.stringify(signal), /PrivateExample|Form.tsx|secretNeverExport|hidden/);
  const data = build(dataset(), {
    sources: { fe: { status: 'STALE', affected: { a: ['screen', 'validation'] } } },
  });
  const stock = data.features.find((f) => f.moduleId === 'a' && f.catalog);
  assert.equal(stock.cells.version, 'STALE');
  assert.deepEqual(stock.rerun.roles.length, 11);
  assert.ok(stock.rerun.facts.includes('r1'));
  assert.ok(stock.rerun.documents.includes('vi-123'));
  assert.equal(data.features.find((f) => f.moduleId === 'b').cells.version, 'NOT_VERIFIED');
  assert.equal(
    api.scanSource('fe', '/nonexistent/inventory-universal', '0'.repeat(40), []).status,
    'NOT_VERIFIED',
  );
});

test('change tracking catches edited facts at unchanged IDs, removals and newly discovered features', () => {
  const before = build(dataset());
  const after = dataset();
  after.rules[0].rulesVi = ['Mã bắt buộc'];
  after.rules.pop();
  after.modules[1].subFeaturesVi.push('Phiếu chi');
  const delta = api.compareSnapshots(before, build(after));
  assert.equal(delta.modified.length, 1);
  assert.equal(delta.added.length, 1);
  assert.equal(delta.removed.length, 1);
  assert.deepEqual(delta.modified[0].facts, ['r1']);
  assert.deepEqual(delta.removed[0].facts, ['r2']);
  assert.equal(delta.modified[0].roles.length, 11);
});

test('a changed answer invalidates document reviews even when the title stays the same', () => {
  const after = dataset();
  after.qa[0].answerVi = 'Thay đổi';
  const delta = api.compareSnapshots(build(dataset()), build(after));
  assert.deepEqual(delta.modified[0].documents, ['vi-123']);
  assert.equal(delta.modified[0].moduleId, 'a');
});

test('restore stages a separate knowledge snapshot, refuses existing targets and unsafe revisions', (t) => {
  assert.ok(api.stageVersion);
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-inventory-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const out = path.join(temp, 'candidate');
  assert.throws(() => api.stageVersion('--all', out));
  assert.throws(() => api.stageVersion('HEAD', temp));
  api.stageVersion('HEAD', out);
  assert.ok(fs.existsSync(path.join(out, 'knowledge/vi/manifest.json')));
  assert.deepEqual(fs.readdirSync(out), ['knowledge']);
  assert.throws(() => api.stageVersion('HEAD', out));
});

test('reports keep conflicting permissions distinct and do not hide absent evidence behind N/A', (t) => {
  const input = dataset();
  input.permissions.push({ ...input.permissions[0], id: 'p2', requiredSystemPermissionsVi: ['Khác'] });
  input.modules[1].subFeaturesVi.push('Chưa gắn');
  const data = build(input);
  assert.equal(data.summary.CONFLICTING, 1);
  assert.equal(data.summary.NOT_APPLICABLE, 0);
  assert.equal(data.features.find((f) => f.feature === 'Chưa gắn').cells.evidence, 'MISSING');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coverage-output-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  assert.ok(api.writeReports);
  api.writeReports(data, dir);
  const report = (name) => fs.readFileSync(path.join(dir, name), 'utf8');
  const json = JSON.parse(report('coverage-universal.json'));
  assert.equal(json.features.length, 4);
  assert.equal(json.modules[0].dimensions.length, 35);
  for (const name of [
    'FEATURE_COVERAGE_MATRIX',
    'MODULE_COVERAGE_MATRIX',
    'EVIDENCE_COVERAGE',
    'KNOWLEDGE_GAPS',
  ]) {
    assert.ok(report(name + '.md').length > 100);
    assert.doesNotMatch(
      report(name + '.md'),
      /Phải được duyệt|Tổng bằng số lượng nhân giá|\bNaN\b|\bundefined\b/,
    );
  }
});

test('source additions and removals are included even without measurements', () => {
  const data = dataset();
  const before = build(data);
  data.qa.push({ id: 'vi-11', moduleNameVi: 'Chưa có', questionVi: 'Chưa gắn', answerVi: 'Nội dung mới' });
  const after = build(data);
  const delta = api.compareSnapshots(before, after);
  assert.deepEqual(delta.records.qa.added, ['vi-11']);
  assert.equal(delta.knowledgeChanged, true);
  assert.equal(after.measurements.passed, 0);
  assert.ok(after.audiences.every((a) => a.features === 0));
});

test('a system-wide permission label cannot steal the business lifecycle or related documentation', () => {
  const input = dataset();
  input.modules.push({ id: 'c', nameVi: 'Quản lý Công việc', subFeaturesVi: ['Công việc'] });
  input.modules.push({ id: 'd', nameVi: 'Quyền truy cập & thao tác theo phân hệ', subFeaturesVi: [] });
  input.permissions.push({ id: 'p3', moduleId: 'd', entityVi: 'Công việc', actionVi: 'Đọc' });
  input.lifecycles = [
    { id: 'lc', moduleNameVi: 'Công việc', entityNameVi: 'Công việc', transitionsVi: ['Nhận việc'] },
  ];
  input.qa.push({
    id: 'vi-42',
    moduleNameVi: 'Công việc và dự án',
    questionVi: 'Tạo công việc thế nào?',
    answerVi: 'Tạo theo biểu mẫu',
  });
  const data = build(input);
  const task = data.features.find((f) => f.moduleId === 'c');
  const perms = data.features.find((f) => f.moduleId === 'd');
  assert.deepEqual(task.refs.qa, ['vi-42']);
  assert.deepEqual(task.refs.lifecycle, ['lc']);
  assert.equal(perms.refs.qa, undefined);
  assert.equal(perms.refs.lifecycle, undefined);
});
