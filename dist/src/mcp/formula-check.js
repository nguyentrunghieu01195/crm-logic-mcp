/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Pure Vietnamese MCP formula retrieval verification (zero BE/FE code).
 *              Verifies that every calculation rule in knowledge/vi/rules/ is searchable
 *              via MCP searchVietnameseLogic() with accurate formula terms and zero code leakage.
 */
import assert from 'node:assert/strict';
import { getBusinessRulesIndex, getBusinessRulesByModule } from './loader.js';
import { normalizeVi, searchVietnameseLogic } from './search.js';
const CODE_LEAK_RE = /\b(?:App\\|core\/Modules|app\/Http|src\/components|AclAco::|AclAxo::|\$this->|SELECT\s+\*\s+FROM|Repository\.php|Controller\.php)\b/i;
const FORMULA_PROBES = [
    {
        ruleId: 'quytac-dbf34bf70c5aa3eee36d',
        query: 'Công thức tính tồn quỹ hiện tại của quỹ tiền',
        expectTokens: ['so du dau ky', 'phieu thu', 'phieu chi', 'nhap so du dau ky tai khoan ke toan', 'khong tinh phieu bao huy trong nhanh nay'],
    },
    {
        ruleId: 'quytac-ad7a33974f52365b1de7',
        query: 'Quy tắc tính toán số dư và phát sinh quỹ theo kỳ ngày chốt',
        expectTokens: ['ngay chot', 'dau ky', 'trong ky'],
    },
    {
        ruleId: 'quytac-ddd41325b86b889fa8a9',
        query: 'Công thức tính tổng tiền đơn hàng bán chiết khấu trước thuế sau thuế',
        expectTokens: ['chiet khau', 'thue', 'van chuyen'],
    },
    {
        ruleId: 'quytac-54aa0296ebf2ef79b98d',
        query: 'Công thức tính điều kiện cộng phép năm tháng đầu tiên',
        expectTokens: ['cong chuan', '50', 'ty le'],
    },
    {
        ruleId: 'quytac-227a8bdd655b81720a08',
        query: 'Công thức tính phụ cấp ăn trưa theo công chuẩn tháng',
        expectTokens: ['an trua', 'cong chuan', 'phep nam'],
    },
    {
        ruleId: 'quytac-f0250e62cb0b53e45e19',
        query: 'Công thức tính phụ cấp xăng xe theo công đủ điều kiện',
        expectTokens: ['xang xe', '100', 'cong chuan'],
    },
    {
        ruleId: 'quytac-06c479d639699318a13f',
        query: 'Công thức tính phụ cấp chuyên cần theo hợp đồng',
        expectTokens: ['chuyen can', 'chinh thuc', 'thu viec'],
    },
    {
        ruleId: 'quytac-da3f284e1265ac9bc20c',
        query: 'Công thức tính phụ cấp giữ trẻ và giảm trừ người phụ thuộc',
        expectTokens: ['giu tre', 'nguoi phu thuoc'],
    },
    {
        ruleId: 'quytac-ff5f232e2863b938299c',
        query: 'Công thức tính P3 tháng và P3 sáu tháng khi tính lại dòng lương',
        expectTokens: ['p3', 'kpi', 'ty le'],
    },
    {
        ruleId: 'quytac-14fa7a3c42f7e102e8e5',
        query: 'Công thức tính P3 quý tháng và lũy kế cùng quý khi tạo dòng lương mới',
        expectTokens: ['p3 quy', 'luy ke'],
    },
    {
        ruleId: 'quytac-9f8dbc041653a4e0190d',
        query: 'Công thức tính thu nhập sau thuế trên dòng lương',
        expectTokens: ['thu nhap sau thue', 'thue tncn', 'bao hiem'],
    },
    {
        ruleId: 'quytac-9f1949d71aea1217350f',
        query: 'Công thức tổng thu nhập xuất Excel và tổng thanh toán cuối dòng lương',
        expectTokens: ['tong thu nhap xuat', 'tong thanh toan', 'phat'],
    },
    {
        ruleId: 'quytac-b450861cd1838be17b93',
        query: 'Công thức tính tỷ lệ hoàn thành và điểm chỉ tiêu KPI v3',
        expectTokens: ['kpi', 'trong so', 'ty le'],
    },
    {
        ruleId: 'quytac-51c1489cc1069f395ad3',
        query: 'Công thức chia đều trọng số các dòng chỉ tiêu phiếu KPI v3 mới',
        expectTokens: ['trong so', '100', 'dong cuoi'],
    },
    {
        ruleId: 'quytac-0558164b77dd4d18da91',
        query: 'Công thức chỉ số KPI tỷ lệ công việc hoàn thành so với công việc được giao',
        expectTokens: ['cong viec', 'hoan thanh', 'duoc giao'],
    },
    {
        ruleId: 'quytac-cbf5d1e0a3cbcb1803e0',
        query: 'Công thức chiết khấu dòng và giảm toàn đơn khi đồng bộ KiotViet',
        expectTokens: ['kiotviet', 'giam', 'so luong'],
    },
    {
        ruleId: 'quytac-23b0e6ddf1b5fe14f884',
        query: 'Công thức giá trị gốc khi chuyển hóa đơn KiotViet Salon',
        expectTokens: ['salon', 'gia tri goc'],
    },
    {
        ruleId: 'quytac-ca04598efa7bd79574e5',
        query: 'Công thức chiết khấu dòng hóa đơn KiotViet Salon',
        expectTokens: ['salon', 'ty le giam', '100'],
    },
    {
        ruleId: 'quytac-4650fadae1ab94275be8',
        query: 'Công thức chọn phạm vi dòng mới của Google Sheets v2',
        expectTokens: ['google sheet', 'dong bat dau', '49'],
    },
    {
        ruleId: 'quytac-d34a4ec15514cf989fad',
        query: 'Công thức tính số cần chăm sóc và đã hoàn thành của điểm đi tuyến trong kỳ',
        expectTokens: ['can cham soc', 'chu ky'],
    },
    {
        ruleId: 'quytac-4a880f8ddd740032d626',
        query: 'Công thức tỷ lệ hoàn thành trên danh sách lịch đi tuyến',
        expectTokens: ['ty le hoan thanh', 'can cham soc', '100'],
    },
    {
        ruleId: 'quytac-ef1a8acf3ae215cb5b9e',
        query: 'Công thức tính chi phí đề nghị của hạng mục cha ngân sách',
        expectTokens: ['muc cha', 'muc con', 'chi phi de nghi'],
    },
    {
        ruleId: 'quytac-1a2b3c4d5e6f708192a3',
        query: 'Quy tắc thứ tự ưu tiên chính sách giá và chiết khấu phần trăm tiền mặt',
        expectTokens: ['chinh sach gia', 'tong gia tri don hang', 'chiet khau phan tram'],
    },
    {
        ruleId: 'quytac-2b3c4d5e6f708192a3b4',
        query: 'Công thức bảng xuất nhập tồn theo tháng đơn giá bình quân gia quyền',
        expectTokens: ['binh quan', 'tri gia xuat', 'ton cuoi ky', 'chuyen tiep gia nhap binh quan cua thang truoc', 'thang dau lam tron them', 'khong co buoc lam tron rieng'],
    },
    {
        ruleId: 'quytac-3c4d5e6f708192a3b4c5',
        query: 'Công thức báo cáo SLA yêu cầu hỗ trợ tỷ lệ không đạt hạn xử lý',
        expectTokens: ['khong dat', 'cham han', '100'],
    },
    {
        ruleId: 'quytac-4d5e6f708192a3b4c5d6',
        query: 'Công thức tỷ lệ nhấp chuột chiến dịch email tiếp thị theo thư gửi thành công',
        expectTokens: ['ty le nhap', 'gui thanh cong'],
    },
    {
        ruleId: 'quytac-5e6f708192a3b4c5d6e7',
        query: 'Công thức tính số tiền hoàn ứng tạm ứng lương theo phần trăm lương chính thức',
        expectTokens: ['luong chinh thuc', 'hoan ung', 'ty le bang 0', 'so tien co dinh duong'],
    },
    {
        ruleId: 'quytac-6f708192a3b4c5d6e7f8',
        query: 'Công thức tính ngày tuổi công nợ và mốc chốt công nợ khách hàng',
        expectTokens: ['ngay tuoi cong no', 'moc chot'],
    },
    {
        ruleId: 'quytac-708192a3b4c5d6e7f809',
        query: 'Công thức tính thuế TNCN biểu lũy tiến rút gọn và thuế khấu trừ vãng lai trên bảng lương',
        expectTokens: ['thue tncn', 'luy tien', 'vang lai'],
    },
    {
        ruleId: 'quytac-8192a3b4c5d6e7f8091a',
        query: 'Công thức tính bảo hiểm bắt buộc doanh nghiệp đóng và người lao động đóng theo 5 chế độ',
        expectTokens: ['bao hiem', 'luong co ban', 'huu tri'],
    },
    {
        ruleId: 'quytac-92a3b4c5d6e7f8091a2b',
        query: 'Công thức tính lương theo ngày công P1 P2 và hệ số ngày nghỉ tuần ngày lễ',
        expectTokens: ['luong theo ngay cong', 'cong chuan', 'p1'],
    },
    {
        ruleId: 'quytac-a3b4c5d6e7f8091a2b3c',
        query: 'Công thức tính tiền làm thêm giờ OT và phần tiền OT chịu thuế vượt 40 giờ mỗi tháng',
        expectTokens: ['40 gio', 'ot', 'cong chuan'],
    },
    {
        ruleId: 'quytac-b4c5d6e7f8091a2b3c4d',
        query: 'Công thức tính quỹ nội bộ nhân sự phạt đi muộn về sớm và tổng tiền phạt trên bảng lương',
        expectTokens: ['quy noi bo', 'di muon', 'tong tien phat'],
    },
    {
        ruleId: 'quytac-c5d6e7f8091a2b3c4d5e',
        query: 'Công thức tính tổng tiền đơn hàng mua báo giá và hợp đồng chiết khấu thuế VAT vận chuyển',
        expectTokens: ['don hang mua', 'chiet khau', 'thue vat'],
    },
    {
        ruleId: 'quytac-d6e7f8091a2b3c4d5e6f',
        query: 'Công thức tính lương thực lĩnh sau tạm ứng và khấu trừ hoàn ứng trên bảng lương',
        expectTokens: ['tam ung', 'thu nhap sau thue', 'tong thanh toan'],
    },
    { "ruleId": "quytac-0f0f6b95aed1b6efc7d4", "query": "Chi tiết ngân sách qua MCP: định mức đã duyệt, còn lại, vượt và tỷ lệ đã dùng", "expectTokens": ["định mức hiện tại", "thực chi", "tỷ lệ đã dùng"] },
    { "ruleId": "quytac-9836a7e3f7f8c7979f8c", "query": "Cách gộp định mức, đề nghị và tỷ lệ đã dùng theo khóa hạng mục khi so sánh ngân sách qua MCP", "expectTokens": ["đề nghị", "định mức hiện tại", "thực chi"] },
];
function run() {
    const allCalcs = getBusinessRulesIndex().filter((r) => r.category === 'calculation');
    assert.equal(FORMULA_PROBES.length, allCalcs.length, 'Số lượng probe phải khớp đủ toàn bộ quy tắc tính toán');
    for (const probe of FORMULA_PROBES) {
        const idx = allCalcs.find((r) => r.id === probe.ruleId);
        assert.ok(idx, `Không tìm thấy quy tắc ${probe.ruleId} trong chỉ mục`);
        const full = getBusinessRulesByModule(idx.moduleId).find((r) => r.id === probe.ruleId);
        assert.ok(full, `Không tìm thấy chi tiết ${probe.ruleId}`);
        const ruleHits = searchVietnameseLogic(probe.query, 'rule', 5);
        const exactRuleHit = ruleHits.find((h) => h.referenceId === probe.ruleId);
        assert.ok(exactRuleHit, `Không tìm thấy quy tắc ${probe.ruleId} trong Top-5 scope="rule" cho "${probe.query}". Top-1: ${ruleHits[0]?.titleVi ?? '(rỗng)'}`);
        const allHits = searchVietnameseLogic(probe.query, 'all', 5);
        assert.ok(allHits.length > 0, `Không có kết quả MCP scope="all" cho "${probe.query}"`);
        for (const h of [...ruleHits, ...allHits]) {
            assert.equal(CODE_LEAK_RE.test(`${h.titleVi}\n${h.summaryVi}`), false, `Rò rỉ mã tại ${probe.ruleId}`);
        }
        const fullText = normalizeVi(`${full.titleVi} ${full.formulaVi.join(' ')} ${full.rulesVi.join(' ')} ${(full.notesVi ?? []).join(' ')}`);
        for (const tok of probe.expectTokens) {
            assert.ok(fullText.includes(normalizeVi(tok)), `Nội dung quy tắc ${probe.ruleId} thiếu cụm "${tok}"`);
        }
        console.log(`[PASS] ${probe.ruleId} -> ${exactRuleHit.titleVi}`);
    }
    console.log(`\nĐẠT: Kiểm tra truy xuất MCP cho đủ ${FORMULA_PROBES.length}/${allCalcs.length} công thức tính toán, 0 rò rỉ kỹ thuật.`);
}
run();
