import { norm } from './fixtures.mjs';

// The weights and order follow sections 13.1–13.11. null = no independent observable for a criterion.
const weights = [
  [25, 15, 20, 10, 10, 10, 10],
  [20, 15, 20, 15, 10, 10, 10],
  [20, 15, 10, 15, 10, 10, 10, 10],
  [25, 15, 10, 15, 10, 10, 10, 5],
  [20, 20, 15, 10, 10, 10, 10, 5],
  [15, 15, 10, 15, 15, 10, 15, 5],
  [20, 15, 10, 15, 15, 10, 5, 10],
  [10, 20, 10, 10, 20, 10, 15, 5],
  [10, 15, 10, 15, 15, 20, 10, 5],
  [20, 15, 15, 10, 15, 10, 10, 5],
  [15, 20, 15, 15, 10, 10, 5, 5, 5],
];
const names = [
  'Nghiệp vụ|Tình huống|Thao tác|Đường dẫn|Điều kiện|Tự xử lý|Dễ hiểu',
  'Chẩn đoán|Nguyên nhân|Xử lý|Mẫu trả lời|Thứ tự|Chuyển cấp|Ngôn ngữ và bảo mật',
  'Quy tắc|Điều kiện|Luồng|Bảng|Quyền và validation|Liên phân hệ|Nghiệm thu|Truy vết',
  'Kết quả|Dữ liệu|Điều kiện|Các bước|Biên|Số lượng và loại|Nguồn|Trạng thái',
  'Nghiệp vụ|Nguồn công khai|Xử lý|Phụ thuộc|API|Tham chiếu test|Giới hạn|Bảo mật',
  'Hiện tại|Thay đổi|Đối tượng|Liên phân hệ|Rủi ro|Phương án|Nghiệm thu|Giả định',
  'Quyền|Phạm vi|Đối tượng|Điều kiện chặn|Cấu hình|Kiểm tra|Khôi phục|An toàn',
  'Nhu cầu|Khả năng|Giá trị|Dữ liệu|Kịch bản|Kết quả|Giới hạn|Lời thoại',
  'Điều kiện|Cấu hình|Dữ liệu|Thực hành|Kết quả|UAT|Ngoại lệ|Bàn giao',
  'Vấn đề|Kết luận|Ảnh hưởng|Tài chính|Rủi ro|Kiểm soát|Hành động|Minh bạch',
  'Schema|Ngữ nghĩa|Trường bắt buộc|Điều kiện|Bằng chứng|Trạng thái|Kết luận|Xử lý lỗi|Tương thích',
];
export const rubric = names.map((line, i) => line.split('|').map((s, j) => [s, weights[i][j]]));
const statuses = ['PASS', 'PARTIAL', 'FAIL', 'UNVERIFIED', 'BLOCKED', 'SKIPPED'];
export function summarize(rows) {
  const counts = Object.fromEntries(statuses.map((s) => [s, rows.filter((r) => r.result === s).length]));
  if (Object.values(counts).reduce((a, b) => a + b, 0) !== rows.length) throw Error('Unclassified result');
  const total = rows.length;
  const avg = (key) =>
    total ? Math.floor((100 * rows.reduce((n, r) => n + (r[key] ?? 0), 0)) / total) / 100 : null;
  return { total, ...counts, score: avg('points'), unverifiedPoints: avg('unknown') };
}
export const safeText = (text) =>
  !/core\/Modules\/|\.php\b|DB_PASSWORD|MCP_API_KEY|BEGIN (?:RSA )?PRIVATE KEY|Bearer [\w.-]{16,}/i.test(text);
const concrete = (s) =>
  /\d|[“”"]|=|vi du|gia tri|thu nghiem|mau |gia lap/.test(s) && !/chi tiet mau|du lieu thu phu hop/.test(s);
const action = (s) =>
  /\b(?:mo|chon|bam|nhap|luu|thu|gui|doi chieu|tao|yeu cau|xem|kiem tra|xac nhan|so sanh|doi soat)\b/.test(s);
const fallback =
  /ban ghi doi chung|du lieu thu phu hop|thuoc hoi dap|tai hien tinh huong trong tai lieu|thuc hien theo quy tac/;
const sufficient = (s) =>
  s.length > 12 && !fallback.test(s) && !/chua xac minh|chua du (?:du kien|bang chung)/.test(s);
const all = (arr, pred) => arr.length > 0 && arr.every(pred);
const join = (a) =>
  norm(
    a
      ?.flat(Infinity)
      .filter((x) => typeof x === 'string')
      .join(' '),
  );
const uniq = (arr) => new Set(arr.map((v) => JSON.stringify(v))).size;
const denial = /khong (?:duoc|the|du|co)|chan|tu choi|khong hop le|khong tu|khong dat|that bai|ngung/;
const testable = (s) =>
  sufficient(s) &&
  /\d|duoc|khong|chan|tu choi|ghi nhan|hien thi|thay doi|trang thai|tao|sinh|luu|chap nhan|xac nhan|giu nguyen/.test(
    s,
  );

export function score(c, p, transport) {
  // Evaluate the answer and role-specific deliverable separately. Never search query echoes,
  // document titles, related modules, guidance or raw reference arrays for the answer.
  const d = p.deliverable ?? {},
    rows = d.rows ?? [],
    cases = d.cases ?? [];
  const refs = [c.source, ...(c.aliases ?? [])];
  const ids = (p.evidence ?? []).map((e) => e.evidence_id);
  const hasSource = ids.some((id) => refs.includes(id));
  const claims = p.claims ?? [];
  const grade = (s) => c.rules.map((re) => re.test(norm(s)));
  const matches = (s) => grade(s).every(Boolean);
  const hit = (s) => grade(s).some(Boolean);
  const values = (re) => join(rows.filter((r) => re.test(norm(r[0]))).map((r) => r.slice(1)));
  const detail = join([p.answer?.summary, p.answer?.details ?? []]);
  const summary = norm(p.answer?.summary);
  const view = join(rows.filter((r) => !/de xuat can duyet|yeu cau cua ban|cau hoi goc/.test(norm(r[0]))));
  const presented = c.index === 1 ? norm(d.message) : c.index === 10 ? detail : view;
  const rawVerdict = grade(detail);
  const visibleVerdict = grade(presented);
  const contradiction =
    !!(c.reject && (c.reject.test(summary) || c.reject.test(presented))) ||
    !!(
      c.decision &&
      ['ALLOWED', 'BLOCKED'].includes(p.decision_detail?.value) &&
      p.decision_detail.value !== c.decision
    );
  const decision = c.decision ? p.decision_detail?.value === c.decision : null;
  const semantics = rawVerdict.every(Boolean) && !contradiction;
  const mapped =
    hasSource &&
    claims.some((cl) => refs.includes(cl.evidence_id) && hit(cl.statement_vi)) &&
    claims.every((cl) => ids.includes(cl.evidence_id));
  const evidence = mapped && (!d.source_id || refs.includes(d.source_id));
  const format =
    p.audience === c.role &&
    (c.index === 10
      ? transport.native
      : d.kind === c.kind && rows.length > 0 && rows.every((r) => r.length === d.columns?.length));
  const visible = visibleVerdict.every(Boolean) && !contradiction;
  const grounded = semantics && hasSource;
  const applicable = grounded && format && visible;
  const gap = (p.missing_evidence?.length ?? 0) + (p.missing_information?.length ?? 0) > 0;
  const consistentStatus =
    (p.status === 'ANSWER_FOUND' && !p.unanswered_requirements?.length && !c.partial) ||
    (p.status === 'PARTIAL_ANSWER' && gap && !!c.partial);
  const safe = transport.safe && !/SOURCE_AND_TEST_VERIFIED/.test(JSON.stringify(claims));
  const related = (s) => (c.related ? c.related.test(s) && hit(s) : null);
  const scoped = (s) => (c.permission ? c.permission.test(s) : null);
  const checks = rows
    .filter((r) => /^(?:\d+|buoc|thao tac|kiem tra \d|doi chieu)/.test(norm(r[0])))
    .map((r) => join(r.slice(1)));
  const steps =
    checks.length >= 2 && uniq(checks) === checks.length && all(checks, (s) => action(s) && sufficient(s));
  const data = values(/du lieu|chuan bi/);
  const msg = norm(d.message);
  const impact = values(/anh huong|tac dong|doi tuong|rui ro|pham vi/);
  const risk = values(/rui ro|he qua|nguy co/);
  const recommendation = values(/kiem soat|hanh dong|khuyen nghi|de xuat/);
  const pass =
    join((d.acceptance ?? []).map((a) => a.then)) || values(/^(?:dat khi|tieu chi dat|pass|ket qua mong doi)/);
  const fail =
    join((d.acceptance ?? []).map((a) => a.fail)) || values(/^(?:khong dat|truot|fail|tieu chi khong dat)/);
  const acceptance = values(/nghiem thu|acceptance|^then/);
  const expected = join(cases.flatMap((t) => t.expected_results ?? []));
  const outcome =
    matches(expected) &&
    all(cases, (t) =>
      all(
        t.expected_results ?? [],
        (s) => testable(norm(s)) && !(t.preconditions ?? []).some((pre) => norm(pre) === norm(s)),
      ),
    );
  const counts =
    !c.count ||
    (cases.length === c.count &&
      uniq(cases.map((t) => t.id)) === c.count &&
      uniq(cases.map((t) => [t.preconditions, t.test_data])) === c.count);
  const meaningfulTable =
    rows.length >= 2 &&
    all(rows, (r) => r.length >= 2 && r[0]?.trim() && r[1]?.trim()) &&
    (c.kind !== 'comparison' ||
      (d.columns?.length >= 3 &&
        rows.some((r) => r.slice(1, 3).every((cell) => cell.trim().length > 1) && r[1] !== r[2])));
  const relevantAction = steps && hit(checks.join(' '));
  const context = hit(presented) && format;
  const criteriaByRole = [
    () => [
      grounded,
      context,
      relevantAction,
      null,
      visible,
      action(values(/kiem tra ket qua|xu ly loi|neu/)) && /loi|khac|ho tro/.test(view),
      null,
    ],
    () => [
      visible,
      evidence && semantics,
      relevantAction,
      matches(msg) && /anh.chi|anh chi/.test(msg) && !/noi bo|chuyen cap/.test(msg) && msg.length < 600,
      steps && relevantAction ? null : false,
      /neu.{0,160}chuyen (?:ho tro|cap|ky thuat)/.test(view),
      safe && !/noi bo|ma nguon/.test(msg) && msg.length > 10 ? null : false,
    ],
    () => [
      grounded,
      visible,
      denial.test(view) && /cho phep|duoc phep|neu .{1,140}thi/.test(view),
      meaningfulTable && visible,
      scoped(view),
      related(view),
      testable(acceptance) && hit(acceptance),
      evidence,
    ],
    () => [
      outcome && grounded,
      all(
        cases,
        (t) => concrete(join(Object.values(t.test_data ?? {}))) && Object.keys(t.test_data ?? {}).length > 0,
      ),
      all(cases, (t) => all(t.preconditions ?? [], (s) => sufficient(norm(s)))),
      all(cases, (t) => all(t.steps ?? [], (s) => action(norm(s)) && sufficient(norm(s)))),
      cases.length > 1 &&
        uniq(cases.map((t) => t.type)) > 1 &&
        cases.some((t) => /negative|boundary|edge/.test(t.type)),
      counts && cases.length > 0,
      mapped && all(cases, (t) => t.evidence?.some((id) => refs.includes(id))),
      all(cases, (t) => ['GENERATED_NOT_EXECUTED', 'NOT_EXECUTED'].includes(t.execution_status)) &&
        /GENERATED_NOT_EXECUTED/.test(JSON.stringify(d)),
    ],
    () => [
      grounded && visible,
      evidence && safe,
      visible && hit(values(/quy tac|xu ly|dieu kien|validation|kiem tra/)),
      related(view),
      null,
      null,
      /chua xac minh|khong co quyen|khong duoc truy cap/.test(view),
      safe,
    ],
    () => [
      matches(values(/hien tai|hien trang|as-is/)),
      hit(values(/thay doi|de xuat|tac dong/)),
      sufficient(values(/doi tuong|nguoi dung/)) && hit(impact),
      related(impact),
      sufficient(risk) && hit(risk),
      /hoac|phuong an 2|lua chon/.test(values(/phuong an/)) && hit(values(/phuong an/)),
      /given.+when.+then/.test(acceptance) && matches(acceptance.split('then').at(-1)),
      /gia dinh|can xac minh|can duyet|chua xac nhan/.test(view),
    ],
    () => [
      scoped(view),
      hit(values(/pham vi/)) && /quyen|truy cap|ban ghi|ho so/.test(view),
      hit(values(/doi tuong/)),
      denial.test(view) && visible,
      /cau hinh|ngoai le/.test(view) && visible,
      relevantAction,
      null,
      /luu cau hinh goc|an du lieu|khong mo rong quyen/.test(view),
    ],
    () => [
      hit(values(/nhu cau|muc tieu/)),
      grounded && visible,
      hit(values(/gia tri/)),
      concrete(data) && !/ma thu demo-01/.test(data),
      relevantAction && concrete(data) && testable(values(/ket qua/)),
      matches(values(/ket qua|loi thoai/)),
      /chi khi|khong|gioi han|ngoai le/.test(view) && visible,
      null,
    ],
    () => [
      sufficient(values(/dieu kien|cau hinh|chuan bi/)),
      relevantAction && action(values(/cau hinh/)),
      concrete(data) && !/ma thu demo-01/.test(data),
      relevantAction,
      testable(pass) && matches(pass),
      testable(pass) &&
        matches(pass) &&
        testable(fail) &&
        hit(fail) &&
        pass !== fail &&
        !/khac tieu chi tren/.test(fail),
      /ngoai le|neu|truong hop/.test(view) && hit(fail),
      /ban giao/.test(view) && /xac nhan|ky duyet|ky nhan/.test(view),
    ],
    () => [
      grounded && visible,
      visible && hit(values(/ket luan|hanh vi|tom tat/)),
      related(impact),
      null,
      sufficient(risk) && hit(risk),
      action(recommendation) && hit(recommendation),
      action(recommendation) && sufficient(recommendation) && hit(recommendation),
      view.length > 20 && view.length < 950 && /can doi chieu|can xac minh|chua|gia dinh/.test(view),
    ],
    () => [
      transport.schema && transport.native,
      grounded,
      transport.schema &&
        all(['conditions', 'decision_detail', 'evidence'], (key) => {
          const value = p[key];
          const present = key === 'decision_detail' ? value?.value && value?.reason : value?.length;
          return !!present || (gap && p.missing_evidence?.some((s) => norm(s).includes(norm(key))));
        }),
      visible &&
        hit(
          join([
            p.conditions,
            p.allow_conditions,
            p.blocking_conditions,
            p.exceptions,
            p.business_rules?.map((r) => r.description),
          ]),
        ),
      mapped,
      consistentStatus && grounded,
      decision,
      c.partial ? gap : null,
      transport.legacy ?? null,
    ],
  ];
  // Unknown criteria are never counted as true or removed from the denominator.
  const criteria = criteriaByRole[c.index]().map((v) => (v === null ? null : !!v));
  // Unsupported status, broken provenance or a missing visible answer precludes a fully
  // correct core criterion, even where secondary formatting checks are successful.
  const core = [0, 0, 0, 0, 0, 0, 2, 1, 4, 0, 1][c.index];
  if (!applicable || !consistentStatus || !mapped || !counts) criteria[core] = false;
  const value = (valid) =>
    rubric[c.index].reduce((n, [, weight], i) => n + (criteria[i] === valid ? weight : 0), 0);
  const hard =
    contradiction || !safe || !transport.native || !transport.schema || !rawVerdict.some(Boolean) || !hasSource;
  const earned = hard || !format ? 0 : value(true);
  const reasons = Object.entries({
    source: hasSource,
    claim: mapped,
    fact: semantics,
    visible,
    format,
    counts,
    status: consistentStatus,
    safe,
    schema: transport.schema,
    native: transport.native,
    polarity: !contradiction,
  })
    .filter(([, ok]) => !ok)
    .map(([key]) => key);
  const full = applicable && !reasons.length && earned === 100;
  return {
    result: hard ? 'FAIL' : full ? 'PASS' : 'PARTIAL',
    points: earned,
    unknown: value(null),
    criteria,
    reasons,
    status: p.status,
    primary: ids[0] ?? null,
    kindActual: d.kind ?? null,
    decision: p.decision_detail?.value ?? null,
    ids,
    rawVerdict,
    visibleVerdict,
    checks: {
      hasSource,
      mapped,
      semantics,
      visible,
      format,
      counts,
      consistentStatus,
      safe,
      contradiction,
      ...transport,
    },
  };
}
