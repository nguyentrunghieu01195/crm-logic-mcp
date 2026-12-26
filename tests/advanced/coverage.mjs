// Map only explicit module and feature evidence. An unlinked source is not a verified absence in the product.
import * as kb from '../../dist/src/mcp/loader.js';
import { fold } from '../quality/fixtures.mjs';
const key = (s) =>
  ' ' +
  fold(s)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim() +
  ' ';
const labels = [
  'Mô tả',
  'Quy tắc',
  'Điều kiện',
  'Ngoại lệ',
  'Quyền',
  'UI',
  'Validation',
  'Xử lý lỗi',
  'Vòng đời',
  'Liên phân hệ',
  'Bằng chứng',
  'QA',
  'End User',
  'BA',
  'AI Agent',
];
export function coverage(measured) {
  const features = [];
  const qa = kb
    .getQuestionAnswers()
    .map((r) => ({ id: r.id, module: key(r.moduleNameVi), content: key(r.questionVi) }));
  const perms = kb.getPermissionRulesIndex(),
    rules = kb.getBusinessRulesIndex();
  const audits = Map.groupBy(perms, (x) => x.moduleId + '|' + key(x.actionVi));
  const overlaps = [...audits.values()]
    .filter((g) => new Set(g.map((e) => e.summaryVi)).size > 1)
    .map((rs) => ({ module: rs[0].moduleNameVi, action: rs[0].actionVi, ids: rs.map((r) => r.id) }));
  const ids = (rows) => rows.map((r) => r.id);
  for (const m of kb.getModulesDirectory())
    for (const feature of m.subFeaturesVi) {
      const module = m.nameVi;
      const f = key(feature);
      const matches = (r) => r.moduleId === m.id && key(r.entityVi) === f;
      const p = kb.getPermissionRulesByModule(m.id).filter(matches);
      const b = kb.getBusinessRulesByModule(m.id).filter(matches);
      const onTopic = (rows, caption) =>
        rows.filter((r) => key(r.moduleNameVi) === key(module) && key(caption(r)).includes(f));
      const doc = qa.filter((r) => r.module === key(module) && r.content.includes(f));
      const ui = kb
        .getScreens()
        .filter(
          (r) =>
            key(r.featureGroupVi) === key(module) &&
            key([r.screenNameVi, ...r.requiredPermissionsVi].join(' ')).includes(f),
        );
      const lc = onTopic(kb.getLifecycles(), (r) => r.entityNameVi);
      const trouble = onTopic(kb.getTroubleshooting(), (r) => r.errorMessageVi + ' ' + r.causeVi);
      const flow = onTopic(kb.getCreationFlows(), (r) => r.entityNameVi);
      const cfg = onTopic(kb.getSystemSettings(), (r) => [r.settingNameVi, ...r.relatedFeaturesVi].join(' '));
      const automation = onTopic(kb.getAutomations(), (r) => r.triggerEventVi + ' ' + r.descriptionVi);
      const evidence = [...doc, ...p, ...b, ...ui, ...lc, ...trouble, ...flow, ...cfg, ...automation];
      const conditions = [
        ...p.filter((r) => r.mustSatisfyAllVi.length || r.satisfyAnyOfVi.length || r.stateConditionsVi.length),
        ...b.filter((r) => r.rulesVi.length),
      ];
      const exceptions = [...p, ...b, ...lc].filter((r) => r.blockedWhenVi.length);
      const attempts = measured.filter((r) => r.module === module && key(r.feature ?? '') === f);
      const out = (role) => attempts.filter((r) => r.role === role && r.result === 'Pass').map((r) => r.id);
      const refs = [
        ids(doc),
        ids(b),
        ids(conditions),
        ids(exceptions),
        ids(p),
        ids(ui),
        ids(b.filter((r) => r.category === 'validation')),
        ids(trouble),
        ids(lc),
        ids(flow.filter((r) => r.createsVi?.length)),
        ids(evidence),
        ...['QA_TESTER', 'CUSTOMER', 'BUSINESS_ANALYST', 'AI_AGENT'].map(out),
      ];
      features.push({
        module,
        feature,
        settings: ids(cfg),
        automation: ids(automation),
        checks: refs.map((refs, i) => ({
          status: refs.length ? 'VERIFIED_PARTIAL' : i >= 11 || i === 9 ? 'NOT_VERIFIED' : 'MISSING',
          refs,
        })),
      });
    }
  return {
    labels,
    features,
    overlaps,
    counts: {
      permissions: perms.length,
      rules: rules.length,
      screens: kb.getScreens().length,
      qa: qa.length,
      features: features.length,
      modules: kb.getModulesDirectory().length,
    },
    summary: labels.map((name, i) => [
      name,
      features.filter((f) => f.checks[i].refs.length).length,
      features.filter((f) => f.checks[i].status === 'MISSING').length,
      features.filter((f) => f.checks[i].status === 'NOT_VERIFIED').length,
    ]),
  };
}
