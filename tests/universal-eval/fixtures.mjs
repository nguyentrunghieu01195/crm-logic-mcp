// Editorial assertions come from the Vietnamese KB. No server imports or response-derived labels.
import { readFileSync } from 'node:fs';
import { roles, fold } from '../quality/fixtures.mjs';
import { supplement } from './modules.mjs';

export const read = (f) => JSON.parse(readFileSync('knowledge/vi/' + f + '.json'));
export const bank = new Map(read('qa/qa-bank').map((doc) => [doc.id, doc]));
const moduleNames = new Map(read('modules').map((m) => [m.id.slice(5, 9), m.nameVi]));
export const norm = (s) =>
  fold(s ?? '')
    .replace(/\s+/g, ' ')
    .trim();
export const labels = [
  'End User',
  'Support',
  'BA',
  'QA',
  'Dev',
  'PO',
  'Admin',
  'Presales',
  'Training',
  'CEO',
  'AI Agent',
];

export function topic(moduleKey, topic, n, query, rules, options = {}) {
  const module = moduleNames.get(moduleKey);
  if (!module) throw Error('Unknown module ' + moduleKey);
  return { module, topic, source: 'vi-' + String(n).padStart(3, '0'), query, rules, ...options };
}
export const verifySource = (r) =>
  !!bank.get(r.source) && r.rules.every((re) => re.test(norm(bank.get(r.source).answerVi)));
export const panels = () => [
  topic(
    '1876',
    'Công việc chưa giao',
    9515,
    'Tạo công việc ở form đầy đủ mà chưa giao người thực hiện thì sau khi lưu sẽ ra sao?',
    [
      /chua co nguoi thuc hien|khong gan nguoi thuc hien/,
      /moi tao|cho thuc hien/,
      /ngay nhan viec.{0,18}trong/,
    ],
    { aliases: ['vi-10075'], reject: /form day du.{0,35}(?:buoc phai chon|khong cho phep chua giao)/ },
  ),
  topic(
    'd5bd',
    'Hủy đơn đã xuất một phần',
    10081,
    'Đơn bán đã xuất kho một phần, chưa nhập hoàn trả thì hủy trực tiếp được không?',
    [/xuat (?:kho )?mot phan/, /chan huy|khong (?:duoc|the) huy|tu choi huy/, /hoan tra|nhap tra/],
    {
      aliases: ['order.cancel.sale'],
      decision: 'BLOCKED',
      related: /kho|phieu nhap/,
      reject: /cho phep huy ngay/,
    },
  ),
  topic(
    '5b01',
    'Phiếu chi trước mốc chốt',
    9379,
    'Phiếu chi hoàn thành trước ngày chốt số dư có bị trừ khi tính lại tồn quỹ hiện tại không?',
    [
      /truoc (?:ngay |thoi diem |moc )?chot|truoc moc|lon hon moc/,
      /khong (?:duoc )?(?:cong|tru|tinh)|chi tinh.{0,60}lon hon/,
    ],
    { aliases: ['fund.current.balance', 'vi-9261'], related: /phieu (?:thu|chi)/ },
  ),
  topic(
    '2546',
    'Google Sheets V1 và V2',
    10076,
    'Google Sheets V1 và V2 khác nhau thế nào về tạo cơ hội theo chiến dịch khi khách trùng?',
    [/v1.{0,350}chien dich/, /v2.{0,350}khong (?:ho tro |tu |truc tiep )?tao co hoi/, /trung/],
    { compare: true, related: /co hoi|chien dich/, reject: /v2 (?:luon |tu dong )?tao co hoi/ },
  ),
  topic(
    '1da3',
    'Mã khách hàng trùng',
    288,
    'Import báo trùng mã khách hàng dù danh sách hiện tại không có mã ấy, cần tra ở đâu?',
    [/do ma|ma (?:khach|nhap)|trung ma/, /ho so da xoa|danh sach da xoa|khach (?:hang )?da xoa/],
  ),
  topic(
    'f442',
    'KiotViet trả hàng',
    5206,
    'Khi KiotViet bán lẻ trả hàng, luồng nhận hóa đơn có tự lập phiếu nhập trả trong Getfly không?',
    [/(?:khong|chua) thay.{0,80}(?:tu |tu dong )(?:lap|tao) phieu nhap tra/, /hoa don huy|huy hoa don/],
    { aliases: ['kiot.invoice.returns'], partial: true, related: /kho|phieu nhap tra/ },
  ),
  topic(
    '1da3',
    'Phạm vi xem khách riêng tư',
    36,
    'Bật khách hàng riêng tư, có quyền xem tất cả nhưng không phụ trách cũng không liên quan thì có mở được hồ sơ không?',
    [/xem tat ca.{0,25}khong du/, /phu trach.{0,25}lien quan/],
    { permission: /quyen truy cap khach hang/ },
  ),
  topic(
    'cf11',
    'Tạo cơ hội từ biểu mẫu',
    622,
    'Khách đã có cơ hội hợp lệ, gửi lại biểu mẫu trong chiến dịch không cho trùng thì có tạo cơ hội nữa không?',
    [/co hoi (?:hop le|co san)/, /dung chien dich|cung chien dich/, /thay vi tao them|khong tao (?:them|moi)/],
    { related: /khach|bieu mau/ },
  ),
  topic(
    '76c7',
    'Công nợ cuối kỳ',
    9260,
    'Tính công nợ cuối kỳ khi đã chốt công nợ, khoản thanh toán sau chốt cho đơn cũ xử lý ra sao?',
    [/so du cong no chot/, /phat sinh tang sau/, /tra sau.{0,65}(?:tru|giam)/],
    { related: /don lap|thanh toan/ },
  ),
  topic(
    '5dd5',
    'Lương theo ngày công',
    6354,
    'Mức lương theo ngày công tính những phần nào trong P1, P2, P3 và tỷ lệ hưởng hợp đồng?',
    [/p1.{0,28}p2.{0,35}ty le huong/, /p3.{0,25}rieng|chua cong p3/],
    { related: /hop dong/ },
  ),
  topic(
    '8ca9',
    'Tạo trường tùy chỉnh',
    1870,
    'Tạo trường tùy chỉnh kiểu số bắt buộc, giá trị 0 có bị coi là bỏ trống như khi chưa nhập không?',
    [/0 dat dieu kien|0 (?:van )?hop le/, /khong am/, /trong.{0,25}thieu/],
  ),
  topic(
    'ae9b',
    'Báo cáo tài chính',
    1613,
    'Chỉ tiêu báo cáo tài chính tự thiết lập hiện 0 khi mẫu số bằng 0, có thể kết luận không phát sinh không?',
    [/khong nhat thiet|khong the ket luan/, /mau so (?:bang )?0/, /hien thi.{0,15}0/],
  ),
  topic(
    'be7d',
    'Giao vận GHTK',
    5392,
    'Tạo vận đơn GHTK có địa chỉ đơn bán khác địa chỉ khách, hệ thống điền địa chỉ nào và khi bỏ trống thì sao?',
    [/dia chi giao tu don ban|uu tien dia chi (?:tren )?don/, /trong.{0,28}dia chi khach/],
    { related: /don ban/ },
  ),
  topic(
    '0bee',
    'Hạn SLA ticket',
    4064,
    'Ticket tự tính hạn SLA theo ưu tiên, cuối tuần thứ Bảy và Chủ nhật có cùng được tính không?',
    [/bo qua chu nhat|khong tinh chu nhat/, /tinh thu bay/, /giu gio tao/],
  ),
  topic(
    'cf11',
    'Sao chép Automation',
    929,
    'Sao chép quy trình tự động hóa Automation đang chạy thì bản sao có hoạt động ngay không?',
    [/ban sao.{0,80}(?:chua hoat dong|chua bat|khong hoat dong)/, /chu dong bat|kiem tra cau hinh/],
  ),
  topic(
    'f133',
    'Nhập kho từ đơn mua',
    1097,
    'Lập phiếu nhập kho từ đơn mua đã nhận một phần, số lượng gợi ý cho từng dòng là bao nhiêu?',
    [/luong con phai nhap|luong con lai/, /da nhan du.{0,20}khong/],
    { related: /don|doi tac/ },
  ),
  topic(
    'f133',
    'Quyền yêu cầu xuất kho',
    1389,
    'Đơn bán còn hiệu lực và chưa xuất, chỉ có quyền xem thì đã có nút Yêu cầu xuất kho chưa?',
    [/quyen them phieu xuat/, /phan he kho dang bat|bat phan he kho/, /cho duyet.{0,40}da huy/],
    { permission: /quyen them phieu xuat/, related: /don/ },
  ),
  topic(
    '4c60',
    'Thu tiền nhiều đơn',
    58,
    'Một phiếu thu tiền có thể gắn với nhiều đơn bán của cùng khách hàng hay không?',
    [/thu tien theo mot khach hang|cung (?:mot )?khach/, /nhieu don ban/, /doi chieu khach/],
    { related: /don ban/ },
  ),
  topic(
    'be7d',
    'Đồng bộ Haravan',
    948,
    'Khi đồng bộ Haravan thủ công, đơn xử lý thành công có phải đều là đơn mới và phần còn lại đều lỗi không?',
    [/tao moi.{0,35}cap nhat/, /bo qua/, /khong dung.{0,40}don moi/],
    { related: /don (?:tao|moi)/ },
  ),
  topic(
    'f133',
    'Thay đổi cấu hình duyệt Kho',
    9277,
    'Thay đổi cài đặt Sử dụng quy trình duyệt Kho từ bật sang tắt thì bước tự duyệt sau khi tạo phiếu nhập khác thế nào?',
    [/khi bat.{0,145}khong.{0,40}tu duyet/, /khi tat.{0,75}tu duyet/],
    { compare: true },
  ),
];

const requests = [
  'Hướng dẫn thao tác và cách tự kiểm tra.',
  'Viết phản hồi gửi khách và các bước hỗ trợ nội bộ riêng.',
  'Lập bảng quyết định với điều kiện và kết quả.',
  'Lập đúng 2 ca kiểm thử kèm dữ liệu và kết quả mong đợi.',
  'Truy vết quy tắc và giới hạn bằng chứng trong phiên công khai.',
  'Phân tích tác động nếu thay đổi quy tắc, nêu rủi ro và tiêu chí nghiệm thu.',
  'Cho checklist quyền, phạm vi dữ liệu và cấu hình cần kiểm tra.',
  'Lập kịch bản demo cho khách, có ví dụ và giới hạn.',
  'Soạn checklist UAT có tiêu chí đạt và không đạt, kèm bàn giao.',
  'Tóm tắt cho giám đốc về rủi ro và cách kiểm soát.',
  'Trả JSON kèm điều kiện, kết luận và nguồn.',
];

export function expand(topics, split) {
  return topics.flatMap((t, i) =>
    roles.map(([role, , kind], index) => {
      const compare = t.compare && index === 2;
      const request = compare ? 'Lập bảng so sánh hai trường hợp.' : requests[index];
      return {
        ...t,
        role,
        index,
        split,
        kind: compare ? 'comparison' : kind,
        count: index === 3 ? 2 : undefined,
        id: split + '-' + (i + 1) + '-' + role,
        query: t.query + ' ' + request,
        stem: t.query,
      };
    }),
  );
}

function variants() {
  const [work, sale, fund, sheets] = panels();
  const probes = [
    [work, 'original', work.query],
    [work, 'unaccented', norm(work.query)],
    [work, 'typo', work.query.replace('công việc', 'công viẹc').replace('thực hiện', 'thựcc hiện')],
    [
      work,
      'paraphrase',
      'Lưu việc mới từ màn hình đầy đủ, em chọn chưa giao ai thì việc ở trạng thái gì, đã có ngày nhận chưa?',
    ],
    [work, 'format', work.query, { format: 'markdown' }],
    [work, 'count', work.query + ' Lập đúng 1 ca kiểm thử.', { index: 3, count: 1 }],
    [work, 'count', work.query + ' Lập đúng 2 ca kiểm thử.', { index: 3, count: 2 }],
    [
      work,
      'screen',
      'Tạo nhanh trên bảng Kanban có chọn Chưa có người thực hiện như form đầy đủ không?',
      { rules: [/kanban.{0,58}khong hien thi/, /chua co nguoi thuc hien/] },
    ],
    [
      work,
      'channel',
      'API tạo công việc không truyền trường người thực hiện thì ai sẽ nhận việc?',
      { rules: [/api.{0,110}tu (?:dong )?gan nguoi tao/], reject: /api.{0,45}luu chua giao/ },
    ],
    [
      work,
      'automation',
      'Trong Automation, tạo công việc bỏ trống người thực hiện có lưu được không?',
      { rules: [/automation.{0,40}bat buoc.{0,25}nguoi thuc hien/] },
    ],
    [
      sale,
      'state',
      'Đơn bán chưa xuất kho có bị chặn hủy bởi điều kiện kho không?',
      {
        rules: [/chua xuat kho.{0,50}(?:duoc phep huy|chua co dieu kien chan|khong.{0,15}chan)/],
        decision: undefined,
      },
    ],
    [
      sale,
      'history',
      'Chưa nhập hoàn trả, có hủy trực tiếp được không?',
      { context: 'Đơn bán đã xuất kho một phần.' },
    ],
    [
      fund,
      'boundary',
      'Phiếu chi đúng bằng mốc ngày giờ chốt thì tính lại tồn quỹ hiện tại có trừ không?',
      { rules: [/bang dung moc|dung bang moc/, /khong (?:duoc )?(?:cong|tru|tinh)/] },
    ],
    [
      sheets,
      'version',
      'Google Sheets V2 có tự tạo cơ hội cho khách trùng không?',
      { rules: [/v2.{0,360}khong (?:ho tro )?tao co hoi/], reject: /\bv1\b|apps script/ },
    ],
    [
      sheets,
      'version',
      'Google Sheets V1 có thể tạo cơ hội cho khách trùng email khi đã cấu hình chiến dịch không?',
      { rules: [/chien dich/, /tao co hoi/, /ho so (?:dang co|cu)/], reject: /\bv2\b|service account/ },
    ],
  ];
  return probes.map(([t, variation, query, extra = {}], pos) => {
    const index = extra.index ?? 0;
    return {
      ...t,
      ...extra,
      query,
      variation,
      index,
      role: roles[index][0],
      kind: roles[index][2],
      id: 'variant-' + pos,
      split: 'development',
    };
  });
}

export const development = () => [
  ...expand(panels(), 'regression'),
  ...variants(),
  ...expand(supplement(bank, topic), 'validation'),
];
