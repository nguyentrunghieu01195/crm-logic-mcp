// New questions on other settings. The same effects may occur in older FAQ
// documents, so this is a validation set, separate from the independent panel.
import { read } from '../universal-eval/fixtures.mjs';
import { hash } from '../quality/fixtures.mjs';
import { history, norm } from './history.mjs';
import { paired } from './unseen.mjs';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const examples = [
  [
    'duyet-bao-gia',
    true,
    'Trước khi nhân viên lập báo giá cho khách sỉ, tôi bật “Sử dụng quy trình duyệt Báo giá”. Nhân viên lưu bản chào giá đầu tiên và kiểm tra có qua bước tự duyệt hay không',
    /khong di qua buoc tu duyet.*duyet theo quy trinh/,
  ],
  [
    'chan-sua-don-da-duyet',
    false,
    'Đơn đã hủy nằm trong danh sách của trưởng vùng. Tôi tắt “Không cho phép sửa đơn hàng khi đã duyệt”. Trưởng vùng muốn đổi mô tả nên cần rà điều kiện chặn còn lại',
    /quyen sua.*chan don da huy van ap dung/,
  ],
  [
    'khoa-hach-toan',
    true,
    'Kế toán bật Khóa hạch toán, chọn kỳ quý rồi đặt thời gian cho phép. Nhập chứng từ thuộc kỳ cũ vào đúng ngày mốc để kiểm tra hiệu lực khóa',
    /ngay cuoi ky.*cong so ngay.*tu ngay moc.*bi khoa/,
  ],
  [
    'don-hang-tu-hop-dong-gioi-han-so-luong',
    true,
    'Tôi bật “Không cho phép thay đổi số lượng sản phẩm”. Hợp đồng đã có một đơn được duyệt. Khi lập thêm đơn cho cùng biến thể, người bán cần rà số lượng còn được đặt',
    /khong vuot so luong.*tinh ca cac don da duyet/,
  ],
  [
    'nhanh-vn-dong-bo-don-ban-le',
    false,
    'Tôi tắt tùy chọn Có sử dụng đơn hàng bán lẻ trên kết nối Nhanh VN. Chi nhánh tiếp tục lập đơn tại quầy, tôi rà phạm vi dừng nhận đơn',
    /bo qua dong bo don hang ban le.*khong phai.*toan bo/,
  ],
  [
    'truong-bat-buoc',
    false,
    'Tôi tắt “Bắt buộc nhập trường” trên ô mã phụ. Sau đó nhân viên nhập giá trị sai định dạng vào ô này và gửi biểu mẫu, cần rà các kiểm tra vẫn còn hiệu lực',
    /bo kiem tra bat buoc.*dinh dang.*khong tu mat/,
  ],
  [
    'truong-an-khi-them-sua',
    true,
    'Một mã nội bộ đã có giá trị. Tôi bật “Ẩn khi thêm mới / Sửa”. Mở lại màn hình sửa rồi đối chiếu dữ liệu cũ và quyền truy cập',
    /an truong.*khong xoa.*gia tri da luu.*khong thay quyen/,
  ],
  [
    'truong-duy-nhat-khach-hang',
    false,
    'Hai hồ sơ cũ có cùng mã tham chiếu. Tôi tắt Cho phép trùng dữ liệu trên trường có hỗ trợ, rồi thử ghi hồ sơ thứ ba và đối chiếu hai bản cũ',
    /kiem tra tinh duy nhat.*khong tu don trung cu/,
  ],
  [
    'xac-thuc-hai-lop-bat-buoc',
    false,
    'Một tài khoản đã tự cấu hình xác thực hai lớp. Quản trị tắt “Bắt buộc với tất cả người dùng trong hệ thống” rồi kiểm tra ảnh hưởng lên cài đặt cá nhân đó',
    /khong ap dung.*bat buoc toan he thong.*ca nhan/,
  ],
  [
    'autofly-yeu-cau-quan-ly-duyet',
    false,
    'Tôi tắt Yêu cầu quản lý phê duyệt Autofly trong một bước chưa từng có cấu hình duyệt. Chạy thử bước rồi rà điều kiện, lượt dùng và quyền dữ liệu',
    /che do tu dong neu khong con cau hinh.*kiem tra dieu kien.*quyen/,
  ],
  [
    'so-phut-ve-som-cho-phep',
    false,
    'Tôi đặt Cho phép về sớm bằng 0. Nhân viên quẹt thẻ ra trong giờ nghỉ trưa. Khi tổng hợp công, tôi rà số phút được trừ và quy tắc riêng giờ nghỉ',
    /khong co phan phut dung sai.*nghi trua van ap dung/,
    /ve som.*0|0 phut/,
  ],
  [
    'chan-ty-le-hoan-thanh-chi-tieu-kpi',
    false,
    'Trong Giới hạn sàn và trần tỷ lệ hoàn thành KPI, tôi chọn Không chặn. Chạy lại chỉ tiêu tăng đã vượt mục tiêu rồi kiểm tra khả năng vượt trần',
    /khong ep ket qua.*tren 100/,
    /khong chan/,
  ],
];
export function settingValidation(cases = examples, previous = 'reports/qa-uat-round-five.json.gz') {
  const settings = read('settings/options'),
    h = history();
  const old = Object.values(JSON.parse(gunzipSync(readFileSync(previous)))).flatMap((x) => x.after.rows);
  const used = new Set([...h.questions, ...old.map((x) => norm(x.question))]);
  const ids = new Set([...h.ids, ...old.map((x) => x.source)]);
  if (cases !== examples) for (const [id] of examples) ids.add(id);
  return cases.flatMap(([source, on, stem, result, data]) => {
    const r = settings.find((s) => s.id === source);
    assert(r && !ids.has(source) && !used.has(norm(stem)), source);
    ids.add(source);
    const answer = on ? r.effectWhenEnabledVi : r.effectWhenDisabledVi;
    assert.match(norm(answer), result);
    assert.doesNotMatch(norm(on ? r.effectWhenDisabledVi : r.effectWhenEnabledVi), result);
    const input = data ?? new RegExp((on ? 'bat' : 'tat') + ' (?:tuy chon )?' + norm(r.settingNameVi));
    assert.match(norm(stem), input);
    const pair = paired('option-' + source, stem, r.moduleNameVi, {
      input,
      result,
      source,
      sourceHash: hash(answer),
    });
    for (const row of pair) assert(!used.has(norm(row.question)));
    return pair;
  });
}
