import type { RoleFactBundle } from './role-response-engine.js';
import { canon } from './fact-catalog.js';
import { z } from 'zod';
const item = z.string().min(1);
export const testCaseSchema = z
  .object({
    id: item,
    title: item,
    priority: z.enum(['P0', 'P1', 'P2']),
    type: item,
    preconditions: z.array(item).min(1),
    test_data: z.record(item),
    steps: z.array(item).min(1),
    expected_results: z.array(item).min(1),
    business_rule_ids: z.array(item).min(1),
    evidence: z.array(item).min(1),
    execution_status: z.literal('NOT_EXECUTED'),
  })
  .strict();
type Scenario = z.infer<typeof testCaseSchema>;
export function scenarios(f: RoleFactBundle) {
  const b = f.business;
  if (!b || !['ANSWER_FOUND', 'PARTIAL_ANSWER'].includes(f.status)) return [];
  const s: Scenario[] = [];
  const id = b.evidence_id;
  function add(type: string, title: string, condition: string, data: string, action: string, expected: string) {
    const idx = s.filter((v) => v.type === type).length + 1;
    const code = type === 'positive' ? 'POS' : type === 'negative' ? 'NEG' : type.toUpperCase();
    s.push({
      id: 'TC-' + code + '-' + String(idx).padStart(2, '0'),
      type,
      title,
      priority: type === 'negative' ? 'P0' : 'P1',
      preconditions: [condition],
      test_data: { source: 'Giả lập', value: data },
      steps: [action],
      expected_results: [expected],
      business_rule_ids: [id],
      evidence: [id],
      execution_status: 'NOT_EXECUTED',
    });
  }
  if (id === 'vi-9515') {
    for (const screen of ['Tạo công việc đầy đủ', 'Tạo nhanh dạng ngăn kéo']) {
      add(
        'positive',
        screen + ' chưa giao',
        'Có quyền tạo công việc, dự án còn hiệu lực và chưa khóa.',
        screen + ' · Tên việc “Gọi lại khách mẫu” · Người thực hiện = Chưa có người thực hiện',
        'Mở ' + screen + ', nhập tên, chọn Chưa có người thực hiện, lưu rồi mở lại việc vừa tạo.',
        'Công việc được lưu ở trạng thái Mới tạo, không gán người thực hiện và ngày nhận việc để trống.',
      );
    }
    if (!/khong chon|khong co|chua giao/.test(canon(f.query)))
      add(
        'negative',
        'Automation thiếu người thực hiện',
        'Đang thiết lập hành động tạo công việc tự động.',
        'Automation · Người thực hiện trống',
        'Thử lưu hành động tạo công việc mà không chỉ định người thực hiện.',
        'Không thỏa yêu cầu bắt buộc người thực hiện trong Automation.',
      );
  } else if (id === 'account.create.validation') {
    const inputs = [
      'Mã KH-TEST-01 đã tồn tại, giữ nguyên mã này cho hồ sơ mới.',
      'Giới tính = giá trị ngoài danh mục.',
      'Loại người giới thiệu = đối tượng ngoài danh mục.',
      'Mã người giới thiệu = GT-01, loại để trống.',
      'Định danh mạng xã hội = MXH-01, thiếu tên mạng xã hội.',
    ];
    b.validation
      .slice(0, inputs.length)
      .forEach((v, i) =>
        add(
          'negative',
          v,
          'Có quyền tạo khách hàng. Các trường bắt buộc khác đã hợp lệ.',
          inputs[i]!,
          'Gửi yêu cầu tạo khách hàng với dữ liệu trên và tra lại danh sách.',
          'Từ chối tạo, không phát sinh hồ sơ mới. ' + v,
        ),
      );
  } else if (id.startsWith('order.cancel.') && id !== 'order.cancel.shared') {
    const sale = id.endsWith('sale'),
      name = sale ? 'đơn bán' : 'đơn mua',
      dir = sale ? 'xuất' : 'nhập';
    const pre = 'Đơn còn hiệu lực, thuộc phạm vi xem, có quyền hủy, không giao hàng và chưa hoàn thành.';
    const action = 'Mở ' + name + ', yêu cầu hủy rồi kiểm tra trạng thái đơn.';
    const q = canon(f.query);
    if (!/\bchua (?:xuat|nhap)/.test(q)) {
      add(
        'negative',
        'Chỉ ' + dir + ' một phần',
        pre,
        'Đặt 10, ' + dir + ' 4, trả 0.',
        action,
        'Chặn hủy vì đã ' + dir + ' kho một phần. Đơn không chuyển sang Đã hủy.',
      );
      if (sale) {
        add(
          'negative',
          'Xuất hết chưa trả',
          pre,
          'Đặt 10, xuất 10, trả 0.',
          action,
          'Chặn hủy do toàn bộ lượng xuất chưa được hoàn trả.',
        );
        add(
          'negative',
          'Hai dòng có lượng xuất khác nhau',
          pre,
          'Dòng A đặt 5, xuất 0. Dòng B đặt 5, xuất 2, trả 0.',
          action,
          'Chặn hủy vì dòng B xuất kho một phần.',
        );
      }
      if (!f.constraints?.requested && !f.constraints?.type)
        add(
          'positive',
          'Nhận diện điều kiện chặn ở biên dưới',
          pre,
          'Đặt 10, ' + dir + ' 1, trả 0.',
          'Kiểm tra điều kiện số lượng khi yêu cầu hủy ' + name + '.',
          'Điều kiện chặn hủy do ' + dir + ' một phần được kích hoạt.',
        );
    }
    if (!/da (?:xuat|nhap)/.test(q))
      add(
        'permission',
        'Thiếu quyền hủy',
        'Được xem ' + name + ' nhưng không có quyền hủy.',
        name + ' đang có hiệu lực, chưa ' + dir + ' kho.',
        action,
        'Không được hủy ' + name + ' vì thiếu quyền hủy.',
      );
  } else if (id === 'vi-10076') {
    for (const [v, cond, expect] of [
      [
        'V1',
        'Chiến dịch đang mở, hiệu lực, không trùng cơ hội.',
        'Dùng hồ sơ cũ để tạo cơ hội, không tạo thêm khách hàng trùng.',
      ],
      ['V2', 'Đã ánh xạ cột email, dùng dòng chưa đọc.', 'Bỏ qua khách trùng, không tạo cơ hội trực tiếp.'],
    ] as const) {
      const query = canon(f.query);
      if (/\bv[12]\b/.test(query) && !query.includes(v.toLowerCase())) continue;
      add(
        'integration',
        'Google Sheets ' + v + ' gặp email trùng',
        cond + ' Không cho trùng email.',
        'Đã có KH-01 với email kh01@example.invalid. Dòng mới cùng email.',
        'Đồng bộ dòng mẫu qua ' + v + ', tra danh sách khách và cơ hội của KH-01.',
        expect,
      );
    }
  } else if (id === 'fund.current.balance') {
    for (const [time, total] of [
      ['09:00:00', '100'],
      ['09:00:01', '130'],
    ] as const)
      add(
        'boundary',
        'Phiếu thu lúc ' + time,
        'Tính lại toàn bộ tồn quỹ, mốc 09:00:00 cùng ngày, đầu kỳ 100, không phát sinh khác.',
        'Phiếu thu hoàn thành 30 lúc ' + time,
        'Tính lại số tồn hiện tại rồi so số dư.',
        'Tồn quỹ = ' + total + '. Chỉ tính chứng từ sau mốc chốt.',
      );
  } else {
    const op = b.action;
    for (const p of f.review?.permissions ?? [])
      add(
        'permission',
        'Kiểm tra quyền ' + p,
        'Đã xác định phạm vi ' + b.entity + '.',
        'Tài khoản A thiếu quyền ' + p + '.',
        'Dùng tài khoản A yêu cầu ' + op + '.',
        'Không đạt điều kiện quyền ' + p + ' cho thao tác ' + op + '.',
      );
    for (const v of b.validation)
      if (/bắt buộc nhập/.test(v))
        add(
          'negative',
          'Thiếu trường bắt buộc',
          b.entity,
          'Để trống ' + v.split(':')[0],
          'Gửi dữ liệu để ' + op + '.',
          'Không đạt kiểm tra bắt buộc. ' + v,
        );
    for (const block of b.blocking)
      add('negative', op, b.entity, block, 'Yêu cầu ' + op + '.', 'Không được thực hiện vì ' + block);
    if (!s.length && !f.constraints?.requested) {
      add(
        'regression',
        'Xác nhận nội dung ' + b.entity,
        'Đọc đúng phạm vi ' + b.scope + '.',
        f.evidence[0]!.title_vi,
        'Tra cứu ' + b.action + ' trong tài liệu nghiệp vụ.',
        'Nội dung cần xác nhận trong tài liệu — ' + f.coreSummaryVi,
      );
    }
  }
  return s
    .filter((t) => !f.constraints?.type || t.type === f.constraints.type)
    .slice(0, f.constraints?.requested ?? 10);
}
