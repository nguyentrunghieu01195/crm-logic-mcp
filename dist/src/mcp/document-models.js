// Projections are reusable across all views. A signature identifies a feature and
// its qualifiers, never the audience, output format, count or question wording.
import { canon, documentHit, qaById } from './fact-catalog.js';
import { requestScope } from './requirements.js';
import { projectionsCurrent } from './projection-ledger.js';
import { externalPurpose } from './business-focus.js';
const models = [
    {
        id: 'vi-9711',
        facets: [/\bquy\b/, /trao doi|binh luan/, /gop|tai them|doc tiep|xem them|hien thi them|quy khac/],
        exclude: /gui|ghi |phieu|quy trinh/,
        entity: 'Trao đổi tại quỹ',
        action: 'Xem trao đổi của quỹ',
        kind: 'DATA_SCOPE',
        permissions: ['Quyền truy cập phân hệ Quỹ và phạm vi quỹ đang mở.'],
        steps: [
            'Mở đúng quỹ ở Quản lý quỹ rồi xem khu vực trao đổi.',
            'Chọn Hiển thị thêm kết quả khi còn dữ liệu, đối chiếu từng mục theo quỹ.',
        ],
        variants: [
            [
                'Hai quỹ khác nhau',
                'Quỹ A có trao đổi A1, quỹ B có trao đổi B1. Mở A.',
                'Chỉ hiển thị trao đổi thuộc quỹ đang mở, không gộp tất cả quỹ. Có A1, không lẫn B1.',
            ],
        ],
    },
    {
        id: 'vi-9712',
        facets: [/\bquy\b/, /trao doi|binh luan/, /gui|ghi |luu/],
        exclude: /phieu|quy trinh|thong bao/,
        entity: 'Trao đổi tại quỹ',
        action: 'Gửi trao đổi tại quỹ',
        kind: 'VALIDATION',
        required: ['Quỹ hợp lệ và mô tả dạng văn bản.'],
        permissions: ['Quyền truy cập phân hệ Quỹ và phạm vi truy cập quỹ đó.'],
        steps: [
            'Mở chi tiết đúng quỹ và nhập nội dung ở khu vực trao đổi.',
            'Bấm Gửi, chờ kết quả thành công rồi kiểm tra danh sách.',
        ],
        variants: [
            [
                'Lưu thành công',
                'Quỹ A trong phạm vi truy cập, mô tả “Đã đối chiếu”.',
                'Khi lưu thành công, giao diện thêm trao đổi mới vào danh sách của quỹ A.',
            ],
        ],
    },
    {
        id: 'vi-1930',
        facets: [/nhat ky/, /nhan su/, /nhay cam/, /noi dung|luu gi|ghi gi|xem lai|doc lai|gia tri|xem duoc gi/],
        entity: 'Nhật ký dữ liệu nhạy cảm nhân sự',
        action: 'Đối soát sự kiện truy cập',
        kind: 'DATA_SCOPE',
        steps: [
            'Kiểm tra người thực hiện, loại hồ sơ hoặc trường và thời điểm truy cập trong nhật ký.',
            'Nếu cần đọc giá trị, dùng chức năng hồ sơ theo đúng quyền được cấp.',
        ],
        variants: [
            [
                'Phạm vi nhật ký',
                'Sự kiện mẫu A mở trường lương của hồ sơ thử NS-01.',
                'Nhật ký ghi sự kiện truy cập, không phải nơi xem lại giá trị dữ liệu nhạy cảm của hồ sơ.',
            ],
        ],
    },
    {
        id: 'vi-1929',
        facets: [/nhat ky/, /nhan su/, /nhay cam/, /quyen|truy cap|khong xem/],
        exclude: /noi dung|luu gi|ghi gi|xem lai|doc lai|gia tri|xem duoc gi/,
        entity: 'Nhật ký dữ liệu nhạy cảm nhân sự',
        action: 'Mở nhật ký truy cập nhân sự',
        kind: 'PERMISSION',
        permissions: ['Quyền truy cập Dữ liệu nhạy cảm nhân sự riêng.'],
        steps: [
            'Kiểm tra quyền truy cập Dữ liệu nhạy cảm nhân sự.',
            'Đối chiếu quyền mở nhật ký nhân sự riêng với quyền vào Nhật ký hệ thống.',
        ],
        variants: [
            [
                'Chỉ có quyền nhật ký chung',
                'Tài khoản A chỉ được vào Nhật ký hệ thống.',
                'Không đủ quyền mở nhật ký nhân sự chỉ nhờ quyền vào Nhật ký hệ thống.',
            ],
        ],
    },
    ...['sửa', 'xóa'].map((verb, i) => ({
        id: i ? 'vi-4573' : 'vi-4457',
        facets: [/nhom chi tieu/, /kpi/, /ban cu/, i ? /\bxoa\b/ : /\bsua\b/],
        exclude: i ? /khoi phuc|phuc hoi/ : /xoa|khoi phuc/,
        entity: 'Nhóm chỉ tiêu KPI phiên bản cũ',
        action: verb + ' nhóm chỉ tiêu',
        kind: 'UI_BEHAVIOR',
        permissions: ['Quyền ' + (i ? 'Xóa' : 'Chỉnh sửa') + ' (chỉ tiêu hiệu suất).'],
        required: ['Nhóm còn hiệu lực.'],
        steps: [
            'Kiểm tra quyền ' + verb + ' và hiệu lực nhóm chỉ tiêu KPI phiên bản cũ.',
            'Mở bước chọn mẫu và kiểm tra biểu tượng ' + verb + ' theo thẻ.',
            ...(i ? ['Chỉ xác nhận xóa trên dữ liệu thử rồi kiểm tra kết quả.'] : []),
        ],
        variants: [
            [
                'Thẻ thư viện',
                'Nhóm A còn hiệu lực, có quyền ' + verb + ', đang ở thẻ Thư viện mẫu KPI.',
                'Không hiện biểu tượng ' + verb + ' trên thẻ Thư viện mẫu KPI.',
            ],
        ],
    })),
    {
        id: 'vi-288',
        facets: [/khach/, /trung ma|ma (?:khach hang )?trung/, /import|nhap|tep/],
        exclude: /zalo|ma so thue|san pham|ma don/,
        entity: 'Khách hàng',
        action: 'Nhập khách từ tệp',
        kind: 'DUPLICATE_RULE',
        steps: [
            'Đối chiếu mã nhập với hồ sơ đang dùng và hồ sơ đã xóa.',
            'Nếu cần tạo khách khác, chọn mã mới và kiểm tra lại trước khi nhập.',
        ],
        variants: [
            [
                'Hồ sơ đã xóa',
                'Mã KH-01 đã nằm trong danh sách đã xóa.',
                'Bộ nhập vẫn dò mã KH-01 trong hồ sơ đã xóa, có thể báo trùng mã.',
            ],
        ],
    },
    {
        id: 'vi-036',
        facets: [/khach hang rieng tu|ho so rieng tu/, /xem|mo ho so|truy cap/],
        exclude: /sua|xoa|xuat|giao viec/,
        entity: 'Khách hàng riêng tư',
        action: 'Xem hồ sơ riêng tư',
        kind: 'DATA_SCOPE',
        permissions: ['Quyền truy cập khách hàng.'],
        required: ['Đối chiếu người phụ trách hoặc người liên quan hợp lệ và phạm vi bản ghi.'],
        steps: [
            'Kiểm tra quyền truy cập khách hàng và thiết lập khách hàng riêng tư.',
            'Đối chiếu người phụ trách và người liên quan trên hồ sơ. Kiểm tra quyền đọc thông tin nhạy cảm riêng.',
        ],
        variants: [
            [
                'Ngoài phạm vi',
                'Tài khoản A có quyền xem tất cả, không phụ trách và không liên quan đến KH-01.',
                'Quyền xem tất cả không đủ để mở hồ sơ KH-01 khi A không là người phụ trách hoặc người liên quan.',
            ],
            [
                'Thiếu quyền truy cập',
                'B phụ trách KH-02 nhưng thiếu quyền truy cập khách hàng.',
                'B không thỏa điều kiện truy cập khách hàng.',
            ],
        ],
    },
    {
        id: 'vi-622',
        facets: [/bieu mau|\bform\b/, /chien dich/, /co hoi/, /trung|gui lai|lan nua/],
        exclude: /google|zalo|api|excel|autofly/,
        entity: 'Cơ hội',
        action: 'Nhận biểu mẫu trong chiến dịch',
        kind: 'DUPLICATE_RULE',
        settings: ['Chiến dịch không cho trùng cơ hội.'],
        steps: [
            'Kiểm tra quy tắc chống trùng của chiến dịch và cơ hội hợp lệ của khách.',
            'Gửi lại biểu mẫu, đối chiếu số cơ hội của cùng khách trong đúng chiến dịch.',
        ],
        variants: [
            [
                'Gửi lại biểu mẫu',
                'KH-01 có cơ hội hợp lệ trong CD-01 đang cấm trùng cơ hội.',
                'Nhận diện cơ hội có sẵn trong đúng chiến dịch, không tạo thêm cơ hội.',
            ],
        ],
        related: ['Khách hàng', 'Chiến dịch'],
    },
    {
        id: 'vi-9260',
        facets: [/cong no/, /cuoi ky/, /chot/],
        exclude: /nha cung cap|phai tra|bao cao thue/,
        entity: 'Công nợ khách hàng',
        action: 'Tính công nợ cuối kỳ',
        kind: 'FORMULA',
        formulas: ['Số dư công nợ chốt + phát sinh tăng sau ngày chốt − thanh toán và giảm nợ sau ngày chốt.'],
        steps: [
            'Xác nhận số dư công nợ chốt và ngày chốt của khách.',
            'Đối chiếu phát sinh tăng sau ngày chốt và khoản trả sau ngày chốt, kể cả khoản trả cho đơn lập trước mốc.',
        ],
        variants: [
            [
                'Trước hoặc đúng mốc',
                'Nợ chốt 100 ngày 15/06. Khoản thu 30 đã ghi ngày 15/06. Không phát sinh khác.',
                'Công nợ cuối kỳ bằng 100, không trừ lại khoản thu ngày chốt.',
            ],
            [
                'Sau mốc',
                'Số dư công nợ chốt 100, phát sinh tăng sau ngày chốt 20. Trả sau ngày chốt 30 cho đơn lập trước mốc.',
                'Khoản trả sau ngày chốt cho đơn lập trước mốc vẫn được trừ. Công nợ cuối kỳ bằng 100 + 20 − 30 = 90.',
            ],
        ],
        related: ['Đơn bán', 'Thanh toán'],
    },
    {
        id: 'vi-1870',
        facets: [/truong (?:tuy chinh|so)/, /so|gia tri/, /bat buoc/, /\b0\b|so am/],
        exclude: /ngay thang|van ban|excel/,
        entity: 'Trường tùy chỉnh kiểu số',
        action: 'Kiểm tra giá trị số bắt buộc khi tạo',
        kind: 'NUMERIC_RANGE',
        required: ['Giá trị không âm và không để trống.'],
        steps: [
            'Chọn trường số đã bật bắt buộc trên biểu mẫu thử.',
            'Kiểm tra riêng số 0, số âm và giá trị để trống khi tạo.',
        ],
        variants: [
            ['Biên dưới', 'Giá trị = 0.', 'Số 0 đạt điều kiện số không âm, còn phải qua kiểm tra nghiệp vụ riêng.'],
            ['Để trống', 'Không nhập giá trị cho trường bắt buộc.', 'Để trống khi tạo vẫn thiếu giá trị.'],
            ['Dưới biên', 'Giá trị = −1.', 'Số âm không đạt điều kiện.'],
        ],
    },
    {
        id: 'vi-1613',
        facets: [/bao cao tai chinh/, /mau so/, /\b0\b|bang khong/],
        entity: 'Chỉ tiêu tài chính tự thiết lập',
        action: 'Kiểm tra phép chia',
        kind: 'FORMULA',
        steps: [
            'Đối chiếu tử số và mẫu số của từng kỳ.',
            'Kiểm tra mẫu số bằng 0 trước khi suy ra không có phát sinh.',
        ],
        variants: [
            ['Mẫu số bằng 0', 'Tử số = 120, mẫu số = 0.', 'Chỉ tiêu hiển thị 0, không thể kết luận số gốc bằng 0.'],
        ],
    },
    {
        id: 'vi-5392',
        facets: [/ghtk/, /dia chi/, /don ban|khach hang/],
        exclude: /phi|hoan hang|lay hang/,
        entity: 'Vận đơn GHTK',
        action: 'Điền địa chỉ giao hàng',
        kind: 'DEFAULT_VALUE',
        steps: [
            'Mở tạo vận đơn GHTK từ đơn bán, kiểm tra địa chỉ giao từ đơn bán.',
            'Đối chiếu tỉnh, huyện, xã và số nhà. Nếu địa chỉ giao trống, đối chiếu địa chỉ khách hàng.',
        ],
        variants: [
            [
                'Có địa chỉ giao',
                'Đơn bán ghi địa chỉ A, hồ sơ khách ghi B.',
                'Màn hình điền địa chỉ giao từ đơn bán là A.',
            ],
            [
                'Thiếu địa chỉ giao',
                'Đơn bán để trống địa chỉ, khách hàng có địa chỉ B.',
                'Địa chỉ giao trống thì lấy địa chỉ khách hàng B.',
            ],
        ],
        related: ['Đơn bán', 'Khách hàng'],
    },
    {
        id: 'vi-929',
        facets: [/sao chep|nhan doi|ban sao/, /automation|tu dong hoa/, /chay|bat|hoat dong/],
        exclude: /mau tin nhan|lich su/,
        entity: 'Quy trình tự động hóa',
        action: 'Sao chép Automation',
        kind: 'STATE_TRANSITION',
        states: ['Chưa hoạt động'],
        steps: [
            'Sao chép một quy trình đang bật trên môi trường thử.',
            'Kiểm tra cấu hình bản sao và trạng thái trước khi chủ động bật.',
        ],
        variants: [
            [
                'Bản gốc đang bật',
                'Quy trình A đang hoạt động. B là bản sao mới.',
                'Bản sao B chưa hoạt động. Cần kiểm tra cấu hình và chủ động bật nếu muốn dùng.',
            ],
        ],
    },
    {
        id: 'vi-1097',
        facets: [/phieu nhap/, /don mua|don hang mua/, /luong|dong|bien the/, /mot phan|nhan du|con lai/],
        exclude: /huy|quyen|tra hang/,
        entity: 'Phiếu nhập kho',
        action: 'Lập phiếu nhập từ đơn mua',
        kind: 'DEFAULT_VALUE',
        steps: [
            'Chọn đơn mua, đối chiếu số đã nhận theo từng dòng hoặc biến thể.',
            'Kiểm tra lượng còn phải nhập trên phiếu với kho và đối tác của đơn.',
        ],
        variants: [
            ['Nhận một phần', 'Đơn mua có mặt hàng A đặt 10, nhận 4.', 'Lượng còn phải nhập được gợi ý là 6.'],
            ['Nhận đủ', 'Mặt hàng B đặt 10, nhận 10.', 'Dòng đã nhận đủ không tự điền lại để nhập thêm.'],
        ],
        related: ['Đơn mua'],
    },
    {
        id: 'vi-1389',
        facets: [/yeu cau xuat kho/, /don ban|don hang ban/, /nut|quyen xem|quyen them/],
        exclude: /xoa|tu choi/,
        entity: 'Yêu cầu xuất kho',
        action: 'Kiểm tra nút yêu cầu xuất kho trên đơn bán',
        kind: 'UI_BEHAVIOR',
        permissions: ['Quyền thêm phiếu xuất kho.'],
        settings: ['Phân hệ Kho đang bật.'],
        blockers: ['Đơn không còn hiệu lực, Chờ duyệt, Đã hủy, Đã hoàn thành hoặc đã xuất đủ.'],
        steps: [
            'Kiểm tra phân hệ Kho đang bật và quyền thêm phiếu xuất kho.',
            'Mở đơn bán, đối chiếu trạng thái và lượng đã xuất trước khi kiểm tra nút Yêu cầu xuất kho.',
        ],
        variants: [
            [
                'Chỉ có quyền xem',
                'Đơn A đang hiệu lực, chưa xuất. Nhân viên chỉ có quyền xem.',
                'Quyền xem không thay cho quyền thêm phiếu xuất kho.',
            ],
            [
                'Trạng thái chặn',
                'Phân hệ Kho đang bật, có quyền thêm. Đơn B ở trạng thái Chờ duyệt.',
                'Đơn Chờ duyệt không hiện nút, tương tự đơn Đã hủy.',
            ],
        ],
        related: ['Đơn bán'],
    },
    {
        id: 'vi-058',
        facets: [/phieu thu/, /nhieu don ban|nhieu don hang ban/, /khach|thu tien/],
        exclude: /huy|cong no|kpi|quyen/,
        entity: 'Phiếu thu',
        action: 'Thu tiền nhiều đơn theo khách',
        kind: 'WORKFLOW',
        required: ['Các đơn bán của cùng một khách hàng.'],
        steps: [
            'Chọn luồng thu tiền theo một khách hàng.',
            'Đối chiếu khách và danh sách nhiều đơn bán trước khi hoàn tất phiếu.',
        ],
        variants: [
            [
                'Cùng khách',
                'Hai đơn bán DH-01 và DH-02 cùng thuộc KH-01.',
                'Luồng thu tiền theo một khách hàng cho phép chọn nhiều đơn bán của chính khách đó. Đối chiếu khách trước khi hoàn tất.',
            ],
        ],
        related: ['Đơn bán'],
    },
    {
        id: 'vi-948',
        facets: [/haravan/, /dong bo/, /thanh cong|so don|bo qua/],
        exclude: /tu dong|webhook/,
        entity: 'Đồng bộ Haravan thủ công',
        action: 'Đối soát kết quả đồng bộ',
        kind: 'DATA_SOURCE',
        steps: [
            'Đối chiếu số đơn tạo mới và cập nhật trong nhóm thành công.',
            'Tách đơn bị bỏ qua và đơn lỗi theo chi tiết lượt đồng bộ.',
        ],
        risks: [
            'Không dùng số thành công làm số đơn mới vì còn có đơn cập nhật. Phần còn lại có thể là đơn bỏ qua hoặc lỗi.',
        ],
    },
    {
        id: 'vi-9277',
        facets: [/quy trinh duyet kho/, /phieu nhap/, /tu duyet|bat.*tat|tat.*bat/],
        exclude: /chuyen kho|chung tu ke toan/,
        entity: 'Quy trình duyệt Kho',
        action: 'Kiểm tra tự duyệt phiếu nhập kho',
        kind: 'CONFIGURATION',
        steps: [
            'Kiểm tra trạng thái cấu hình Sử dụng quy trình duyệt Kho và các bước duyệt đã thiết lập.',
            'Tạo phiếu nhập thử và đối chiếu bước xử lý tiếp theo. Khôi phục cấu hình thử sau khi kiểm tra.',
        ],
        variants: [
            [
                'Khi bật',
                'Bật quy trình duyệt Kho, phiếu nhập A thuộc quy trình.',
                'Khi bật, phiếu nhập kho theo quy trình không đi vào bước tự duyệt ngay.',
            ],
            [
                'Khi tắt',
                'Tắt quy trình duyệt Kho, tạo phiếu nhập B.',
                'Khi tắt, phiếu nhập kho sau khi tạo đi thẳng vào bước tự duyệt.',
            ],
        ],
    },
];
export function modelEvidence(text) {
    const q = canon(text), scope = requestScope(text);
    if (externalPurpose(text) ||
        scope.version.length ||
        /\b(?:ngoai tru|khong phai|tru khi|api|mobile|webhook|ios|android)\b/.test(q))
        return;
    const candidates = models.filter((m) => m.facets.every((re) => re.test(q)) && !m.exclude?.test(q));
    if (candidates.length !== 1)
        return;
    const m = candidates[0], doc = qaById(m.id);
    if (!doc || !projectionsCurrent([m.id]))
        return;
    const title = canon(doc.questionVi + ' ' + m.entity);
    if (scope.integration.some((p) => !title.includes(canon(p))))
        return;
    const examples = (m.variants ?? []).map(([title, input, expected]) => ({
        type: /không đạt|không hiện|thiếu|không đủ/.test(expected)
            ? 'negative'
            : /biên|mốc/.test(title)
                ? 'boundary'
                : 'positive',
        title,
        given: 'Đang kiểm tra ' + m.entity + ' trên dữ liệu mẫu. ' + (m.settings ?? []).join(' '),
        input,
        action: m.steps.join(' '),
        expected,
    }));
    const profile = {
        kind: m.kind,
        steps: m.steps,
        data: examples[0]?.input,
        examples,
        settings: m.settings,
        formulas: m.formulas,
        risks: m.risks,
        allow: m.allow,
        postconditions: examples.map((x) => x.expected),
        links: m.related?.map((target) => ({ target, source: m.id, relation: 'REFERENCES' })),
        columns: m.kind === 'CONFIGURATION'
            ? examples.map((e) => ({ label: e.title, values: { 'Bước sau khi tạo': e.expected }, sources: [m.id] }))
            : undefined,
    };
    return documentHit(m.id, {
        operation: m.action,
        scope: m.entity,
        steps: m.steps,
        profile,
        required: m.required,
        permissions: m.permissions ?? [],
        blockers: m.blockers ?? [],
        states: m.states,
        related: m.related ?? [],
    });
}
