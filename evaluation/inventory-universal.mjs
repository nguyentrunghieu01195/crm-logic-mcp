// Offline audit only. CRM text and file names are ephemeral. Only public KB
// identifiers, aggregate source signals and review decisions leave this process.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { roles } from '../tests/quality/fixtures.mjs';

const roleIds = roles.map(([id]) => id);
const dimensions = {
  description: 'Mô tả',
  purpose: 'Mục đích',
  users: 'Người dùng',
  menu: 'Đường dẫn menu',
  screen: 'Màn hình',
  input: 'Trường nhập',
  defaults: 'Mặc định',
  required: 'Bắt buộc',
  validation: 'Kiểm tra dữ liệu',
  permissions: 'Quyền',
  scope: 'Phạm vi dữ liệu',
  settings: 'Cấu hình',
  preconditions: 'Điều kiện trước',
  creation: 'Luồng tạo',
  update: 'Luồng sửa',
  deletion: 'Luồng xóa',
  cancellation: 'Luồng hủy',
  restore: 'Khôi phục',
  transitions: 'Chuyển trạng thái',
  exceptions: 'Ngoại lệ',
  calculations: 'Tính toán',
  sources: 'Nguồn dữ liệu',
  effects: 'Tác động',
  dependencies: 'Liên phân hệ',
  integrations: 'Tích hợp',
  automation: 'Tự động hóa',
  troubleshooting: 'Xử lý lỗi',
  limits: 'Giới hạn',
  versions: 'Khác biệt phiên bản',
  platforms: 'Khác biệt nền tảng',
  evidence: 'Bằng chứng',
  testability: 'Khả năng kiểm thử',
  uat: 'Nghiệm thu',
  audience: 'Độ phủ vai trò',
  version: 'Phiên bản xác minh',
};
const statuses = {
  VERIFIED_COMPLETE: 'V',
  VERIFIED_PARTIAL: 'P',
  MISSING: '–',
  CONFLICTING: 'C',
  STALE: 'S',
  NOT_APPLICABLE: 'N/A',
  ACCESS_RESTRICTED: 'R',
  NOT_VERIFIED: '?',
};
const partial = 'VERIFIED_PARTIAL';
const norm = (s) =>
  (s ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
const contains = (value, phrase) => (' ' + value + ' ').includes(' ' + phrase + ' ');
const uniq = (a) => [...new Set(a)];
const digest = (r) => createHash('sha256').update(JSON.stringify(r)).digest('hex');
const increment = (o, k) => (o[k] = (o[k] ?? 0) + 1);
const has = (a) => (Array.isArray(a) ? a.some(Boolean) : !!a);
const docs = ['qa', 'playbook', 'document'];
const factTypes = [
  'rule',
  'permission',
  'lifecycle',
  'flow',
  'setting',
  'automation',
  'impact',
  'screen',
  'fields',
  'trouble',
];
const key = (m, f) => m + '|' + norm(f);
const group = (rows, fn) => {
  const result = new Map();
  for (const row of rows) {
    const k = fn(row);
    if (!result.has(k)) result.set(k, []);
    result.get(k).push(row);
  }
  return result;
};

export function summarize(states) {
  const summary = Object.fromEntries(Object.keys(statuses).map((k) => [k, 0]));
  for (const state of states) {
    if (!Object.hasOwn(statuses, state)) throw Error('Unknown coverage status');
    summary[state]++;
  }
  return { ...summary, denominator: states.length - summary.NOT_APPLICABLE };
}

function loadSnapshot(kb) {
  const modules = kb.getModulesDirectory();
  const data = {
    manifest: kb.getManifest(),
    modules,
    rules: modules.flatMap((m) => kb.getBusinessRulesByModule(m.id)),
    permissions: modules.flatMap((m) => kb.getPermissionRulesByModule(m.id)),
    qa: kb.getQuestionAnswers(),
    playbooks: kb.getPlaybookSections(),
    documents: kb.getDocsIndex().map((d) => ({ ...d, content: kb.getDocContent(d.id)?.content })),
    screens: kb.getScreens(),
    fields: kb.getDataFieldGroups(),
    settings: kb.getSystemSettings(),
    lifecycles: kb.getLifecycles(),
    automations: kb.getAutomations(),
    impacts: kb.getBusinessGraph().flows,
    flows: kb.getCreationFlows(),
    errors: kb.getTroubleshooting(),
    statuses: kb.getStatuses(),
    annotations: kb.getQaAnswerEvidenceRows(),
    relations: kb.getEvidenceRelations(),
    discoverable: kb.getDiscoverableDocs().length,
  };
  const issues = [];
  for (const [name, index] of [
    ['rules', kb.getBusinessRulesIndex()],
    ['permissions', kb.getPermissionRulesIndex()],
  ]) {
    const byId = new Map(index.map((r) => [r.id, r]));
    const match = data[name].every(
      (r) => byId.get(r.id)?.moduleId === r.moduleId && byId.get(r.id)?.entityVi === r.entityVi,
    );
    if (
      !match ||
      byId.size !== index.length ||
      byId.size !== data[name].length ||
      new Set(data[name].map((r) => r.id)).size !== byId.size
    )
      issues.push('INDEX_MISMATCH_' + name);
  }
  const qaIds = new Set(data.qa.map((r) => r.id));
  if (kb.getQaAnswerEvidence().length !== data.annotations.length) issues.push('STALE_ANNOTATIONS');
  if (data.relations.some((r) => r.qaIds.some((id) => !qaIds.has(id)))) issues.push('BROKEN_QA_REFERENCE');
  if (data.documents.some((d) => !d.content)) issues.push('MISSING_DOCUMENT');
  return { ...data, issues };
}

function featureCatalog(data) {
  const result = new Map();
  const modules = new Map(data.modules.map((m) => [m.id, m]));
  function add(moduleId, feature, catalog) {
    const id = key(moduleId, feature);
    if (!modules.has(moduleId) || !norm(feature)) throw Error('Invalid module or feature');
    if (!result.has(id)) result.set(id, { moduleId, feature, catalog });
  }
  for (const m of data.modules) for (const f of m.subFeaturesVi) add(m.id, f, true);
  for (const r of [...data.rules, ...data.permissions]) add(r.moduleId, r.entityVi, false);
  return [...result.values()];
}

function evidenceIndex(data, catalog) {
  const index = new Map(catalog.map((f) => [key(f.moduleId, f.feature), {}]));
  const add = (id, type, r) => (index.get(id)[type] ??= []).push(r);
  for (const [type, rows] of [
    ['rule', data.rules],
    ['permission', data.permissions],
  ])
    for (const r of rows) add(key(r.moduleId, r.entityVi), type, r);
  const byName = group(catalog, (f) => norm(f.feature));
  const byModule = new Map(data.modules.map((m) => [m.id, norm(m.nameVi)]));
  // A short feature label in another module's text is not an evidence link.
  // A noncanonical module caption must name the same, unambiguous feature.
  const sources = [
    ['qa', data.qa, (r) => r.questionVi],
    ['playbook', data.playbooks, (r) => r.headingVi],
    ['document', data.documents, (r) => r.titleVi],
    ['lifecycle', data.lifecycles, (r) => r.entityNameVi],
    ['flow', data.flows, (r) => r.entityNameVi],
    ['screen', data.screens, (r) => [r.screenNameVi, ...r.requiredPermissionsVi].join(' ')],
    ['fields', data.fields, (r) => r.titleVi],
    ['setting', data.settings, (r) => [r.settingNameVi, ...r.relatedFeaturesVi].join(' ')],
    ['automation', data.automations, (r) => r.triggerEventVi],
    ['trouble', data.errors, (r) => r.errorMessageVi + ' ' + r.causeVi],
    ['impact', data.impacts, (r) => r.sourceEntityVi + ' ' + r.aliasesVi.join(' ')],
  ];
  for (const [type, rows, caption] of sources) {
    for (const r of rows ?? []) {
      const module = norm(
        r.moduleNameVi ?? r.featureGroupVi ?? r.moduleVi ?? r.playbookTitleVi ?? r.categoryVi,
      );
      const title = norm(caption(r));
      for (const [label, candidates] of byName) {
        const direct = ['lifecycle', 'flow', 'fields'].includes(type);
        if (!(direct && module === label) && !contains(title, label)) continue;
        const exact = candidates.filter((f) => module === byModule.get(f.moduleId));
        if (exact.length) {
          for (const f of exact) add(key(f.moduleId, f.feature), type, r);
          continue;
        }
        const business = candidates.filter(
          (f) => !byModule.get(f.moduleId).startsWith('quyền truy cập thao tác theo phân hệ'),
        );
        const primary = business.filter((f) => contains(byModule.get(f.moduleId), label));
        const resolved = business.length === 1 ? business : primary;
        if (
          resolved.length === 1 &&
          (contains(module, label) || title === label || (type === 'document' && label.split(' ').length >= 3))
        ) {
          add(key(resolved[0].moduleId, label), type, r);
        }
      }
    }
  }
  return index;
}

function featureCells(records, attempts, conflicts, drift) {
  const {
    rule = [],
    permission = [],
    flow = [],
    lifecycle = [],
    setting = [],
    fields = [],
    automation = [],
    impact = [],
    trouble = [],
  } = records;
  const cells = Object.fromEntries(Object.keys(dimensions).map((k) => [k, 'MISSING']));
  const mark = (k, value) => {
    if (value) cells[k] = partial;
  };
  const recordsAll = Object.values(records).flat();
  const conditions = permission.filter((r) =>
    ['mustSatisfyAllVi', 'satisfyAnyOfVi', 'stateConditionsVi'].some((k) => has(r[k])),
  );
  const descriptions = recordsAll.filter((r) => r.descriptionVi || r.answerVi || r.contentVi || r.summaryVi);
  const text = descriptions.map((r) => r.answerVi ?? r.contentVi ?? r.descriptionVi ?? r.summaryVi).join(' ');
  const validations = rule.filter((r) => r.category === 'validation' && has(r.rulesVi));
  const perms = permission.filter(
    (r) => has(r.requiredSystemPermissionsVi) || conditions.includes(r) || has(r.blockedWhenVi),
  );
  const transitions = lifecycle.flatMap((r) => r.transitionsVi ?? []).join(' ');
  mark('description', descriptions.length);
  mark(
    'menu',
    setting.some((r) => r.whereToConfigVi?.includes('→')),
  );
  mark('screen', records.screen?.length);
  mark(
    'input',
    fields.some((r) => has(r.fieldsVi)),
  );
  mark(
    'required',
    validations.some((r) => r.rulesVi.some((s) => /bắt buộc|không được trống/i.test(s))),
  );
  mark('validation', validations.length);
  mark('permissions', perms.length);
  if (permission.length && !perms.length) cells.permissions = 'NOT_VERIFIED';
  if (conflicts.length) cells.permissions = 'CONFLICTING';
  mark('settings', setting.length);
  mark('preconditions', conditions.length || rule.some((r) => r.category === 'condition' && has(r.rulesVi)));
  mark(
    'creation',
    flow.some((r) => has(r.sourcesVi)),
  );
  mark('transitions', transitions);
  mark(
    'exceptions',
    [...permission, ...rule, ...lifecycle].some((r) => has(r.blockedWhenVi)) ||
      impact.some((r) => has(r.exceptionsVi)),
  );
  mark(
    'calculations',
    rule.some((r) => r.category === 'calculation' && has(r.formulaVi)),
  );
  mark('sources', flow.some((r) => has(r.sourcesVi)) || impact.some((r) => has(r.upstreamSourcesVi)));
  mark(
    'effects',
    impact.some((r) => has(r.directImpactsVi)) || automation.some((r) => has(r.automaticActionsVi)),
  );
  mark('dependencies', impact.some((r) => has(r.downstreamChainVi)) || flow.some((r) => has(r.createsVi)));
  mark(
    'automation',
    automation.some((r) => has(r.automaticActionsVi)),
  );
  mark(
    'troubleshooting',
    trouble.some((r) => !!r.howToResolveVi),
  );
  mark('evidence', recordsAll.length);
  // Lexical clues cannot establish a workflow, a formula or a supported user.
  const clues = {
    purpose: /mục đích|dùng để|nhằm /i,
    users: /người dùng|nhân viên|quản trị/i,
    defaults: /mặc định/i,
    scope: /phạm vi|thuộc quyền|phụ trách|cấp dưới/i,
    update: /cập nhật|chỉnh sửa/i,
    deletion: /xóa|xoá/i,
    cancellation: /hủy|huỷ/i,
    restore: /khôi phục/i,
    integrations: /tích hợp|đồng bộ|webhook|kiotviet|google sheets/i,
    limits: /giới hạn|tối đa|không hỗ trợ/i,
    versions: /\bv[1-9]\d*\b|phiên bản/i,
    platforms: /\b(web|mobile|android|ios)\b|điện thoại/i,
  };
  for (const [k, re] of Object.entries(clues)) if (re.test(text + ' ' + transitions)) cells[k] = 'NOT_VERIFIED';
  const passing = attempts.filter((a) => a.passed);
  cells.testability = passing.some((a) => a.role === 'QA_TESTER' && a.kind === 'test_cases')
    ? partial
    : 'NOT_VERIFIED';
  cells.uat = passing.some((a) => a.role === 'IMPLEMENTATION_CONSULTANT' && a.kind === 'uat')
    ? partial
    : 'NOT_VERIFIED';
  cells.audience = passing.length ? partial : 'NOT_VERIFIED';
  cells.version = drift.length ? 'STALE' : 'NOT_VERIFIED';
  return cells;
}

function actionFor(f) {
  return {
    moduleId: f.moduleId,
    feature: f.feature,
    facts: factTypes.flatMap((t) => f.refs[t] ?? []),
    documents: docs.flatMap((t) => f.refs[t] ?? []),
    roles: roleIds,
    tests: f.tests.map((t) => t.id),
    suites: ['test:knowledge', 'test:regression', 'advanced:gate'],
  };
}
const totals = (rows) => ({
  attempts: rows.length,
  passed: rows.filter((r) => r.passed).length,
  unverified: rows.filter((r) => r.result === 'PASS' && !r.passed).length,
  results: rows.reduce((o, r) => {
    increment(o, r.result);
    return o;
  }, {}),
});

export function buildInventory(data, { sources = {}, attempts = [] } = {}) {
  const catalog = featureCatalog(data);
  const evidence = evidenceIndex(data, catalog);
  const byModule = new Map(data.modules.map((m) => [m.id, m]));
  const measured = group(
    attempts.filter((a) => a.module && a.feature && roleIds.includes(a.role)),
    (a) => key(norm(a.module), a.feature),
  );
  const counts = {
    modules: data.modules.length,
    features: catalog.length,
    catalogFeatures: catalog.filter((f) => f.catalog).length,
    distinctLabels: new Set(catalog.map((f) => norm(f.feature))).size,
    catalogLabels: new Set(catalog.filter((f) => f.catalog).map((f) => norm(f.feature))).size,
    extras: catalog.filter((f) => !f.catalog).length,
    rules: data.rules.length,
    permissions: data.permissions.length,
    ruleTypes: Object.fromEntries([...group(data.rules, (r) => r.category)].map(([k, v]) => [k, v.length])),
    qa: data.qa.length,
    documents: data.discoverable ?? 0,
    indexedDocuments: data.documents?.length ?? 0,
    playbooks: (data.discoverable ?? 0) - (data.documents?.length ?? 0),
    sections: data.playbooks?.length ?? 0,
    screens: data.screens?.length,
    statuses: data.statuses?.length,
    annotations: data.annotations?.length,
    relations: data.relations?.length,
  };
  const features = catalog.map((feature) => {
    const { moduleId, feature: label } = feature;
    const records = evidence.get(key(moduleId, label));
    const refs = Object.fromEntries(Object.entries(records).map(([k, rows]) => [k, rows.map((r) => r.id)]));
    const conflicts = [...group(records.permission ?? [], (r) => norm(r.actionVi)).values()]
      .filter(
        (rows) =>
          new Set(
            rows.map((r) =>
              digest([
                r.requiredSystemPermissionsVi,
                r.mustSatisfyAllVi,
                r.satisfyAnyOfVi,
                r.stateConditionsVi,
                r.blockedWhenVi,
              ]),
            ),
          ).size > 1,
      )
      .map((rows) => rows.map((r) => r.id));
    const tests = (measured.get(key(norm(byModule.get(moduleId).nameVi), label)) ?? []).map((a) => {
      const result = String(a.result).toUpperCase();
      const linked =
        Object.values(refs).some((ids) => ids.includes(a.source)) && a.sourceIds?.includes(a.source);
      return {
        id: a.id,
        role: a.role,
        kind: a.kind,
        result,
        passed: result === 'PASS' && !!linked && a.reference === true,
      };
    });
    const drift = uniq(Object.values(sources).flatMap((s) => s.affected?.[moduleId] ?? []));
    const cells = featureCells(records, tests, conflicts, drift);
    const row = { ...feature, refs, cells, tests, drift, conflicts, digest: digest(records) };
    row.severity =
      conflicts.length || cells.evidence === 'MISSING' ? 'P0' : drift.length || !feature.catalog ? 'P1' : 'P2';
    if (drift.length || conflicts.length) row.rerun = actionFor(row);
    return row;
  });
  const modules = data.modules.map((m) => {
    const rows = features.filter((f) => f.moduleId === m.id);
    const attempts = rows.flatMap((f) => f.tests);
    return {
      id: m.id,
      name: m.nameVi,
      catalog: rows.filter((f) => f.catalog).length,
      extras: rows.filter((f) => !f.catalog).length,
      evidence: rows.filter((f) => f.cells.evidence === partial).length,
      review: rows.filter((f) => f.rerun).length,
      coverage: summarize(rows.flatMap((f) => Object.values(f.cells))),
      measurements: totals(attempts),
      dimensions: Object.keys(dimensions).map((id) => ({ id, ...summarize(rows.map((f) => f.cells[id])) })),
    };
  });
  const audiences = roleIds.map((role) => {
    const rows = features.filter((f) => f.tests.some((t) => t.role === role && t.passed));
    return {
      role,
      features: rows.length,
      modules: new Set(rows.map((f) => f.moduleId)).size,
      ...totals(features.flatMap((f) => f.tests.filter((t) => t.role === role))),
    };
  });
  const knowledge = Object.fromEntries(
    Object.entries(data)
      .filter(([, r]) => Array.isArray(r) && r.length && r[0]?.id)
      .map(([type, rows]) => [type, Object.fromEntries(rows.map((r) => [r.id, digest(r)]))]),
  );
  return {
    format: 1,
    version: data.manifest.version,
    generatedAt: data.manifest.generatedAt,
    counts,
    sources,
    issues: data.issues ?? [],
    dimensions: Object.entries(dimensions).map(([id, label]) => ({
      id,
      label,
      ...summarize(features.map((f) => f.cells[id])),
    })),
    topics: reviewTopics(data, catalog),
    summary: summarize(features.flatMap((f) => Object.values(f.cells))),
    measurements: { ...totals(features.flatMap((f) => f.tests)), input: attempts.length },
    audiences,
    modules,
    features,
    knowledge,
    knowledgeDigest: digest(data),
  };
}

export function compareSnapshots(before, after) {
  if (before.format !== after.format || !before.features || !before.knowledge)
    throw Error('Incompatible inventory');
  const prior = new Map(before.features.map((f) => [key(f.moduleId, f.feature), f]));
  const delta = { added: [], removed: [], modified: [], records: {}, summary: {}, measurements: {} };
  for (const f of after.features) {
    const id = key(f.moduleId, f.feature);
    const previous = prior.get(id);
    if (!previous) delta.added.push(actionFor(f));
    else if (previous.digest !== f.digest || previous.catalog !== f.catalog) {
      const action = actionFor(f);
      const old = actionFor(previous);
      for (const kind of ['facts', 'documents', 'tests']) action[kind] = uniq([...action[kind], ...old[kind]]);
      delta.modified.push(action);
    }
    prior.delete(id);
  }
  delta.removed = [...prior.values()].map(actionFor);
  for (const k of uniq([...Object.keys(before.knowledge), ...Object.keys(after.knowledge)])) {
    const a = before.knowledge[k] ?? {},
      b = after.knowledge[k] ?? {};
    delta.records[k] = {
      added: Object.keys(b).filter((id) => !Object.hasOwn(a, id)),
      removed: Object.keys(a).filter((id) => !Object.hasOwn(b, id)),
      modified: Object.keys(b).filter((id) => Object.hasOwn(a, id) && a[id] !== b[id]),
    };
  }
  for (const k of Object.keys(after.summary)) delta.summary[k] = after.summary[k] - before.summary[k];
  for (const k of ['attempts', 'passed', 'unverified'])
    delta.measurements[k] = after.measurements[k] - before.measurements[k];
  delta.knowledgeChanged = before.knowledgeDigest !== after.knowledgeDigest;
  return delta;
}

// These are search terms, never a whitelist of supported CRM features. An
// unmatched group remains visible in the audit and blocks automatic release.
const hints = [
  [/accountcare|customer.?care|warranty|supportticket/i, /chăm sóc khách hàng, hỗ trợ/i],
  [/account|customer|contact/i, /khách hàng & liên hệ|bảo mật thông tin khách hàng/i],
  [/liability|receivable|payable/i, /công nợ/i],
  [/order|quotation|salecontract|purchasecontract/i, /đơn hàng, báo giá/i],
  [/inventory|stock|warehouse/i, /kho hàng/i],
  [/product|pricing/i, /sản phẩm|cài đặt crm/i],
  [/discussion|actionfeed|comment/i, /thảo luận|trao đổi trên quỹ/i],
  [/task|project|kanban/i, /quản lý (công việc|dự án)/i],
  [/campaign|marketing|automation|opportunity|landingpage/i, /chiến dịch/i],
  [/salary|payroll|wage/i, /lương/i],
  [/timesheet|timekeeping|attendance/i, /chấm công/i],
  [/fund|receipt|cashbook/i, /quỹ/i],
  [/accounting|financialreport/i, /hạch toán/i],
  [/kiotviet/i, /^kiotviet/i],
  [/googlesheet/i, /google sheets/i],
  [/integration|connector/i, /cài đặt chung & tích hợp/i],
  [/permission|authori[sz]|ability|systemgroup/i, /phân quyền|quyền truy cập/i],
  [/routeschedule|distributions?hedule/i, /đi tuyến/i],
  [/kpi/i, /kpi|chỉ tiêu/i],
  [/department/i, /phòng ban/i],
  [/notification|sidebar|navigation/i, /cài đặt chung|quyền truy cập/i],
  [/sms|email|zalo|facebook|callcenter/i, /tiếp thị|zalo|tổng đài/i],
];
const signals = {
  route: /\broute[sr]?\b|router[s.]|Route::/i,
  navigation: /navigation|navbar|menuitem|sidebar/i,
  module: /\bmodules?\b|moduleEnabled/i,
  screen: /components?|screen|dialog|drawer|\.tsx\b|\.jsx\b/i,
  permission: /permission|policy|ability|authorize|canApprove/i,
  validation: /validat|isRequired|FormRequest|rules\s*\(/i,
  rule: /BusinessRule|domain|services?|actions?|factories|condition/i,
  status: /status|transition|approved|completed/i,
  formula: /formula|calculat|round\(|total_amount|sum\(/i,
  integration: /[Ii]ntegrat|[Ww]ebhook|[Cc]onnector|[Ss]ync[A-Z]/,
  api: /\bapi\b|axios|apiClient|controllers?|OpenAPI|request\(/i,
  flag: /feature.?flag|isEnabled|moduleEnabled/i,
  schema: /migrations?|schema::|create table|alter table/i,
  configuration: /settings?|config/i,
  test: /\btests?\b|Test\.|\.spec\./i,
  documentation: /\.md\b|\bdocs\b/i,
};
export function classifySource(file, body) {
  const kinds = Object.entries(signals)
    .filter(([, re]) => re.test(file) || re.test(body))
    .map(([kind]) => kind);
  return { kinds };
}
function matchModules(file, modules) {
  const patterns = hints.filter(([re]) => re.test(file)).map(([, name]) => name);
  return modules
    .filter(
      (m) =>
        patterns.some((re) => re.test(m.nameVi)) ||
        (norm(m.nameVi).length >= 5 && norm(file).includes(norm(m.nameVi))),
    )
    .map((m) => m.id);
}
function git(root, ...args) {
  return execFileSync('git', ['-C', root, ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, GIT_OPTIONAL_LOCKS: '0', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' },
  });
}
const nul = (text) => text.split('\0').filter(Boolean);
const allowed = (file) => /\.(?:[cm]?[jt]sx?|php|md|sql|vue|ya?ml|css)$/i.test(file);
function sourceText(root, file) {
  const full = path.resolve(root, file);
  if (!fs.realpathSync(full).startsWith(fs.realpathSync(root) + path.sep) || !fs.lstatSync(full).isFile())
    throw Error('Invalid source file');
  return fs.readFileSync(full, 'utf8');
}
function sourceGroup(side, file) {
  if (side === 'be') {
    const part = file.match(/^core\/Modules\/(.+?)\/(?:Domain|Application|Infrastructure)\/([^/]+)\//);
    if (part) return [part[1], part[1] + '/' + part[2]];
  } else {
    const part = file.match(/^src\/(?:components(?:-v2)?|services)\/([^/]+)\/([^/]+)\//);
    if (part) return [part[1], part[1] + '/' + part[2]];
  }
  return [];
}

export function scanSource(side, root, pinned, modules) {
  const unknown = {
    status: 'NOT_VERIFIED',
    files: 0,
    affected: {},
    signals: {},
    changedSignals: {},
    unreadable: 0,
  };
  if (!fs.existsSync(path.join(root, '.git'))) return unknown;
  const folders =
    side === 'be'
      ? ['core/Modules', 'app', 'routes', 'config', 'database', 'tests', 'docs']
      : ['src', 'docs', 'tests'];
  const stats = {
    ...unknown,
    changedFiles: 0,
    unmappedChanges: 0,
    submoduleDrift: 0,
    unavailableSubmodules: 0,
    added: 0,
    removed: 0,
    changedSubmodules: 0,
    unreadableDiffs: 0,
    newModuleGroups: 0,
    newFeatureGroups: 0,
  };
  const groups = new Set(),
    subgroups = new Set(),
    unlinked = new Set(),
    affected = new Map(),
    seenChanges = new Set();
  const groupFiles = new Map(),
    newGroups = new Set(),
    newSubgroups = new Set();
  try {
    const head = git(root, 'rev-parse', 'HEAD').trim();
    stats.revisionMatches = head === pinned;
    const files = nul(git(root, 'ls-files', '--recurse-submodules', '-z', '--', ...folders)).filter(allowed);
    for (const file of files) {
      let text;
      try {
        text = sourceText(root, file);
      } catch {
        stats.unreadable++;
        continue;
      }
      stats.files++;
      for (const kind of classifySource(file, text).kinds) increment(stats.signals, kind);
      const [g, s] = sourceGroup(side, file);
      if (g) {
        groups.add(g);
        if (!subgroups.has(s) && !matchModules(s, modules).length) unlinked.add(s);
        subgroups.add(s);
        if (!groupFiles.has(g)) groupFiles.set(g, []);
        groupFiles.get(g).push(file);
        if (!groupFiles.has(s)) groupFiles.set(s, []);
        groupFiles.get(s).push(file);
      }
    }
    stats.moduleGroups = groups.size;
    stats.featureGroups = subgroups.size;
    stats.unlinkedGroups = unlinked.size;
    const additions = new Set();
    function mark(file, kind, body) {
      const ids = matchModules(file, modules);
      if (!seenChanges.has(file)) {
        seenChanges.add(file);
        stats.changedFiles++;
        if (!ids.length) stats.unmappedChanges++;
        if (kind === 'A') {
          stats.added++;
          additions.add(file);
        }
        if (kind === 'D') stats.removed++;
      }
      const { kinds } = classifySource(file, body);
      if (!kinds.length) kinds.push('other');
      for (const k of kinds) {
        if (!affected.has(k)) affected.set(k, new Set());
        affected.get(k).add(file);
      }
      for (const id of ids) stats.affected[id] = uniq([...(stats.affected[id] ?? []), ...kinds]).sort();
    }
    // Inspect both revisions of changed files, including deleted rules and
    // submodule commits not currently checked out in the working tree.
    function diff(dir, from, to, prefix = '', limits = []) {
      const rows = nul(
        git(
          dir,
          'diff',
          '--raw',
          '--no-abbrev',
          '--no-renames',
          '--no-ext-diff',
          '-z',
          from,
          ...(to ? [to] : []),
          '--',
          ...limits,
        ),
      );
      for (let i = 0; i < rows.length; i += 2) {
        const [mode, newMode, old, now, kind] = rows[i].split(' ');
        const file = rows[i + 1];
        if (mode === ':160000' || newMode === '160000') {
          if (!to) continue; // Local working trees are scanned separately.
          stats.changedSubmodules++;
          const child = path.join(dir, file);
          try {
            if (
              !fs.existsSync(path.join(child, '.git')) ||
              /^0+$/.test(old + now) ||
              /^0+$/.test(old) ||
              /^0+$/.test(now)
            )
              throw Error('Module boundary changed');
            diff(child, old, now, prefix + file + '/');
          } catch {
            stats.unreadableDiffs++;
            mark(prefix + file, kind, 'module');
          }
          continue;
        }
        if (!allowed(file)) continue;
        const chunks = [];
        for (const hash of [old, now])
          if (!/^0+$/.test(hash)) {
            try {
              chunks.push(git(dir, 'cat-file', 'blob', hash));
            } catch {
              stats.unreadableDiffs++;
            }
          }
        if (!to && kind !== 'D') {
          try {
            chunks.push(sourceText(dir, file));
          } catch {
            stats.unreadableDiffs++;
          }
        }
        mark(prefix + file, kind, chunks.join('\n'));
      }
    }
    if (!/^[a-f0-9]{40,64}$/i.test(pinned)) throw Error('Invalid baseline revision');
    if (head !== pinned) diff(root, pinned, head, '', folders);
    diff(root, head, null, '', folders);
    function untracked(dir, prefix, limits) {
      for (const file of nul(
        git(dir, 'ls-files', '--others', '--exclude-standard', '-z', '--', ...limits),
      ).filter(allowed))
        mark(prefix + file, 'A', '');
    }
    untracked(root, '', folders);
    if (fs.existsSync(path.join(root, '.gitmodules'))) {
      const status = git(root, 'submodule', 'status').split('\n').filter(Boolean);
      for (const line of status) {
        if (line[0] === '-') {
          stats.unavailableSubmodules++;
          continue;
        }
        const part = line.slice(1).split(' ')[1];
        if (!folders.some((p) => part === p || part.startsWith(p + '/'))) continue;
        if (line[0] !== ' ') stats.submoduleDrift++;
        const child = path.join(root, part);
        try {
          const current = git(child, 'rev-parse', 'HEAD').trim();
          if (line[0] !== ' ') diff(child, git(root, 'rev-parse', 'HEAD:' + part).trim(), current, part + '/');
          diff(child, current, null, part + '/');
          untracked(child, part + '/', []);
        } catch {
          stats.unreadableDiffs++;
        }
      }
    }
    for (const file of additions) {
      const [g, s] = sourceGroup(side, file);
      if (g && groupFiles.get(g)?.every((f) => additions.has(f))) newGroups.add(g);
      if (s && groupFiles.get(s)?.every((f) => additions.has(f))) newSubgroups.add(s);
    }
    stats.newModuleGroups = newGroups.size;
    stats.newFeatureGroups = newSubgroups.size;
    stats.changedSignals = Object.fromEntries([...affected].map(([k, v]) => [k, v.size]));
    stats.status =
      !stats.files || stats.unreadable || stats.unreadableDiffs
        ? 'NOT_VERIFIED'
        : !stats.revisionMatches || stats.changedFiles || stats.submoduleDrift
          ? 'STALE'
          : 'MATCH';
  } catch {
    stats.status = 'NOT_VERIFIED';
    stats.unreadableDiffs++;
  }
  return stats;
}

// Recovery is intentionally staged. Never modify the serving KB or trust
// symlinks, executable files or arbitrary options from a revision argument.
export function stageVersion(revision, directory) {
  if (!/^[a-z\d][a-z\d._\/-]*$/i.test(revision) || !directory || fs.existsSync(directory))
    throw Error('Unsafe restore target');
  const commit = git('.', 'rev-parse', '--verify', revision + '^{commit}').trim();
  const rows = nul(git('.', 'ls-tree', '-rz', commit, '--', 'knowledge/vi'));
  const files = [];
  for (const line of rows) {
    const [entry, file] = line.split('\t');
    const [mode, type, hash] = entry.split(' ');
    if (
      mode !== '100644' ||
      type !== 'blob' ||
      !/^knowledge\/vi\/[\w./-]+\.(json|md)$/.test(file) ||
      file.split('/').includes('..')
    )
      throw Error('Unsupported knowledge entry');
    const text = git('.', 'cat-file', 'blob', hash);
    if (file.endsWith('.json')) JSON.parse(text);
    files.push([file, text]);
  }
  const lookup = new Map(files);
  const manifest = JSON.parse(lookup.get('knowledge/vi/manifest.json'));
  const qa = JSON.parse(lookup.get('knowledge/vi/qa/qa-bank.json'));
  if (!manifest.version || !qa.length || qa.length !== manifest.stats.qaCount)
    throw Error('Incomplete snapshot');
  fs.mkdirSync(directory);
  for (const [file, text] of files) {
    const dest = path.join(directory, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, text, { flag: 'wx' });
  }
  return { version: manifest.version, files: files.length, stage: 'REVIEW_REQUIRED' };
}

// These topics are audit requests. Never turn a requested label into a product
// capability, even when a heading, question or UI string happens to match it.
function reviewTopics(data, catalog) {
  const topics = {
    CRM: 'Khách hàng|Người liên hệ|Cơ hội|Chiến dịch|Chăm sóc khách hàng|Ticket|Bảo hành|Báo giá|Hợp đồng|Đơn hàng bán|Đơn hàng mua|Nhà cung cấp|Sản phẩm|Bảng giá',
    'Công việc':
      'Công việc|Dự án|Lịch|Quy trình|Công việc con|Công việc lặp lại|Người thực hiện|Người liên quan|Người giao việc|Tiến độ|Trạng thái',
    'Tài chính':
      'Phiếu thu|Phiếu chi|Chuyển quỹ|Số dư đầu kỳ|Tồn quỹ cuối kỳ|Công nợ phải thu|Công nợ phải trả|Doanh thu|Doanh số|Lợi nhuận|Chi phí|Báo cáo tài chính|Chính sách thanh toán',
    Kho: 'Nhập kho|Xuất kho|Chuyển kho|Kiểm kho|Tồn kho|Hàng trả|Biến thể sản phẩm|Giá vốn|Đơn vị tính',
    'Nhân sự':
      'Nhân viên|Phòng ban|Chức vụ|Chấm công|Ca làm việc|Nghỉ phép|Tăng ca|Bảng công|Bảng lương|Tính lương|KPI|Hoa hồng',
    Marketing: 'Email|SMS|Marketing Automation|AutoFly|Chiến dịch|Form|Landing Page|Thu thập khách hàng',
    'Tích hợp':
      'Google Sheets|Google Translate|KiotViet|Facebook|Zalo|Tổng đài|Giao vận|Thanh toán|Hóa đơn điện tử|API|Webhook',
    'Hệ thống':
      'Cấu hình|Phân quyền|Phân quyền dữ liệu|Bảo mật|Thông tin nhạy cảm|Nhật ký|Import|Export|Trường tùy chỉnh|Mẫu in|Thông báo|Đồng bộ',
  };
  const labels = catalog.map((f) => norm(f.feature));
  const questions = data.qa.map((q) => [norm(q.questionVi), q.id]);
  return Object.entries(topics).flatMap(([group, names]) =>
    names.split('|').map((label) => {
      const name = norm(label),
        matches = questions.filter(([q]) => contains(q, name));
      return {
        group,
        label,
        entities: labels.filter((s) => contains(s, name)).length,
        questions: matches.length,
        sample: matches.slice(0, 2).map(([, id]) => id),
        status: 'NOT_VERIFIED',
      };
    }),
  );
}
const table = (head, rows) =>
  [head, head.map(() => '---'), ...rows]
    .map(
      (row) =>
        '| ' +
        row
          .map((v) =>
            String(v ?? '—')
              .replaceAll('|', '\\|')
              .replaceAll('\n', ' '),
          )
          .join(' | ') +
        ' |',
    )
    .join('\n');
const ratio = (n, d) => (d ? n + '/' + d : '—');
const keys = Object.keys(dimensions);
const statusLabels = Object.entries(statuses)
  .map(([k, v]) => v + ' = ' + k)
  .join(' · ');
const count = (rows, fn) => rows.filter(fn).length;
const percent = (n, d) => (d ? Math.floor((10000 * n) / d) / 100 + '%' : '—');

export function writeReports(data, dir) {
  fs.mkdirSync(dir, { recursive: true });
  const { counts: c, modules, features, summary: s, sources, measurements, delta } = data;
  const names = new Map(modules.map((m) => [m.id, m.name]));
  const write = (name, ...parts) =>
    fs.writeFileSync(path.join(dir, name + '.md'), parts.filter(Boolean).join('\n\n') + '\n');
  const header =
    'KB ' +
    data.version +
    ' · ' +
    data.generatedAt +
    '. ' +
    c.modules +
    ' phân hệ, ' +
    c.catalogFeatures +
    ' mục danh mục và ' +
    c.extras +
    ' đối tượng bổ sung từ quy tắc hoặc quyền.';
  const convention =
    'Mỗi mục được định danh bằng phân hệ và nhãn chuẩn hóa. Các đối tượng bổ sung cần xác minh trước khi đưa vào danh mục sản phẩm. Mẫu số chỉ loại NOT_APPLICABLE khi có quyết định đã xác minh. Lần quét này không tự gán trạng thái đó.';
  const sample =
    'Liên kết một phần cho biết tìm thấy dữ liệu có cấu trúc hoặc phép đo cùng phạm vi. Dấu hỏi chỉ có tín hiệu văn bản hoặc thiếu phép kiểm chứng. Ô trống nguồn phản ánh giới hạn ghép nhãn. Các trạng thái này không chứng minh tính đúng của hành vi CRM.';
  const criteria = table(
    ['#', 'Tiêu chí', 'V', 'P', 'Thiếu', 'Xung đột', 'Cũ', 'N/A', 'Hạn chế', 'Chưa xác minh', 'Mẫu số'],
    data.dimensions.map((d, i) => [i + 1, d.label, ...Object.keys(statuses).map((k) => d[k]), d.denominator]),
  );
  const sourceRows = Object.entries(sources).map(([side, b]) => [
    side.toUpperCase(),
    b.status,
    b.files,
    b.moduleGroups,
    b.featureGroups,
    b.unlinkedGroups,
    b.changedFiles,
    b.unmappedChanges,
    b.unreadable,
    b.unreadableDiffs,
  ]);
  const review = features.filter((f) => f.rerun);
  const evidenceCounts = [...factTypes, ...docs].map((type) => {
    const rows = features.filter((f) => f.refs[type]?.length);
    return [
      type,
      uniq(rows.flatMap((f) => f.refs[type])).length,
      rows.length,
      new Set(rows.map((f) => f.moduleId)).size,
    ];
  });
  const kinds = table(
    ['Tín hiệu', 'Tệp BE', 'BE đã đổi', 'Tệp FE', 'FE đã đổi'],
    Object.keys(signals).map((k) => [
      k,
      ...['be', 'fe'].flatMap((side) => [
        sources[side]?.signals?.[k] ?? 0,
        sources[side]?.changedSignals?.[k] ?? 0,
      ]),
    ]),
  );
  const moduleScores = table(
    [
      'Phân hệ',
      'Danh mục',
      'Bổ sung',
      'Có liên kết',
      'Cần rà soát',
      'Ô P / mẫu số',
      'Ca đạt / ca gắn được',
      'Tỷ lệ đạt',
    ],
    modules.map((m) => [
      m.name,
      m.catalog,
      m.extras,
      m.evidence,
      m.review,
      ratio(m.coverage.VERIFIED_PARTIAL, m.coverage.denominator),
      ratio(m.measurements.passed, m.measurements.attempts),
      percent(m.measurements.passed, m.measurements.attempts),
    ]),
  );
  const dimensionGroups = [keys.slice(0, 12), keys.slice(12, 24), keys.slice(24)];
  write(
    'MODULE_COVERAGE_MATRIX',
    '# Độ phủ theo phân hệ',
    header,
    convention,
    'Mỗi ca đạt phải có kết quả PASS, đúng nguồn dự kiến, đúng vai trò và đúng cặp phân hệ – tính năng. Tỷ lệ lấy trên các ca gắn được của bộ đo đã nhập. Dấu gạch dài là chưa đo. Không suy rộng thành điểm toàn sản phẩm.',
    moduleScores,
    '## Số mục có liên kết một phần theo tiêu chí',
    sample,
    ...dimensionGroups.map((section) =>
      table(
        ['Phân hệ', ...section.map((k) => dimensions[k])],
        modules.map((m) => [
          m.name,
          ...section.map((k) => {
            const d = m.dimensions.find((v) => v.id === k);
            return ratio(d.VERIFIED_PARTIAL, d.denominator);
          }),
        ]),
      ),
    ),
    '## Đối chiếu các chủ đề yêu cầu',
    'Ghép nguyên cụm từ vào nhãn đối tượng hoặc câu hỏi. Một số nhóm dùng tên khác. Mọi dòng dưới đây vẫn là NOT_VERIFIED về khả năng hỗ trợ thực tế.',
    table(
      ['Nhóm', 'Chủ đề', 'Nhãn khớp', 'Câu hỏi khớp', 'Mã tham khảo'],
      data.topics.map((t) => [t.group, t.label, t.entities, t.questions, t.sample.join(', ') || '—']),
    ),
  );
  const featureTables = modules.map((m) => {
    const rows = features.filter((f) => f.moduleId === m.id);
    return (
      '## ' +
      m.name +
      '\n\n' +
      table(
        ['Tính năng', 'Nguồn', '01–12', '13–24', '25–35', 'Ưu tiên', 'Ca đạt / tổng'],
        rows.map((f) => [
          f.feature,
          f.catalog ? 'Danh mục' : 'Bổ sung',
          ...dimensionGroups.map((ids) => ids.map((k) => statuses[f.cells[k]]).join(' ')),
          f.severity,
          ratio(
            count(f.tests, (t) => t.passed),
            f.tests.length,
          ),
        ]),
      )
    );
  });
  write(
    'FEATURE_COVERAGE_MATRIX',
    '# Độ phủ theo tính năng',
    header,
    convention,
    sample,
    statusLabels,
    'Các nhóm ký hiệu trong từng dòng đi theo thứ tự tiêu chí ở bảng dưới. [Dữ liệu từng ô và mã tham chiếu](coverage-universal.json) gồm cả các mục chưa được kiểm thử.',
    criteria,
    ...featureTables,
  );
  write(
    'EVIDENCE_COVERAGE',
    '# Đối chiếu bằng chứng',
    header,
    c.rules +
      ' quy tắc nghiệp vụ gồm ' +
      (c.ruleTypes.validation ?? 0) +
      ' kiểm tra dữ liệu, ' +
      (c.ruleTypes.calculation ?? 0) +
      ' tính toán và ' +
      (c.ruleTypes.condition ?? 0) +
      ' điều kiện. Đếm riêng ' +
      c.permissions +
      ' quy tắc phân quyền.',
    c.documents +
      ' tài liệu có thể tra cứu gồm ' +
      c.indexedDocuments +
      ' tài liệu trong chỉ mục và ' +
      c.playbooks +
      ' cẩm nang với ' +
      c.sections +
      ' mục. Kho hỏi đáp gồm ' +
      c.qa +
      ' câu, ' +
      (c.annotations ?? 0) +
      ' chú giải và ' +
      (c.relations ?? 0) +
      ' nhóm liên kết.',
    '## Mức xác minh',
    s.VERIFIED_COMPLETE +
      '/' +
      s.denominator +
      ' ô được xác nhận đầy đủ. ' +
      s.VERIFIED_PARTIAL +
      ' ô có liên kết một phần. ' +
      s.NOT_APPLICABLE +
      ' ô bị loại khỏi mẫu số. ' +
      sample,
    'Ghép quy tắc bằng mã phân hệ và tên đối tượng. Ghép tài liệu khi khớp tên phân hệ và cụm từ, hoặc khi nhãn duy nhất khớp cả nhóm tài liệu và nội dung tiêu đề. Các liên kết dùng cho rà soát, có thể bỏ sót từ đồng nghĩa. Mã tài liệu giữ nguyên loại, không dùng làm mã quy tắc.',
    table(['Loại nguồn', 'Mã đã gắn', 'Mục được gắn', 'Phân hệ'], evidenceCounts),
    criteria,
    '## Độ phủ 11 vai trò',
    'Đã nhận ' +
      measurements.input +
      ' dòng, gắn được ' +
      measurements.attempts +
      ' ca. ' +
      measurements.passed +
      ' ca đạt đủ điều kiện tham chiếu. ' +
      measurements.unverified +
      ' ca có nhãn PASS nhưng chưa đối chiếu được nguồn. Các dòng không có nhãn tính năng hoặc vai trò tương ứng được tách khỏi phép đo này.',
    table(
      ['Vai trò', 'Phân hệ có ca đạt', 'Mục có ca đạt', 'Ca đạt / gắn được', 'PASS thiếu nguồn'],
      data.audiences.map((a) => [
        a.role,
        ratio(a.modules, c.modules),
        ratio(a.features, c.features),
        ratio(a.passed, a.attempts),
        a.unverified,
      ]),
    ),
    '## Kiểm kê nguồn',
    table(
      [
        'Nguồn',
        'Trạng thái',
        'Tệp',
        'Nhóm lớn',
        'Nhóm con',
        'Chưa ghép',
        'Tệp đổi',
        'Đổi chưa ghép',
        'Lỗi đọc',
        'Lỗi so sánh',
      ],
      sourceRows,
    ),
    'Chỉ quét các thư mục mã ứng dụng, khai báo, hướng dẫn và kiểm thử được chọn. Các nhóm kỹ thuật có thể trùng nhau giữa hai nguồn. Tên thư mục và tín hiệu trong tệp chỉ dùng để tìm ứng viên. Một tệp có thể khớp nhiều loại. Khi thiếu nguồn, số 0 không phải bằng chứng về việc không có thay đổi.',
    kinds,
    'Bằng chứng kỹ thuật chi tiết được đánh dấu ACCESS_RESTRICTED. Các báo cáo này chỉ đưa mã công khai và số đếm.',
  );
  const severity = ['P0', 'P1', 'P2'].map((p, i) => [
    p,
    count(features, (f) => f.severity === p),
    [
      'Thiếu liên kết bằng chứng hoặc quyền trùng tên với điều kiện khác nhau.',
      'Đối tượng ngoài danh mục hoặc có thay đổi nguồn cần đối chiếu.',
      'Còn tiêu chí thiếu thông tin hoặc chưa xác nhận đầy đủ.',
    ][i],
  ]);
  const conflicts = features.flatMap((f) =>
    f.conflicts.map((ids) => [names.get(f.moduleId), f.feature, ids.join(', ')]),
  );
  const changes = Object.entries(sources).map(([side, b]) => [
    side.toUpperCase(),
    b.status,
    b.added,
    b.removed,
    b.changedSubmodules,
    b.submoduleDrift,
    b.unavailableSubmodules,
    b.newModuleGroups,
    b.newFeatureGroups,
  ]);
  write(
    'KNOWLEDGE_GAPS',
    '# Khoảng trống kiến thức và thay đổi cần duyệt',
    header,
    '**Chưa tự động phát hành kiến thức.** Các dấu hiệu thay đổi chỉ mở yêu cầu rà soát. Không cập nhật ngày xác minh hay mốc nguồn trong bản đang phục vụ.',
    table(['Ưu tiên', 'Số mục', 'Lý do ưu tiên cao nhất'], severity),
    '## Chênh lệch nguồn',
    table(
      [
        'Nguồn',
        'Trạng thái',
        'Thêm',
        'Xóa',
        'Kho con đổi mốc',
        'Kho con lệch bản làm việc',
        'Kho con thiếu',
        'Nhóm lớn mới',
        'Nhóm con mới',
      ],
      changes,
    ),
    'So sánh phiên bản ghi trong KB với bản hiện tại và thay đổi cục bộ. Đếm cả tệp trong kho con khi đọc được hai mốc. STALE ở ô phiên bản đánh dấu phạm vi cần duyệt, chưa kết luận từng quy tắc đã sai. Những thay đổi chưa ghép được cần đối chiếu thủ công trước khi phát hành.',
    delta &&
      'So với lần đo trước, số mục thêm là ' +
        delta.added.length +
        ', số mục sửa là ' +
        delta.modified.length +
        ', số mục bỏ là ' +
        delta.removed.length +
        '. Chênh lệch số ca đạt là ' +
        delta.measurements.passed +
        '. Chênh lệch số ô có liên kết một phần là ' +
        delta.summary.VERIFIED_PARTIAL +
        '.',
    '## Hàng đợi rà soát',
    'Có ' +
      review.length +
      ' mục bị ảnh hưởng hoặc có quyền cần phân biệt. Mở trường rerun trong [chỉ mục rà soát](coverage-universal.json) để xem mã quy tắc, tài liệu có nguy cơ lỗi thời, vai trò, mã kiểm thử đã gắn và bộ kiểm thử cần chạy lại. Thay đổi nguồn được khoanh vùng theo phân hệ nên có thể bao gồm mục không bị tác động. Mọi vai trò đều cần được kiểm tra lại khi chưa có thông tin thu hẹp.',
    table(
      ['Phân hệ', 'Mục rà soát', 'Mã nghiệp vụ', 'Mã tài liệu', 'Ca đã gắn'],
      modules
        .filter((m) => m.review)
        .map((m) => {
          const rows = review.filter((f) => f.moduleId === m.id);
          return [
            m.name,
            m.review,
            ...['facts', 'documents', 'tests'].map((k) => uniq(rows.flatMap((f) => f.rerun[k])).length),
          ];
        }),
    ),
    '## Quyền cần phân biệt',
    'CONFLICTING đánh dấu cùng phân hệ, đối tượng và thao tác có điều kiện khác nhau. Kiểm tra kênh, phạm vi và quyền thay thế trước khi kết luận mâu thuẫn nghiệp vụ.',
    table(['Phân hệ', 'Đối tượng', 'Mã quyền'], conflicts),
    '## Các giới hạn cần xác nhận riêng',
    '- Đơn mua đã nhập đủ cần đối chiếu điều kiện từng dòng và kết quả khi trả một phần hoặc trả đủ.\n- Tác động đến tồn kho, công nợ, kỳ khóa và hoàn tiền cần giao dịch thử có kiểm soát.\n- KiotViet cần tách loại chứng từ, phiên bản, chi nhánh và cách thử lại. Chưa có phép thử triển khai thật cho mọi kênh API, Excel, webhook hoặc thiết bị.\n- Không cung cấp truy vết kỹ thuật khi chưa xác thực và phân quyền. Giữ nguyên các bằng chứng nghiệp vụ công khai.',
    '## Kiểm tra và khôi phục',
    data.regression?.length
      ? table(
          ['Bộ kiểm thử', 'Kết quả'],
          data.regression.map((r) => [r.suite, r.status]),
        )
      : 'Chưa chạy hồi quy trong lệnh kiểm kê này. Xem kết quả đo riêng trong báo cáo hồi quy.',
    'Sau khi build, chạy các lệnh bên dưới từ thư mục dự án. Tham số --baseline đọc bản kiểm kê trước. --gate trả mã lỗi khi còn thay đổi nguồn, thiếu phiên bản đối chiếu hoặc không qua kiểm tra. --check chỉ kiểm tra mà không ghi báo cáo.',
    '~~~sh\nnode tests/advanced/measure.mjs all > /tmp/advanced.jsonl\nnode evaluation/inventory-universal.mjs --measure /tmp/advanced.jsonl --regression\nnode evaluation/inventory-universal.mjs --measure /tmp/advanced.jsonl --baseline /tmp/previous-coverage.json --check --gate\nnode evaluation/inventory-universal.mjs --restore HEAD --out /tmp/knowledge-candidate\n~~~',
    'Thay HEAD bằng phiên bản Git đã duyệt để khôi phục. Thư mục đích phải chưa tồn tại. Lệnh chỉ dựng lại kho kiến thức riêng để kiểm thử và phê duyệt. Việc chuyển phiên bản đang phục vụ vẫn cần quy trình triển khai của dự án.',
  );
  fs.writeFileSync(path.join(dir, 'coverage-universal.json'), JSON.stringify(data) + '\n');
}

function runRegression() {
  const jobs = [
    ['test:regression', ['dist/src/mcp/regression-suite.js']],
    ['invariants', ['tests/advanced/invariants.mjs', '--gate']],
    ['challenges', ['tests/advanced/challenges.mjs', '--gate']],
  ];
  return jobs.map(([suite, args]) => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-audit-'));
    const log = path.join(temp, 'result');
    const fd = fs.openSync(log, 'wx', 0o600);
    let result, lines;
    try {
      result = spawnSync(process.execPath, args, { stdio: ['ignore', fd, 'ignore'], timeout: 180000 });
      lines = fs.readFileSync(log, 'utf8').trim();
    } finally {
      fs.closeSync(fd);
      fs.rmSync(temp, { recursive: true, force: true });
    }
    let status = 'BLOCKED';
    if (!result.error && result.status !== null) {
      status = result.status === 0 ? 'PASS' : 'FAIL';
      if (status === 'PASS') {
        if (suite === 'test:regression') {
          if (!lines?.includes('[PASS]') || /\[(?:FAIL|SKIP)\]/.test(lines)) status = 'UNVERIFIED';
        } else {
          try {
            const cases = JSON.parse(lines);
            if (!cases.length || !cases.every((r) => r.passed === true)) status = 'UNVERIFIED';
          } catch {
            status = 'UNVERIFIED';
          }
        }
      }
    }
    return { suite, status };
  });
}

async function main(args) {
  const option = (name) => {
    const i = args.indexOf(name);
    if (i === -1) return;
    if (!args[i + 1] || args[i + 1].startsWith('--')) throw Error('Missing argument');
    return args[i + 1];
  };
  const out = option('--out');
  if (args.includes('--restore')) {
    console.log(JSON.stringify(stageVersion(option('--restore'), out)));
    return;
  }
  const kb = await import(pathToFileURL(path.resolve('dist/src/mcp/loader.js')));
  const data = loadSnapshot(kb);
  const sources = {
    be: scanSource(
      'be',
      process.env.GETFLY_BE ?? '../crm-backend-master',
      data.manifest.be.commitSha,
      data.modules,
    ),
    fe: scanSource('fe', process.env.GETFLY_FE ?? '../crm-frontend', data.manifest.fe.commitSha, data.modules),
  };
  const measure = option('--measure');
  const attempts = measure
    ? fs.readFileSync(measure, 'utf8').split(/\r?\n/).filter(Boolean).map(JSON.parse)
    : [];
  if (measure && (!attempts.length || new Set(attempts.map((r) => r.id)).size !== attempts.length))
    throw Error('Missing or duplicate measurements');
  const report = buildInventory(data, { sources, attempts });
  const baseline = option('--baseline');
  if (baseline) report.delta = compareSnapshots(JSON.parse(fs.readFileSync(baseline, 'utf8')), report);
  if (args.includes('--regression')) report.regression = runRegression();
  const reasons = [...report.issues];
  for (const [side, b] of Object.entries(sources)) {
    if (b.status !== 'MATCH') reasons.push(side.toUpperCase() + '_' + b.status);
    if (b.unavailableSubmodules) reasons.push(side.toUpperCase() + '_INCOMPLETE');
  }
  if (report.delta?.knowledgeChanged) reasons.push('KNOWLEDGE_REVIEW');
  if (report.summary.CONFLICTING) reasons.push('PERMISSION_REVIEW');
  if (report.regression?.some((r) => r.status !== 'PASS')) reasons.push('REGRESSION');
  if (!report.measurements.attempts) reasons.push('NO_MEASUREMENTS');
  report.reviewReasons = reasons;
  if (!args.includes('--check')) writeReports(report, out ?? 'reports');
  console.log(
    JSON.stringify({
      version: report.version,
      counts: report.counts,
      summary: report.summary,
      measurements: report.measurements,
      reviewReasons: report.reviewReasons,
      regression: report.regression,
      review: report.features.filter((f) => f.rerun).length,
    }),
  );
  if (report.issues.length || reasons.includes('REGRESSION') || (args.includes('--gate') && reasons.length))
    process.exitCode = 1;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main(process.argv.slice(2)).catch((error) => {
    // Do not print Git output, absolute paths or document contents on failure.
    console.error(
      'Inventory failed. Check the build, source revisions, input files and output directory.',
      error.code ?? error.name,
    );
    process.exitCode = 1;
  });
}
