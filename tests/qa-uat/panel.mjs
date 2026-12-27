// Cross-module diagnostic. Source selection is independent of server ranking and responses.
// A module with few eligible rules deliberately reuses a rule across language variations.
import { existsSync } from 'node:fs';
import { hash, fold } from '../quality/fixtures.mjs';
import { read, bank } from '../universal-eval/fixtures.mjs';
import assert from 'node:assert/strict';
const load = (dir, id) => (existsSync('knowledge/vi/' + dir + '/' + id + '.json') ? read(dir + '/' + id) : []);
export const modules = read('modules');
export function records(m) {
  const fields = load('rules', m.id)
    .filter((r) => r.category === 'validation')
    .flatMap((r) =>
      r.rulesVi.flatMap((rule) => {
        const field = rule.match(/^Trường "([^"]+)": (.+)$/u);
        if (!field) return [];
        let action = r.titleVi.replace(/^[^:]+:\s*/, '').replace(/\s*\([^()]+\)$/, '');
        if (!fold(action).includes(fold(r.entityVi))) action += ' ' + r.entityVi;
        return [{ kind: 'field', source: r.id, action, field: field[1], expected: rule }];
      }),
    );
  const rights = load('permissions', m.id)
    .filter((r) => r.requiredSystemPermissionsVi.length)
    .map((r) => ({
      kind: 'right',
      source: r.id,
      action: r.actionVi,
      expected: r.requiredSystemPermissionsVi[0],
      alternatives: r.satisfyAnyOfVi,
      mandatory: r.mustSatisfyAllVi,
    }));
  const order = (a) => hash(a.source + '|' + a.expected);
  const sort = (a, b) => order(a).localeCompare(order(b));
  fields.sort(sort);
  rights.sort(sort);
  const both = [];
  for (let i = 0; i < Math.max(fields.length, rights.length); i++) {
    if (fields[i]) both.push(fields[i]);
    if (rights[i]) both.push(rights[i]);
  }
  if (m.id.startsWith('nhom-e0f9')) {
    const source = 'vi-1931';
    assert.match(bank.get(source).answerVi, /đã ghi nhận bình chọn.+chặn thao tác/);
    both.push({ kind: 'survey', source, expected: 'chặn thao tác', count: 1 });
  }
  if (m.id.startsWith('nhom-5ccf')) {
    const r = load('rules', m.id).find((r) =>
      r.formulaVi.some(
        (s) =>
          s ===
          'Tỷ lệ hoàn thành = Số công việc hoàn thành ÷ Số công việc được giao thuộc phạm vi tính × 100%.',
      ),
    );
    assert(r);
    both.push({ kind: 'formula', source: r.id, expected: 'Tỷ lệ hoàn thành' });
  }
  assert(both.length, m.nameVi);
  return both;
}
function topic(r, m, i) {
  if (r.kind === 'survey')
    return [
      'thử sửa nội dung bài trao đổi có khảo sát đã có người bình chọn',
      'người đăng muốn cập nhật bài có khảo sát sau lượt bình chọn đầu tiên',
      'bài trao đổi có một bình chọn trong khảo sát, thử chỉnh sửa bài',
      'sửa bài đăng chứa khảo sát từng ghi nhận phiếu bầu',
      'chỉnh lại bài khảo sát khi đã phát sinh bình chọn',
    ][i];
  if (r.kind === 'formula')
    return [
      'cách tính tỷ lệ hoàn thành cho chỉ số công việc',
      'đối soát công thức tỷ lệ hoàn thành ở Tính toán chỉ số KPI',
      'tính tỷ lệ hoàn thành của chỉ số công việc bằng dữ liệu giả lập',
      'Tính toán chỉ số KPI, kiểm tra phép tính tỷ lệ hoàn thành',
      'thử công thức tỷ lệ hoàn thành của chỉ số công việc',
    ][i];
  const action =
    i === 2 ? r.action.replace(/^chỉnh sửa /i, 'cập nhật ').replace(/^tạo mới /i, 'thêm mới ') : r.action;
  const field = 'trường “' + r.field + '”';
  const s =
    r.kind === 'field'
      ? [
          'kiểm tra dữ liệu ' + field + ' khi ' + action,
          'ràng buộc dữ liệu lúc ' + action + ', chỉ xét ' + field,
          'thử ' + field + ' lúc ' + action,
          'khi ' + action + ', kiểm tra dữ liệu của ' + field,
          'định dạng trường “' + r.field + '” trong thao tác ' + action,
        ][i]
      : [
          'quyền ' + action,
          'phân quyền cho thao tác ' + action,
          'quyền cần kiểm tra lúc ' + action,
          'điều kiện về quyền khi ' + action,
          'kiểm tra quyền để ' + action,
        ][i];
  return i % 2 ? s + ' trong phân hệ ' + m.nameVi : m.nameVi + ' — ' + s;
}
export function matrix() {
  const out = [];
  for (const m of modules) {
    const options = records(m);
    for (let i = 0; i < 5; i++) {
      const item = options[i % options.length],
        count = item.count ?? 2;
      const stem = topic(item, m, i);
      for (const role of ['QA', 'UAT']) {
        const qa = role === 'QA',
          word = count === 1 ? 'một' : 'hai';
        const request = qa ? 'ca kiểm thử' : 'ca nghiệm thu';
        const question = [
          'Lập ' + count + ' ' + request + ' cho ' + stem + '.',
          'Viết giúp tôi ' + word + ' ' + (qa ? 'kịch bản kiểm thử' : 'tình huống UAT') + ' về ' + stem + '.',
          'Cần ' + word + ' ' + request + ' khi ' + stem + '.',
          fold('Soạn ' + count + ' ' + (qa ? 'test case' : 'ca UAT') + ' cho ' + stem + '.'),
          (qa ? 'Nhóm kiểm thử cần xác nhận ' : 'Tư vấn triển khai cần xác nhận ') + stem + '.',
        ][i];
        const params =
          i === 4 ? { requested_count: count, response_format: qa ? 'test_cases' : 'uat_checklist' } : {};
        out.push({
          ...item,
          id: m.id.slice(5, 9) + '-' + i + '-' + role,
          module: m.nameVi,
          role,
          stem,
          question,
          params,
          count,
          variant: i,
          panel: 'matrix',
        });
      }
    }
  }
  assert.equal(out.length, 520);
  return out;
}
