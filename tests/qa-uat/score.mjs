// No import from product code. Check the actual sample/result pairs, not just
// whether words in a response resemble a business rule.
import { norm } from './history.mjs';
const includes = (a, b) => norm(a).includes(norm(b));
const direction = (s) =>
  /^(?:khong (?:dat|thoa)|bi chan|tu choi)/.test(norm(s)) ? false : /^(?:dat|thoa)/.test(norm(s)) ? true : null;
function validSample(sample, rule) {
  const s = norm(sample);
  if (/bắt buộc nhập/.test(rule) && /^(?:khong truyen|chuoi rong|null)/.test(s)) return false;
  if (/hợp lệ/.test(rule) && /khong ton tai|khong hop le/.test(s)) return false;
  if (/hợp lệ/.test(rule) && /con hieu luc|hop le/.test(s)) return true;
  if (/phải là số|kiểu số/.test(rule)) {
    if (/abc/.test(s)) return false;
    const v = Number(sample.replace(/\s*\(.*$/, '').replace(',', '.'));
    if (!Number.isFinite(v)) return null;
    const min = Number(rule.match(/tối thiểu (-?[\d.]+)/)?.[1] ?? -Infinity);
    const max = Number(rule.match(/tối đa (-?[\d.]+)/)?.[1] ?? Infinity);
    return (!/số nguyên/.test(rule) || Number.isInteger(v)) && v >= min && v <= max;
  }
  if (/kiểu văn bản/.test(rule)) {
    if (/\[.*\]/.test(sample)) return false;
    if (/^[“"].+[”"]$/u.test(sample)) return true;
  }
  if (/định dạng ngày/.test(rule) && /31\/02|không phải ngày/.test(sample)) return false;
  return null;
}
export function match(c, t) {
  const a = t.input,
    b = t.then;
  if (!a || !b) return false;
  if (c.kind === 'survey') return /bình chọn/i.test(a) && /chặn thao tác|chặn sửa/i.test(b);
  if (c.kind === 'formula') {
    const vals = [...a.matchAll(/=\s*(\d+)/g)].map((m) => Number(m[1]));
    return (
      vals.length === 2 &&
      vals[1] > 0 &&
      /Số công việc hoàn thành.*Số công việc được giao/.test(a) &&
      b.includes('Tỷ lệ hoàn thành = ' + (vals[0] / vals[1]) * 100 + '%')
    );
  }
  if (c.kind === 'right') {
    // Where the source explicitly offers another route, missing a single right
    // cannot imply denial. Verify the whole disjunction and the actual selected path.
    if (c.alternatives?.length && !c.mandatory.some((s) => includes(s, c.expected))) {
      if (!c.mandatory.every((s) => includes(t.given, s))) return false;
      if (direction(b) === false)
        return (
          /khong dap ung bat ky/.test(norm(a)) && c.alternatives.every((s) => includes(a, s) && includes(b, s))
        );
      return (
        direction(b) === true &&
        c.alternatives.some((s) => includes(a, s) && includes(b, s)) &&
        !/luu thanh cong|duoc phep luu/.test(norm(b))
      );
    }
    if (
      !includes(a, c.expected) ||
      !includes(b, c.expected) ||
      /lưu thành công|thực hiện thành công|được phép lưu/i.test(b.replace('Chưa kết luận được phép lưu', ''))
    )
      return false;
    const has = /\bco quyen\b/.test(norm(a))
      ? true
      : /\b(?:thieu|khong co) quyen\b/.test(norm(a))
        ? false
        : null;
    return has !== null && direction(b) === has;
  }
  if (c.kind === 'field') {
    const split = a.indexOf(' = ');
    if (split < 0 || !includes(a.slice(0, split), c.field) || !includes(b, c.expected)) return false;
    const correct = validSample(a.slice(split + 3), c.expected);
    return correct !== null && direction(b) === correct;
  }
  if (c.kind === 'workflow') return c.input.test(norm(a)) && c.result.test(norm(b)) && !c.reject?.test(norm(b));
  return false;
}
export function score(c, p, transport) {
  const qa = c.role === 'QA',
    d = p.deliverable;
  const rows = qa
    ? (d?.cases ?? []).map((t) => ({
        given: t.preconditions?.join(' '),
        input: t.test_data?.value,
        when: t.steps?.join(' '),
        then: t.expected_results?.join(' '),
        evidence_id: t.evidence?.[0],
        type: t.type,
        status: t.status,
        execution: t.execution_status,
        synthetic: t.test_data?.source,
      }))
    : (d?.acceptance ?? []);
  const all = (fn) => rows.length > 0 && rows.every(fn);
  const checks = {
    transport,
    role:
      p.audience === (qa ? 'QA_TESTER' : 'IMPLEMENTATION_CONSULTANT') &&
      d?.kind === (qa ? 'test_cases' : 'uat'),
    source: p.evidence?.[0]?.evidence_id === c.source && all((r) => r.evidence_id === c.source),
    count: p.requested_count === c.count && rows.length === c.count,
    data:
      all(
        (t) =>
          t.input?.length >= 3 &&
          t.given?.length > 8 &&
          t.when?.length > 8 &&
          t.then !== t.given &&
          t.then !== t.when &&
          t.type !== 'regression',
      ) && new Set(rows.map((t) => t.input + '|' + t.when)).size === rows.length,
    expected:
      all((t) => match(c, t)) &&
      (c.kind !== 'right' || new Set(rows.map((t) => direction(t.then))).size === c.count),
    contract: qa
      ? all(
          (t) =>
            t.status === 'GENERATED_NOT_EXECUTED' &&
            t.execution === 'NOT_EXECUTED' &&
            /giả lập/i.test(t.synthetic),
        )
      : all((t) => t.fail?.length > 10 && t.fail !== t.then && t.fail !== t.given) &&
        d?.rows?.some((r) => r.includes('Bàn giao')),
    complete: p.status === 'ANSWER_FOUND',
  };
  const lost = Object.keys(checks).filter((k) => !checks[k]);
  return {
    result: !lost.length ? 'PASS' : checks.source && checks.transport && checks.role ? 'PARTIAL' : 'FAIL',
    lost,
    rows,
    status: p.status,
    actual: p.evidence?.[0]?.evidence_id,
  };
}
