/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Nghiệm thu kho tiếng Việt qua giao thức MCP và toàn bộ dữ liệu đóng gói.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import ts from 'typescript';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { verifyMcpAuth } from './auth.js';
import { getCreationFlows, getLifecycles, getPlaybookSections, getQuestionAnswers, getEvidenceRelations, getQaAnswerEvidence, getQaAnswerEvidenceRows, qaAnswerDigest, getSystemSettings, getTroubleshooting, resolveViKnowledgeRoot, } from './loader.js';
import { normalizeVi, searchKnowledgeScopes, searchVietnameseLogic } from './search.js';
import { createCrmLogicMcpServer } from './server.js';
async function postMcp(port, payload, authorized = true) {
    const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
    };
    if (authorized)
        headers.Authorization = 'Bearer smoke-test-secret-token';
    const res = await fetch('http://127.0.0.1:' + port + '/mcp', {
        method: 'POST', headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(15000),
    });
    return { status: res.status, body: (await res.json()) };
}
const FORBIDDEN = [
    /\$[a-zA-Z_][a-zA-Z0-9_]*->/,
    /\bAclA(?:co|xo)::/,
    /\bpublic\s+function\b/,
    /\bnamespace\s+Getfly\b/i,
    /\b(?:core\/Modules|app\/Http|src\/(?:components|services|routers))\//i,
    new RegExp(String.fromCharCode(96).repeat(3)),
    /\b[\w.-]+\.(?:php|tsx?)\b/i,
    /\bSELECT\s+[^.\n]{1,120}\s+FROM\s+[a-z_][a-z0-9_]*\b/i,
    /\b(?:INSERT\s+INTO|UPDATE\s+[a-z_][a-z0-9_]*\s+SET|DELETE\s+FROM)\b/i,
];
function assertNoCodeLeak(label, text) {
    for (const forbidden of FORBIDDEN) {
        assert.ok(!forbidden.test(text), 'Phát hiện nội dung kỹ thuật trong ' + label + ': ' + forbidden.source);
    }
}
function readAllFiles(root) {
    return fs.readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(root, entry.name);
        assert.ok(!entry.isSymbolicLink(), 'Không đóng gói liên kết ngoài kho: ' + full);
        return entry.isDirectory() ? readAllFiles(full) : entry.isFile() ? [full] : [];
    });
}
function assertTypesAndPackaging() {
    const cwd = process.cwd();
    const sources = ['src', 'api'].flatMap((child) => readAllFiles(path.join(cwd, child)))
        .filter((file) => file.endsWith('.ts'));
    for (const file of sources) {
        const graph = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
        const visit = (node) => {
            assert.notEqual(node.kind, ts.SyntaxKind.AnyKeyword, 'Kiểu TypeScript không được phép trong ' + file);
            ts.forEachChild(node, visit);
        };
        visit(graph);
    }
    const config = JSON.parse(fs.readFileSync(path.join(cwd, 'vercel.json'), 'utf8'));
    assert.equal(config.functions?.['api/mcp.ts']?.includeFiles, 'knowledge/vi/**');
    for (const fn of Object.values(config.functions ?? {})) {
        if (fn.includeFiles !== undefined) {
            assert.ok(['knowledge/vi/**', 'knowledge/vi/manifest.json'].includes(fn.includeFiles), 'Vercel không được đóng gói dữ liệu ngoài kho tiếng Việt.');
        }
    }
    const root = resolveViKnowledgeRoot();
    let bytes = 0;
    const files = readAllFiles(root);
    for (const file of files) {
        assert.match(file, /\.(?:json|md)$/i, 'Kho chỉ chứa tệp dữ liệu và hướng dẫn.');
        const data = fs.readFileSync(file);
        bytes += data.length;
        const relative = path.relative(root, file);
        const value = data.toString('utf8');
        assertNoCodeLeak(relative, value);
        if (relative.startsWith('permissions' + path.sep)) {
            assert.ok(!/\b(?:Original\s+Sms|Resend|Related|Store|Sheet)\b/i.test(value), 'Còn sót nhãn phân quyền chưa Việt hóa trong ' + relative);
        }
        if (file.endsWith('.json')) {
            // JSON escapes must not hide forbidden text.
            const decoded = JSON.parse(value);
            const validate = (node) => {
                if (typeof node === 'string')
                    assertNoCodeLeak(relative, node);
                else if (Array.isArray(node))
                    node.forEach(validate);
                else if (node && typeof node === 'object')
                    Object.entries(node).forEach(([key, item]) => {
                        assertNoCodeLeak(relative, key);
                        validate(item);
                    });
            };
            validate(decoded);
        }
    }
    // Mốc theo dõi dung lượng kho, không phải giới hạn gói hàm của Vercel.
    if (bytes >= 10_000_000)
        console.warn('[WARN] Kho tiếng Việt đạt ' + bytes + ' byte; đo gói triển khai và độ trễ trước khi phát hành.');
    console.log('[PASS] TypeScript, phạm vi Vercel và toàn bộ kho (' + files.length + ' tệp, ' + bytes + ' byte)');
}
function getNewQaGroups() {
    const grouped = new Map();
    for (const row of getQuestionAnswers()) {
        const number = Number(row.id.replace(/^vi-/, ''));
        if (number <= 121 || number >= 4001)
            continue;
        const group = grouped.get(row.moduleNameVi);
        if (group)
            group.push(row);
        else
            grouped.set(row.moduleNameVi, [row]);
    }
    return grouped;
}
function assertKnowledgeCoverage() {
    const searchCollections = [getTroubleshooting(), getSystemSettings(), getLifecycles(), getCreationFlows()];
    searchCollections.forEach((collection) => {
        assert.ok(collection.length > 0, 'Kho tra cứu nghiệp vụ chưa có dữ liệu.');
        assert.equal(new Set(collection.map((item) => item.id)).size, collection.length, 'Mã mục trùng lặp.');
    });
    const playbooks = new Set(getPlaybookSections().map((p) => p.playbookTitleVi));
    assert.ok(playbooks.size >= 10, 'Cần ít nhất 10 cẩm nang có nội dung.');
    const qa = getQuestionAnswers();
    // Hai đáp án kiểm tra công thức chấm công đã được rà lại. Chỉ dùng bản cũ cho các dấu lịch sử; dữ liệu mới phải khớp dấu đã duyệt.
    const reviewedHrmAnswers = { "vi-446": { "old": "Phép tính lấy 10 phút chênh giữa giờ ra và mốc ca, trừ 5 phút cho phép, còn 5 phút nếu đang xét theo mốc 17:00.", "newDigest": "9949a417777a7be62af7689ff3858ff4bbe7a763d9e833e97789befa7fe303be" }, "vi-2205": { "old": "Không khi ca bật giới hạn xác nhận đi muộn. Phép xét lấy số phút từ giờ bắt đầu ca, không trừ 5 phút được phép: 08:12 là 12 phút, vượt ngưỡng xác nhận 10 phút. Trường hợp này thực hiện theo luồng phiếu đi muộn thay vì xác nhận trực tiếp.", "newDigest": "068644b36fbb67c1cd74c50134f122d2c8d07236116751d95b01439593756077" } };
    for (const [id, review] of Object.entries(reviewedHrmAnswers)) {
        const row = qa.find(r => r.id === id);
        assert.ok(row);
        assert.equal(createHash('sha256').update(row.answerVi).digest('hex'), review.newDigest);
    }
    // Đối chiếu toàn bộ ba dòng KPI đã rà lại rồi phục hồi đúng bản lịch sử chỉ để giữ các dấu nghiệm thu cũ.
    const reviewedKpiRows = { "vi-4457": { "old": { "id": "vi-4457", "moduleNameVi": "Phân quyền theo thao tác", "questionType": "Phân quyền", "questionVi": "Muốn sửa nhóm chỉ tiêu thì cần quyền hệ thống nào?", "answerVi": "Để sửa nhóm chỉ tiêu, kiểm tra quyền “Chỉnh sửa (chỉ tiêu hiệu suất)”. Đây là quyền cho thao tác này; không thay thế các điều kiện áp dụng trên từng bản ghi.", "tags": ["nhóm chỉ tiêu", "quyền thao tác"], "alternativeQuestionsVi": ["Quản trị cần kiểm tra mục quyền nào cho thao tác sửa nhóm chỉ tiêu?", "Tài khoản cần được phân quyền gì để sửa nhóm chỉ tiêu?"] }, "newDigest": "9fbbf7bad2e7fc76bbbca4b2918e67f119a4ef84a4c1105decd777ecc6b930ab" }, "vi-4573": { "old": { "id": "vi-4573", "moduleNameVi": "Phân quyền theo thao tác", "questionType": "Phân quyền", "questionVi": "Muốn xóa nhóm chỉ tiêu thì cần quyền hệ thống nào?", "answerVi": "Để xóa nhóm chỉ tiêu, kiểm tra quyền “Xóa (chỉ tiêu hiệu suất)”. Đây là quyền cho thao tác này; không thay thế các điều kiện áp dụng trên từng bản ghi.", "tags": ["nhóm chỉ tiêu", "quyền thao tác"], "alternativeQuestionsVi": ["Quản trị cần kiểm tra mục quyền nào cho thao tác xóa nhóm chỉ tiêu?", "Tài khoản cần được phân quyền gì để xóa nhóm chỉ tiêu?"] }, "newDigest": "5420440b963b20924b82f3ef5651ad47cbe4279c1e1ad1c547790f213315af73" }, "vi-5617": { "old": { "id": "vi-5617", "moduleNameVi": "KPI và kiểm tra kết quả", "questionType": "Phân quyền", "questionVi": "Vì sao vào Cài đặt KPI chỉ thấy cài màu chỉ tiêu mà không có Cấu hình chức danh?", "answerVi": "Tab Cấu hình chức danh trên màn này chỉ xuất hiện khi tài khoản có quyền truy cập quản trị và môi trường hỗ trợ KPI phiên bản G. Quyền vào Cài đặt KPI không tự làm hiện tab đó. Kiểm tra quyền và phiên bản trước.", "tags": ["KPI", "phiên bản G"], "alternativeQuestionsVi": ["Trong cài đặt KPI G, trường hợp nào không nhìn thấy tab Cấu hình chức danh?", "Có quyền KPI nhưng chỉ thấy cài màu, muốn thấy cấu hình chức danh cần điều kiện gì?"] }, "newDigest": "c185fff56855b141afb02fea393d7afcc36fcdc5a531fd8904e0e139213847be" } };
    for (const [id, review] of Object.entries(reviewedKpiRows)) {
        const row = qa.find(q => q.id === id);
        assert.ok(row);
        assert.equal(createHash('sha256').update(JSON.stringify(row)).digest('hex'), review.newDigest);
    }
    const reviewedContentFamilyOldAnswer = "Dùng Marketing → Email Marketing → Mẫu email để quản lý nội dung mẫu. Danh sách Email dành cho các thư riêng; Chiến dịch email và Thống kê phục vụ theo dõi theo nhóm hoặc kết quả. Các mục này là đường điều hướng khác nhau, sửa mẫu không phải thao tác sửa một thư đã được liệt kê.";
    assert.equal(createHash('sha256').update(qa.find(r => r.id === 'vi-5634').answerVi).digest('hex'), "36b06680fe8970fc78501a9eeb8f0929894a06d20ef9ff2f653b9ffe4215d8e8");
    // Exact peer-reviewed correction only; retain original historical prefix digests.
    const reviewedReportAnswers = { "vi-2252": { "old": "Phần Công việc lọc theo ngày bắt đầu hoặc ngày kết thúc rơi trong kỳ, còn ngày hiển thị trên dòng là ngày bắt đầu. Vì vậy việc bắt đầu tuần trước, kết thúc tuần này vẫn có thể xuất hiện với ngày của tuần trước nếu chưa hủy, có gắn khách và giao cho nhân viên đang xem.", "newDigest": "2d616879c697fd870d1ed7979bd65ade15dadb37050556d32fe44e6f4ee0839e" }, "vi-2253": { "old": "Dòng Công việc thuộc nhân viên nhận việc là B, không mặc định thuộc A là người tạo. Việc phải còn hiệu lực, chưa hủy, có gắn hồ sơ khách và có ngày bắt đầu hoặc kết thúc trong khoảng lọc.", "newDigest": "d7255470381e7501e7cebdda4b0a70e594d156b692d3ee8d1f33845cd064ba28" } };
    for (const [id, review] of Object.entries(reviewedReportAnswers)) {
        const row = qa.find(r => r.id === id);
        assert.ok(row);
        assert.equal(createHash('sha256').update(row.answerVi).digest('hex'), review.newDigest);
    }
    const historicalQa = qa.map(r => { const report = reviewedReportAnswers[r.id]; if (report)
        return { ...r, answerVi: report.old }; if (r.id === 'vi-5634')
        return { ...r, answerVi: reviewedContentFamilyOldAnswer }; const kpi = reviewedKpiRows[r.id]; if (kpi)
        return kpi.old; const review = reviewedHrmAnswers[r.id]; return review ? { ...r, answerVi: review.old } : r; });
    const relations = getEvidenceRelations();
    assert.ok(relations.length >= 21, 'Thiếu nhóm liên kết bằng chứng đã đối chiếu');
    assert.equal(new Set(relations.map(g => g.id)).size, relations.length, 'Trùng nhóm bằng chứng');
    const knownQa = new Set(qa.map(row => row.id)), knownGuides = new Set(getPlaybookSections().map(row => row.id.replace(/-\d+$/, '')));
    for (const group of relations) {
        assert.ok(group.titleVi && group.topicTermsVi.length >= 2 && group.qaIds.length >= 2, 'Nhóm bằng chứng thiếu dữ liệu');
        assert.equal(new Set(group.qaIds).size, group.qaIds.length, 'Trùng QA trong nhóm');
        assert.ok(group.qaIds.every(id => knownQa.has(id)), 'Liên kết QA không tồn tại');
        assert.ok(group.playbookSlugs.every(id => knownGuides.has(id)), 'Liên kết cẩm nang không tồn tại');
    }
    const qaAnnotations = getQaAnswerEvidenceRows();
    const activeAnnotations = getQaAnswerEvidence();
    assert.ok(qaAnnotations.length > 0, 'Thiếu chú thích nghiệp vụ đã đối chiếu.');
    assert.equal(new Set(qaAnnotations.map(row => row.id)).size, qaAnnotations.length, 'Trùng chú thích');
    const qaForAnnotations = new Map(qa.map(row => [row.id, row]));
    const annotationKeys = new Set(['id', 'answerDigest', 'conditionsVi', 'formulaVi', 'exceptionsVi', 'scopeVi']);
    for (const row of qaAnnotations) {
        const canonical = qaForAnnotations.get(row.id);
        assert.ok(canonical, 'Chú thích không có câu hỏi gốc');
        assert.ok(/^[a-f0-9]{64}$/.test(row.answerDigest), 'Thiếu dấu đối chiếu đáp án');
        assert.equal(row.answerDigest, qaAnswerDigest(canonical), 'Cần rà soát chú thích do đáp án đổi: ' + row.id);
        assert.ok(Object.keys(row).every(k => annotationKeys.has(k)), 'Không lưu dữ liệu nội bộ trong chú thích');
        const businessFields = Object.entries(row).filter(([k]) => k !== 'id' && k !== 'answerDigest');
        assert.ok(businessFields.length > 0 && businessFields.every(([, v]) => typeof v === 'string' && v.trim().length > 0 && v.length <= 500), 'Chú thích phải ngắn và có nội dung');
    }
    for (const id of ['vi-2765', 'vi-9001', 'vi-9122'])
        assert.ok(qaAnnotations.some(row => row.id === id), 'Thiếu chú thích mẫu ' + id);
    assert.equal(activeAnnotations.length, qaAnnotations.length, 'Có chú thích cũ chưa đối chiếu lại');
    assert.ok(qa.length >= 500, 'Cần ít nhất 500 cặp hỏi đáp.');
    const original = qa.filter((p) => /^vi-\d{3}$/.test(p.id) && Number(p.id.slice(3)) <= 121)
        .sort((a, b) => a.id.localeCompare(b.id));
    assert.equal(original.length, 121, 'Phải giữ đủ các câu hỏi đã duyệt trước đợt mở rộng.');
    const canonical = original.map((p) => [p.id, p.moduleNameVi, p.questionType, p.questionVi, p.answerVi, p.tags]);
    // Only a deliberate editorial rebaseline should change previously accepted answers.
    // Phase 7 corrects vi-152: POS raises a stock warning on the initial payment action, not a guarantee of final rejection.
    assert.equal(createHash('sha256').update(JSON.stringify(canonical)).digest('hex'), 'dc6858e297e666b868fb1be4a9db31b591cebdd93fd5d2ba7a636314b02873bb', 'Nội dung đã duyệt bị thay đổi.');
    const matrixBaseline = historicalQa.filter((row) => Number(row.id.slice(3)) <= 958)
        .map((row) => [row.id, row.moduleNameVi, row.questionType, row.questionVi, row.answerVi, row.tags]);
    assert.equal(matrixBaseline.length, 843, 'Phải giữ đủ 843 câu trước đợt ma trận.');
    assert.equal(createHash('sha256').update(JSON.stringify(matrixBaseline)).digest('hex'), 'f73a21c19010c6a71410615dc6be25f14e4afe1badadc2d6e2b125c0372b01c3', 'Các nội dung hỏi đáp đã duyệt phải giữ nguyên; chỉ bổ sung cách hỏi tương đương.');
    const matrixQa = qa.filter((row) => Number(row.id.slice(3)) >= 961 && Number(row.id.slice(3)) <= 1477);
    assert.ok(matrixQa.length >= 300, 'Phải có ít nhất 300 câu ma trận mới.');
    assert.equal(new Set(matrixQa.map((row) => row.moduleNameVi)).size, 9, 'Kho phải có đủ chín ma trận nghiệp vụ; cách hỏi tương đương được kiểm tra theo từng câu.');
    assert.ok(fs.existsSync(path.join(resolveViKnowledgeRoot(), 'playbooks/ma-tran-automation-hanh-dong-he-qua.md')), 'Thiếu cẩm nang ma trận Automation.');
    const preNiche = historicalQa.filter((row) => Number(row.id.slice(3)) <= 1477);
    assert.equal(preNiche.length, 1210, 'Phải giữ đủ câu hỏi trước đợt bổ sung ngách.');
    assert.equal(createHash('sha256').update(JSON.stringify(preNiche)).digest('hex'), '1442f47b5297d128acaecf6cebed282564f3554c03a8b99932bd4362033976d9', 'Không thay đổi câu hỏi, đáp án hoặc biến thể đã nghiệm thu.');
    const nicheQa = qa.filter((row) => Number(row.id.slice(3)) >= 1501 && Number(row.id.slice(3)) <= 1652);
    assert.ok(nicheQa.length >= 120, 'Cần tối thiểu 120 câu hỏi cho các ngách mới.');
    assert.equal(new Set(nicheQa.map((row) => row.moduleNameVi)).size, 4, 'Cần đủ bốn ngách hỗ trợ khách hàng.');
    const stableReleaseQa = historicalQa.filter((row) => Number(row.id.slice(3)) <= 1652);
    assert.equal(stableReleaseQa.length, 1344, 'Phải giữ đủ 1.344 câu đã nghiệm thu.');
    assert.equal(createHash('sha256').update(JSON.stringify(stableReleaseQa)).digest('hex'), 'c9dcd342b30c5e47c9fa6fc200479327b4c1604daabbdd58d20087f1d6f0fa67', 'Nội dung đã nghiệm thu trước sáu ngách phải được giữ nguyên.');
    const finalNicheQa = qa.filter((row) => Number(row.id.slice(3)) >= 1701 && Number(row.id.slice(3)) <= 2092);
    assert.ok(finalNicheQa.length >= 250, 'Cần ít nhất 250 tình huống mới.');
    assert.equal(new Set(finalNicheQa.map((row) => row.moduleNameVi)).size, 6, 'Cần đủ sáu ngách phân tích.');
    assert.ok(getTroubleshooting().length >= 150, 'Kho lỗi phải có ít nhất 150 mục.');
    assert.ok(getSystemSettings().length >= 40, 'Kho cấu hình phải có ít nhất 40 mục.');
    for (const name of ['bao-cao-thong-ke-va-doi-soat-so-lieu.md',
        'to-chuc-phong-ban-phan-quyen-va-chuyen-giao.md',
        'truong-tuy-chinh-va-cai-dat-he-thong.md',
        'thong-bao-trao-doi-nhat-ky-va-gioi-han-goi.md',
        'tinh-huong-da-buoc-va-xu-ly-ngoai-le.md']) {
        assert.ok(fs.existsSync(path.join(resolveViKnowledgeRoot(), 'playbooks', name)), 'Thiếu cẩm nang nghiệm thu: ' + name);
    }
    const preOperational = historicalQa.filter((row) => Number(row.id.slice(3)) <= 2092);
    assert.equal(preOperational.length, 1618, 'Cần giữ đủ hồ sơ hỏi đáp đã nghiệm thu.');
    assert.equal(createHash('sha256').update(JSON.stringify(preOperational)).digest('hex'), 'c0c5cb0054bf3ee20309a9ba6d1a2a4bdbaf73e18434f54f642305a653bdb02a', 'Nội dung 1.618 câu đã duyệt phải nguyên vẹn.');
    const operational = qa.filter((row) => Number(row.id.slice(3)) >= 2121 && Number(row.id.slice(3)) <= 2280);
    assert.ok(operational.length >= 120, 'Cần ít nhất 120 câu hỏi thao tác mới.');
    assert.equal(new Set(operational.map((row) => row.moduleNameVi)).size, 4, 'Chưa đủ bốn nhóm tình huống thao tác mới.');
    const beforeBulk = historicalQa.filter((row) => Number(row.id.slice(3)) <= 2272);
    assert.equal(beforeBulk.length, 1760, 'Cần giữ đủ câu hỏi trước đợt mở rộng theo lô.');
    assert.equal(createHash('sha256').update(JSON.stringify(beforeBulk)).digest('hex'), '0e6bd181feda201eda87f7d43f5b0fc9cbd2224a94ce104acef4d8d02f105d00', 'Nội dung 1.760 câu đã nghiệm thu phải giữ nguyên.');
    const bulkQa = qa.filter((row) => Number(row.id.slice(3)) >= 2301 && Number(row.id.slice(3)) <= 3299);
    assert.ok(bulkQa.length >= 150, 'Lô mở rộng thiếu câu hỏi đã xác minh.');
    assert.equal(new Set(bulkQa.map((row) => row.moduleNameVi)).size, 5, 'Lô mở rộng thiếu nhóm nghiệp vụ.');
    const bulkStockQa = qa.filter((row) => Number(row.id.slice(3)) >= 3301 && Number(row.id.slice(3)) <= 3330);
    assert.equal(bulkStockQa.length, 30, 'Thiếu câu hỏi đợt đối soát tạo phiếu xuất.');
    assert.ok(playbooks.has('Tạo phiếu xuất kho hàng loạt và đối soát khi thiếu kết quả'), 'Thiếu cẩm nang đối soát tạo phiếu xuất.');
    // Bốn câu KiotViet được hiệu chỉnh có chủ đích ở đợt rà soát nghiệp vụ.
    const preCatalog = historicalQa.filter((row) => Number(row.id.slice(3)) <= 3330);
    assert.equal(preCatalog.length, 2237, 'Thiếu câu hỏi của các lô trước.');
    assert.equal(createHash('sha256').update(JSON.stringify(preCatalog)).digest('hex'), '0962f65b38cfd88449395bb9f342a71651439635ea1b9c9b32caa99e04170eef', 'Nội dung của các lô trước phải giữ nguyên.');
    const catalogQa = qa.filter((row) => Number(row.id.slice(3)) >= 4001 && Number(row.id.slice(3)) <= 4882);
    assert.equal(catalogQa.length, 882, 'Chưa đủ câu hỏi tham chiếu đã đối chiếu.');
    assert.equal(new Set(catalogQa.map((row) => row.moduleNameVi)).size, 5);
    for (const item of catalogQa)
        assert.equal(item.alternativeQuestionsVi?.length, 2);
    const beforeErp = historicalQa.filter((row) => Number(row.id.slice(3)) <= 5063);
    assert.equal(beforeErp.length, 3182);
    assert.equal(createHash('sha256').update(JSON.stringify(beforeErp)).digest('hex'), '10be1026e52825666d200be7865f2853b88d5157536ad418c6fd5d36b782ab1f', 'Cần giữ nguyên cả lô KiotViet và dữ liệu trước đó.');
    const erpQa = qa.filter((row) => Number(row.id.slice(3)) >= 5101 && Number(row.id.slice(3)) <= 5157);
    assert.equal(erpQa.length, 57, 'Thiếu câu hỏi của lô Ecount và hóa đơn điện tử.');
    assert.ok(erpQa.every((row) => row.alternativeQuestionsVi?.length === 2));
    // Phase 4 intentionally corrects Haravan vi-658, vi-948 and vi-2064; other historical rows remain unchanged.
    const phase4Qa = qa.filter(row => Number(row.id.slice(3)) >= 5501 && Number(row.id.slice(3)) <= 5687);
    assert.equal(phase4Qa.length, 186); // vi-5611 được hợp nhất vào vi-5449 để không trùng ý định.
    assert.ok(phase4Qa.every(row => row.alternativeQuestionsVi?.length === 2));
    const prePhase5 = historicalQa.filter(row => Number(row.id.slice(3)) <= 5687);
    assert.equal(prePhase5.length, 3618);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase5)).digest('hex'), '1173c6dc2c00b477b93b4ceb2ff971474d8c8bed0cef9cf2189dec72fe6b74b5', 'Không thay đổi nội dung đã nghiệm thu đến đợt 4.');
    const phase5Qa = qa.filter(row => Number(row.id.slice(3)) >= 5701 && Number(row.id.slice(3)) <= 5885);
    assert.equal(phase5Qa.length, 185);
    assert.ok(phase5Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase6 = historicalQa.filter(row => Number(row.id.slice(3)) <= 5885);
    assert.equal(prePhase6.length, 3803);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase6)).digest('hex'), '4e36a00fc3bad0edb7a8b749681fb42ce007dcaa4c5bc8e2ee2a6bc0993ac4f2', 'Giữ nguyên nội dung đã nghiệm thu đến lượt 20h.');
    const phase6Qa = qa.filter(row => Number(row.id.slice(3)) >= 5901 && Number(row.id.slice(3)) <= 6070);
    assert.equal(phase6Qa.length, 170);
    assert.ok(phase6Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase7 = historicalQa.filter(row => Number(row.id.slice(3)) <= 6070);
    assert.equal(prePhase7.length, 3973);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase7)).digest('hex'), 'd87317a94b72cc5c03a61901e52147cbd74dced31dda2f9ebb9dafb7687e3389', 'Giữ dữ liệu đến 21h, ngoại trừ hiệu chỉnh vi-152 đã đối chiếu.');
    const phase7Qa = qa.filter(row => Number(row.id.slice(3)) >= 6101 && Number(row.id.slice(3)) <= 6276);
    assert.equal(phase7Qa.length, 176);
    assert.ok(phase7Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase8 = historicalQa.filter(row => Number(row.id.slice(3)) <= 6276);
    assert.equal(prePhase8.length, 4149);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase8)).digest('hex'), 'ee8d484a7899e85d55fd2203941d87afe6457e07fa3748ea2c6d0db84aab3e0a', 'Giữ dữ liệu đến lượt 22h.');
    const phase8Qa = qa.filter(row => Number(row.id.slice(3)) >= 6301 && Number(row.id.slice(3)) <= 6471);
    assert.equal(phase8Qa.length, 171);
    assert.ok(phase8Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase9 = historicalQa.filter(row => Number(row.id.slice(3)) <= 6471);
    assert.equal(prePhase9.length, 4320);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase9)).digest('hex'), '5fc89373648fa37c4fc55faf71c0ba51564212cede08c75de3d9b2959c7d677e', 'Giữ nguyên dữ liệu đến lượt 23h.');
    const phase9Qa = qa.filter(row => Number(row.id.slice(3)) >= 6501 && Number(row.id.slice(3)) <= 6655);
    assert.equal(phase9Qa.length, 155);
    assert.ok(phase9Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase10 = historicalQa.filter(row => Number(row.id.slice(3)) <= 6655);
    assert.equal(prePhase10.length, 4475);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase10)).digest('hex'), 'e1adf633bedac6dd62be693a29f53ad19b133e38cad6d3b5cbf7ec27f4699e1d', 'Giữ nguyên dữ liệu đến lượt 00h.');
    const phase10Qa = qa.filter(row => Number(row.id.slice(3)) >= 6701 && Number(row.id.slice(3)) <= 6825);
    assert.equal(phase10Qa.length, 125);
    assert.ok(phase10Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase11 = historicalQa.filter(row => Number(row.id.slice(3)) <= 6825);
    assert.equal(prePhase11.length, 4600);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase11)).digest('hex'), '0a8935a5a4be1b2fe7c5abd820324f022bcf7d159133d515edf4081644611cc3', 'Giữ nguyên dữ liệu đến lượt 01h.');
    const phase11Qa = qa.filter(row => Number(row.id.slice(3)) >= 6901 && Number(row.id.slice(3)) <= 7021);
    assert.equal(phase11Qa.length, 121);
    assert.ok(phase11Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase12 = historicalQa.filter(row => Number(row.id.slice(3)) <= 7021);
    assert.equal(prePhase12.length, 4721);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase12)).digest('hex'), '05ab5265877dbed27cda73ef30a775f258639b9304d18c534a9483ef45eb8110', 'Giữ nguyên dữ liệu đến lượt 02h.');
    const phase12Qa = qa.filter(row => Number(row.id.slice(3)) >= 7101 && Number(row.id.slice(3)) <= 7203);
    assert.equal(phase12Qa.length, 103);
    assert.ok(phase12Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase13 = historicalQa.filter(row => Number(row.id.slice(3)) <= 7203);
    assert.equal(prePhase13.length, 4824);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase13)).digest('hex'), 'd3be77efb30e5e8b5347a84cbe0e4465afa475f7735e7f2752864a3384880d09', 'Giữ nguyên dữ liệu đến lượt 03h.');
    // Daily 24/12: intentional source-backed corrections vi-1332, vi-1797, vi-5929, vi-5930, vi-5932.
    const phase13Qa = qa.filter(row => Number(row.id.slice(3)) >= 7301 && Number(row.id.slice(3)) <= 7407);
    assert.equal(phase13Qa.length, 107);
    assert.ok(phase13Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase14 = historicalQa.filter(row => Number(row.id.slice(3)) <= 7506);
    assert.equal(prePhase14.length, 4937);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase14)).digest('hex'), 'c9708a8f87205dcaa4ae73df74f24f33b61a20d1ea5d92db3f2ba3bb769593d4', 'Giữ nguyên dữ liệu đến lượt 05h.');
    const phase14Qa = qa.filter(row => Number(row.id.slice(3)) >= 7601 && Number(row.id.slice(3)) <= 7686);
    assert.equal(phase14Qa.length, 86);
    assert.ok(phase14Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase15 = historicalQa.filter(row => Number(row.id.slice(3)) <= 7686);
    assert.equal(prePhase15.length, 5023);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase15)).digest('hex'), '850fd3aad7796b9a6661736d444ad160b311bb88f2e494ec91f2e1508642fa76', 'Giữ nguyên dữ liệu đến lượt 06h.');
    const phase15Qa = qa.filter(row => Number(row.id.slice(3)) >= 7801 && Number(row.id.slice(3)) <= 7885);
    // Duplicate vi-7875 was consolidated into vi-580, retaining its canonical text as a search alias.
    assert.equal(phase15Qa.length, 84);
    assert.ok(phase15Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const prePhase16 = historicalQa.filter(row => Number(row.id.slice(3)) <= 7885);
    assert.equal(prePhase16.length, 5107);
    assert.equal(createHash('sha256').update(JSON.stringify(prePhase16)).digest('hex'), 'efb64fcaeb160ec4b08512d7f0bee4fd943046ca6ee3a47eda93fd18787e10e8', 'Giữ nguyên dữ liệu đến lượt 07h.');
    const phase16Qa = qa.filter(row => Number(row.id.slice(3)) >= 8001 && Number(row.id.slice(3)) <= 8085);
    assert.equal(phase16Qa.length, 85);
    assert.ok(phase16Qa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    // Editorial audit 24/12: intentionally deepen 10 generic rows against FE/BE and remove technical field labels.
    const afterAudit = historicalQa.filter(row => Number(row.id.slice(3)) <= 8085);
    assert.equal(afterAudit.length, 5192);
    assert.equal(createHash('sha256').update(JSON.stringify(afterAudit)).digest('hex'), 'f468d86992daf7b45923aba91ec6b41192d3de7d46b503fe3f9e724c24097de3', 'Giữ bản hậu kiểm và hiệu chỉnh có chứng cứ.');
    const freshDeep = qa.filter(row => Number(row.id.slice(3)) >= 8201 && Number(row.id.slice(3)) <= 8213);
    assert.equal(freshDeep.length, 13);
    assert.ok(freshDeep.every(row => row.alternativeQuestionsVi?.length === 2));
    // 24/12: source-verified editorial upgrade, exactly 30 existing opportunity/campaign rows. No new rows.
    const campaignAudit = historicalQa.filter(row => Number(row.id.slice(3)) <= 8213);
    assert.equal(campaignAudit.length, 5205);
    assert.equal(createHash('sha256').update(JSON.stringify(campaignAudit)).digest('hex'), '499b1c2af7c77aa7cbff52a0aff2d3fee48218117a7d1dc191b1a6cbf3e76bed', 'Giữ bản biên soạn nghiệp vụ đã đối chiếu.');
    // Phase 3: 195 new source-backed records plus 23 reviewed corrections (including 11 editorial quality rows).
    const phase3New = qa.filter(row => Number(row.id.slice(3)) >= 8301 && Number(row.id.slice(3)) <= 8495);
    assert.equal(phase3New.length, 195);
    const phase3Baseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 8495);
    assert.equal(phase3Baseline.length, 5400);
    assert.equal(createHash('sha256').update(JSON.stringify(phase3Baseline)).digest('hex'), 'a27ef4afe16061c720df888c6bc9a5af07cf97ebfb162a2209d9d915b9c00ffa', 'Giữ kho Phase 3 đã đối chiếu.');
    // Security audit: 104 new records, 6 corrections and 4 candidate intents consolidated.
    const securityNew = qa.filter(row => Number(row.id.slice(3)) >= 8501 && Number(row.id.slice(3)) <= 8604);
    assert.equal(securityNew.length, 104);
    const securityBaseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 8604);
    assert.equal(securityBaseline.length, 5504);
    assert.equal(createHash('sha256').update(JSON.stringify(securityBaseline)).digest('hex'), 'c22ea20ed1d85d94a48bcb72b79003431a54ad2a27612a6d386b22db493bb68d', 'Giữ kho bảo mật đã đối chiếu.');
    // Round 2: 33 new questions and 94 source-verified editorial corrections.
    const round2New = qa.filter(row => Number(row.id.slice(3)) >= 8701 && Number(row.id.slice(3)) <= 8733);
    assert.equal(round2New.length, 33);
    const round2Baseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 8733);
    assert.equal(round2Baseline.length, 5537);
    assert.equal(createHash('sha256').update(JSON.stringify(round2Baseline)).digest('hex'), 'a774deffbdec395dd3a677d75588a14e6527aafd7adaa8fe173f41f29225cd3a', 'Giữ bản rà soát chất lượng vòng 2.');
    // Round 3: 23 source-backed new questions + 4 explicitly unknown-scope questions, 77 reviewed corrections.
    const round3New = qa.filter(row => Number(row.id.slice(3)) >= 8801 && Number(row.id.slice(3)) <= 8827);
    assert.equal(round3New.length, 27);
    const round3Baseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 8827);
    assert.equal(round3Baseline.length, 5564);
    assert.equal(createHash('sha256').update(JSON.stringify(round3Baseline)).digest('hex'), '25c844a7efc3f8b19a82b356eced55845f918dd0d04bd131a98e93af33e9fcd1', 'Giữ bản rà soát chất lượng vòng 3.');
    const phase4Security = qa.filter(row => Number(row.id.slice(3)) >= 8901 && Number(row.id.slice(3)) <= 8948);
    assert.equal(phase4Security.length, 48);
    assert.ok(phase4Security.every(row => row.alternativeQuestionsVi?.length === 2));
    const phase4SecurityBaseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 8948);
    assert.equal(phase4SecurityBaseline.length, 5612);
    assert.equal(createHash('sha256').update(JSON.stringify(phase4SecurityBaseline)).digest('hex'), '6b34bee649a8ea2fc27522ab5090cf0f2941aab3b9733e3ac5e029bc99edca16', 'Giữ Phase 4 bảo mật đã đối chiếu.');
    // Phase 5: source-verified Payroll corrections and new independent scenarios.
    const phase5Payroll = qa.filter(row => Number(row.id.slice(3)) >= 9001 && Number(row.id.slice(3)) <= 9066);
    assert.equal(phase5Payroll.length, 52);
    assert.ok(phase5Payroll.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const phase5PayrollBaseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 9066);
    assert.equal(phase5PayrollBaseline.length, 5664);
    assert.equal(createHash('sha256').update(JSON.stringify(phase5PayrollBaseline)).digest('hex'), 'ae2f2d3549b92c608012d22773bf560ddc032e601a619c82579e67e424954cc7', 'Giữ Phase 5 lương đã đối chiếu.');
    // New, separately reviewed payroll fund / sales / export scenarios.
    const payrollFund = qa.filter(row => Number(row.id.slice(3)) >= 9067 && Number(row.id.slice(3)) <= 9081);
    assert.equal(payrollFund.length, 12);
    assert.ok(payrollFund.every(row => row.alternativeQuestionsVi?.length === 2));
    const payrollFundBaseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 9081);
    assert.equal(payrollFundBaseline.length, 5676);
    assert.equal(createHash('sha256').update(JSON.stringify(payrollFundBaseline)).digest('hex'), 'aa0aadcff5f999be642d0b2d1c1f5c6184738fce47b231caaeee9b9adad0695e');
    const phase5Final = historicalQa.filter(row => Number(row.id.slice(3)) <= 9094);
    assert.equal(phase5Final.length, 5689);
    assert.equal(createHash('sha256').update(JSON.stringify(phase5Final)).digest('hex'), '2072bd1e002b98a6ebeb2db4ed43389ab5b4320a93e762b468fb91c2154e89bb', 'Giữ kho Phase 5 sau hậu kiểm trùng lặp.');
    const phase5Attendance = qa.filter(row => Number(row.id.slice(3)) >= 9082 && Number(row.id.slice(3)) <= 9094);
    assert.equal(phase5Attendance.length, 13);
    assert.ok(phase5Attendance.every(row => row.alternativeQuestionsVi?.length === 2));
    const phase5SecurityConsistency = qa.filter(row => Number(row.id.slice(3)) >= 9101 && Number(row.id.slice(3)) <= 9116);
    assert.equal(phase5SecurityConsistency.length, 16);
    assert.ok(phase5SecurityConsistency.every(row => row.alternativeQuestionsVi?.length === 2));
    const phase5NextBaseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 9116);
    assert.equal(phase5NextBaseline.length, 5705);
    assert.equal(createHash('sha256').update(JSON.stringify(phase5NextBaseline)).digest('hex'), '43e4e26ea9d3889c3945154c77d434bd78d345ec470d44d81dfa0460895cee59');
    const phase5FieldKpi = qa.filter(row => Number(row.id.slice(3)) >= 9121 && Number(row.id.slice(3)) <= 9137);
    assert.equal(phase5FieldKpi.length, 17);
    assert.ok(phase5FieldKpi.every(row => row.alternativeQuestionsVi?.length === 2));
    const phase5FieldKpiBaseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 9137);
    assert.equal(phase5FieldKpiBaseline.length, 5722);
    assert.equal(createHash('sha256').update(JSON.stringify(phase5FieldKpiBaseline)).digest('hex'), '672ba5a712efa2f7510913250c7b9428d7ec6e7cc57498df44675a5f2a4880f1');
    const leaveInsuranceNext = qa.filter(row => Number(row.id.slice(3)) >= 9151 && Number(row.id.slice(3)) <= 9171);
    assert.equal(leaveInsuranceNext.length, 21);
    assert.ok(leaveInsuranceNext.every(row => row.alternativeQuestionsVi?.length === 2));
    const leaveInsuranceNextBaseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 9171);
    assert.equal(leaveInsuranceNextBaseline.length, 5743);
    assert.equal(createHash('sha256').update(JSON.stringify(leaveInsuranceNextBaseline)).digest('hex'), '3d190c7478d9a6c34ca4630b3190d94d6d3b95ff4d5d3c457c2c3fb90d6a7877');
    // Independently reviewed HRM, KPI and accounting additions; existing questions and aliases preserved.
    const nextSourceQa = qa.filter(row => Number(row.id.slice(3)) >= 9181 && Number(row.id.slice(3)) <= 9198);
    assert.equal(nextSourceQa.length, 18);
    assert.ok(nextSourceQa.every(row => row.alternativeQuestionsVi?.length === 2));
    const nextSourceBaseline = historicalQa.filter(row => Number(row.id.slice(3)) <= 9198);
    assert.equal(nextSourceBaseline.length, 5761);
    assert.equal(createHash('sha256').update(JSON.stringify(nextSourceBaseline)).digest('hex'), '4989014ac31856a22b9dc2b5cad918629971f70c0f8a15c8485bfd670a80a8d5');
    const deepAuditQa = qa.filter((row) => Number(row.id.slice(3)) >= 5301 && Number(row.id.slice(3)) <= 5457);
    assert.equal(deepAuditQa.length, 157, 'Thiếu nội dung rà soát chuyên sâu đợt 3.');
    assert.ok(deepAuditQa.every(row => (row.alternativeQuestionsVi?.length ?? 0) >= 2 && (row.alternativeQuestionsVi?.length ?? 0) <= 3));
    const additions = getNewQaGroups();
    assert.ok(additions.size >= 14, 'Các câu mới chưa phủ đủ 14 cụm nghiệp vụ.');
    for (const [module, rows] of additions) {
        assert.ok(rows.length >= 30, 'Chưa đủ 30 tình huống mới ở cụm ' + module);
        for (const row of rows) {
            const aliases = row.alternativeQuestionsVi ?? [];
            assert.ok(aliases.length >= 2 && aliases.length <= 3, 'Thiếu hoặc thừa cách hỏi tương đương: ' + row.id);
            assert.ok(aliases.every((alias) => normalizeVi(alias).length >= 5), 'Cách hỏi quá ngắn: ' + row.id);
            assert.equal(new Set([row.questionVi, ...aliases].map(normalizeVi)).size, aliases.length + 1, 'Trùng câu hỏi hoặc cách hỏi tương đương: ' + row.id);
        }
    }
    assert.equal(new Set(qa.map((p) => p.id)).size, qa.length, 'Có mã câu hỏi trùng lặp.');
    assert.equal(new Set(qa.map((p) => normalizeVi(p.questionVi))).size, qa.length, 'Có câu hỏi trùng lặp.');
    assert.ok(new Set(qa.map((p) => normalizeVi(p.moduleNameVi))).size >= 10, 'Cần đủ 10 nhóm phân hệ.');
    const questionTypes = new Set(qa.map((p) => normalizeVi(p.questionType)));
    assert.equal(questionTypes.size, 8, 'Có thể loại câu hỏi ngoài tám thể loại đã thống nhất.');
    for (const category of ['Phân quyền', 'Xử lý lỗi', 'Nguồn tạo', 'Công thức tính', 'Cài đặt', 'Trạng thái', 'Tự động hóa', 'Phân biệt khái niệm']) {
        assert.ok(questionTypes.has(normalizeVi(category)), 'Thiếu thể loại câu hỏi: ' + category);
    }
    assert.ok(qa.every((p) => p.tags.length > 0 && p.questionVi.trim() && p.answerVi.trim()), 'Câu hỏi thiếu nội dung hoặc chủ đề.');
    console.log('[PASS] Đủ kho chuyên biệt, ' + playbooks.size + ' cẩm nang, ' + qa.length + ' cặp hỏi đáp');
}
const probes = [
    { tool: 'ask_business_permission', args: { question: 'ai có quyền sửa công việc của người khác', limit: 5 },
        required: [['Chỉnh sửa (Quản lý công việc)'], ['cấp trên'], ['điều kiện bắt buộc']] },
    { tool: 'ask_business_permission', args: { question: 'ai có quyền tạo đơn hàng', limit: 6 },
        required: [['Thêm mới (Đơn hàng bán)'], ['Thêm mới (Đơn hàng mua)']] },
    { tool: 'ask_business_permission', args: { question: 'ai có quyền duyệt đơn hàng bán', limit: 4 },
        required: [['Duyệt (Đơn hàng bán)'], ['quyền hệ thống']] },
    { tool: 'ask_troubleshooting', args: { query: 'Tại sao không xóa được quỹ?', limit: 5 },
        required: [['nguyên nhân'], ['số dư quỹ đang lớn hơn 0', 'số dư dương', 'số dư lớn hơn 0'], ['cách xử lý']] },
    { tool: 'ask_troubleshooting', args: { query: 'Số lượng sản phẩm tồn kho không đủ để xuất kho', limit: 1 },
        required: [['nguyên nhân'], ['kho xuất'], ['cách xử lý']],
        forbiddenPhrases: ['điều kiện mà hệ thống kiểm tra không đạt'] },
    { tool: 'ask_troubleshooting',
        args: { query: '“Đơn hàng có sản phẩm có số lượng vượt quá số lượng quy định trong hợp đồng” khi duyệt đơn hàng bán', limit: 5 },
        required: [['đơn hàng bán'], ['lượng đặt cộng dồn']],
        forbiddenPhrases: ['hợp đồng mua', 'phiếu xuất kho'] },
    { tool: 'ask_troubleshooting', args: { query: 'Bạn không có quyền truy cập', limit: 5 },
        required: [['thông báo giống nhau'], ['khách hàng'], ['đơn hàng'], ['quỹ']],
        forbiddenPhrases: ['người dùng đã chọn không có quyền truy cập quỹ'] },
    { tool: 'ask_system_setting', args: { query: 'Khóa hạch toán', limit: 5 },
        required: [['tháng, quý hoặc năm', 'tháng, quý, năm'], ['ngày cuối kỳ']] },
    { tool: 'ask_system_setting', args: { query: 'Cài đặt đơn hàng tạo từ hợp đồng', limit: 5 },
        required: [['số lượng'], ['không vượt số lượng trong hợp đồng', 'không vượt quá số lượng', 'không thay đổi số lượng']] },
    { tool: 'ask_lifecycle', args: { query: 'công việc', limit: 1 },
        required: [['chờ xác nhận hoàn thành'], ['đang tiến hành']] },
    { tool: 'ask_lifecycle', args: { query: 'don hang ban', limit: 1 },
        required: [['chờ duyệt'], ['đã duyệt']] },
    { tool: 'ask_creation_sources', args: { query: 'hạch toán', limit: 1 },
        required: [['phiếu thu'], ['phiếu chi'], ['phiếu xuất kho']] },
    { tool: 'ask_creation_sources', args: { query: 'phiếu nhập kho', limit: 1 },
        required: [['đơn hàng mua'], ['phiếu kiểm kho']] },
    { tool: 'ask_business_rules', args: { topic: 'số dư đầu kỳ của quỹ', limit: 6 },
        required: [['số dư đầu kỳ'], ['ngày chốt'], ['bằng 0', 'bằng không', 'không có hiệu lực', 'không nhập số dư']] },
    { tool: 'search_qa', args: { query: 'Tháng đầu làm việc được cộng phép năm khi nào?', limit: 2 },
        required: [['ngày công'], ['hưởng lương'], ['tháng kết thúc', 'kết thúc tháng', 'tháng đã kết thúc']] },
    { tool: 'search_qa', args: { query: 'Có những nguồn tạo hạch toán nào?', limit: 2 },
        required: [['phiếu quỹ', 'phiếu thu'], ['đơn hàng'], ['kết chuyển']] },
    { tool: 'search_qa', args: { query: 'Chiết khấu trước thuế giá trị gia tăng khác sau thuế thế nào?', limit: 1 },
        required: [['cơ sở đã cộng thuế'], ['chiết khấu']] },
    { tool: 'search_qa', args: { query: 'Có quyền xem tất cả khách hàng nhưng không có quyền sửa thì sao?', limit: 1 },
        required: [['quyền xem tất cả không thay thế quyền sửa hồ sơ']] },
    { tool: 'search_qa', args: { query: 'Điểm KPI đóng góp sau trọng số tính như thế nào?', limit: 1 },
        required: [['nhân với trọng số rồi chia 100']] },
    { tool: 'search_logic', args: { query: 'Tại sao không xóa được quỹ còn tiền?', limit: 3 },
        firstTitleIncludes: 'Tại sao không xóa được quỹ còn tiền',
        required: [['hỏi đáp'], ['số dư dương', 'số dư lớn hơn 0', 'số dư quỹ đang lớn hơn 0', 'tổng số dư của quỹ và các quỹ con còn hiệu lực lớn hơn không'], ['quỹ con']] },
    { tool: 'search_automations', args: { query: 'duyệt đơn hàng bán', limit: 8 },
        required: [['duyệt đơn hàng bán'], ['gửi thông báo', 'thông báo'], ['tự động']] },
    { tool: 'get_recent_changes', args: { days: 1, includeFullMarkdown: true },
        required: [['đợt cập nhật nghiệp vụ'], ['thay đổi logic nghiệp vụ chi tiết', 'thay đổi nghiệp vụ chi tiết', 'khởi tạo kho kiến thức']] },
    { tool: 'search_qa', args: { query: 'Dải hấp thụ phân tử metan trong quang phổ của sao lùn nâu?' },
        required: [['chưa có mục phù hợp trực tiếp']] },
    { tool: 'search_logic', args: { query: 'Dải hấp thụ phân tử metan trong quang phổ của sao lùn nâu?' },
        required: [['không tìm thấy thông tin nghiệp vụ phù hợp']] },
    { tool: 'ask_lifecycle', args: { query: 'quang phổ sao nơtron ngoài dải Ngân Hà' },
        required: [['chưa có mục phù hợp trực tiếp']] },
];
// Editorially independent queries; assertions are specific to business behavior,
// not generated from the matching answer, tags or alternativeQuestionsVi.
const expansionProbes = [
    { tool: 'search_qa', args: { query: 'Tat duyet thi don ban thuong moi lap tu duyet hay cho duyet?', limit: 1 },
        required: [['duyệt tự động'], ['không sử dụng quy trình duyệt']] },
    { tool: 'search_logic', args: { query: 'Có 2 chính sách giá thì lấy cái nào?', limit: 1 },
        firstTitleIncludes: 'Thứ tự ưu tiên', required: [['chính sách giá'], ['còn hiệu lực']] },
    { tool: 'search_qa', args: { query: 'Tại sao áp nhầm giá?', limit: 1 },
        required: [['chính sách theo từng sản phẩm cụ thể'], ['giá bán và chiết khấu mặc định']] },
    { tool: 'search_qa', args: { query: 'Chính sách giá nào được ưu tiên hơn?', limit: 1 },
        required: [['còn hiệu lực'], ['dòng chi tiết chính sách tạo mới hơn']] },
    { tool: 'search_logic', args: { query: 'Người nhận việc có xóa được bình luận của người giao không?', limit: 1 },
        required: [['người thao tác là tác giả'], ['lịch sử tự sinh']] },
    { tool: 'search_qa', args: { query: 'KPI khách có đơn lần đầu dùng ngày của đơn hay ngày khách được tạo?', limit: 1 },
        required: [['ngày của đơn bán đầu tiên'], ['không dùng ngày tạo hồ sơ']] },
    { tool: 'search_logic', args: { query: 'Đến đúng ngày hết hạn báo giá thì còn chuyển báo giá thành đơn bán được không?', limit: 1 },
        required: [['chấp nhận ngày bằng ngày kết thúc'], ['chính sách giá trên dòng']] },
    { tool: 'search_qa', args: { query: 'Thủ quỹ không kiêm quản lý quỹ có duyệt được phiếu thu đang chờ duyệt?', limit: 1 },
        required: [['người quản lý quỹ'], ['xác nhận thu ở bước khác']] },
    { tool: 'search_logic', args: { query: 'Bao cao tong dai dem chung hay tach rieng cuoc goi lo chieu den va chieu di?', limit: 1 },
        required: [['đếm riêng gọi đến lỡ và gọi đi lỡ'], ['Đang gọi không được tính là lỡ']] },
    { tool: 'search_qa', args: { query: 'Kho đã xóa: khôi phục cần quyền sửa hay quyền xóa kho?', limit: 1 },
        required: [['quyền sửa kho'], ['hạn mức kho']] },
    { tool: 'search_logic', args: { query: 'Tôi quản lý ngân sách nhưng không phải người tạo thì có xóa được không?', limit: 1 },
        required: [['chính người tạo'], ['quyền xóa ngân sách']] },
    { tool: 'search_qa', args: { query: 'Giới hạn làm thêm 10 giờ, đã làm 8 giờ, xin thêm đúng 2 giờ có vượt không?', limit: 1 },
        required: [['8 cộng 2 đúng 10 giờ'], ['10,5 và bị chặn']] },
    { tool: 'search_qa', args: { query: 'Xóa giao dịch trả bằng điểm, khách có được hoàn số điểm đã dùng?', limit: 1 },
        required: [['cộng lại số điểm đã dùng'], ['thanh toán đủ thành thiếu']] },
    { tool: 'search_logic', args: { query: 'Nhập khách hàng bằng tệp có hai trang tính, để trống trang thứ hai có được không?', limit: 1 },
        required: [['tối đa một trang tính'], ['tệp nhập khách hàng']] },
    { tool: 'search_qa', args: { query: 'Hai người phụ thuộc đủ điều kiện thì tính giảm trừ trong bảng lương ra sao?', limit: 1 },
        required: [['số hồ sơ người phụ thuộc còn hiệu lực'], ['nhân'], ['mức giảm trừ']] },
    { tool: 'search_logic', args: { query: 'Ưu tiên nghiêm trọng mặc định có mấy ngày xử lý yêu cầu hỗ trợ?', limit: 1 },
        required: [['Nghiêm trọng 1 ngày'], ['Cao 3 ngày'], ['Thấp 7 ngày']] },
    { tool: 'search_qa', args: { query: 'Tắt nhận cơ hội thì tỷ lệ chia phần trăm của nhân viên phải để bao nhiêu?', limit: 1 },
        required: [['về 0%'], ['đủ 100%']] },
];
// Cross-object matrix cases: each assertion distinguishes verified product behavior.
const matrixProbes = [
    {
        "tool": "search_qa",
        "args": {
            "query": "automation hành động thêm mới đơn hàng có thể gắn với những hệ quả nào",
            "limit": 1
        },
        "required": [
            [
                "gửi thư điện tử"
            ],
            [
                "gửi thông báo"
            ],
            [
                "tạo công việc"
            ],
            [
                "gửi tin nhắn"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Một dòng đơn bán có thể cùng áp giá ưu đãi, tặng quà và tích điểm không?",
            "limit": 1
        },
        "required": [
            [
                "điểm lấy thành tiền và phần giảm của dòng sau khi tính giá"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "bien dia chi giao hang va dia chi khach tren mau in don ban khac gi",
            "limit": 1
        },
        "required": [
            [
                "địa chỉ lưu trên đơn"
            ],
            [
                "địa chỉ trên hồ sơ khách liên kết"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Mẫu ZNS có thể dùng dữ liệu CRM và chữ gõ tay cho các trường khác nhau không?",
            "limit": 1
        },
        "required": [
            [
                "biến CRM"
            ],
            [
                "nội dung tự nhập"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Duyệt đồng thời hai bước đơn từ, người ở bước thứ hai có phải chờ người bước đầu không?",
            "limit": 1
        },
        "required": [
            [
                "tìm bước chưa xử lý phù hợp người đang thực hiện"
            ],
            [
                "không buộc bước đầu hoàn tất trước"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Đã có quyền thêm và xem đơn bán, vì sao menu Bán lẻ POS vẫn không hiện?",
            "limit": 1
        },
        "required": [
            [
                "bật cài đặt POS"
            ],
            [
                "Bán hàng và Kho"
            ],
            [
                "quyền truy cập Đơn hàng bán"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Một tệp có 1.000 dòng sản phẩm và một dòng tiêu đề, sao nhập sản phẩm báo vượt dù nhập khách vẫn được?",
            "limit": 1
        },
        "required": [
            [
                "tối đa 999 dòng sản phẩm"
            ],
            [
                "2.000 dòng khách"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "muon google sheet v2 doc lai dong 20 thi dat dong da doc la bao nhieu",
            "limit": 1
        },
        "required": [
            [
                "nhập 19"
            ],
            [
                "bắt đầu từ dòng 20"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Tạo đơn bán từ báo giá thì hệ thống kế thừa thông tin nào và chọn người phụ trách nào?",
            "limit": 1
        },
        "required": [
            [
                "khách",
                "khách hàng"
            ],
            [
                "người liên hệ"
            ],
            [
                "người đang thao tác"
            ],
            [
                "kỳ thanh toán mới"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Có 2 chính sách giá thì lấy cái nào?",
            "limit": 1
        },
        "required": [
            [
                "chính sách theo từng sản phẩm cụ thể"
            ],
            [
                "dòng chi tiết chính sách tạo mới hơn"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Trong báo cáo thu chi, chuyển 3 triệu nội bộ giữa hai quỹ đang cùng được tính có tăng tổng thu lẫn tổng chi không?",
            "limit": 1
        },
        "required": [
            [
                "phía gửi góp 3 triệu vào tổng chi"
            ],
            [
                "phía nhận góp 3 triệu vào tổng thu"
            ],
            [
                "triệt tiêu nhau"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Tạo mới yêu cầu hỗ trợ có thể nối trực tiếp với những hệ quả nào?",
            "limit": 1
        },
        "required": [
            [
                "gửi thư điện tử"
            ],
            [
                "gửi thông báo"
            ],
            [
                "tạo công việc"
            ],
            [
                "bị chặn ở nút này"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Tin SMS soạn cuối tháng nhưng hẹn gửi tháng sau, KPI SMS thành công vào kỳ nào?",
            "limit": 1
        },
        "required": [
            [
                "giờ gửi đã hẹn"
            ],
            [
                "thời điểm tạo"
            ],
            [
                "gửi thành công"
            ]
        ]
    }
];
const nicheProbes = [
    {
        "tool": "search_qa",
        "args": {
            "query": "GHN báo giao thành công nhưng đơn mới thu trước 200.000 đồng; tại sao không tự thu nốt phần còn lại?",
            "limit": 1
        },
        "required": [
            [
                "đã có một khoản thanh toán hợp lệ"
            ],
            [
                "không tự bù phần còn thiếu"
            ],
            [
                "tiền hãng thực thu riêng"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Tại sao chọn đúng một mối quan hệ khách rồi số ở các thẻ đếm vẫn rộng hơn danh sách đang xem?",
            "limit": 1
        },
        "required": [
            [
                "màn hình bỏ điều kiện quan hệ"
            ],
            [
                "danh sách vẫn lọc"
            ],
            [
                "từ hai quan hệ, bộ đếm giữ"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "thay hach toan nhieu phieu trong nhat ky nhung doi soat chua tang",
            "limit": 1
        },
        "required": [
            [
                "Bảng cân đối chỉ cộng bút toán còn hiệu lực và đã kích hoạt"
            ],
            [
                "Nhật ký chung có thể hiện"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Báo cáo SLA hỗ trợ có 3 yêu cầu chậm trong 12 yêu cầu còn hiệu lực, tỷ lệ Không đạt tính bao nhiêu?",
            "limit": 1
        },
        "required": [
            [
                "25%"
            ],
            [
                "75%"
            ],
            [
                "tổng yêu cầu khớp bộ lọc"
            ]
        ]
    }
];
const finalNicheProbes = [
    {
        "tool": "search_qa",
        "args": {
            "query": "Báo cáo Khách hàng tháng này sao biểu đồ Cộng dồn lớn hơn số khách mới tạo?",
            "limit": 1
        },
        "required": [
            [
                "hồ sơ tạo trước kỳ"
            ],
            [
                "ngày tạo"
            ],
            [
                "số liệu thực tế"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Chỉ chỉnh HRM sang nghỉ việc thì khách của người đó có tự chuyển không?",
            "limit": 1
        },
        "required": [
            [
                "thu hồi các phiên đăng nhập"
            ],
            [
                "không xóa tài khoản"
            ],
            [
                "hay chuyển người phụ trách khách hàng"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "custom field bắt buộc có ẩn khỏi form được không",
            "limit": 1
        },
        "required": [
            [
                "hai thiết lập loại trừ nhau"
            ],
            [
                "bỏ bắt buộc trước"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Nhắc tên người chưa thuộc chủ đề trao đổi nội bộ có tự thêm họ vào chủ đề không?",
            "limit": 1
        },
        "required": [
            [
                "không tự thêm"
            ],
            [
                "tham gia chủ đề"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Đã đạt số lượng quỹ tối đa, chọn tạo quỹ con có lưu được không?",
            "limit": 1
        },
        "required": [
            [
                "cũng là tạo quỹ mới"
            ],
            [
                "cùng hạn mức số lượng quỹ"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Tắt rồi bật lại quy trình trong lúc đơn đang ở bước Chờ có khôi phục lượt đã hẹn trước không?",
            "limit": 1
        },
        "required": [
            [
                "không khôi phục lượt chờ cũ"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Đơn bán đã xuất một phần, đã thu tiền và có hạch toán, khách muốn hủy thì kiểm tra theo thứ tự nào?",
            "limit": 1
        },
        "required": [
            [
                "đối chiếu hàng đã xuất và nhận trả thực tế"
            ],
            [
                "hoàn khoản đã thu khi đơn còn hiệu lực"
            ],
            [
                "đối chiếu bút toán và kỳ khóa"
            ],
            [
                "chỉ hủy khi trạng thái và quyền cho phép"
            ]
        ]
    },
    {
        "tool": "ask_troubleshooting",
        "args": {
            "query": "Đã đạt đến số lượng Quỹ tối đa",
            "limit": 1
        },
        "required": [
            [
                "tạo quỹ con cũng là tạo quỹ mới"
            ],
            [
                "nhờ quản trị viên kiểm tra giới hạn"
            ]
        ]
    },
    {
        "tool": "ask_troubleshooting",
        "args": {
            "query": "Chưa cấu hình khoảng thời gian kéo đơn thủ công Haravan",
            "limit": 1
        },
        "required": [
            [
                "Haravan"
            ],
            [
                "ngày bắt đầu"
            ],
            [
                "ngày kết thúc"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "bao cao bao hiem thang 13 loi co can tao ho so lai khong",
            "limit": 1
        },
        "required": [
            [
                "phạm vi 1 đến 12"
            ],
            [
                "không phải lý do để tạo lại hồ sơ"
            ]
        ]
    }
];
const operationalProbes = [
    {
        "tool": "search_qa",
        "args": {
            "query": "Tem quét ở quầy bán lẻ có đúng mã mà hàng không vào giỏ khi con trỏ còn trong ô tìm sản phẩm, vì sao?",
            "limit": 1
        },
        "required": [
            [
                "rời ô tìm kiếm"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Vì sao số lượt Chưa chăm sóc trong chi tiết lịch đi tuyến thấp hơn số lượt còn chờ?",
            "limit": 1
        },
        "required": [
            [
                "đã hủy"
            ],
            [
                "chờ thực hiện"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Chấm vào trước nửa đêm rồi chấm ra sau 0 giờ, Getfly có tự ghép hai lần chấm vào cùng ca không?",
            "limit": 1
        },
        "required": [
            [
                "trong ngày hiện tại"
            ],
            [
                "hôm trước không được tự ghép"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Khi nào giỏ hàng biến mất: sau khi cửa hàng ghi nhận đơn hay sau khi chuyển khoản xong?",
            "limit": 1
        },
        "required": [
            [
                "đặt hàng thành công"
            ],
            [
                "không chờ chuyển khoản"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Đợt ZNS hiện Gửi xong nhưng một số khách trong đợt vẫn có tin Chờ gửi, có mâu thuẫn không?",
            "limit": 1
        },
        "required": [
            [
                "đã tạo xong các tin riêng"
            ],
            [
                "tra đúng số nhận"
            ]
        ]
    }
];
const stockBatchProbes = [
    {
        "tool": "search_qa",
        "args": {
            "query": "Chọn 200 đơn xuất kho, không thấy bảng kết quả mà Kho có 133 phiếu thì đối soát thế nào?",
            "limit": 1
        },
        "required": [
            [
                "Chưa thể kết luận 67 đơn thất bại"
            ],
            [
                "kể cả phiếu chờ duyệt"
            ],
            [
                "không xóa các phiếu đã lưu"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Vua lap phieu chua duyet sao don ban bien khoi muc chua co phieu xuat",
            "limit": 1
        },
        "required": [
            [
                "chưa có chứng từ liên kết"
            ],
            [
                "phiếu chờ duyệt"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Lô có đơn đi kho Bắc và kho Nam thì chọn kho riêng từng đơn ở đâu?",
            "limit": 1
        },
        "required": [
            [
                "một kho xuất chung"
            ],
            [
                "chia theo từng kho"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Bật quy trình duyệt kho có làm thiếu tồn được kiểm tra ở lúc tạo phiếu lô như khi tắt không?",
            "limit": 1
        },
        "required": [
            [
                "bỏ bước kiểm tra tồn"
            ],
            [
                "phiếu mới vẫn chờ duyệt"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Đối soát từng mã trước khi chạy lại",
            "scope": "playbook",
            "limit": 1
        },
        "firstTitleIncludes": "Tạo phiếu xuất kho hàng loạt",
        "required": [
            [
                "Nhóm thứ hai"
            ],
            [
                "khớp 133 mã khác nhau"
            ]
        ]
    }
];
const bulkProbes = [
    { "tool": "search_qa", "args": { "query": "Muốn một khách có ba người liên hệ trong cùng tệp thì có điền lại mã khách ba lần không?", "limit": 1 }, "required": [["dòng khách gần nhất phía trên"]] },
    {
        "tool": "search_qa",
        "args": {
            "query": "Chỉ đổi người duyệt ở một bước kho hiện có, không thêm hay đổi thứ tự bước, các phiếu chờ cũ có tự chạy lại quy trình không?",
            "limit": 1
        },
        "required": [
            [
                "không tự đặt lại quy trình"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Bảng cân đối tài khoản có cộng số ghi trực tiếp ở tài khoản cha vào số của các tài khoản con không?",
            "limit": 1
        },
        "required": [
            [
                "cộng số của các tài khoản con"
            ],
            [
                "không cộng thêm số ghi trực tiếp trên tài khoản cha"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Trong báo cáo chiến dịch, vì sao Đơn hàng trong kỳ có thể hiện ngày đơn ngoài khoảng lọc?",
            "limit": 1
        },
        "required": [
            [
                "ngày tạo đơn"
            ],
            [
                "ngày ghi trên đơn"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Trong thẻ Tin nhắn riêng trên web, vì sao đã đính kèm tệp mà vẫn thấy yêu cầu nhập nội dung?",
            "limit": 1
        },
        "required": [
            [
                "kiểm tra có nội dung chữ trước khi gửi"
            ],
            [
                "không suy rằng mọi màn hình nhắn tin"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Tệp nằm ở thùng rác Drive sao không hiện khi tìm đúng tên trên Getfly?",
            "limit": 1
        },
        "required": [
            [
                "loại tệp trong thùng rác"
            ],
            [
                "danh sách thư mục thông thường"
            ]
        ]
    }
];
// The semantic assertions above are independent expected business facts. The
// probes below test a different property: two different *real* natural-language
// phrasings per module must retrieve the intended answer as the first hit.
const phase4AuditProbes = [
    {
        "tool": "search_qa",
        "args": {
            "query": "Tích hợp Google Sheet như thế nào?",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Tích hợp Google Sheet như thế nào?",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Cách cài đặt Google Sheets",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Cách cài đặt Google Sheets",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Hướng dẫn kết nối Google Spreadsheet",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Hướng dẫn kết nối Google Spreadsheet",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "cach tich hop bang tinh google",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "cach tich hop bang tinh google",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheet v2",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheet v2",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Cài đặt Google Sheets v2",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Cài đặt Google Sheets v2",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "gg sheet",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "gg sheet",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Lấy dữ liệu khách hàng từ bảng tính Google",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Lấy dữ liệu khách hàng từ bảng tính Google",
            "limit": 1
        },
        "firstTitleIncludes": "Hướng dẫn tích hợp Google Sheets với Getfly CRM",
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Người xem"
            ],
            [
                "Đồng bộ ngay"
            ],
            [
                "Apps Script"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheets v2 chia sẻ quyền người xem hay chỉnh sửa?",
            "limit": 1
        },
        "required": [
            [
                "Người xem"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheets v2 chia sẻ quyền người xem hay chỉnh sửa?",
            "limit": 1
        },
        "required": [
            [
                "Người xem"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheets v2 cột A trống nhưng cột B có dữ liệu?",
            "limit": 1
        },
        "required": [
            [
                "cột A để xác định dòng cuối"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheets v2 cột A trống nhưng cột B có dữ liệu?",
            "limit": 1
        },
        "required": [
            [
                "cột A để xác định dòng cuối"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheets đã có mốc đọc nhưng khách bị trùng có tạo không?",
            "limit": 1
        },
        "required": [
            [
                "không tạo thêm hồ sơ"
            ],
            [
                "không ghi đè khách cũ"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheets đã có mốc đọc nhưng khách bị trùng có tạo không?",
            "limit": 1
        },
        "required": [
            [
                "không tạo thêm hồ sơ"
            ],
            [
                "không ghi đè khách cũ"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheet v2 tự thử lại dòng lỗi khi đã xếp hàng chờ?",
            "limit": 1
        },
        "required": [
            [
                "Không thấy cơ chế tự quay lại mốc"
            ],
            [
                "chưa xác nhận"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheet v2 tự thử lại dòng lỗi khi đã xếp hàng chờ?",
            "limit": 1
        },
        "required": [
            [
                "Không thấy cơ chế tự quay lại mốc"
            ],
            [
                "chưa xác nhận"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheets v1 có thể tạo cơ hội từ khách trùng?",
            "limit": 1
        },
        "required": [
            [
                "dùng hồ sơ đang có"
            ],
            [
                "tạo cơ hội"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheets v1 có thể tạo cơ hội từ khách trùng?",
            "limit": 1
        },
        "required": [
            [
                "dùng hồ sơ đang có"
            ],
            [
                "tạo cơ hội"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheets v2 có đồng bộ đơn hàng không?",
            "limit": 1
        },
        "required": [
            [
                "Không có nhánh nhập sản phẩm, đơn hàng"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheets v2 có đồng bộ đơn hàng không?",
            "limit": 1
        },
        "required": [
            [
                "Không có nhánh nhập sản phẩm, đơn hàng"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheets mất quyền đọc file xử lý sao?",
            "limit": 1
        },
        "required": [
            [
                "Tải danh sách file lại"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheets mất quyền đọc file xử lý sao?",
            "limit": 1
        },
        "required": [
            [
                "Tải danh sách file lại"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Tôi không có quyền quản trị có cấu hình Google Sheets được không?",
            "limit": 1
        },
        "required": [
            [
                "Truy cập quản trị"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Tôi không có quyền quản trị có cấu hình Google Sheets được không?",
            "limit": 1
        },
        "required": [
            [
                "Truy cập quản trị"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Spreadsheet mỗi tab có map riêng không",
            "limit": 1
        },
        "required": [
            [
                "Mỗi tab có một bảng ánh xạ riêng"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Spreadsheet mỗi tab có map riêng không",
            "limit": 1
        },
        "required": [
            [
                "Mỗi tab có một bảng ánh xạ riêng"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheet v2 nhập dữ liệu khi thiếu tên,email,điện thoại?",
            "limit": 1
        },
        "required": [
            [
                "ít nhất một trong Tên khách hàng"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheet v2 nhập dữ liệu khi thiếu tên,email,điện thoại?",
            "limit": 1
        },
        "required": [
            [
                "ít nhất một trong Tên khách hàng"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Sheet v2 báo lỗi dòng trống xử lý thế nào?",
            "limit": 1
        },
        "required": [
            [
                "toàn ô trống"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Sheet v2 báo lỗi dòng trống xử lý thế nào?",
            "limit": 1
        },
        "required": [
            [
                "toàn ô trống"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google sheets v2 co lay duoc hang da sua khong",
            "limit": 1
        },
        "required": [
            [
                "không có bước tự ghi đè hồ sơ"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google sheets v2 co lay duoc hang da sua khong",
            "limit": 1
        },
        "required": [
            [
                "không có bước tự ghi đè hồ sơ"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Hành trình khách hàng khác chu kỳ khách hàng ở đâu?",
            "limit": 1
        },
        "required": [
            [
                "màn quản lý các bước và mối quan hệ"
            ],
            [
                "Chu kỳ khách hàng ở Báo cáo"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Hành trình khách hàng khác chu kỳ khách hàng ở đâu?",
            "limit": 1
        },
        "required": [
            [
                "màn quản lý các bước và mối quan hệ"
            ],
            [
                "Chu kỳ khách hàng ở Báo cáo"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Lập ngân sách mới cần những trường nào?",
            "limit": 1
        },
        "required": [
            [
                "tên, số tiền, ngày bắt đầu, ngày kết thúc"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Lập ngân sách mới cần những trường nào?",
            "limit": 1
        },
        "required": [
            [
                "tên, số tiền, ngày bắt đầu, ngày kết thúc"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Thấy đơn từ nhưng không thấy danh sách quy trình vì sao?",
            "limit": 1
        },
        "required": [
            [
                "quyền truy cập quản lý quy trình"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Thấy đơn từ nhưng không thấy danh sách quy trình vì sao?",
            "limit": 1
        },
        "required": [
            [
                "quyền truy cập quản lý quy trình"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Tích hợp tổng đài và xem nhật ký cuộc gọi ở đâu?",
            "limit": 1
        },
        "required": [
            [
                "Tích hợp tổng đài"
            ],
            [
                "Chăm sóc khách hàng"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Tích hợp tổng đài và xem nhật ký cuộc gọi ở đâu?",
            "limit": 1
        },
        "required": [
            [
                "Tích hợp tổng đài"
            ],
            [
                "Chăm sóc khách hàng"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Drive ngắt kết nối có xóa tệp?",
            "limit": 1
        },
        "required": [
            [
                "không phải lệnh xóa tệp"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Drive ngắt kết nối có xóa tệp?",
            "limit": 1
        },
        "required": [
            [
                "không phải lệnh xóa tệp"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Haravan đồng bộ ngay có lưu khoảng ngày cho lần sau không?",
            "limit": 1
        },
        "required": [
            [
                "bấm Lưu trong tab Đồng bộ"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Haravan đồng bộ ngay có lưu khoảng ngày cho lần sau không?",
            "limit": 1
        },
        "required": [
            [
                "bấm Lưu trong tab Đồng bộ"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Kết nối GHN kho gửi không hiện cửa hàng thì kiểm tra gì?",
            "limit": 1
        },
        "required": [
            [
                "liên kết đúng kho"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Kết nối GHN kho gửi không hiện cửa hàng thì kiểm tra gì?",
            "limit": 1
        },
        "required": [
            [
                "liên kết đúng kho"
            ]
        ]
    },
    {
        "tool": "search_docs",
        "args": {
            "query": "Hướng dẫn bảng tính Google"
        },
        "required": [
            [
                "Hướng dẫn tích hợp Google Sheets"
            ],
            [
                "cam-nang-huong-dan-tich-hop-google-sheets"
            ]
        ]
    },
    {
        "tool": "read_doc",
        "args": {
            "docId": "cam-nang-huong-dan-tich-hop-google-sheets"
        },
        "required": [
            [
                "Cài đặt Google Sheets v2"
            ],
            [
                "Người xem"
            ],
            [
                "Ánh xạ"
            ],
            [
                "Trùng khách"
            ],
            [
                "chưa xác minh"
            ]
        ]
    },
    {
        "tool": "get_module_guide",
        "args": {
            "moduleName": "Google Spreadsheet"
        },
        "required": [
            [
                "Hướng dẫn tích hợp Google Sheets"
            ],
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "read_doc"
            ]
        ]
    },
    {
        "tool": "get_module_guide",
        "args": {
            "moduleName": "Cài đặt chung & Tích hợp",
            "keyword": "bảng tính Google"
        },
        "required": [
            [
                "Hướng dẫn tích hợp Google Sheets"
            ]
        ]
    },
    {
        "tool": "ask_business_permission",
        "args": {
            "question": "Quyền quản trị tích hợp Google Sheets",
            "limit": 1
        },
        "required": [
            [
                "Truy cập quản trị"
            ],
            [
                "Google Sheets"
            ]
        ]
    },
    {
        "tool": "ask_business_rules",
        "args": {
            "topic": "Google Sheets v2 phạm vi dòng mới",
            "limit": 1
        },
        "required": [
            [
                "dòng bắt đầu"
            ],
            [
                "49"
            ]
        ]
    },
    {
        "tool": "search_data_fields",
        "args": {
            "query": "Google Sheets cột nguồn mốc đọc",
            "limit": 1
        },
        "required": [
            [
                "Cột A"
            ],
            [
                "mốc đã đọc"
            ]
        ]
    },
    {
        "tool": "search_screens",
        "args": {
            "query": "Google Sheets v2",
            "limit": 1
        },
        "required": [
            [
                "Tích hợp phần mềm khác"
            ],
            [
                "Google Sheets v2"
            ],
            [
                "Truy cập quản trị"
            ]
        ]
    },
    {
        "tool": "search_automations",
        "args": {
            "query": "Google Sheets v2 lịch kiểm tra định kỳ",
            "limit": 1
        },
        "required": [
            [
                "3 phút"
            ],
            [
                "50 vị trí"
            ]
        ]
    },
    {
        "tool": "ask_system_setting",
        "args": {
            "query": "Kích hoạt Google Sheets v2",
            "limit": 1
        },
        "required": [
            [
                "Kích hoạt Google Sheets v2"
            ],
            [
                "Đồng bộ ngay"
            ]
        ]
    },
    {
        "tool": "ask_lifecycle",
        "args": {
            "query": "Google Sheets v2 mốc đọc từng tab",
            "limit": 1
        },
        "required": [
            [
                "Đã kích hoạt"
            ],
            [
                "Đã tạm dừng"
            ]
        ]
    },
    {
        "tool": "ask_creation_sources",
        "args": {
            "query": "Khách hàng từ Google Sheets v2",
            "limit": 1
        },
        "required": [
            [
                "Khách hàng hợp lệ"
            ],
            [
                "không tự tạo đơn hàng"
            ]
        ]
    },
    {
        "tool": "ask_troubleshooting",
        "args": {
            "query": "Không thấy file Google Sheets trong danh sách v2",
            "limit": 1
        },
        "required": [
            [
                "Tải danh sách file lại"
            ],
            [
                "quyền đọc"
            ]
        ]
    }
];
const deepAuditProbes = [
    {
        "tool": "search_qa",
        "args": {
            "query": "Tạo ticket đã nhập hạn SLA khi chọn ưu tiên có bị ghi đè không?",
            "limit": 1
        },
        "required": [
            [
                "chưa nhập thời gian dự kiến hoàn thành"
            ],
            [
                "không thay hạn đó"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Tạo ticket đã nhập hạn SLA khi chọn ưu tiên có bị ghi đè không?",
            "limit": 1
        },
        "required": [
            [
                "chưa nhập thời gian dự kiến hoàn thành"
            ],
            [
                "không thay hạn đó"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Bản PDF chi tiết công nợ số dư đầu kỳ âm dẫn đến chênh cuối kỳ?",
            "limit": 1
        },
        "required": [
            [
                "chỉ cộng dư đầu kỳ khi dương",
                "chỉ cộng dư đầu kỳ nếu số đó dương"
            ],
            [
                "3 triệu"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Bản PDF chi tiết công nợ số dư đầu kỳ âm dẫn đến chênh cuối kỳ?",
            "limit": 1
        },
        "required": [
            [
                "chỉ cộng dư đầu kỳ khi dương",
                "chỉ cộng dư đầu kỳ nếu số đó dương"
            ],
            [
                "3 triệu"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Duyệt đơn giao ca trừ giờ nghỉ trưa thì cách tính công thế nào?",
            "limit": 1
        },
        "required": [
            [
                "bỏ giờ nghỉ trưa",
                "trừ giờ nghỉ"
            ],
            [
                "0,25 công"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Duyệt đơn giao ca trừ giờ nghỉ trưa thì cách tính công thế nào?",
            "limit": 1
        },
        "required": [
            [
                "bỏ giờ nghỉ trưa",
                "trừ giờ nghỉ"
            ],
            [
                "0,25 công"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Zalo Ads có lead lỗi vẫn cập nhật mốc đồng bộ gần nhất?",
            "limit": 1
        },
        "required": [
            [
                "mốc cuối khoảng đã kéo"
            ],
            [
                "số lỗi lớn hơn 0"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Zalo Ads có lead lỗi vẫn cập nhật mốc đồng bộ gần nhất?",
            "limit": 1
        },
        "required": [
            [
                "mốc cuối khoảng đã kéo"
            ],
            [
                "số lỗi lớn hơn 0"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "GHN trọng lượng từng dòng không nhân số lượng?",
            "limit": 1
        },
        "required": [
            [
                "không nhân lại với số lượng"
            ],
            [
                "500 g"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "GHN trọng lượng từng dòng không nhân số lượng?",
            "limit": 1
        },
        "required": [
            [
                "không nhân lại với số lượng"
            ],
            [
                "500 g"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Báo giá phân cấp sản phẩm khóa tính số lượng hạng mục cuối?",
            "limit": 1
        },
        "required": [
            [
                "hạng mục cuối"
            ],
            [
                "không cộng lặp"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Báo giá phân cấp sản phẩm khóa tính số lượng hạng mục cuối?",
            "limit": 1
        },
        "required": [
            [
                "hạng mục cuối"
            ],
            [
                "không cộng lặp"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Google Calendar đồng bộ công việc danh sách người tham dự rỗng?",
            "limit": 1
        },
        "required": [
            [
                "người tham dự rỗng",
                "khách mời rỗng"
            ],
            [
                "nhánh tự động",
                "Danh sách người tham dự tự động"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Google Calendar đồng bộ công việc danh sách người tham dự rỗng?",
            "limit": 1
        },
        "required": [
            [
                "người tham dự rỗng",
                "khách mời rỗng"
            ],
            [
                "nhánh tự động",
                "Danh sách người tham dự tự động"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Bình chọn nhiều lựa chọn tỷ lệ phần trăm tính tổng lượt chọn?",
            "limit": 1
        },
        "required": [
            [
                "tổng lượt chọn"
            ],
            [
                "66,67%"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Bình chọn nhiều lựa chọn tỷ lệ phần trăm tính tổng lượt chọn?",
            "limit": 1
        },
        "required": [
            [
                "tổng lượt chọn"
            ],
            [
                "66,67%"
            ]
        ]
    }
];
const phase2Probes = [
    { tool: 'ask_business_permission', args: { question: 'Ai được quản lý cấu hình gian hàng KiotViet?', limit: 1 },
        required: [['KiotViet'], ['Truy cập quản trị']] },
    { tool: 'search_qa', args: { query: 'Kiot Viet kết nối máy chấm công nhận diện vân tay và phát bảng lương ngày lễ', limit: 1 },
        forbiddenPhrases: ['Chấm công, nhân sự và tính lương', 'Bảng lương và thuế'], required: [] },
    {
        "tool": "search_logic",
        "args": {
            "query": "KiotViet có tự lấy token mới khi token hết hạn không?",
            "limit": 1
        },
        "required": [
            [
                "xin phiên truy cập mới"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Webhook KiotViet gửi hai lần có tạo hai đơn không?",
            "limit": 1
        },
        "required": [
            [
                "không lập đơn thứ hai"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Hai webhook KiotViet đến cùng lúc thì xử lý thế nào?",
            "limit": 1
        },
        "required": [
            ["không phải bằng chứng"],
            ["đồng thời"]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Hóa đơn KiotViet được cập nhật sau khi đã đồng bộ thì Getfly có cập nhật lại không?",
            "limit": 1
        },
        "required": [
            [
                "không cập nhật đơn cũ"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Đơn tạo thành công nhưng thanh toán KiotViet lỗi thì đồng bộ lại có bổ sung tiền không?",
            "limit": 1
        },
        "required": [
            [
                "không tự bù"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "KiotViet thanh toán nhiều phương thức thì Getfly xử lý ra sao?",
            "limit": 1
        },
        "required": [
            [
                "Mỗi khoản hợp lệ được ghi riêng"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "KiotViet có tự tạo phiếu thu không?",
            "limit": 1
        },
        "required": [
            [
                "không đồng nghĩa đã lập phiếu thu Quỹ"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Khoản thanh toán âm KiotViet có được ghi nhận là hoàn tiền không?",
            "limit": 1
        },
        "required": [
            [
                "không được hiểu tự động là hoàn tiền"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Chiết khấu toàn đơn KiotViet được mapping như thế nào?",
            "limit": 1
        },
        "required": [
            [
                "thiếu hoặc âm thì lấy 0"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Thuế VAT được lấy từ KiotViet hay tính lại?",
            "limit": 1
        },
        "required": [
            [
                "không thấy thuế VAT riêng từ KiotViet được chuyển"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Phí vận chuyển KiotViet có được đồng bộ không?",
            "limit": 1
        },
        "required": [
            [
                "không có ánh xạ trực tiếp phí vận chuyển"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Hóa đơn KiotViet bị hủy nhưng đơn Getfly đã xuất kho thì sao?",
            "limit": 1
        },
        "required": [
            [
                "lượng đã xuất và nhập trả"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Hủy đơn KiotViet có hoàn tồn kho và hoàn tiền không?",
            "limit": 1
        },
        "required": [
            [
                "không thấy bước hủy phiếu thu"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "KiotViet trả hàng có tạo chứng từ nhập trả không?",
            "limit": 1
        },
        "required": [
            [
                "không thấy luồng nhận hóa đơn đã đối chiếu tự lập phiếu nhập trả"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Chỉ chọn Không có trạng thái vận đơn thì KiotViet lọc như thế nào?",
            "limit": 1
        },
        "required": [
            [
                "nhánh lọc không chạy"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Đồng bộ 1.000 hóa đơn KiotViet có giới hạn không?",
            "limit": 1
        },
        "required": [
            [
                "kích thước mỗi trang"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Đồng bộ KiotViet đến trang thứ 5 bị lỗi thì chạy lại từ đâu?",
            "limit": 1
        },
        "required": [
            [
                "bắt đầu lấy lại từ đầu khoảng đã chọn"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "API KiotViet trả lỗi 429 thì hệ thống có retry không?",
            "limit": 1
        },
        "required": [
            [
                "Chưa thấy cơ chế thử lại"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Ngắt kết nối KiotViet có xóa dữ liệu đã đồng bộ không?",
            "limit": 1
        },
        "required": [
            [
                "không thấy thao tác ngắt gian hàng xóa khách hay đơn Getfly"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Đơn KiotViet có kích hoạt AutoFly không?",
            "limit": 1
        },
        "required": [
            [
                "trùng bị bỏ qua không phát sự kiện tạo mới"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Đơn KiotViet có được tính vào KPI doanh số không?",
            "limit": 1
        },
        "required": [
            [
                "chỉ tiêu Doanh thu của KPI v3"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "KiotViet có cập nhật công nợ khách hàng không?",
            "limit": 1
        },
        "required": [
            [
                "không lấy nguyên một số dư từ KiotViet"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Tắt đồng bộ khách nhưng bật đồng bộ hóa đơn KiotViet thì khách có được tạo không?",
            "limit": 1
        },
        "required": [
            [
                "vẫn có thể tìm hoặc tạo khách"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Sản phẩm đã khóa trong Getfly có được sử dụng khi nhập hóa đơn KiotViet không?",
            "limit": 1
        },
        "required": [
            [
                "không dùng cùng bước kiểm tra khóa sản phẩm"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Vì sao đồng bộ KiotViet thành công nhưng chưa thấy đơn?",
            "limit": 1
        },
        "required": [
            [
                "chưa xác nhận đơn đã được tạo"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Kiot Viet ma trận mapping khách hàng",
            "scope": "doc",
            "limit": 1
        },
        "required": [
            [
                "Ma trận mapping KiotViet sang Getfly"
            ]
        ]
    },
    {
        "tool": "read_doc",
        "args": {
            "docId": "cam-nang-kiotviet-ma-tran-trang-thai-va-ngoai-le"
        },
        "required": [
            [
                "chứng từ nhập trả"
            ],
            [
                "đơn vị tính"
            ]
        ]
    },
    {
        "tool": "ask_business_rules",
        "args": {
            "topic": "công thức chiết khấu dòng KiotViet",
            "limit": 1
        },
        "required": [
            [
                "Mức giảm một món"
            ],
            [
                "Tiền giảm dòng đầu vào"
            ]
        ]
    },
    {
        "tool": "ask_troubleshooting",
        "args": {
            "query": "Đồng bộ KiotViet đã tiếp nhận nhưng chưa thấy đơn",
            "limit": 1
        },
        "required": [
            [
                "đúng gian hàng"
            ],
            [
                "ngày mua"
            ]
        ]
    },
    {
        "tool": "search_data_fields",
        "args": {
            "query": "Mapping KiotViet sang Getfly cho khách hàng",
            "limit": 2
        },
        "required": [
            [
                "Điện thoại, email và địa chỉ thanh toán"
            ]
        ]
    },
    {
        "tool": "search_automations",
        "args": {
            "query": "Tạo đơn mới từ hóa đơn KiotViet",
            "limit": 1
        },
        "required": [
            [
                "AutoFly chỉ chạy"
            ]
        ]
    },
    {
        "tool": "ask_lifecycle",
        "args": {
            "query": "Đơn KiotViet tạo, duyệt, hủy và nhập trả",
            "limit": 1
        },
        "required": [
            [
                "Đang giao"
            ],
            [
                "Đã hoàn thành"
            ]
        ]
    },
    {
        "tool": "ask_creation_sources",
        "args": {
            "query": "Đơn bán từ hóa đơn KiotViet",
            "limit": 1
        },
        "required": [
            [
                "ngày mua"
            ]
        ]
    },
    {
        "tool": "get_module_guide",
        "args": {
            "moduleName": "Kiot Viet"
        },
        "required": [
            [
                "Tích hợp KiotViet"
            ]
        ]
    },
    {
        "tool": "get_module_guide",
        "args": {
            "moduleName": "Tích hợp",
            "keyword": "KiotViet"
        },
        "required": [
            [
                "KiotViet"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Don kiot viet da duyet nhung vuong de nghi huy khi co phieu da xuat",
            "limit": 4
        },
        "required": [
            [
                "nhập trả",
                "đã xuất"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "vk v2 Việt Nam chuyển hàng giao thành công đã thu trước một phần Viettel Post V2",
            "limit": 4
        },
        "required": [
            [
                "thu một phần",
                "khoản hợp lệ"
            ]
        ]
    }
];
const erpProbes = [
    {
        "tool": "search_logic",
        "args": {
            "query": "Getfly đẩy đơn Ecount ở trạng thái chờ hay đã duyệt?",
            "limit": 1
        },
        "required": [
            [
                "Chờ duyệt"
            ],
            [
                "Đã duyệt"
            ],
            [
                "đơn có mã"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Tại sao đơn có tỷ giá, đã chọn VNĐ mà Ecount không nhận loại ngoại tệ?",
            "limit": 3
        },
        "required": [
            [
                "nội tệ"
            ],
            [
                "bỏ thông tin dành cho ngoại tệ"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Kho xuất Getfly khác kho Ecount, cần kiểm tra trường nào trên đơn?",
            "limit": 1
        },
        "required": [
            [
                "trường tùy chỉnh"
            ],
            [
                "Không lấy phiếu xuất"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Ecount báo một dòng OK, một dòng lỗi thì Getfly kết luận cả đơn thế nào?",
            "limit": 1
        },
        "required": [
            [
                "ít nhất một mục thành công"
            ],
            [
                "không có mục thất bại"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "VNPay Invoice hiện trên danh sách nhưng tạo bị từ chối, cần kiểm tra quyền nào?",
            "limit": 1
        },
        "required": [
            [
                "khả năng duyệt đơn bán"
            ],
            [
                "Điều kiện hiển thị"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Email trên biểu mẫu lập hóa đơn lấy ở đâu trong chi tiết đơn bán?",
            "limit": 1
        },
        "required": [
            [
                "dữ liệu đơn bán"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Chỉnh tên sản phẩm Haravan rồi kéo đơn, CRM có thay tên và ảnh trên danh mục không?",
            "limit": 3
        },
        "required": [
            [
                "không ghi đè tên"
            ],
            [
                "giá niêm yết"
            ]
        ]
    },
    {
        "tool": "search_docs",
        "args": {
            "query": "Ecount gửi khách hàng sản phẩm đơn bán"
        },
        "required": [
            [
                "Ecount: gửi khách hàng, sản phẩm và đơn bán từ Getfly"
            ]
        ]
    },
    {
        "tool": "read_doc",
        "args": {
            "docId": "cam-nang-ecount-tu-getfly-sang-erp"
        },
        "required": [
            [
                "Kho lấy từ giá trị"
            ],
            [
                "không phải thành công toàn phần"
            ]
        ]
    }
];
const kiotAuditProbes = [
    {
        "tool": "search_logic",
        "args": {
            "query": "KiotViet tìm khách theo mã hay số điện thoại trước?",
            "limit": 1
        },
        "required": [
            [
                "dò mã trước"
            ],
            [
                "điện thoại đã chuẩn hóa"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "KiotViet có đồng bộ sản phẩm không?",
            "limit": 1
        },
        "required": [
            [
                "không có đồng bộ danh mục sản phẩm riêng"
            ],
            [
                "mã, tên và giá"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "KiotViet xử lý hóa đơn trùng như thế nào?",
            "limit": 1
        },
        "required": [
            [
                "không lập đơn thứ hai"
            ],
            [
                "không ghi lại khoản thu"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "KiotViet có đồng bộ thanh toán không?",
            "limit": 1
        },
        "required": [
            [
                "thanh toán trực tiếp"
            ],
            [
                "không đồng nghĩa đã lập phiếu thu"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Hủy hóa đơn KiotViet có hủy đơn Getfly không?",
            "limit": 1
        },
        "required": [
            [
                "theo điều kiện hủy"
            ],
            [
                "không lập một đơn hủy mới"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Vì sao đồng bộ KiotViet thành công nhưng chưa thấy đơn?",
            "limit": 1
        },
        "required": [
            [
                "chưa xác nhận đơn đã được tạo"
            ],
            [
                "ngày mua"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Phiếu phát sinh trước ngày chốt quỹ có được tính không?",
            "limit": 1
        },
        "required": [
            [
                "không được cộng lại"
            ],
            [
                "ngày ghi trên phiếu"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "AutoFly chạy khi nào và tại sao không chạy?",
            "limit": 1
        },
        "required": [
            [
                "Tách ba bước"
            ],
            [
                "vẫn chờ người duyệt"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Quản lý chưa duyệt Autofly thì bước tiếp theo có phải đợi không?",
            "limit": 1
        },
        "required": [
            [
                "chưa được áp dụng cho đến khi người có quyền duyệt"
            ],
            [
                "Chưa đủ bằng chứng để khẳng định bước sau chạy ngay"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Đồng bộ lại Haravan có lấy bổ sung tiền thu của đơn cũ không?",
            "limit": 1
        },
        "required": [
            [
                "kết thúc trước bước ghi thanh toán"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Nhanh.vn v3 lấy lại đơn bán lẻ cũ để cập nhật hay bỏ qua?",
            "limit": 1
        },
        "required": [
            [
                "luồng lấy bán lẻ bỏ qua"
            ]
        ]
    },
    {
        "tool": "search_docs",
        "args": {
            "query": "Tích hợp KiotViet đối soát đơn hàng"
        },
        "required": [
            [
                "Tích hợp KiotViet: kết nối, lọc hóa đơn và đối soát đơn hàng"
            ]
        ]
    },
    {
        "tool": "read_doc",
        "args": {
            "docId": "cam-nang-tich-hop-kiotviet-doi-soat"
        },
        "required": [
            [
                "Hóa đơn thường đã khớp"
            ],
            [
                "chứng từ kho"
            ]
        ]
    },
    {
        "tool": "search_docs",
        "args": {
            "query": "Điều gì xảy ra sau khi duyệt đơn hàng bán?"
        },
        "required": [
            [
                "Điều gì xảy ra sau khi duyệt đơn hàng bán?"
            ]
        ]
    },
    {
        "tool": "read_doc",
        "args": {
            "docId": "tl-duyet-don-ban"
        },
        "required": [
            [
                "cập nhật công nợ"
            ],
            [
                "lịch chăm sóc"
            ]
        ]
    },
    {
        "tool": "get_module_guide",
        "args": {
            "moduleName": "KiotViet"
        },
        "required": [
            [
                "Tích hợp KiotViet"
            ],
            [
                "read_doc"
            ]
        ]
    },
    {
        "tool": "ask_system_setting",
        "args": {
            "query": "Tìm kiếm khách hàng CRM KiotViet",
            "limit": 1
        },
        "required": [
            [
                "dùng chung"
            ],
            [
                "mã khách"
            ]
        ]
    }
];
const catalogProbes = [
    {
        "tool": "search_qa",
        "args": {
            "query": "Tìm nội dung cuộc gọi thì có tra được trong dữ liệu chi tiết cuộc gọi tổng đài không?",
            "limit": 1
        },
        "firstTitleIncludes": "Tra dữ liệu chi tiết cuộc gọi tổng đài có thông tin nội dung cuộc gọi không?",
        "required": [
            [
                "ghi chú cuộc gọi với bản ghi nội dung hội thoại và file ghi âm"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Quản trị cần kiểm tra mục quyền nào cho thao tác cập nhật bản ghi cuộc gọi?",
            "limit": 1
        },
        "firstTitleIncludes": "Có quyền xem toàn bộ cuộc gọi nhưng không cập nhật được nội dung bản ghi cuộc gọi, cần quyền gì?",
        "required": [
            ["quyền Chỉnh sửa (Tổng đài)"],
            ["Quyền xem toàn bộ không thay thế quyền chỉnh sửa"]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Quản trị tìm chỗ thiết lập “Bán lẻ” ở đâu?",
            "limit": 1
        },
        "firstTitleIncludes": "Mở mục nào để cấu hình “Bán lẻ”?",
        "required": [
            [
                "Mục quản trị kích hoạt tính năng của hệ thống → Bán lẻ. Người dùn"
            ]
        ]
    },
    {
        "tool": "search_logic",
        "args": {
            "query": "Gặp thông báo “Bạn không có quyền chỉnh sửa” trong Khách hàng & Liên hệ thì phải làm gì?",
            "limit": 1
        },
        "firstTitleIncludes": "CRM báo “Bạn không có quyền chỉnh sửa” thì kiểm tra và xử lý ra sao?",
        "required": [
            [
                "Điều kiện mà hệ thống kiểm tra không đạt: Bạn không có quyền chỉn"
            ]
        ]
    },
    {
        "tool": "search_qa",
        "args": {
            "query": "Lưu khi tạo hoặc cập nhật biểu mẫu đăng ký thì CRM xác thực mục ngày bắt đầu như thế nào?",
            "limit": 1
        },
        "firstTitleIncludes": "Khi tạo hoặc cập nhật biểu mẫu đăng ký, mục “ngày bắt đầu” được kiểm tra theo điều kiện nào?",
        "required": [
            [
                "Khi tạo hoặc cập nhật biểu mẫu đăng ký, mục “ngày bắt đầu” áp dụn"
            ]
        ]
    }
];
const salonProbes = [
    { tool: 'search_qa', args: { query: 'Nhân viên không nhận lead thì phần trăm phân bổ là bao nhiêu?', limit: 1 }, firstTitleIncludes: 'Tắt nhận cơ hội của một nhân viên', required: [['0%'], ['100%']] },
    { tool: 'search_logic', args: { query: 'Bỏ nhận cơ hội thì đặt tỷ lệ chia thế nào?', limit: 1 }, firstTitleIncludes: 'Tắt nhận cơ hội của một nhân viên', required: [['0%'], ['100%']] },
    { tool: 'search_qa', args: { query: 'huong dan tich hop kiot viet salon', limit: 1 }, firstTitleIncludes: 'Hướng dẫn kết nối và đối soát KiotViet Salon', required: [['Tên cửa hàng'], ['23:59'], ['50 yêu cầu']] },
    { tool: 'search_logic', args: { query: 'cách kết nối KiotViet Salon vào Getfly', limit: 1 }, firstTitleIncludes: 'Hướng dẫn kết nối và đối soát KiotViet Salon', required: [['Mã bảo mật'], ['KiotViet Salon']] },
    { tool: 'get_module_guide', args: { moduleName: 'KiotViet Salon' }, required: [['Tên cửa hàng'], ['đối soát']] },
    { tool: 'list_modules', args: { groupKeyword: 'KiotViet' }, required: [['**KiotViet**'], ['**KiotViet Salon**']] },
    { tool: 'list_modules', args: { groupKeyword: 'Tiện ích chung' }, required: [['**KiotViet**']], forbiddenPhrases: ['**KiotViet Salon**'] },
    { tool: 'get_module_guide', args: { moduleName: 'Tiện ích chung' }, required: [['Cẩm nang nghiệp vụ: KiotViet (Tiện ích chung)'], ['Quy tắc phân quyền'], ['Gian hàng KiotViet']], forbiddenPhrases: ['KiotViet Salon'] },
    { tool: 'ask_business_permission', args: { question: 'Ai có quyền kết nối KiotViet Salon?', limit: 1 }, required: [['KiotViet Salon'], ['Truy cập quản trị']] },
    { tool: 'ask_business_rules', args: { topic: 'Công thức chiết khấu dòng KiotViet Salon', limit: 1 }, required: [['Mức giảm mỗi đơn vị'], ['Số lượng']], forbiddenPhrases: ['Giảm tiền âm'] },
    { tool: 'search_screens', args: { query: 'KiotViet Salon', limit: 1 }, required: [['Tích hợp phần mềm khác'], ['KiotViet Salon']] },
    { tool: 'search_automations', args: { query: 'Lịch lấy hóa đơn KiotViet Salon', limit: 1 }, required: [['23:59'], ['50 yêu cầu']] },
    { tool: 'search_data_fields', args: { query: 'Thông tin khách hàng sản phẩm KiotViet Salon', limit: 1 }, required: [['Loại khách'], ['Đơn giá']] },
    { tool: 'ask_creation_sources', args: { query: 'Đơn Getfly từ hóa đơn KiotViet Salon', limit: 1 }, required: [['Hóa đơn KiotViet Salon'], ['Sản phẩm']] },
    { tool: 'search_qa', args: { query: 'kiotviet đồng bộ hóa đơn', limit: 4 }, required: [['KiotViet']], forbiddenPhrases: ['KiotViet Salon'] },
];
function phase5Probes() {
    const ranges = [[5701, 5717], [5718, 5743], [5744, 5771], [5772, 5801], [5802, 5829], [5830, 5858], [5859, 5885]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 90)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 90)]] });
        }
    }
    return out;
}
const broadGuideCases = [
    ['hướng dẫn tích hợp MISA AMIS', 'Getfly v6: đối soát MISA AMIS Kế toán, Safebooks và Hilo', [['Tích hợp phần mềm khác'], ['duyệt đơn']]],
    ['cách tích hợp Safebooks', 'Getfly v6: đối soát MISA AMIS Kế toán, Safebooks và Hilo', [['khách hàng'], ['sản phẩm'], ['hóa đơn bán']]],
    ['thiết lập Subiz', 'Đối soát tích hợp Subiz, Insider và BlueSea', [['Mối quan hệ'], ['Người phụ trách']]],
    ['hướng dẫn tích hợp Insider', 'Đối soát tích hợp Subiz, Insider và BlueSea', [['chiều'], ['Tên sự kiện']]],
    ['cách kết nối SPX', 'Tạo và kiểm tra vận đơn VNPost, EMS, Nhất Tín, AhaMove và SPX trong Getfly', [['SPX'], ['mã tham chiếu']]],
    ['hướng dẫn dùng VnPost V2', 'Tạo và kiểm tra vận đơn VNPost, EMS, Nhất Tín, AhaMove và SPX trong Getfly', [['VnPost V2'], ['trọng lượng']]],
    ['setup lịch đi tuyến', 'Thiết lập lịch đi tuyến và kiểm tra tiến độ chăm sóc', [['Người phụ trách'], ['Chu kỳ ngày']]],
    ['cấu hình email marketing', 'Tích hợp Email marketing: SMTP, MailGun và kiểm tra gửi', [['SMTP'], ['MailGun'], ['quản trị']]],
    ['cách tích hợp gửi SMS', 'Cẩm nang SMS Getfly: eSMS, CMC, VietGuys, FPT và MobiFone', [['Tích hợp SMS Marketing'], ['Lưu cấu hình']]],
    ['cách tích hợp Ladipage', 'Đối soát tích hợp CNV Loyalty, Hana AI, Fchat và Ladipage', [['Tích hợp phần mềm khác'], ['Request hệ thống']]],
    ['huong dan tich hop Stringee', 'Đối soát cuộc gọi theo nhà cung cấp tổng đài', [['Tích hợp tổng đài'], ['máy lẻ']]],
];
function phase6Probes() {
    const ranges = [[5901, 5915], [5916, 5940], [5941, 5965], [5966, 5992], [5993, 6018], [6019, 6042], [6043, 6070]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const [query, title, required] of broadGuideCases)
        for (const tool of ['search_qa', 'search_logic'])
            out.push({ tool, args: { query, limit: 1 }, firstTitleIncludes: title, required: [...required, ['read_doc']] });
    out.push({ tool: 'ask_business_rules', args: { topic: 'Công thức tỷ lệ Hoàn thành trên danh sách Lịch đi tuyến', limit: 2 }, required: [['Số lượt hoàn thành hôm nay'], ['Số dòng cần chăm sóc hôm nay']] }, { tool: 'search_screens', args: { query: 'Menu tài khoản Lịch đi tuyến Thêm lịch đi tuyến', limit: 2 }, required: [['Menu tài khoản'], ['Thêm lịch đi tuyến']] }, { tool: 'ask_creation_sources', args: { query: 'Tạo lịch đi tuyến từ danh sách khách hàng', limit: 1 }, required: [['Chọn ít nhất một hồ sơ khách hàng'], ['đang chăm sóc']] });
    return out;
}
const phase7GuideCases = [
    ['hướng dẫn thiết lập quy trình đơn từ', 'Thiết lập quy trình đơn từ và đối soát kết quả duyệt cuối', [['Danh sách quy trình'], ['Duyệt tuần tự']]],
    ['cách cài đặt KPI v3', 'Giao, tính lại và chốt phiếu KPI v3', [['Chọn chỉ tiêu'], ['Chưa áp dụng']]],
    ['hướng dẫn sử dụng C3S', 'Circle (C3S): cấu hình cổng và đối soát trên CRM', [['Cấu hình hệ thống'], ['Cài đặt Circle']]],
    ['hướng dẫn quản lý tài liệu', 'Cẩm nang quản lý tài liệu nội bộ và tệp theo hồ sơ trong Getfly', [['Tài liệu'], ['thư mục']]],
    ['hướng dẫn cấu hình mẫu in', 'Mẫu bản in, biến trộn và Excel cho báo giá, hợp đồng, chứng từ', [['Template bản in'], ['Xem trước']]],
    ['hướng dẫn bảo hành', 'Xử lý yêu cầu hỗ trợ và tiếp nhận bảo hành', [['Cấu hình hệ thống'], ['Đăng ký tiếp nhận']]],
    ['cách dùng POS', 'Bán lẻ tại quầy: kiểm giá, quà, điểm và giao dịch trả', [['Bán lẻ POS'], ['Bảng giá']]],
    ['cách cài đặt chính sách giá', 'Getfly v6: quản trị giá, quà tặng và điểm cho đơn bán CRM', [['Chính sách bán hàng'], ['Chính sách giá']]],
];
function phase7Probes() {
    const ranges = [[6101, 6116], [6117, 6142], [6143, 6169], [6170, 6195], [6196, 6222], [6223, 6249], [6250, 6276]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const [query, title, required] of phase7GuideCases)
        for (const tool of ['search_qa', 'search_logic'])
            out.push({ tool, args: { query, limit: 1 }, firstTitleIncludes: title, required: [...required, ['read_doc']] });
    out.push({ tool: 'search_qa', args: { query: 'Hủy giao dịch trả bằng điểm có hoàn lại điểm đã dùng cho khách không?', limit: 1 }, firstTitleIncludes: 'Xóa khoản trả bằng điểm', required: [['cộng lại số điểm đã dùng']] }, { tool: 'search_logic', args: { query: 'Google sheet v2 thiếu quyền đọc tệp phải làm gì?', limit: 1 }, firstTitleIncludes: 'Tại sao file Google Sheets không hiện', required: [['Tải danh sách file lại']] }, { tool: 'search_qa', args: { query: 'Vì sao quầy không cho thanh toán nếu chọn 4 món nhưng tồn còn 3?', limit: 1 }, required: [['cảnh báo thiếu hàng'], ['chưa hoàn tất giao dịch']], forbiddenPhrases: ['đủ để dừng thanh toán'] }, { tool: 'ask_business_permission', args: { question: 'Quyền xem tất cả quy trình đơn từ', limit: 5 }, required: [['Xem tất cả (Quy trình)']] }, { tool: 'ask_creation_sources', args: { query: 'Kết quả duyệt cuối đơn từ', limit: 1 }, required: [['Lượt cuối'], ['Ca làm']] }, { tool: 'ask_lifecycle', args: { query: 'Mẫu quy trình đơn từ', limit: 1 }, required: [['Đang sử dụng'], ['Đã xóa'], ['khôi phục']] });
    return out;
}
const phase8GuideCases = [
    ['hướng dẫn tạo bảng lương', 'Lập, đối soát, gửi và chốt bảng lương Getfly', [['Nhân sự'], ['Bảng lương']]],
    ['hướng dẫn bảo hiểm', 'Getfly v6: bảo hiểm, phúc lợi, khen thưởng và tạm ứng lương', [['Báo tăng'], ['Báo giảm']]],
    ['cách dùng lịch chăm sóc', 'Chăm sóc khách hàng và AutoFly: tra cứu theo đúng nghiệp vụ', [['Lịch chăm sóc'], ['phân công']]],
    ['hướng dẫn quản lý sản phẩm', 'Danh mục sản phẩm: thiết lập, nhập/xuất và đối soát chứng từ', [['Cấu hình hệ thống'], ['Nhóm sản phẩm']]],
    ['hướng dẫn hợp đồng bán', 'Từ Báo giá đến Hợp đồng, đơn hàng và kỳ đặt cọc', [['Hợp đồng bán'], ['duyệt']]],
    ['hướng dẫn nhập excel phiếu nhập', 'Nhập Excel và đối soát chứng từ kho trong Getfly', [['Nhập theo sản phẩm'], ['Tải lên sản phẩm']]],
    ['hướng dẫn thiết lập ngân sách', 'Dựng, sao chép và đề nghị thay đổi hạng mục ngân sách', [['Tạo danh sách danh mục theo template'], ['Sao chép']]],
    ['cách cài đặt khen thưởng', 'Getfly v6: bảo hiểm, phúc lợi, khen thưởng và tạm ứng lương', [['Khen thưởng'], ['chia']]],
    ['hướng dẫn AutoFly', 'Chăm sóc khách hàng và AutoFly: tra cứu theo đúng nghiệp vụ', [['AutoFly'], ['Giao việc']]],
];
function phase8Probes() {
    const ranges = [[6301, 6313], [6314, 6339], [6340, 6364], [6365, 6392], [6393, 6419], [6420, 6444], [6445, 6471]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const [query, title, required] of phase8GuideCases)
        for (const tool of ['search_qa', 'search_logic'])
            out.push({ tool, args: { query, limit: 1 }, firstTitleIncludes: title, required: [...required, ['read_doc']] });
    out.push({ tool: 'ask_business_rules', args: { topic: 'Cách tính chi phí đề nghị của hạng mục cha ngân sách', limit: 4 }, required: [['Tổng chi phí đề nghị các mục con trực tiếp']] }, { tool: 'search_data_fields', args: { query: 'Thông tin tạo ngân sách theo template và sao chép', limit: 1 }, required: [['Tạo danh sách danh mục theo template'], ['Sao chép']] }, { tool: 'ask_creation_sources', args: { query: 'Tạo ngân sách từ mẫu hoặc kỳ trước', limit: 1 }, required: [['Sao chép'], ['Cây hạng mục']] });
    return out;
}
function phase9Probes() {
    const ranges = [[6501, 6525], [6526, 6551], [6552, 6578], [6579, 6605], [6606, 6627], [6628, 6655]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn nhập excel khách hàng", limit: 1 }, firstTitleIncludes: "Nhập Excel, lọc đối soát và hợp nhất khách hàng", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn mẫu quy trình công việc", limit: 1 }, firstTitleIncludes: "Tổ chức dự án, tạo việc từ mẫu và kiểm tra kết quả", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn kiểm kê quỹ", limit: 1 }, firstTitleIncludes: "Đối soát tiền quỹ, phiếu thu và phiếu chi", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn quy trình automation", limit: 1 }, firstTitleIncludes: "Thiết lập và đối soát Automation/AutoFly", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn báo cáo telesales", limit: 1 }, firstTitleIncludes: "Đọc báo cáo giai đoạn cơ hội và Telesales", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn thiết lập thông báo", limit: 1 }, firstTitleIncludes: "Cẩm nang thông báo, người theo dõi và quản lý nhóm trong Getfly", required: [["read_doc"]] });
    return out;
}
function phase10Probes() {
    const ranges = [[6701, 6722], [6723, 6743], [6744, 6758], [6759, 6779], [6780, 6802], [6803, 6825]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn phân loại khách hàng", limit: 1 }, firstTitleIncludes: "Phân loại và bàn giao khách hàng theo lô", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn lịch công việc", limit: 1 }, firstTitleIncludes: "Lịch công việc, nhắc việc và Google Calendar", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn trang đích", limit: 1 }, firstTitleIncludes: "Thiết lập Landing Pages, gắn biểu mẫu và đối soát kết quả", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn lượt đi tuyến", limit: 1 }, firstTitleIncludes: "Đối soát lịch ghé khách và chứng từ phát sinh theo lượt", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn thanh toán theo kỳ", limit: 1 }, firstTitleIncludes: "Theo dõi kỳ thu và đối soát lịch sử thanh toán của đơn bán", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn báo cáo tài chính tự thiết lập", limit: 1 }, firstTitleIncludes: "Đối chiếu báo cáo tài chính và yêu cầu chi phí trong Getfly", required: [["read_doc"]] });
    return out;
}
function phase11Probes() {
    const ranges = [[6901, 6920], [6921, 6940], [6941, 6960], [6961, 6981], [6982, 6999], [7000, 7021]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn trả hàng đơn mua", limit: 1 }, firstTitleIncludes: "Đối soát đơn mua, hàng trả và hoàn tiền theo chứng từ", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn kiểm duyệt kho", limit: 1 }, firstTitleIncludes: "Đối soát nhiều bước và tồn kho", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn cấu hình chiến dịch", limit: 1 }, firstTitleIncludes: "Chiến dịch: thiết lập khách mục tiêu và hành động cơ hội", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn kpi phiên bản cũ", limit: 1 }, firstTitleIncludes: "Đối soát KPI phiên bản cũ: công thức tự thiết lập, kết quả và Excel", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn getfly form", limit: 1 }, firstTitleIncludes: "Quản lý Getfly Form và xem báo cáo phản hồi khách hàng", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn hồ sơ nhân sự", limit: 1 }, firstTitleIncludes: "Đối soát hồ sơ và hợp đồng nhân sự", required: [["read_doc"]] });
    return out;
}
function phase12Probes() {
    const ranges = [[7101, 7120], [7121, 7136], [7137, 7156], [7157, 7172], [7173, 7186], [7187, 7203]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn tiếp thị liên kết", limit: 1 }, firstTitleIncludes: "Theo dõi tiếp thị liên kết, kiểm tra giới thiệu và đối soát số báo cáo", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn mẫu thư", limit: 1 }, firstTitleIncludes: "Soạn, dùng mẫu và đối soát chiến dịch Email/SMS", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn liên hệ khách hàng", limit: 1 }, firstTitleIncludes: "Hồ sơ khách: liên hệ, tài liệu và giới thiệu", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn lọc kho theo trường bổ sung", limit: 1 }, firstTitleIncludes: "Danh mục sản phẩm và lọc kho theo trường bổ sung", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn bộ lọc hỗ trợ", limit: 1 }, firstTitleIncludes: "Support Ticket: danh mục, Kanban, bộ lọc và mẫu phản hồi nhanh", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn sổ nhật ký chung", limit: 1 }, firstTitleIncludes: "Kiểm tra chứng từ trong Nhật ký chung Getfly", required: [["read_doc"]] });
    return out;
}
function daily05Probes() {
    const ids = ["vi-1332", "vi-1797", "vi-5929", "vi-5930", "vi-5932", "vi-7501", "vi-7502", "vi-7503", "vi-7504", "vi-7505", "vi-7506"];
    const out = [];
    for (const id of ids) {
        const row = getQuestionAnswers().find(r => r.id === id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        if (row.alternativeQuestionsVi?.length)
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
    }
    return out;
}
function phase13Probes() {
    const ranges = [[7301, 7318], [7319, 7334], [7335, 7350], [7351, 7370], [7371, 7388], [7389, 7407]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn hội thoại đa kênh", limit: 1 }, firstTitleIncludes: "Theo dõi hội thoại đa kênh trong Social CRM", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn mẫu automation", limit: 1 }, firstTitleIncludes: "Quản lý thư viện mẫu, nhóm Automation và đọc nhật ký AutoFly", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn phép năm", limit: 1 }, firstTitleIncludes: "Đối soát phép năm, ngày bắt đầu tính phép và lịch nghỉ lễ", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn chân dung khách hàng", limit: 1 }, firstTitleIncludes: "Đối soát Chân dung khách hàng và tỷ lệ mối quan hệ", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn đối soát đơn giao hàng", limit: 1 }, firstTitleIncludes: "Đối soát mã vận đơn, điều kiện gửi hàng và Ship60", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn tệp đính kèm chứng từ", limit: 1 }, firstTitleIncludes: "Đối soát tệp đính kèm giữa phân hệ Getfly", required: [["read_doc"]] });
    return out;
}
function phase14Probes() {
    const ranges = [[7601, 7615], [7616, 7628], [7629, 7641], [7642, 7657], [7658, 7672], [7673, 7686]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn bảng công cá nhân", limit: 1 }, firstTitleIncludes: "Kiểm tra bảng chấm công cá nhân và điều chỉnh đi muộn, về sớm", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn EasyInvoice", limit: 1 }, firstTitleIncludes: "Đối soát hóa đơn từ EasyInvoice, M-Invoice và WinInvoice", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn nhóm quy trình", limit: 1 }, firstTitleIncludes: "Thư viện nhóm quy trình và áp dụng mẫu công việc", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn nhập giá bán lẻ", limit: 1 }, firstTitleIncludes: "Bảng giá bán lẻ POS: nhập Excel, đối soát danh mục và kết quả", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn nhập ngành nghề", limit: 1 }, firstTitleIncludes: "Chuẩn hóa và nhập Excel danh mục Ngành nghề của khách hàng", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn tồn kho theo phân loại", limit: 1 }, firstTitleIncludes: "Đối chiếu Tồn kho theo phân loại và Excel", required: [["read_doc"]] });
    return out;
}
function phase15Probes() {
    const ranges = [[7801, 7813], [7814, 7826], [7827, 7841], [7842, 7855], [7856, 7871], [7872, 7885]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn thiết lập ca làm việc", limit: 1 }, firstTitleIncludes: "Thiết lập ca làm việc và kiểm tra hình thức chấm công", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn Shopee", limit: 1 }, firstTitleIncludes: "Đối soát đơn từ Shopee trong Social CRM", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn danh mục hỗ trợ", limit: 1 }, firstTitleIncludes: "Quản lý danh mục hỗ trợ và bảo hành", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn Dashboard công việc", limit: 1 }, firstTitleIncludes: "Dashboard Công việc và lọc danh sách: đối soát công việc của tôi", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn lọc phiếu quỹ", limit: 1 }, firstTitleIncludes: "Đối chiếu danh sách Phiếu thu/Phiếu chi và hoạt động trên Trang chủ Tài chính", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn thống kê hỗ trợ", limit: 1 }, firstTitleIncludes: "Đọc và đối soát thống kê Support Ticket", required: [["read_doc"]] });
    return out;
}
function phase16Probes() {
    const ranges = [[8001, 8015], [8016, 8028], [8029, 8041], [8042, 8055], [8056, 8070], [8071, 8085]];
    const qa = getQuestionAnswers();
    const out = [];
    for (const [firstId, lastId] of ranges) {
        const rows = qa.filter(row => Number(row.id.slice(3)) >= firstId && Number(row.id.slice(3)) <= lastId);
        for (const row of [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]]) {
            out.push({ tool: 'search_qa', args: { query: row.alternativeQuestionsVi[0], limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[1]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 85)]] });
        }
    }
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn phụ cấp khác", limit: 1 }, firstTitleIncludes: "Cài đặt phụ cấp, mức giảm trừ và phạm vi phúc lợi", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn HTSoft", limit: 1 }, firstTitleIncludes: "Đối soát dữ liệu HTSoft nhập vào Getfly", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn danh mục nguồn", limit: 1 }, firstTitleIncludes: "Đối soát danh mục CRM: nguồn, nhóm và mối quan hệ", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn lịch sử cơ hội", limit: 1 }, firstTitleIncludes: "Đối soát lịch sử cơ hội, sản phẩm và đơn trên hồ sơ khách", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn danh sách hợp đồng", limit: 1 }, firstTitleIncludes: "Đọc danh sách Hợp đồng bán/mua: thời hạn, giá trị thực hiện và công nợ đơn", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "hướng dẫn thống kê tổng hợp phòng ban", limit: 1 }, firstTitleIncludes: "Đối soát Thống kê tổng hợp phòng ban", required: [["read_doc"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "Điểm sao tại dòng Tổng báo cáo Support Ticket có lấy trung bình ngang nhau giữa các nhân viên không?", limit: 1 }, firstTitleIncludes: "Điểm sao chung trong báo cáo là trung bình điểm các nhân viên hay theo yêu cầu?", required: [["3,5"]] });
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: "Ladipage gửi form: email trùng người liên hệ của khách A, số điện thoại trùng khách B; cả hai đang hoạt động. Getfly ưu tiên hồ sơ nào, có tự gộp hay tạo cơ hội không?", limit: 1 }, firstTitleIncludes: "Nếu điện thoại và email từ Ladipage khớp hai hồ sơ khách khác nhau thì Getfly ưu tiên hồ sơ nào?", required: [["ưu tiên hồ sơ theo email"], ["Không tự gộp hồ sơ"]] });
    return out;
}
function deepReauditProbes() {
    const out = [];
    for (const [id, ...expectations] of [["vi-4091", "chỉ hiện công tắc áp dụng khi", "quyền xóa riêng"], ["vi-4141", "không có nút sửa hoặc xóa", "mở đúng đơn"], ["vi-4154", "Chờ duyệt", "không có lựa chọn Đã hủy riêng"], ["vi-4171", "người được giao đơn bán", "Người thanh toán"], ["vi-4143", "Ngày thanh toán riêng", "ngày ghi nhận khoản thanh toán"], ["vi-4145", "không phải phí dịch vụ", "nhiều khoản thanh toán"], ["vi-4148", "nếu trống", "diễn giải khoản thanh toán"], ["vi-4173", "khoảng ngày thanh toán", "khoảng Ngày tạo được dùng sau"], ["vi-4175", "không phải phí thu tiền", "Tổng trên trang"], ["vi-4177", "tên người thực hiện đơn nằm dưới mã đơn", "người thanh toán nằm riêng"], ["vi-8203", "tên", "địa chỉ"], ["vi-8208", "vừa bật Thu hộ", "chọn một mức"], ["vi-8211", "kết quả báo giá", "không phải số tiền thu hộ"]]) {
        const row = getQuestionAnswers().find(r => r.id === id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: expectations.map(x => [x]) });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: expectations.map(x => [x]) });
    }
    for (const tool of ['search_qa', 'search_logic'])
        out.push({ tool, args: { query: 'hướng dẫn Lalamove', limit: 1 }, firstTitleIncludes: 'Cẩm nang đối soát vận đơn Lalamove', required: [['read_doc']] });
    return out;
}
function campaignQualityProbes() {
    const out = [];
    for (const [number, ...expected] of [[4012, "Chi tiết nguồn", "UTM"], [4013, "Enter", "chiến dịch chưa khóa"], [4014, "giá trị thực tế nếu lớn hơn 0", "lịch sử thanh toán"], [4015, "sinh mã sau khi tạo thành công", "tên cơ hội là thông tin riêng"], [4016, "hồ sơ khách liên kết", "không nhất thiết"], [4017, "Nguồn và Chi tiết nguồn", "không mặc nhiên thay"], [4018, "không còn Đang xử lý", "đặt lại trống"], [4019, "số giây", "từ lúc tạo"], [4020, "mô tả của chính cơ hội", "thảo luận"], [4021, "người đang nhận cơ hội", "chiến dịch chưa khóa"], [4022, "hoạt động gần nhất của khách", "không lấy ngày tạo"], [4023, "tên khách trước", "tên người liên hệ"], [4024, "hồ sơ khách được liên kết", "tên cơ hội"], [4025, "hồ sơ khách liên kết", "Bước tiếp cận"], [4026, "người liên hệ chính của khách", "thuộc đúng khách"], [4027, "đang được gán", "ngày nhận"], [4028, "người nhận cơ hội", "người phụ trách chiến dịch"], [4029, "Tên bước tiếp cận", "Thành công, Thất bại"], [4030, "tổng giá trị thực", "không trừ giá vốn"], [4031, "hồ sơ khách liên kết", "không đếm riêng"], [4032, "Chờ duyệt, Đã duyệt", "Đang giao và Hoàn thành"], [4033, "20%, 40%, 60%, 80%", "100%"], [4034, "ẩn thông tin cơ hội", "quyền đọc của người đang xem"], [4046, "ít nhất một mốc ngày", "chưa có cơ hội trong chiến dịch"], [4047, "mã đã tồn tại", "hai trường riêng"], [4048, "Mô tả", "Bộ lọc khách"], [4049, "từ đầu tháng hiện tại", "bước tiếp cận còn hợp lệ"], [4050, "hồ sơ khách còn hiệu lực", "không giới hạn ngày tạo trong tháng"], [4051, "trang tổng quan", "khôi phục"], [4052, "Cài đặt chiến dịch", "Ẩn thông tin cơ hội"]]) {
        const row = getQuestionAnswers().find(r => r.id === `vi-${number}`);
        assert.ok(row);
        const required = expected.map(x => [String(x)]);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required });
    }
    return out;
}
function phase3DeepProbes() {
    const out = [];
    for (const [id, ...markers] of [["8301", "lưu riêng", "sản phẩm trước đã lưu"], ["8320", "Chuỗi rỗng không mặc nhiên là null", "loại chuỗi rỗng"], ["8334", "không đủ để chứng minh", "thành công"], ["8335", "điện thoại được ưu tiên", "Không tự gộp"], ["8353", "không ánh xạ", "không nhập thêm"], ["8371", "không có bước tự đưa lại", "hàng chờ"], ["8374", "không chứng minh", "đồng thời"], ["5715", "tính lại", "giá trị thực"], ["5063", "chưa được áp dụng", "Chưa đủ bằng chứng"], ["2804", "lần mua đầu", "không thêm giới hạn ngày đơn"], ["4035", "Một số khách hàng", "phạm vi cấu hình"], ["4045", "tổng giá trị lịch sử", "800.000"]]) {
        const row = getQuestionAnswers().find(q => q.id === 'vi-' + id);
        assert.ok(row);
        const required = markers.map(x => [x]);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required });
    }
    out.push({ tool: 'search_qa', args: { query: 'So sánh KiotViet bán lẻ và KiotViet Salon về thanh toán', limit: 5 }, firstTitleIncludes: 'So sánh KiotViet bán lẻ và KiotViet Salon', required: [['không ánh xạ'], ['read_doc']] });
    out.push({ tool: 'search_docs', args: { query: 'KiotViet', limit: 1, offset: 1 }, required: [['Tài liệu nghiệp vụ liên quan'], ['offset=2']] });
    return out;
}
function securityRegressionProbes() {
    const out = [];
    const short = [
        ['Các loại bảo mật thông tin', [['ba cơ chế'], ['Dữ liệu nhạy cảm'], ['Bảo mật mối quan hệ'], ['không có', 'Chưa xác minh']]],
        ['Bảo mật thông tin khách hàng', [['riêng tư'], ['Định nghĩa dữ liệu']]],
        ['Ẩn số điện thoại', [['đánh dấu nhạy cảm'], ['dấu sao']]],
        ['Ẩn email', [['email'], ['dấu sao']]],
        ['Phân quyền bảo mật', [['quyền đọc', 'quyền xem'], ['quyền sửa']]],
        ['Cấu hình bảo mật', [['Cấu hình hệ thống'], ['Định nghĩa dữ liệu']]]
    ];
    for (const [query, required] of short) {
        out.push({ tool: 'search_qa', args: { query, limit: 5 }, required });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(query), limit: 5 }, required });
    }
    const probes = [
        ['8501', ['ít nhất ba cơ chế', 'không cộng']],
        ['8502', ['Định nghĩa dữ liệu', 'Mối quan hệ']],
        ['8511', ['quyền sửa', 'khách riêng tư']],
        ['8528', ['dấu sao', 'không phải xóa dữ liệu', 'không có quyền đọc trường']],
        ['8529', ['che một phần', 'Không mặc định tất cả trường', 'thiếu quyền đọc']],
        ['8531', ['liên hệ', 'nhạy cảm']],
        ['8543', ['đơn bán', 'truy cập chính chứng từ']],
        ['8562', ['người phụ trách chiến dịch', 'người nhận']],
        ['8572', ['hai việc khác nhau', 'quyền thao tác gọi']],
        ['8579', ['quyền thêm Email Marketing', 'dữ liệu chiến dịch hợp lệ']],
        ['4697', ['đọc và sửa riêng', 'không phải lệnh xóa']],
        ['4700', ['người phụ trách đúng hồ sơ', 'Quyền sửa nhạy cảm được xét riêng']],
        ['4034', ['Ẩn thông tin cơ hội', 'Hai lớp khác nhau']],
        ['6331', ['không bị đánh dấu hạn chế', 'giá trị cũ/mới']]
    ];
    for (const [id, markers] of probes) {
        const row = getQuestionAnswers().find(r => r.id === 'vi-' + id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
        if (row.alternativeQuestionsVi?.length)
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
    }
    out.push({ tool: 'ask_business_rules', args: { topic: 'Các cơ chế bảo mật thông tin', limit: 3 }, required: [['Bảo mật khách hàng riêng tư'], ['Dữ liệu nhạy cảm']] });
    out.push({ tool: 'ask_business_permission', args: { question: 'Quyền xem dữ liệu nhạy cảm và bảo mật thông tin khách hàng', limit: 3 }, required: [['người phụ trách'], ['dữ liệu nhạy cảm']] });
    out.push({ tool: 'ask_system_setting', args: { query: 'Cho phép người phụ trách khách hàng xem dữ liệu nhạy cảm', limit: 2 }, required: [['người phụ trách'], ['Dữ liệu nhạy cảm']] });
    out.push({ tool: 'search_data_fields', args: { query: 'Bảo mật thông tin theo trường khách hàng và liên hệ', limit: 2 }, required: [['Số điện thoại'], ['email']] });
    out.push({ tool: 'search_screens', args: { query: 'Bảo mật thông tin khách hàng', limit: 3 }, required: [['Bảo mật thông tin khách hàng']] });
    out.push({ tool: 'get_module_guide', args: { moduleName: 'Bảo mật thông tin khách hàng và dữ liệu nhạy cảm' }, required: [['Dữ liệu nhạy cảm'], ['Quyền xem']] });
    out.push({ tool: 'search_docs', args: { query: 'Bảo mật thông tin khách hàng', limit: 5 }, required: [['cam-nang-bao-mat-thong-tin-khach-hang-va-lien-he']] });
    out.push({ tool: 'read_doc', args: { docId: 'cam-nang-bao-mat-thong-tin-va-cau-hinh' }, required: [['Bảo mật khách hàng'], ['Dữ liệu nhạy cảm'], ['Bảo mật mối quan hệ']] });
    out.push({ tool: 'ask_troubleshooting', args: { query: 'Hai nhân viên nhìn thấy thông tin khách hàng khác nhau hoặc số điện thoại, email bị che', limit: 2 }, required: [['Phạm vi hồ sơ'], ['Quản trị viên']] });
    return out;
}
function round2QualityProbes() {
    const facts = [
        ['4002', ['1–5 sao', 'quyền sửa']],
        ['4006', ['91 giây', '1 phút 31 giây']],
        ['4010', ['vô hiệu hóa', 'Không mặc định']],
        ['4053', ['tốt + mẫu + lỗi', 'chênh thiếu 1']],
        ['4056', ['tiền tố KK', 'không phải mã phiếu xuất']],
        ['4068', ['trường mô tả', 'Bình luận mới nhất']],
        ['4081', ['tổng giá trị thực', '1.140.000']],
        ['4082', ['tắt Quỹ', 'chưa gắn giao dịch']],
        ['763', ['gỡ liên kết người phụ trách cũ', 'thêm người phụ trách mới']],
        ['1800', ['Không có người phụ trách', 'chặn']],
        ['8517', ['Cấu hình CRM', 'Cài đặt ẩn / hiện mối quan hệ']],
        ['8701', ['Cho phép người tạo được xem khách hàng', 'chưa đủ bằng chứng']],
        ['8705', ['giới hạn riêng tư', 'không đủ']],
        ['8710', ['xóa lựa chọn biểu mẫu', 'kiểm tra lại ánh xạ']],
        ['8715', ['thuộc chính chiến dịch', 'chọn lại trạng thái']],
        ['8720', ['bỏ qua và thất bại', 'không đồng nghĩa số cơ hội']],
        ['8726', ['tắt lịch', 'không suy']],
        ['8733', ['zalo_ads', 'không trực tiếp lấy tên chiến dịch']]
    ];
    const out = [];
    for (const [id, markers] of facts) {
        const row = getQuestionAnswers().find(r => r.id === 'vi-' + id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
        if (row.alternativeQuestionsVi?.length)
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
    }
    out.push({ tool: 'search_qa', args: { query: 'NV bị che SĐT của KH thì gọi điện từ CRM được không?', limit: 3 }, required: [['quyền thao tác gọi'], ['quyền nhìn thấy số đầy đủ']] });
    out.push({ tool: 'search_logic', args: { query: 'Google Calendar đồng bộ công việc danh sách người tham dự rỗng?', limit: 5 }, required: [['danh sách người tham dự rỗng'], ['Nhánh tự động']] });
    return out;
}
function round3QualityProbes() {
    const facts = [
        ['4093', ['Khách chưa có nhóm', 'điều kiện thời gian']],
        ['4101', ['điểm sau trừ điểm trước', '+20']],
        ['4158', ['duyệt cuối cùng', 'không chỉ vì đã lưu']],
        ['4164', ['ngày hệ thống', 'ngày bắt đầu']],
        ['4184', ['chưa', 'nhập kho']],
        ['4185', ['chưa xác minh', 'lợi nhuận']],
        ['4191', ['tổng giá trị thực', '2.250.000']],
        ['4192', ['giá trị âm', '800.000']],
        ['4198', ['Không cộng thêm tổng cấp sản phẩm', 'là 9']],
        ['4199', ['phiếu chưa hoàn thành', 'khả dụng là 15']],
        ['4224', ['trước một tháng', 'Không chọn mốc']],
        ['4230', ['mã nguồn liên kết', 'mã phiếu nhập']],
        ['8801', ['mẫu và ký hiệu', 'VNPT Invoice']],
        ['8808', ['dòng riêng', 'không tự kết luận bị tính trùng']],
        ['8815', ['tổng VAT của các dòng sản phẩm', 'dòng riêng']],
        ['8823', ['Đã phát hành', 'vẫn chưa gửi']],
        ['8824', ['Chưa đủ bằng chứng', 'Mobile']],
        ['8827', ['chọn một nhóm quyền', 'Chưa có căn cứ']]
    ];
    const out = [];
    for (const [id, markers] of facts) {
        const row = getQuestionAnswers().find(r => r.id === 'vi-' + id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
        if (row.alternativeQuestionsVi?.length)
            out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
    }
    // Development probes: require both distinct related conditions, not just topical words.
    out.push({ tool: 'search_qa', args: { query: 'Đã bật Quỹ, có thể thu trực tiếp một danh sách gồm một dòng gắn kỳ và một dòng không gắn kỳ của đơn bán không?', limit: 1 }, required: [['gắn kỳ'], ['không gắn kỳ']] });
    out.push({ tool: 'search_logic', args: { query: 'Tab Đơn hàng ở chi tiết khách hàng chỉ còn tổng số đơn, vì sao mất các ô tổng số tiền?', limit: 1 }, required: [['chỉ giữ số lượng đơn', 'giữ số lượng đơn'], ['Không suy ra doanh số bằng 0']] });
    return out;
}
function round6QualityProbes() {
    const facts = [
        ['4123', ['bước đã xử lý', 'bước đang chờ']], ['4127', ['liên hệ của đơn nguồn', 'Không đủ căn cứ']],
        ['4155', ['người thao tác sửa', 'người lập ban đầu']], ['4244', ['tối thiểu bằng 0', '170.000']],
        ['4260', ['trường tiền riêng', 'Không có căn cứ']], ['4329', ['quyền Xóa', 'đang giao hàng']],
        ['4335', ['quyền Truy cập', 'không tự ghi nhận tiền']]
    ];
    const out = [];
    for (const [id, markers] of facts) {
        const row = getQuestionAnswers().find(r => r.id === 'vi-' + id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
    }
    // Natural joined questions are development regressions. Both intent-specific
    // evidence records should survive a single top-ten request; do not flatten
    // a conjunction inside a list into an unrelated business question.
    const multi = [
        ['Khi xóa nhóm sản phẩm có cây nhóm con thì các nhóm con tự chuyển lên không và các mã sản phẩm đang thuộc nhóm có bị xóa không?', ['vi-2139', 'vi-6400']],
        ['Hợp đồng mua đang nhập phụ lục thì bản gốc chưa duyệt có được chọn không và số hợp đồng nhập khác mã quản lý được không?', ['vi-4213', 'vi-4219']],
        ['Phiếu bảo hành có sản phẩm và linh kiện thay thế thì tổng phí tính linh kiện không và bấm nhận có đổi ngày nhập phiếu không?', ['vi-4115', 'vi-6163']],
        ['Đã bật quản lý quỹ và chọn thu trực tiếp đơn bán thì dòng không gắn kỳ có được thu không và kỳ cùng số tiền thuộc đơn khác có được chọn không?', ['vi-8402', 'vi-8403']],
    ];
    for (const [q, ids] of multi) {
        const hits = searchVietnameseLogic(q, 'all', 10);
        for (const id of ids)
            assert.ok(hits.some(h => h.referenceId === id), 'Thiếu vế độc lập ' + id + ' trong ' + q);
    }
    return out;
}
function round7QualityProbes() {
    const facts = [
        ['4261', ['Mới, Gia hạn hoặc Phụ lục', 'khác lựa chọn phương pháp tự động gia hạn']],
        ['4269', ['Chưa đủ bằng chứng', 'ngày hết hiệu lực dự kiến']],
        ['4272', ['chỉ tăng trên hợp đồng được gia hạn', 'tạo hợp đồng mới thành công']],
        ['4278', ['giá trị trống được đọc thành 0', 'Chưa đủ căn cứ']],
        ['4339', ['ca đã bị xóa', 'không mặc định']],
        ['4344', ['mã đã được danh mục còn hiệu lực khác sử dụng', 'danh mục gốc']],
        ['4347', ['giới hạn số kho', 'thao tác bị chặn']],
        ['4357', ['chưa xác minh được toàn bộ', 'không khẳng định cấp quyền']]
    ];
    const out = [];
    for (const [id, markers] of facts) {
        const row = getQuestionAnswers().find(r => r.id === 'vi-' + id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
    }
    return out;
}
function round8QualityProbes() {
    const facts = [
        ['4131', ['hiển thị link tiếp thị liên kết', 'Không đủ bằng chứng']], ['4137', ['gán số thứ tự từ 1', 'không tự đổi mối quan hệ']],
        ['4146', ['nhà cung cấp của đơn mua', 'hồ sơ đổi tên']], ['4281', ['20 triệu', '6 triệu', 'không phải bằng chứng đã thu tiền']],
        ['4284', ['mặc định trên form tạo là 1', 'khác mã báo giá']], ['4293', ['chiết khấu 11.000đ', 'VAT 9.000đ']],
        ['4364', ['Chờ duyệt', 'không mặc định phiếu kho hay công nợ']], ['4366', ['Truy cập (Người bán hàng xuất sắc)', 'không tự cấp quyền mở từng đơn']],
        ['4371', ['chưa đủ căn cứ', 'không xác nhận quyền truy cập này tự cấp quyền chỉnh sửa']]
    ];
    const out = [];
    for (const [id, markers] of facts) {
        const row = getQuestionAnswers().find(r => r.id === 'vi-' + id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
    }
    return out;
}
function phase4SecurityProbes() {
    const facts = [
        ['8825', ['v6, v6.1', 'Chưa đủ bằng chứng']], ['8827', ['chọn một nhóm quyền', 'không cộng dồn']],
        ['8528', ['đã đánh dấu nhạy cảm', 'không có quyền đọc trường', 'không phải xóa dữ liệu']], ['8529', ['thiếu quyền đọc', 'không phải thông báo email sai định dạng']],
        ['4834', ['mã xác thực bảng lương cá nhân', 'Không phải thông báo trùng mã phiếu']], ['4843', ['Phiên xác thực riêng của bảng lương', 'không tự xác nhận tài khoản đăng nhập đã hết hạn']],
        ['4718', ['thao tác quản trị', 'Chưa xác minh ảnh hưởng']], ['8903', ['nghiệp vụ tạo bản in', 'Chưa xác minh vị trí nút']],
        ['8911', ['quyền truy cập Đơn bán', 'Không suy rằng in hàng loạt lấy hết đơn toàn công ty']], ['8918', ['ít nhất một liên kết', 'quyền sửa vẫn cần']],
        ['8925', ['theo nhóm mới thay vì cộng bộ quyền cũ', 'đối chiếu danh sách quyền']], ['8937', ['5 năm', 'không phải thời hạn của phiên đăng nhập']],
        ['8942', ['bước xác thực riêng', 'bảng lương']], ['8945', ['không dùng để suy ra thời hạn hiệu lực', 'Chưa xác minh']],
        ['8948', ['giá trị đã che không được cộng như một số', 'Báo cáo hoặc tổng phía hệ thống có quy tắc riêng']]
    ];
    const out = [];
    for (const [id, markers] of facts) {
        const row = getQuestionAnswers().find(r => r.id === 'vi-' + id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: markers.map(x => [x]) });
    }
    return out;
}
function phase5PayrollProbes() {
    const ids = ["vi-9001", "vi-9006", "vi-9011", "vi-9016", "vi-9021", "vi-9026", "vi-9036", "vi-9041", "vi-9046", "vi-9051", "vi-9056", "vi-9061", "vi-9066", "vi-9067", "vi-9070", "vi-9073", "vi-9076", "vi-9079", "vi-9082", "vi-9085", "vi-9088", "vi-9091", "vi-9094", "vi-9101", "vi-9104", "vi-9107", "vi-9110", "vi-9113", "vi-9116", "vi-9121", "vi-9124", "vi-9127", "vi-9130", "vi-9133", "vi-9136", "vi-9151", "vi-9155", "vi-9159", "vi-9163", "vi-9167", "vi-9171"];
    const out = [];
    for (const id of ids) {
        const row = getQuestionAnswers().find(r => r.id === id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 90)]] });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 90)]] });
    }
    return out;
}
function phase5NextSourceProbes() {
    const ids = ["vi-9181", "vi-9182", "vi-9183", "vi-9184", "vi-9185", "vi-9186", "vi-9187", "vi-9188", "vi-9189", "vi-9190", "vi-9191", "vi-9192", "vi-9193", "vi-9194", "vi-9195", "vi-9196", "vi-9197", "vi-9198", "vi-086", "vi-531", "vi-2793", "vi-559", "vi-558", "vi-2799", "vi-1615", "vi-7190", "vi-7191", "vi-063"];
    const out = [];
    for (const id of ids) {
        const row = getQuestionAnswers().find(r => r.id === id);
        assert.ok(row);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 90)]] });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required: [[row.answerVi.slice(0, 90)]] });
    }
    return out;
}
function qaEvidenceProbes() {
    const row = getQuestionAnswers().find(r => r.id === 'vi-2765');
    return [
        { tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: [['Các điều kiện và phạm vi cần đối chiếu:'], ['Giữ nguyên: giữ các số công này đã lưu.'], [row.answerVi.slice(0, 75)]] },
        { tool: 'search_logic', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required: [['Các điều kiện và phạm vi cần đối chiếu:'], ['Giữ nguyên: giữ các số công này đã lưu.'], [row.answerVi.slice(0, 75)]] }
    ];
}
function reportInteractionStatusProbes() {
    const checks = [
        ['vi-2252', ['Hoàn thành chậm', 'không dùng cùng phép loại Hủy', 'Dòng hiển thị ngày bắt đầu']],
        ['vi-2253', ['người nhận B', 'Hoàn thành chậm', 'khác điều kiện loại Hủy']]
    ];
    const result = [];
    for (const [id, terms] of checks) {
        const row = getQuestionAnswers().find(q => q.id === id);
        assert.ok(row);
        const required = terms.map(t => [t]);
        result.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required });
        result.push({ tool: 'search_logic', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required });
    }
    return result;
}
function contentFamilyReviewedProbes() {
    const checks = [["vi-5634", ["Thống kê mở danh sách email gốc"]], ["vi-9710", ["tháng/năm và phòng ban áp dụng"]], ["vi-9711", ["Hiển thị thêm kết quả", "phạm vi theo quỹ cụ thể"]], ["vi-9712", ["quyền truy cập phân hệ Quỹ", "quỹ hợp lệ và mô tả dạng văn bản"]]];
    const result = [];
    for (const [id, terms] of checks) {
        const row = getQuestionAnswers().find(q => q.id === id);
        assert.ok(row);
        const required = terms.map(t => [t]);
        result.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required });
        result.push({ tool: 'search_logic', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required });
    }
    return result;
}
function kpiLegacyReviewedProbes() {
    const checks = [
        ['vi-5617', ['môi trường hỗ trợ KPI v3', 'tab nguồn dữ liệu tiêu chí cũ không được hiển thị']],
        ['vi-4457', ['nhóm còn hiệu lực', 'không ở thẻ Thư viện mẫu KPI']],
        ['vi-4573', ['nhóm còn hiệu lực', 'không ở thẻ Thư viện mẫu KPI', 'phải xác nhận']],
        ['vi-9701', ['mẫu không phải mẫu Getfly', 'Mặc định mở thẻ Thư viện', 'chưa được hiển thị']]
    ];
    const result = [];
    for (const [id, terms] of checks) {
        const row = getQuestionAnswers().find(q => q.id === id);
        assert.ok(row);
        const required = [...terms.map(t => [t]), ['Các điều kiện và phạm vi cần đối chiếu:']];
        result.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required });
        result.push({ tool: 'search_logic', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required });
    }
    return result;
}
function fundBalanceScopeProbes() {
    // Canonical/alias probes of source-reviewed scope, not live balances.
    const checks = [["vi-9535", ["chưa tính phiếu Báo hủy", "Sau khi lưu và tính lại thành công", "nhánh tính riêng, chưa gồm Báo hủy", "không tự xác định số ở một ô hay một dòng báo cáo"]], ["vi-9261", ["cùng ngày lịch", "ngày/giờ chứng từ lớn hơn chặt", "Bước xác nhận thu xét ngày chứng từ theo ngày lịch"]], ["vi-9378", ["phần số dư đầu kỳ bằng 0", "Báo hủy còn hiệu lực", "không gồm Báo hủy"]], ["vi-9379", ["bằng đúng mốc chốt", "Không đồng nhất cùng ngày lịch", "báo cáo theo kỳ xét ngày lịch"]]];
    const out = [];
    for (const [id, terms] of checks) {
        const row = getQuestionAnswers().find(q => q.id === id);
        assert.ok(row && row.alternativeQuestionsVi?.length);
        const required = terms.map(term => [term]);
        out.push({ tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required });
        out.push({ tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required });
    }
    return out;
}
function p1SplitScopeProbes() {
    const id = "vi-9479";
    const row = getQuestionAnswers().find(q => q.id === id);
    assert.ok(row && row.alternativeQuestionsVi?.length);
    const required = [["được xét theo từng đối tượng"], ["Quyền đọc và quyền cập nhật trường là hai điều kiện riêng"], ["không khẳng định cơ chế che của đơn bán giống nhau trên mọi loại chứng từ"]];
    return [
        { tool: 'search_qa', args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required },
        { tool: 'search_logic', args: { query: normalizeVi(row.alternativeQuestionsVi[0]), limit: 1 }, firstTitleIncludes: row.questionVi, required },
    ];
}
function aliasProbes() {
    const out = [];
    for (const rows of getNewQaGroups().values()) {
        const sorted = [...rows].sort((a, b) => a.id.localeCompare(b.id));
        const first = sorted[0];
        const middle = sorted[Math.floor(sorted.length / 2)];
        const colloquial = first.alternativeQuestionsVi[0];
        const accentless = normalizeVi(middle.alternativeQuestionsVi[1]);
        out.push({ tool: 'search_qa', args: { query: colloquial, limit: 1 },
            required: [[first.questionVi], [first.answerVi.slice(0, 95)]] }, { tool: 'search_logic', args: { query: accentless, limit: 1 },
            firstTitleIncludes: middle.questionVi, required: [[middle.answerVi.slice(0, 95)]] });
    }
    return out;
}
function assertExactQaRetrieval() {
    const owned = new Map();
    let checked = 0;
    for (const row of getQuestionAnswers()) {
        for (const phrase of [row.questionVi, ...(row.alternativeQuestionsVi ?? [])]) {
            const key = normalizeVi(phrase);
            assert.ok(!owned.has(key), 'Câu hỏi trùng sau chuẩn hóa: ' + row.id + ' và ' + owned.get(key));
            owned.set(key, row.id);
            const unaccented = phrase.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').replaceAll('Đ', 'D');
            assert.equal(searchKnowledgeScopes(unaccented, ['qa_bank'], 1)[0]?.referenceId, row.id, 'Câu không dấu phải đứng đầu trong kho hỏi đáp.');
            assert.equal(searchVietnameseLogic(unaccented, 'all', 1)[0]?.referenceId, row.id, 'Câu không dấu phải đứng đầu trong tìm kiếm tổng hợp.');
            checked++;
        }
    }
    console.log('[PASS] ' + checked + ' câu và cách hỏi không dấu ở cả hai chế độ tìm kiếm trực tiếp');
}
function emailOriginalRetryProbes() {
    const cases = [
        ['vi-7135', [['Gửi thất bại hoặc Chờ gửi'], ['quyền Truy cập'], ['số ứng viên được đếm riêng'], ['còn hiệu lực'], ['bị chặn'], ['chờ gửi đã có dấu vết xử lý trước'], ['chờ lần đầu'], ['không thuộc nhóm đếm gửi lại'], ['không đủ cho phép kiểm nút'], ['không phải số đã gửi thành công']], ['cần còn email thất bại thuộc đợt']],
    ];
    const out = [];
    for (const [id, required, forbiddenPhrases] of cases) {
        const row = getQuestionAnswers().find(item => item.id === id);
        assert.ok(row, id);
        for (const tool of ['search_qa', 'search_logic'])
            out.push({ tool, args: { query: row.questionVi, limit: 1 }, firstTitleIncludes: row.questionVi, required, forbiddenPhrases });
    }
    out.push({ tool: 'read_doc', args: { docId: 'cam-nang-huong-dan-mau-thu-va-tin-nhan' }, required: [['thư con thất bại hoặc chờ gửi'], ['khác phép đếm thư con lỗi thực tế'], ['chờ đã từng xử lý'], ['số ứng viên không chứng minh lần gửi thành công']], forbiddenPhrases: ['Gửi lại email gốc chỉ dùng khi có thư lỗi'] });
    return out;
}
async function run() {
    assertTypesAndPackaging();
    assertKnowledgeCoverage();
    assertExactQaRetrieval();
    process.env.MCP_API_KEY = 'smoke-test-secret-token';
    const srv = http.createServer(async (req, res) => {
        const auth = verifyMcpAuth(req);
        if (!auth.authorized) {
            res.writeHead(auth.statusCode, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ jsonrpc: '2.0', error: { code: -32001, message: auth.message }, id: null }));
            return;
        }
        const chunks = [];
        req.on('data', (chunk) => chunks.push(chunk));
        await new Promise((resolve) => req.on('end', resolve));
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf-8'));
        const mcp = createCrmLogicMcpServer();
        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined, enableJsonResponse: true,
        });
        res.on('close', () => {
            void transport.close();
            void mcp.close();
        });
        await mcp.connect(transport);
        await transport.handleRequest(req, res, parsed);
    });
    await new Promise((resolve, reject) => {
        srv.once('error', reject);
        srv.listen(0, '127.0.0.1', resolve);
    });
    const addr = srv.address();
    assert.ok(addr && typeof addr !== 'string', 'Không thể mở cổng thử nghiệm.');
    const port = addr.port;
    try {
        const unauth = await postMcp(port, { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }, false);
        assert.equal(unauth.status, 401);
        const init = await postMcp(port, {
            jsonrpc: '2.0', id: 2, method: 'initialize',
            params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'smoke-test', version: '3.0.0' } },
        });
        assert.equal(init.status, 200);
        assert.equal(init.body.result?.serverInfo?.name, 'getfly-crm-logic-mcp');
        const listed = await postMcp(port, { jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} });
        const tools = new Set(listed.body.result?.tools?.map((tool) => tool.name));
        for (const name of ['ask_troubleshooting', 'ask_system_setting', 'ask_lifecycle', 'ask_creation_sources', 'search_qa']) {
            assert.ok(tools.has(name), 'Thiếu công cụ: ' + name);
        }
        console.log('[PASS] Xác thực, bắt tay MCP và ' + tools.size + ' công cụ');
        const failed = [];
        const releaseProbes = [...probes, ...expansionProbes, ...matrixProbes, ...nicheProbes, ...finalNicheProbes, ...operationalProbes, ...bulkProbes, ...stockBatchProbes, ...catalogProbes, ...kiotAuditProbes, ...erpProbes, ...phase2Probes, ...deepAuditProbes, ...phase4AuditProbes, ...salonProbes, ...phase5Probes(), ...phase6Probes(), ...phase7Probes(), ...phase8Probes(), ...phase9Probes(), ...phase10Probes(), ...phase11Probes(), ...phase12Probes(), ...phase13Probes(), ...daily05Probes(), ...phase14Probes(), ...phase15Probes(), ...phase16Probes(), ...deepReauditProbes(), ...campaignQualityProbes(), ...phase3DeepProbes(), ...securityRegressionProbes(), ...round2QualityProbes(), ...round3QualityProbes(), ...round6QualityProbes(), ...round7QualityProbes(), ...round8QualityProbes(), ...phase4SecurityProbes(), ...phase5PayrollProbes(), ...phase5NextSourceProbes(), ...qaEvidenceProbes(), ...fundBalanceScopeProbes(), ...p1SplitScopeProbes(), ...kpiLegacyReviewedProbes(), ...contentFamilyReviewedProbes(), ...reportInteractionStatusProbes(), ...aliasProbes(), ...emailOriginalRetryProbes()];
        for (const [index, probe] of releaseProbes.entries()) {
            const label = probe.tool + ' ' + JSON.stringify(probe.args);
            try {
                const response = await postMcp(port, {
                    jsonrpc: '2.0', id: 4 + index, method: 'tools/call', params: { name: probe.tool, arguments: probe.args },
                });
                assert.equal(response.status, 200, label);
                assert.equal(response.body.error, undefined, label);
                assert.ok(response.body.result && response.body.result.isError !== true, label + ': ' + JSON.stringify(response.body));
                const answer = (response.body.result.content ?? []).map((part) => part.text ?? '').join('\n');
                assertNoCodeLeak(label, answer);
                if (probe.firstTitleIncludes) {
                    const heading = probe.tool === 'search_logic' ? /^1\. \*\*/ : /^## /;
                    const firstTitle = answer.split('\n').find((line) => heading.test(line)) ?? '';
                    assert.ok(normalizeVi(firstTitle).includes(normalizeVi(probe.firstTitleIncludes)), 'Kết quả phù hợp chính xác chưa đứng đầu: ' + firstTitle);
                }
                const normalized = normalizeVi(answer);
                for (const phrase of probe.forbiddenPhrases ?? []) {
                    assert.ok(!normalized.includes(normalizeVi(phrase)), 'Lẫn với tình huống khác: ' + phrase);
                }
                for (const group of probe.required) {
                    assert.ok(group.some((phrase) => normalized.includes(normalizeVi(phrase))), 'Thiếu ý nghiệp vụ ' + group.join(' / ') + '\n' + answer.slice(0, 650));
                }
                console.log('[PASS] ' + label);
            }
            catch (error) {
                failed.push(label);
                console.error('[FAIL] ' + label, error);
            }
        }
        assert.equal(failed.length, 0, 'Có ' + failed.length + ' câu hỏi không đạt.');
        console.log('\nĐẠT: ' + releaseProbes.length + ' câu hỏi và kiểm tra toàn kho, không rò rỉ nội dung kỹ thuật.');
    }
    finally {
        srv.close();
    }
}
run().catch((error) => {
    console.error('[FAIL] Nghiệm thu chưa đạt:', error);
    process.exitCode = 1;
});
