/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Automated regression test suite (P0.5) covering:
 *              1. Intent Detection accuracy across all 9 Vietnamese intent classes
 *              2. Module Routing accuracy across all 16 Getfly module families + cross-module disambiguation
 *              3. Search Ranking invariants (exact-match precedence, module routing disambiguation,
 *                 anti-playbook hijacking, OOD rejection, unmatched-specificity dampening, cache consistency)
 */
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { detectQueryIntent, detectTargetModules, } from './intent-router.js';
import { analyzeBusinessQuery } from './query-pipeline.js';
import { searchVietnameseLogic } from './search.js';
import { createCrmLogicMcpServer } from './server.js';
let passed = 0;
function check(label, fn) {
    fn();
    passed += 1;
    console.log(`[PASS] ${label}`);
}
async function run() {
    console.log('====================================================================');
    console.log('KIỂM THỬ HỒI QUY TỰ ĐỘNG — INTENT, MODULE ROUTING & SEARCH RANKING');
    console.log('====================================================================');
    // =========================================================================
    // 1. Intent Detection (20 cases covering all 9 intents)
    // =========================================================================
    const intentCases = [
        { q: 'Ai có quyền sửa công việc của người khác?', expect: 'permission' },
        { q: 'Thủ quỹ không kiêm quản lý quỹ có duyệt được phiếu thu không?', expect: 'permission' },
        { q: 'Công thức tính tồn quỹ hiện tại và số dư đầu kỳ là gì?', expect: 'formula' },
        { q: 'Đơn hàng 1 triệu chiết khấu trước thuế 10% thì bằng bao nhiêu?', expect: 'formula' },
        { q: 'Báo cáo SLA hỗ trợ có 3 phiếu chậm trên 12 phiếu thì tỷ lệ Không đạt là bao nhiêu?', expect: 'formula' },
        { q: 'Tại sao không xóa được quỹ tiền đang còn số dư?', expect: 'troubleshooting' },
        { q: 'Vì sao khi xuất kho hệ thống báo lỗi không đủ tồn kho?', expect: 'troubleshooting' },
        { q: 'Vòng đời một công việc trải qua những trạng thái nào?', expect: 'lifecycle' },
        { q: 'Phiếu kiểm kho gồm mấy trạng thái và khi nào bị chặn sửa?', expect: 'lifecycle' },
        { q: 'Chứng từ hạch toán có thể tạo từ những nguồn nào?', expect: 'creation_flow' },
        { q: 'Từ báo giá đã duyệt có thể chuyển đổi sang những chứng từ nào?', expect: 'creation_flow' },
        { q: 'Bật và tắt cài đặt khóa hạch toán tác động thế nào?', expect: 'setting' },
        { q: 'Tắt quy trình duyệt báo giá thì báo giá mới có tự duyệt không?', expect: 'setting' },
        { q: 'Khi duyệt đơn hàng bán thì hệ thống tự động cập nhật gì?', expect: 'automation' },
        { q: 'Tắt kích hoạt kịch bản Automation lúc đang đợi thì sao?', expect: 'automation' },
        { q: 'So sánh sự khác nhau giữa KiotViet bán lẻ và KiotViet Salon?', expect: 'comparison' },
        { q: 'Phân biệt Thu nhập sau thuế với Tổng thanh toán trên bảng lương?', expect: 'comparison' },
        { q: 'Hướng dẫn tích hợp và đối soát MISA AMIS Kế toán trên Getfly?', expect: 'guide' },
        { q: 'Cách thiết lập bộ lọc kanban và mẫu phiếu hỗ trợ?', expect: 'guide' },
        { q: 'Dòng bảng lương nhân sự gồm những trạng thái nào từ chờ xử lý đến hoàn tất?', expect: 'lifecycle' },
    ];
    for (const tc of intentCases) {
        check(`Intent [${tc.expect}]: "${tc.q}"`, () => {
            const profile = detectQueryIntent(tc.q);
            assert.ok(profile.primary === tc.expect || profile.has(tc.expect), `Kỳ vọng intent "${tc.expect}", thực tế primary=${String(profile.primary)}, scores=${JSON.stringify(profile.scores)}`);
        });
    }
    // =========================================================================
    // 2. Module Routing (20 cases covering all 16 module families + cross-module)
    // =========================================================================
    const moduleCases = [
        { q: 'Vòng đời một công việc trên Getfly trải qua những trạng thái nào?', expect: 'task_project', single: true },
        { q: 'Dự án bị khóa có chặn sửa công việc bên trong không?', expect: 'task_project', single: true },
        { q: 'Thứ tự ưu tiên áp dụng chính sách giá khi có 2 bảng giá?', expect: 'price_point_gift', single: true },
        { q: 'Đến đúng ngày hết hạn báo giá có chuyển được sang hợp đồng không?', expect: 'quote_contract', single: true },
        { q: 'Tắt duyệt thì đơn hàng bán thường mới lập tự duyệt hay chờ duyệt?', expect: 'order_pos', single: true },
        { q: 'Bán lẻ tại quầy POS quét mã vạch sản phẩm thế nào?', expect: 'order_pos', single: true },
        { q: 'Bảng xuất nhập tồn theo tháng tính đơn giá bình quân gia quyền ra sao?', expect: 'inventory', single: true },
        { q: 'Phiếu kiểm kho đang duyệt bước giữa có sửa hoặc hủy được không?', expect: 'inventory', single: true },
        { q: 'Công thức tính tồn quỹ hiện tại và 6 trường hợp ngày chốt quỹ?', expect: 'fund', single: true },
        { q: 'Ngân sách hạng mục cha tính chi phí đề nghị từ đâu?', expect: 'accounting_budget', single: true },
        { q: 'Yêu cầu chi phí đang xử lý có sửa hoặc xóa được không?', expect: 'accounting_budget', single: true },
        { q: 'Tính lương P3 tháng và P3 sáu tháng khi tính lại dòng lương?', expect: 'hrm_payroll', single: true },
        { q: 'Cấu hình thuế khấu trừ nhân sự gồm mấy trạng thái hiệu lực?', expect: 'hrm_payroll', single: true },
        { q: 'Kỳ chốt công chấm công có những trạng thái nào?', expect: 'hrm_attendance', single: true },
        { q: 'Quy trình phê duyệt đơn từ nhân sự trên Getfly hoạt động thế nào?', expect: 'hrm_leave_request', single: true },
        { q: 'Công thức tính tỷ lệ và điểm KPI v3 chiều giảm khi vượt mục tiêu?', expect: 'kpi', single: true },
        { q: 'Báo cáo SLA yêu cầu hỗ trợ tính tỷ lệ Không đạt như thế nào?', expect: 'support_warranty', single: true },
        { q: 'Tỷ lệ nhấp chuột chiến dịch Email Marketing tính theo mẫu số nào?', expect: 'marketing_auto', single: true },
        { q: 'Mỗi lượt đồng bộ Google Sheets v2 đọc tối đa bao nhiêu dòng?', expect: 'integration_omnichannel', single: true },
        { q: 'Bật xác thực bảo mật hai lớp 2FA lúc đăng nhập hoạt động ra sao?', expect: 'dms_org_system', single: true },
    ];
    for (const tc of moduleCases) {
        check(`Module [${tc.expect}]: "${tc.q}"`, () => {
            const route = detectTargetModules(tc.q);
            assert.equal(route.primary, tc.expect, `Kỳ vọng module "${tc.expect}", thực tế primary=${String(route.primary)}, matched=${JSON.stringify(route.matched)}`);
            if (tc.single) {
                assert.equal(route.isSingleModule, true, `Kỳ vọng single-module cho "${tc.q}"`);
            }
        });
    }
    // Cross-module query MUST NOT be treated as single-module mismatch
    check('Module [cross-module]: Đơn hàng bán liên kết xuất kho, phiếu thu và hạch toán', () => {
        const route = detectTargetModules('Đơn hàng bán đã duyệt liên kết tạo phiếu xuất kho, phiếu thu và hạch toán thế nào?');
        assert.ok(route.matched.length >= 3, `Kỳ vọng nhận diện >= 3 phân hệ, thực tế: ${route.matched.length}`);
        assert.equal(route.isSingleModule, false, 'Câu hỏi liên phân hệ không được khóa single-module');
    });
    // Negative disambiguation: "đơn từ nhân sự" MUST NOT route to order_pos!
    check('Module [disambiguation]: "đơn từ nhân sự" không nhận nhầm sang đơn hàng', () => {
        const route = detectTargetModules('Đơn từ nhân sự bị từ chối có khôi phục được không?');
        assert.equal(route.primary, 'hrm_leave_request');
        assert.equal(route.matched.some((m) => m.id === 'order_pos'), false);
    });
    // Negative disambiguation: "hợp đồng lao động" MUST NOT route to quote_contract!
    check('Module [disambiguation]: "hợp đồng lao động" không nhận nhầm sang hợp đồng bán', () => {
        const route = detectTargetModules('Hợp đồng lao động thử việc có được cộng phép năm không?');
        assert.equal(route.matched.some((m) => m.id === 'quote_contract'), false);
    });
    // =========================================================================
    // 3. Search Ranking Regression Invariants
    // =========================================================================
    check('Ranking [Task Lifecycle]: không bị Yêu cầu chi phí hay KiotViet chiếm Top-1', () => {
        const hits = searchVietnameseLogic('Vòng đời một công việc trên Getfly trải qua những trạng thái nào và bị chặn khi nào?', 'all', 3);
        assert.ok(hits.length > 0);
        assert.match(hits[0].titleVi.toLowerCase(), /công việc/, `Top-1 sai phân hệ: ${hits[0].titleVi}`);
    });
    check('Ranking [HR Request Guide]: "quy trình phê duyệt đơn từ nhân sự" không bị Hợp đồng bán chiếm Top-1', () => {
        const hits = searchVietnameseLogic('quy trình phê duyệt đơn từ nhân sự trên Getfly thiết lập và trả kết quả như thế nào', 'all', 3);
        assert.ok(hits.length > 0);
        assert.match(`${hits[0].titleVi} ${hits[0].categoryVi}`.toLowerCase(), /đơn từ|nhân sự/, `Top-1 sai phân hệ: ${hits[0].titleVi}`);
    });
    check('Ranking [P3 Formula]: công thức P3 tháng/6 tháng đứng Top-1 thay vì câu ngoại lệ thưởng trước thuế', () => {
        const hits = searchVietnameseLogic('Tính lương P3 tháng và P3 sáu tháng khi bấm tính lại dòng lương dùng công thức gì?', 'all', 3);
        assert.ok(hits.length > 0);
        assert.match(hits[0].titleVi.toLowerCase(), /p3 tháng|p3/, `Top-1 lệch công thức P3: ${hits[0].titleVi}`);
    });
    check('Ranking [OOD Rejection]: câu hỏi competitor SaaS (Salesforce/SAP/Odoo) trả về 0 kết quả', () => {
        for (const q of [
            'Cách viết Apex Trigger và SOQL query trong Salesforce Lightning Experience',
            'Cấu hình SAP S/4HANA ABAP Fiori Launchpad và mã giao dịch T-Code MM01',
            'Cài đặt Odoo 17 Python ORM module kế thừa res.partner bằng XML QWeb',
        ]) {
            const hits = searchVietnameseLogic(q, 'all', 5);
            assert.equal(hits.length, 0, `OOD SaaS bị trả nhầm: ${q} -> ${hits[0]?.titleVi}`);
        }
    });
    check('Ranking [Deterministic Cache]: hai lần gọi liên tiếp trả kết quả giống hệt nhau', () => {
        const q = 'Công thức tính tồn quỹ hiện tại và số dư đầu kỳ của quỹ tiền';
        const first = searchVietnameseLogic(q, 'all', 5);
        const second = searchVietnameseLogic(q, 'all', 5);
        assert.deepEqual(first, second);
    });
    // =========================================================================
    // 4. Unified Query Pipeline: Entity Extraction, Negation & EN/VI Aliases
    // =========================================================================
    check('Pipeline [Entity + Condition]: Phiếu chuyển quỹ trước ngày chốt', () => {
        const ctx = analyzeBusinessQuery('Phiếu chuyển quỹ đã duyệt nhưng ngày chứng từ trước ngày chốt thì có cập nhật tồn quỹ không?');
        assert.equal(ctx.route.primary, 'fund');
        assert.ok(ctx.entities.includes('Phiếu chuyển quỹ'));
        assert.ok(ctx.statuses.includes('Đã duyệt'));
        assert.ok(ctx.query.conditions.includes('trước ngày chốt'));
        assert.ok(ctx.query.negations.includes('không'));
        assert.equal(ctx.isOutOfScope, false);
    });
    check('Pipeline [EN/VI Aliases]: payroll, salary advance, opening balance, stock transfer', () => {
        assert.equal(analyzeBusinessQuery('payroll salary advance formula').route.primary, 'hrm_payroll');
        assert.equal(analyzeBusinessQuery('opening balance quy tien').route.primary, 'fund');
        assert.equal(analyzeBusinessQuery('stock transfer lifecycle').route.primary, 'inventory');
        assert.equal(analyzeBusinessQuery('accounts receivable aging').route.primary, 'accounting_budget');
    });
    // =========================================================================
    // 5. Critical Production Bug Regressions (BUG-001 .. BUG-005) over live MCP Tools
    // =========================================================================
    const server = createCrmLogicMcpServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'regression-client', version: '1.0.0' });
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const callToolText = async (name, args) => {
        const res = await client.callTool({ name, arguments: args });
        const content = res.content;
        return content[0]?.text ?? '';
    };
    try {
        const bug1Text = await callToolText('ask_business_rules', { topic: 'công thức tính lương thực lĩnh sau tạm ứng' });
        check('BUG-001 [ask_business_rules]: lương thực lĩnh sau tạm ứng ưu tiên bảng lương/tạm ứng, 0 KiotViet', () => {
            assert.match(bug1Text.toLowerCase(), /tạm ứng|thực lĩnh|bảng lương/);
            assert.equal(/kiotviet/i.test(bug1Text), false, 'Không được xuất hiện KiotViet trong kết quả lương');
        });
        const bug2Text = await callToolText('ask_lifecycle', { query: 'phiếu tạm ứng lương duyệt hủy' });
        check('BUG-002 [ask_lifecycle]: phiếu tạm ứng lương duyệt hủy trả đúng Phiếu tạm ứng lương, 0 Kho hàng', () => {
            assert.match(bug2Text, /Phiếu tạm ứng lương/);
            assert.equal(/phiếu kiểm kho|phiếu chuyển kho/i.test(bug2Text), false, 'Không được thay bằng phiếu kho');
        });
        const bug3Text = await callToolText('search_qa', { query: 'tạm ứng lương có trừ vào thực lĩnh hay không', limit: 3 });
        check('BUG-003 [search_qa]: tạm ứng lương có trừ vào thực lĩnh trả lời trực tiếp', () => {
            assert.match(bug3Text, /CÓ trừ vào lương thực lĩnh/);
            assert.match(bug3Text, /Tổng thanh toán/);
        });
        const bug4Text = await callToolText('ask_business_rules', { topic: 'công thức tính giá vốn tồn kho' });
        check('BUG-004 [ask_business_rules]: giá vốn tồn kho trả đúng XNT bình quân, không lẫn KiotViet/Đơn hàng', () => {
            assert.match(bug4Text, /Bảng xuất nhập tồn/);
            assert.equal(/kiotviet|đơn hàng mua/i.test(bug4Text), false, 'Không được trả thêm kết quả nhiễu khác phân hệ');
        });
        for (const [toolName, args] of [
            ['ask_business_rules', { topic: 'benchmark kiểm thử hồi quy' }],
            ['search_logic', { query: 'benchmark kiểm thử hồi quy', limit: 5 }],
            ['search_qa', { query: 'benchmark kiểm thử hồi quy', limit: 5 }],
            ['ask_lifecycle', { query: 'benchmark kiểm thử hồi quy' }],
        ]) {
            const bug5Text = await callToolText(toolName, args);
            check(`BUG-005 [${toolName}]: từ chối câu ngoài phạm vi "benchmark kiểm thử hồi quy"`, () => {
                assert.match(bug5Text, /Không tìm thấy|ngoài phạm vi|chưa có/);
                assert.equal(/Quỹ, thu chi|thư điện tử gốc/i.test(bug5Text), false, `Không được trả kết quả giả trên ${toolName}`);
            });
        }
        // Verify all 18 MCP tools are registered and intact
        const listed = await client.listTools();
        check('MCP Tools Contract: giữ nguyên tương thích đủ 18 MCP Tools', () => {
            assert.equal(listed.tools.length, 18, `Kỳ vọng đủ 18 MCP tools, thực tế ${listed.tools.length}`);
        });
    }
    finally {
        await client.close();
        await server.close();
    }
    console.log(`\nĐẠT 100%: Hoàn thành ${passed} kiểm thử hồi quy tự động (Intent + Module Routing + Entity Pipeline + BUG-001..005 + 18 Tools).`);
}
void run().catch((err) => {
    console.error('[REGRESSION FAIL]', err);
    process.exit(1);
});
