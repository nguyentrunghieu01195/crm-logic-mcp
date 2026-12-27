// Input domains and expected results for reviewed product rules, shared by QA, UAT and acceptance criteria.
import type { RoleFactBundle } from './role-response-engine.js';
import { canon } from './fact-catalog.js';
import type { Example } from './fact-profile.js';
export function ruleExamples(f: RoleFactBundle) {
  const b = f.business!,
    id = b.evidence_id;
  const examples: Example[] = [];
  function add(type: string, title: string, given: string, input: string, action: string, expected: string) {
    examples.push({ type, title, given, input, action, expected });
  }
  if (id === 'account.create.validation') {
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
          'negative',
          'Nhận diện điều kiện chặn ở biên dưới',
          pre,
          'Đặt 10, ' + dir + ' 1, trả 0.',
          'Kiểm tra điều kiện số lượng khi yêu cầu hủy ' + name + '.',
          'Điều kiện chặn hủy do ' + dir + ' một phần được kích hoạt.',
        );
    }
    if (sale && f.evidence.some((e) => e.evidence_id === 'vi-10081'))
      examples.push({
        type: 'positive',
        title: 'Đối chứng · đơn chưa xuất',
        given: 'Đơn bán Đã duyệt còn hiệu lực, trong phạm vi xem, đủ quyền hủy và không có vận đơn.',
        input: 'Đặt 10, xuất 0, không có phiếu kho liên kết.',
        action,
        expected: 'Được hủy, trạng thái chuyển sang Đã hủy.',
        source: 'vi-10081',
      });
    if (!/da (?:xuat|nhap)/.test(q))
      add(
        'permission',
        'Thiếu quyền hủy',
        'Được xem ' + name + ' nhưng không có quyền hủy.',
        name + ' đang có hiệu lực, chưa ' + dir + ' kho.',
        action,
        'Không được hủy ' + name + ' vì thiếu quyền hủy.',
      );
  }
  return examples;
}
