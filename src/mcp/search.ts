/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Pure Vietnamese business logic search engine with diacritic-insensitive
 *              matching and Vietnamese business synonym expansion.
 */

import {
  getAutomations,
  getBusinessRulesIndex,
  getChangelogsIndex,
  getDataFieldGroups,
  getDocsIndex,
  getPermissionRulesIndex,
  getScreens,
  getStatuses,
  getCreationFlows,
  getLifecycles,
  getPlaybookSections,
  getQuestionAnswers,
  getSystemSettings,
  getTroubleshooting,
} from './loader.js';

export type SearchScopeVi =
  | 'all'
  | 'permission'
  | 'rule'
  | 'screen'
  | 'field'
  | 'automation'
  | 'status'
  | 'doc'
  | 'changelog'
  | KnowledgeScopeVi;

export const SEARCH_SCOPES_VI = [
  'all', 'permission', 'rule', 'screen', 'field', 'automation', 'status', 'doc', 'changelog',
  'troubleshooting', 'setting', 'lifecycle', 'creation_flow', 'qa_bank', 'playbook',
] as const;

export type KnowledgeScopeVi =
  | 'troubleshooting' | 'setting' | 'lifecycle' | 'creation_flow' | 'qa_bank' | 'playbook';

export interface SearchHitVi {
  type:
    | 'phan_quyen'
    | 'quy_tac_nghiep_vu'
    | 'man_hinh'
    | 'truong_du_lieu'
    | 'tu_dong_hoa'
    | 'trang_thai'
    | 'tai_lieu'
    | 'cap_nhat'
    | KnowledgeScopeVi;
  titleVi: string;
  categoryVi: string;
  summaryVi: string;
  referenceId: string;
  score: number;
}

const VI_SYNONYMS: Array<[string, string[]]> = [
  ['sua', ['chinh sua', 'cap nhat']],
  ['tao', ['tao moi', 'them moi']],
  ['xoa', ['go bo']],
  ['duyet', ['phe duyet']],
  ['so du dau ky', ['ton dau ky', 'ngay chot']],
  ['ton quy', ['so du dau ky', 'quy tien', 'phieu thu', 'phieu chi']],
  ['hach toan', ['but toan', 'so nhat ky chung', 'chung tu hach toan']],
  ['don hang', ['don hang ban', 'don hang mua']],
  ['cong viec', ['du an']],
];

const STOP_WORDS = new Set([
  'ai',
  'co',
  'duoc',
  'the',
  'nao',
  'la',
  'gi',
  'cua',
  'cho',
  'toi',
  'hoi',
  'khi',
  'thi',
  'hay',
  'khong',
  'va',
  'hoac',
  'nhung',
  'nhu',
  'cac',
  'mot',
  'trong',
  've',
  'de',
  'tai',
  'sao',
  'bi',
  'lam',
  'tu',
  'noi',
  'tra',
  'logic',
  'nguoi',
  'khac',
]);

export function normalizeVi(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .replace(/[^a-zA-Z0-9\s]+/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeVi(query: string): string[] {
  let norm = normalizeVi(query);
  const extras: string[] = [];
  for (const [phrase, syns] of VI_SYNONYMS) {
    if (norm.includes(phrase)) {
      extras.push(...syns);
    }
  }
  if (extras.length > 0) {
    norm = `${norm} ${extras.join(' ')}`;
  }
  return Array.from(new Set(norm.split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t))));
}

export function scoreViMatch(
  rawQuery: string,
  tokens: string[],
  primaryText: string,
  secondaryText = '',
): number {
  const pNorm = normalizeVi(primaryText);
  const sNorm = normalizeVi(secondaryText);
  const qNorm = normalizeVi(rawQuery);

  let score = 0;
  if (qNorm.length >= 3) {
    if (pNorm === qNorm) score += 100;
    else if (pNorm.includes(qNorm)) score += 50;
    else if (sNorm.includes(qNorm)) score += 22;
  }

  let matched = 0;
  for (const tok of tokens) {
    if (pNorm.includes(tok)) {
      score += 18;
      matched += 1;
    } else if (sNorm.includes(tok)) {
      score += 8;
      matched += 1;
    }
  }

  if (tokens.length > 1 && matched >= Math.min(tokens.length, 3)) {
    score += 22;
  }

  return score;
}

function normalizePermissionAction(value: string): string {
  return normalizeVi(value)
    .replace(/\b(?:chinh sua|cap nhat)\b/g, 'sua')
    .replace(/\b(?:them moi|tao moi|lap moi)\b/g, 'tao')
    .replace(/\b(?:phe duyet)\b/g, 'duyet')
    .replace(/\b(?:go bo)\b/g, 'xoa');
}

export const PERMISSION_DIRECT_MATCH_FLOOR = 300;

export function scorePermissionMatch(
  query: string, tokens: string[], title: string, action: string, entity: string, summary: string,
): number {
  const base = Math.min(175, scoreViMatch(query, tokens, title + ' ' + action + ' ' + entity, summary));
  const focus = normalizePermissionAction(query)
    .replace(/^.*?\b(?:ai co quyen|ai duoc phep|ai duoc|quyen)\b\s*/, '')
    .replace(/\b(?:cua nguoi khac|thi sao|nhu the nao)\b\s*$/, '')
    .trim();
  const actionNorm = normalizePermissionAction(action);
  const entityNorm = normalizeVi(entity);
  if (!focus || !actionNorm) return base;
  if (focus === actionNorm) return PERMISSION_DIRECT_MATCH_FLOOR + Math.min(100, base);
  const [verb, ...objectParts] = focus.split(' ');
  const object = objectParts.join(' ');
  // For generic orders, the sale and purchase variants directly answer the
  // question. Related warehouse slips or other created objects do not.
  if (verb && object === 'don hang' && /^(?:don hang ban|don hang mua)$/.test(entityNorm)
      && actionNorm === verb + ' ' + entityNorm) return PERMISSION_DIRECT_MATCH_FLOOR + Math.min(100, base);
  if (verb && object && entityNorm === object && actionNorm.startsWith(verb + ' ')) return base + 90;
  return base;
}

const FOCUS_IGNORED_VI = new Set([
  'xin', 'giup', 'vui', 'long', 'noi', 'nhung', 'nhu', 'the', 'nao', 'dau',
]);

const KNOWLEDGE_WEIGHTS: Record<KnowledgeScopeVi, number> = {
  qa_bank: 28,
  playbook: 25,
  troubleshooting: 17,
  setting: 14,
  lifecycle: 14,
  creation_flow: 14,
};

interface FocusedRecordVi {
  id: string;
  type: KnowledgeScopeVi;
  title: string;
  category: string;
  focus: string;
  detail: string;
  answer: string;
  module?: string;
  ranksAfterSpecificAdvice?: boolean;
}

function meaningfulTokenSet(input: string): Set<string> {
  return new Set(input.split(' ').filter((word) =>
    word.length >= 2 && !STOP_WORDS.has(word) && !FOCUS_IGNORED_VI.has(word),
  ));
}

function rewriteFocusedQuery(normalized: string, type?: KnowledgeScopeVi): string {
  const common = normalized
    .replace(/\bdon ban\b/g, 'don hang ban')
    .replace(/\bdon mua\b/g, 'don hang mua')
    .replace(/\bphieu bao ho tro\b/g, 'phieu ho tro');
  switch (type) {
    case 'creation_flow':
      return common.replace(/\b(?:co the|tao tu|lap tu|nguon tao|duoc tao|khoi tao|nhung noi|noi nao|nhung dau)\b/g, ' ');
    case 'lifecycle':
      return common.replace(/\b(?:vong doi|trang thai|cac buoc|cac moc)\b/g, ' ');
    case 'setting':
      return common.replace(/\b(?:cai dat|cau hinh|tac dung|hoat dong)\b/g, ' ');
    default:
      return common;
  }
}

function focusScore(
  query: string, record: Pick<FocusedRecordVi, 'title' | 'focus' | 'detail'> & { type?: KnowledgeScopeVi },
): number {
  const full = normalizeVi(query);
  if (!full) return 0;
  const primary = normalizeVi(record.focus);
  if (full.length >= 3 && full === normalizeVi(record.title)) return 205;
  if (full.length >= 4 && primary.includes(full)) return 145;
  const focus = rewriteFocusedQuery(full, record.type).replace(/\s+/g, ' ').trim();
  if (focus.length >= 3 && focus === normalizeVi(record.title)) return 194;
  const wanted = meaningfulTokenSet(focus);
  if (wanted.size === 0) return 0;

  const primaryTokens = meaningfulTokenSet(primary);
  const detailTokens = meaningfulTokenSet(normalizeVi(record.detail));
  let primaryMatches = 0;
  let detailMatches = 0;
  for (const word of wanted) {
    if (primaryTokens.has(word)) primaryMatches += 1;
    else if (detailTokens.has(word)) detailMatches += 1;
  }
  const matched = primaryMatches + detailMatches;
  if (matched / wanted.size < 0.65 || (primaryMatches === 0 && wanted.size < 3)) return 0;
  const adjacency = focus.length >= 4 && primary.includes(focus) ? 44 : 0;
  return adjacency + Math.min(85, primaryMatches * 17) + Math.min(40, detailMatches * 8)
    + Math.round(18 * matched / wanted.size);
}

function listLabel(label: string, values: string[]): string {
  return values.length ? label + ': ' + values.join('; ') + '.' : '';
}

const summaryLines = (...items: string[]): string => items.filter(Boolean).join('\n');

function knowledgeRecords(scope: KnowledgeScopeVi): FocusedRecordVi[] {
  switch (scope) {
    case 'troubleshooting':
      return getTroubleshooting().map((item) => ({
        id: item.id, type: scope, title: item.errorMessageVi,
        category: 'Xử lý lỗi • ' + item.moduleNameVi,
        focus: item.errorMessageVi + ' ' + item.moduleNameVi,
        module: item.moduleNameVi,
        // A generated record that only restates the constraint is distinct
        // from advice tied to a verified, concrete business operation.
        ranksAfterSpecificAdvice: normalizeVi(item.causeVi).startsWith('dieu kien ma he thong kiem tra khong dat '),
        detail: item.causeVi + ' ' + item.howToResolveVi,
        answer: summaryLines('Nguyên nhân: ' + item.causeVi, 'Cách xử lý: ' + item.howToResolveVi),
      }));
    case 'setting':
      return getSystemSettings().map((item) => ({
        id: item.id, type: scope, title: item.settingNameVi,
        category: 'Cài đặt • ' + item.moduleNameVi,
        focus: item.settingNameVi + ' ' + item.moduleNameVi,
        detail: [item.whereToConfigVi, item.effectWhenEnabledVi, item.effectWhenDisabledVi, ...item.relatedFeaturesVi].join(' '),
        answer: summaryLines(
          item.whereToConfigVi && 'Nơi cài đặt: ' + item.whereToConfigVi,
          item.effectWhenEnabledVi && 'Khi bật hoặc áp dụng: ' + item.effectWhenEnabledVi,
          item.effectWhenDisabledVi && 'Khi tắt hoặc không áp dụng: ' + item.effectWhenDisabledVi,
          listLabel('Tính năng liên quan', item.relatedFeaturesVi),
        ),
      }));
    case 'lifecycle':
      return getLifecycles().map((item) => ({
        id: item.id, type: scope, title: item.entityNameVi,
        category: 'Vòng đời • ' + item.moduleNameVi,
        focus: item.entityNameVi + ' ' + item.moduleNameVi + ' ' + item.statesVi.join(' '),
        detail: [...item.transitionsVi, ...item.blockedWhenVi].join(' '),
        answer: summaryLines(
          listLabel('Trạng thái đã ghi nhận', item.statesVi),
          listLabel('Thao tác và chuyển trạng thái', item.transitionsVi),
          listLabel('Trường hợp bị chặn', item.blockedWhenVi),
        ),
      }));
    case 'creation_flow':
      return getCreationFlows().map((item) => ({
        id: item.id, type: scope, title: item.entityNameVi,
        category: 'Luồng liên kết • ' + item.moduleNameVi,
        focus: item.entityNameVi + ' ' + item.moduleNameVi,
        detail: [...item.sourcesVi, ...item.createsVi].join(' '),
        answer: summaryLines(
          listLabel('Có thể tạo từ', item.sourcesVi),
          listLabel('Đối tượng có thể tạo hoặc liên kết', item.createsVi),
        ),
      }));
    case 'qa_bank':
      return getQuestionAnswers().map((item) => ({
        id: item.id, type: scope, title: item.questionVi,
        category: 'Hỏi đáp • ' + item.moduleNameVi + ' • ' + item.questionType,
        focus: [item.questionVi, item.moduleNameVi, ...item.tags].join(' '),
        detail: item.answerVi,
        answer: item.answerVi,
      }));
    case 'playbook':
      return getPlaybookSections().map((item) => ({
        id: item.id, type: scope, title: item.headingVi + ' — ' + item.playbookTitleVi,
        category: 'Cẩm nang • ' + item.playbookTitleVi,
        focus: item.headingVi + ' ' + item.playbookTitleVi,
        detail: item.contentVi,
        answer: item.contentVi,
      }));
  }
}

const KNOWLEDGE_SCOPES: KnowledgeScopeVi[] = [
  'qa_bank', 'playbook', 'troubleshooting', 'setting', 'lifecycle', 'creation_flow',
];

export function searchKnowledgeScopes(
  query: string, scopes: readonly KnowledgeScopeVi[], limit: number,
): SearchHitVi[] {
  const hits: SearchHitVi[] = [];
  for (const scope of scopes) {
    let records = knowledgeRecords(scope);
    let literalError = '';
    if (scope === 'troubleshooting') {
      const wholeQuery = ' ' + normalizeVi(query) + ' ';
      const exactLabels = records.map((record) => normalizeVi(record.title))
        .filter((label) => label.length >= 12 && wholeQuery.includes(' ' + label + ' '));
      literalError = exactLabels.sort((a, b) => b.length - a.length)[0] ?? '';
      if (literalError) {
        records = records.filter((record) => normalizeVi(record.title) === literalError);
        const words = meaningfulTokenSet(wholeQuery.replace(' ' + literalError + ' ', ' '));
        const contextual = records.map((record) => {
          const moduleWords = meaningfulTokenSet(normalizeVi(record.module ?? ''));
          let matched = 0;
          for (const word of words) if (moduleWords.has(word)) matched += 1;
          return { record, matched };
        });
        const most = Math.max(0, ...contextual.map((row) => row.matched));
        if (most > 0) records = contextual.filter((row) => row.matched === most).map((row) => row.record);
      }
    } else if (scope === 'lifecycle' || scope === 'creation_flow' || scope === 'setting') {
      const requested = normalizeVi(query);
      const focused = rewriteFocusedQuery(requested, scope).replace(/\s+/g, ' ').trim();
      const exact = records.filter((record) => {
        const title = normalizeVi(record.title);
        return title === requested || title === focused;
      });
      if (exact.length > 0) records = exact;
    }
    for (const record of records) {
      const score = literalError ? 205 : focusScore(query, record);
      if (!score || !record.answer.trim()) continue;
      hits.push({
        type: scope, titleVi: record.title, categoryVi: record.category,
        summaryVi: record.answer, referenceId: record.id,
        score: score + KNOWLEDGE_WEIGHTS[scope] - (record.ranksAfterSpecificAdvice ? 10 : 0),
      });
    }
  }
  return hits.sort((a, b) => b.score - a.score || a.titleVi.localeCompare(b.titleVi, 'vi') ||
    a.referenceId.localeCompare(b.referenceId)).slice(0, Math.max(1, Math.min(limit, 40)));
}

export function searchVietnameseLogic(
  query: string,
  scope: SearchScopeVi = 'all',
  limit = 15,
): SearchHitVi[] {
  const tokens = tokenizeVi(query);
  if (tokens.length === 0 && query.trim().length === 0) return [];

  const activeKnowledge = KNOWLEDGE_SCOPES.filter((item) => scope === 'all' || scope === item);
  const hits = searchKnowledgeScopes(query, activeKnowledge, limit);

  if (scope === 'all' || scope === 'permission') {
    for (const p of getPermissionRulesIndex()) {
      const score = scorePermissionMatch(query, tokens, p.titleVi, p.actionVi, p.entityVi, p.summaryVi);
      if (score > 0) {
        hits.push({
          type: 'phan_quyen',
          titleVi: p.titleVi,
          categoryVi: `Phân quyền • ${p.moduleNameVi}`,
          summaryVi: p.summaryVi,
          referenceId: p.id,
          score: score + 18,
        });
      }
    }
  }

  if (scope === 'all' || scope === 'rule') {
    for (const r of getBusinessRulesIndex()) {
      const score = scoreViMatch(query, tokens, r.searchKeywordsVi, r.summaryVi);
      if (score > 0) {
        const catLabel =
          r.category === 'calculation'
            ? 'Công thức & Tính toán'
            : r.category === 'validation'
              ? 'Kiểm tra dữ liệu'
              : 'Điều kiện trạng thái';
        hits.push({
          type: 'quy_tac_nghiep_vu',
          titleVi: r.titleVi,
          categoryVi: `${catLabel} • ${r.moduleNameVi}`,
          summaryVi: r.summaryVi,
          referenceId: r.id,
          score: score + 16,
        });
      }
    }
  }

  if (scope === 'all' || scope === 'status') {
    for (const st of getStatuses()) {
      const score = scoreViMatch(query, tokens, `${st.groupVi} ${st.labelVi}`, st.value);
      if (score > 0) {
        hits.push({
          type: 'trang_thai',
          titleVi: `${st.labelVi} (Giá trị: ${st.value})`,
          categoryVi: `Định nghĩa / Phân loại • ${st.groupVi}`,
          summaryVi: `${st.groupVi}: ${st.labelVi}`,
          referenceId: `${st.groupVi}:${st.value}`,
          score: score + 10,
        });
      }
    }
  }

  if (scope === 'all' || scope === 'field') {
    for (const grp of getDataFieldGroups()) {
      const score = scoreViMatch(
        query,
        tokens,
        `${grp.titleVi} ${grp.moduleNameVi}`,
        `${grp.descriptionVi} ${grp.fieldsVi.slice(0, 12).join(' ')}`,
      );
      if (score > 0) {
        hits.push({
          type: 'truong_du_lieu',
          titleVi: grp.titleVi,
          categoryVi: `Trường dữ liệu • ${grp.moduleNameVi}`,
          summaryVi: grp.fieldsVi.slice(0, 4).join('; '),
          referenceId: grp.id,
          score: score + 8,
        });
      }
    }
  }

  if (scope === 'all' || scope === 'screen') {
    for (const sc of getScreens()) {
      const score = scoreViMatch(
        query,
        tokens,
        `${sc.screenNameVi} ${sc.featureGroupVi}`,
        `${sc.requiredPermissionsVi.join(' ')} ${sc.requiredModulesVi.join(' ')}`,
      );
      if (score > 0) {
        hits.push({
          type: 'man_hinh',
          titleVi: sc.screenNameVi,
          categoryVi: `Màn hình • ${sc.featureGroupVi}`,
          summaryVi:
            sc.requiredPermissionsVi.length > 0
              ? `Yêu cầu quyền: ${sc.requiredPermissionsVi.join(', ')}`
              : 'Màn hình tính năng',
          referenceId: sc.id,
          score,
        });
      }
    }
  }

  if (scope === 'all' || scope === 'automation') {
    for (const auto of getAutomations()) {
      const score = scoreViMatch(
        query,
        tokens,
        `${auto.triggerEventVi} ${auto.moduleNameVi}`,
        `${auto.descriptionVi} ${auto.automaticActionsVi.join(' ')}`,
      );
      if (score > 0) {
        hits.push({
          type: 'tu_dong_hoa',
          titleVi: `Khi ${auto.triggerEventVi}`,
          categoryVi: `Xử lý tự động • ${auto.moduleNameVi}`,
          summaryVi: auto.automaticActionsVi.slice(0, 4).join('; '),
          referenceId: auto.id,
          score,
        });
      }
    }
  }

  if (scope === 'all' || scope === 'doc') {
    for (const d of getDocsIndex()) {
      const score = scoreViMatch(query, tokens, d.titleVi, `${d.headingsVi.join(' ')} ${d.summaryVi}`);
      if (score > 0) {
        hits.push({
          type: 'tai_lieu',
          titleVi: d.titleVi,
          categoryVi: d.categoryVi,
          summaryVi: d.summaryVi || d.headingsVi.slice(0, 4).join(' • '),
          referenceId: d.id,
          score: score + 10,
        });
      }
    }
  }

  if (scope === 'all' || scope === 'changelog') {
    for (const cl of getChangelogsIndex()) {
      const score = scoreViMatch(query, tokens, `${cl.date} ${cl.affectedModulesVi.join(' ')}`);
      if (score > 0) {
        hits.push({
          type: 'cap_nhat',
          titleVi: `Cập nhật nghiệp vụ ngày ${cl.date}`,
          categoryVi: 'Nhật ký cập nhật',
          summaryVi: cl.affectedModulesVi.join(', ') || 'Cập nhật hệ thống',
          referenceId: cl.markdownFile,
          score,
        });
      }
    }
  }

  // Re-score older indexes on their actual customer-facing text to avoid
  // unrelated keyword or synonym overlap dominating aggregate results.
  const relevant = scope !== 'all' ? hits : hits.flatMap((hit) => {
    if (KNOWLEDGE_SCOPES.some((kind) => kind === hit.type)) return [hit];
    const lexical = focusScore(query, {
      title: hit.titleVi, focus: hit.titleVi + ' ' + hit.categoryVi, detail: hit.summaryVi,
    });
    const permissionExact = hit.type === 'phan_quyen' && hit.score >= PERMISSION_DIRECT_MATCH_FLOOR;
    const score = permissionExact ? Math.max(180, lexical) : lexical;
    if (!score) return [];
    const weight = hit.type === 'phan_quyen' ? 21 : hit.type === 'quy_tac_nghiep_vu' ? 14 : 8;
    return [{ ...hit, score: score + weight }];
  });
  return relevant
    .sort((a, b) => b.score - a.score || a.titleVi.localeCompare(b.titleVi, 'vi') ||
      a.referenceId.localeCompare(b.referenceId))
    .slice(0, Math.max(1, Math.min(limit, 40)));
}
