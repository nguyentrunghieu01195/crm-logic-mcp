// For explicit test design requests, look for the operation AND a checkable
// consequence. Do not select a document solely because it can yield a test.
import { getQuestionAnswers } from './loader.js';
import { supportsState } from './condition-truth.js';
import { settingOperation } from './setting-operation.js';
import { canon } from './fact-catalog.js';
import { externalPurpose } from './business-focus.js';
import { requestScope } from './requirements.js';
import { compileChain, scenario } from './procedure-chain.js';
import { selectBranch } from './process-branches.js';
import { documentCheck } from './document-checks.js';
import type { SearchHitVi } from './search.js';
import type { Example } from './fact-profile.js';

// Do not join “công bố. Qua …” into “bỏ qua”, or “bù trừ. Khi …” into “trừ khi”.
const sentencesForScope = (text: string) =>
  text
    .split(/(?<=[.!?])\s+/u)
    .map(canon)
    .join('. ');
function permitted(query: string) {
  return (
    !externalPurpose(query) &&
    !/\b(?:phien ban (?:cu|moi|\d+)|v\d+|api|web|mobile|ios|android|webhook|ngoai tru|ngoai pham vi|thay vi|tru khi|bo qua quyen|khong dung(?! la)|chua xac minh)\b/.test(
      canon(query),
    )
  );
}
function proof(hit: SearchHitVi, example: Example, settings: string[] = []): SearchHitVi {
  const steps = example.sequence ?? [example.action];
  return {
    ...hit,
    review: {
      scope: hit.categoryVi,
      operation: example.title,
      status: 'ANSWER_FOUND',
      verified: false,
      missing: [],
      permissions: [],
      blockers: [],
      related: [],
      steps,
      profile: {
        kind: settings.length ? 'CONFIGURATION' : 'DOCUMENT',
        required: [example.given],
        steps,
        settings,
        examples: [example],
      },
    },
  };
}

export function settingExperiment(query: string): SearchHitVi | undefined {
  const q = ' ' + canon(query) + ' ';
  if (externalPurpose(query) || /\b(?:phien ban (?:cu|moi)|webhook|ngoai pham vi|chua xac minh)\b/.test(q))
    return;
  const edit = settingOperation(query);
  if (!edit) return;
  const { r, on, action, data } = edit;
  const result = on ? r.effectWhenEnabledVi : r.effectWhenDisabledVi;
  const expected = edit.calculation ? result + ' ' + edit.calculation : result;
  if (
    !result ||
    !r.whereToConfigVi ||
    /\b(?:chua xac minh|chua co can cu|khong du can cu|chua ro|chua thay|chua ghi nhan|khong ap dung cho)\b/.test(
      canon(result),
    ) ||
    /[|…]/.test(result)
  )
    return;

  const rule = canon(
    r.settingNameVi + ' ' + result + ' ' + r.moduleNameVi + ' ' + r.relatedFeaturesVi.join(' '),
  );
  const requested =
    q.match(
      /\b(?:xoa|huy|khoi phuc|gui lai|hang loat|dong bo|khong co quyen|thieu quyen|ngoai ky|da khoa|chua duyet|da duyet)\b/g,
    ) ?? [];
  if (requested.some((v) => !rule.includes(v))) return;
  const item = scenario(
    'Đối chiếu tác động khi ' + action,
    (edit.readOnly
      ? 'Chuẩn bị bản thử có quyền xem cấu hình và đối chiếu kỳ áp dụng'
      : 'Dùng môi trường thử có quyền thay đổi cài đặt. Ghi lại cấu hình gốc, giữ nguyên quyền và dữ liệu đối chứng') +
      (edit.precondition ? '. Điều kiện áp dụng — ' + edit.precondition : ''),
    action +
      ' cho bản thử A01. ' +
      (data ? data + '. ' : '') +
      (edit.readOnly ? 'Đối chiếu với kỳ có bản hiệu lực' : 'Dùng cùng dữ liệu trước và sau đổi cấu hình'),
    [
      r.whereToConfigVi,
      action + (edit.readOnly ? ' tại kỳ thử' : ' và đọc lại giá trị đã lưu'),
      'Thực hiện lại nghiệp vụ ' +
        (r.relatedFeaturesVi.slice(0, 2).join(' và ') || r.moduleNameVi) +
        (data ? ' với dữ liệu thử “' + data + '”' : '') +
        ' trên A01. So sánh kết quả theo đúng phạm vi của tùy chọn' +
        (edit.readOnly ? '' : ', sau đó khôi phục cấu hình thử ban đầu'),
    ],
    expected,
    (edit.readOnly ? 'Kết quả kỳ thử' : 'Tùy chọn không được lưu hoặc kết quả trong phạm vi đã nêu') +
      ' không khớp với “' +
      expected +
      '”',
  );
  return proof(
    {
      type: 'setting',
      referenceId: r.id,
      titleVi: r.settingNameVi,
      categoryVi: r.moduleNameVi,
      summaryVi: action + '. ' + r.whereToConfigVi + ' ' + result,
      score: 900,
    },
    item,
    [action],
  );
}

function grams(text: string) {
  const words = canon(text).split(' ');
  return new Set(words.slice(1).map((w, i) => words[i] + ' ' + w));
}
type Doc = ReturnType<typeof getQuestionAnswers>[number];
type Records = { row: Doc; title: Set<string>; answer: Set<string> };
const byBank = new WeakMap<object, Map<string, Records[]>>();
function index() {
  const bank = getQuestionAnswers();
  const known = byBank.get(bank);
  if (known) return known;
  const postings = new Map<string, Records[]>();
  for (const row of bank) {
    if (row.answerVi.length > 1500) continue;
    const title = grams(row.questionVi);
    const entry = { row, title, answer: grams(row.answerVi) };
    for (const pair of title) {
      const list = postings.get(pair) ?? [];
      list.push(entry);
      postings.set(pair, list);
    }
  }
  byBank.set(bank, postings);
  return postings;
}
export function sequenceEvidence(query: string, onMissing?: (note: string) => void): SearchHitVi | undefined {
  if (!permitted(query)) return;
  const q = canon(query);
  if (
    q.split(' ').length < 6 ||
    /\b(?:khong co quyen|thieu quyen|chi co quyen|bo qua|khong can|bat ke)\b/.test(sentencesForScope(query))
  )
    return;
  const terms = grams(q),
    postings = index();
  const hits = new Map<Records, number>();
  for (const term of terms) {
    const list = postings.get(term);
    if (!list || list.length > 650) continue;
    for (const entry of list) hits.set(entry, (hits.get(entry) ?? 0) + 1);
  }
  const requested = requestScope(query).integration;
  const options = [];
  for (const [entry, n] of hits) {
    if (n < 2) continue;
    const { row, title, answer } = entry;
    const common = [...terms].filter((t) => title.has(t) || answer.has(t));
    if (common.length < 3 || !common.some((t) => answer.has(t))) continue;
    const weight = common.reduce((sum, t) => sum + Math.log(1 + 250 / (postings.get(t)?.length ?? 25)), 0);
    if (weight < 6) continue;
    options.push({ row, weight });
  }
  const matches = [];
  const questions: { weight: number; note: string }[] = [];
  for (const { row, weight } of options.sort((a, b) => b.weight - a.weight).slice(0, 30)) {
    const body = row.answerVi;
    if (
      /[|…]|\.\.\./u.test(body) ||
      /\b(?:chua xac minh|chua ro|tuy thuoc|ngoai tru|tru khi|ngoai le|chua du can cu|chua the ket luan)\b/.test(
        sentencesForScope(body),
      )
    )
      continue;
    const context = row.questionVi + ' ' + body;
    if (requested.length && !requested.every((x) => requestScope(context).integration.includes(x))) continue;
    const sentences = body.split(/(?<=[.!?])\s+/u);
    const explicit = documentCheck(row.questionVi, body, query);
    const chain = explicit
      ? undefined
      : compileChain(sentences, query, onMissing ? (note) => questions.push({ weight, note }) : undefined);
    const item = explicit ?? (chain ?? selectBranch(sentences, query)?.examples)?.[0];
    if (item && /\bduoc phep\b/.test(q) && !/(?:cho phep|duoc phep|bi chan|tu choi)/.test(canon(item.expected)))
      continue;
    if (!item || (explicit && /\bkhong (?:phai|dung la)\b/.test(q))) continue;
    const source = ' ' + canon(context) + ' ';
    const extra =
      q.match(
        /\b(?:khoi phuc|huy|xoa|hang loat|gui lai|da khoa|bi khoa|da xoa|da huy|da duyet|chua duyet|ngoai ky|da chot|da dong|khong con hieu luc)\b/g,
      ) ?? [];
    if (
      extra.some(
        (x) =>
          !source.includes(' ' + x + ' ') &&
          !(!explicit && (chain?.length || item.given.includes('(')) && supportsState(item.given, query, x)) &&
          !(x === 'da dong' && q.includes('mo lai') && source.includes(' mo lai ')),
      )
    )
      continue;
    // Short, generic noun matches require independent support for the action.
    if (!explicit && !chain && item.input.split(' ').length < 6) continue;
    matches.push({ row, weight, item });
  }
  const best = matches[0];
  const ask = questions[0];
  // Do not replace a specific but unresolved procedure with a weaker
  // result just because the latter can produce an example.
  if (
    ask &&
    (!best || ask.weight >= 1.25 * best.weight) &&
    (!questions[1] || ask.weight >= 1.25 * questions[1].weight)
  ) {
    onMissing?.(ask.note);
    return;
  }
  if (!best || (matches[1] && best.weight < 1.25 * matches[1].weight)) return;
  const { row, item } = best;
  return proof(
    {
      type: 'qa_bank',
      referenceId: row.id,
      categoryVi: row.moduleNameVi,
      titleVi: row.questionVi,
      summaryVi: row.answerVi,
      score: 820,
    },
    item,
  );
}
