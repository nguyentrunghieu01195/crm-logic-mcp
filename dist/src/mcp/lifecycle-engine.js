import { businessText } from './business-focus.js';
export const CONDITIONAL_LIFECYCLE_PROFILES = [
    {
        lifecycleId: 'don-hang-ban',
        entityNameVi: 'Đơn hàng bán',
        moduleNameVi: 'Đơn hàng',
        aliases: ['don hang ban', 'don ban', 'don hang', 'sales order', 'sale order'],
        statesVi: ['Chờ duyệt', 'Đã duyệt', 'Đang giao hàng', 'Đã hoàn thành', 'Đã hủy', 'Đã xuất hết'],
        versionScopeVi: 'Getfly CRM v6 hiện hành (đã đối chiếu đầy đủ quy tắc kiểm tra trạng thái, xuất/nhập kho hoàn trả và các tác động liên phân hệ khi hủy/khôi phục đơn hàng bán)',
        transitions: [
            {
                requestedActionVi: 'Hủy đơn hàng bán',
                actionKeywords: ['huy', 'cancel', 'xuat kho', 'hoan tra', 'tra hang', 'thanh toan', 'van don', 'hoa don'],
                allowedFromStatesVi: ['Chờ duyệt', 'Đã duyệt'],
                targetStateVi: 'Đã hủy',
                requiredPermissionsVi: [
                    'Quyền hủy / xóa đơn hàng bán trong phân quyền nhóm Đơn hàng bán',
                    'Đơn hàng phải nằm trong phạm vi dữ liệu mà người thao tác được phép xem',
                ],
                requiredConditionsVi: [
                    'Đơn hàng đang ở trạng thái Chờ duyệt hoặc Đã duyệt (chưa ở Đang giao hàng, Đã hoàn thành hay Đã hủy).',
                    'Chưa phát sinh xuất kho (chưa có phiếu xuất kho đã duyệt), HOẶC nếu đã xuất kho thì phải hoàn tất lập phiếu nhập kho hoàn trả hàng đúng điều kiện trước khi hủy.',
                ],
                blockingConditionsVi: [
                    'Đơn đang ở trạng thái Đã hủy → CHẶN (không thể hủy lại).',
                    'Đơn đang ở trạng thái Đã hoàn thành → CHẶN hủy trực tiếp.',
                    'Đơn đang ở trạng thái Đang giao hàng → CHẶN hủy trực tiếp.',
                    'Đơn đã xuất kho MỘT PHẦN (0 < số lượng đã xuất < số lượng đặt trên đơn) → BỊ CHẶN HỦY (hệ thống báo lỗi đơn hàng chưa hoàn tất xuất hoặc chưa hoàn trả hàng).',
                    'Đơn đã xuất kho HẾT nhưng chưa lập phiếu nhập hoàn trả hàng (số lượng xuất > 0 và số lượng trả hàng = 0) → BỊ CHẶN HỦY; phải tạo phiếu nhập hoàn trả hàng về kho trước.',
                    'Lưu ý thanh toán / phiếu thu / hóa đơn điện tử / vận đơn: Kiểm tra hủy đơn trên BE không tự động hủy phiếu thu đã thu trong Quỹ tiền và không tự hủy hóa đơn điện tử đã phát hành; nếu đơn đã thanh toán hết và đã chuyển sang Đã hoàn thành thì sẽ bị chặn hủy ngay theo trạng thái Đã hoàn thành.',
                ],
                relatedObjectsVi: [
                    'Phiếu xuất kho & Phiếu nhập kho hoàn trả',
                    'Phiếu thu / Thanh toán đơn hàng & Quỹ tiền',
                    'Công nợ phải thu khách hàng',
                    'Điểm tích lũy khách hàng & Thống kê đơn hàng',
                    'Lịch chăm sóc khách hàng gắn đơn',
                    'Vận đơn giao vận (GHN và các hãng vận chuyển khác)',
                    'Hóa đơn điện tử & Chứng từ hạch toán / Báo cáo tài chính',
                ],
                sideEffectsVi: [
                    'Tồn kho & Phiếu kho: Toàn bộ phiếu xuất kho và phiếu nhập kho ở trạng thái CHỜ DUYỆT gắn với đơn sẽ tự động bị từ chối/hủy; phiếu kho đã duyệt trước đó phải xử lý qua phiếu nhập hoàn trả trước khi hủy nên tồn kho thực tế được cân bằng từ bước hoàn trả.',
                    'Công nợ khách hàng: Nếu đơn bị hủy từ trạng thái Đã duyệt (có gắn khách hàng), hệ thống tự động tính lại và giảm công nợ phải thu tương ứng của khách hàng. Nếu đơn hủy từ Chờ duyệt thì chưa ghi nhận công nợ nên không đổi.',
                    'Quỹ tiền & Phiếu thu: Hủy đơn KHÔNG tự động hủy các phiếu thu đã thu tiền trong phân hệ Quỹ; tồn quỹ tiền không tự giảm cho đến khi kế toán/thủ quỹ lập phiếu chi hoàn tiền hoặc gửi yêu cầu hủy phiếu thu theo quy trình Quỹ.',
                    'Báo cáo tài chính & Hạch toán: Doanh thu/công nợ trên báo cáo đơn hàng loại trừ đơn Đã hủy; các bút toán kế toán sinh từ phiếu thu/chi quỹ chỉ đảo/thay đổi khi chứng từ quỹ hoặc chứng từ hạch toán tương ứng được xử lý.',
                    'Điểm tích lũy & Lịch chăm sóc: Hệ thống tự động cập nhật lại điểm tích lũy khách hàng, thống kê đơn hàng và hủy các lịch chăm sóc đang chờ của đơn.',
                    'Vận đơn & Automation: Nếu đơn gắn vận đơn Giao Hàng Nhanh (GHN) có mã vận đơn, hệ thống tự động gọi hủy vận đơn GHN; đồng thời ghi lịch sử bình luận, gửi email người liên quan và kích hoạt Automation sự kiện Hủy đơn hàng.',
                ],
                rollbackAndRecoveryVi: [
                    'Đơn ở trạng thái Đã hủy có thể được Khôi phục bởi người có quyền hủy/khôi phục đơn hàng bán.',
                    'Khi khôi phục, đơn quay về trạng thái Chờ duyệt (và có thể tự động duyệt lại nếu hệ thống đang tắt quy trình duyệt đơn), đồng thời cập nhật lại điểm tích lũy và thống kê đơn hàng khách hàng.',
                ],
            },
            {
                requestedActionVi: 'Duyệt đơn hàng bán',
                actionKeywords: ['duyet', 'approve'],
                allowedFromStatesVi: ['Chờ duyệt'],
                targetStateVi: 'Đã duyệt',
                requiredPermissionsVi: ['Quyền duyệt đơn hàng bán trong phân quyền hệ thống'],
                requiredConditionsVi: ['Đơn hàng hợp lệ, đang ở trạng thái Chờ duyệt và đáp ứng các quy tắc tồn kho/hợp đồng (nếu có).'],
                blockingConditionsVi: [
                    'Đơn không ở trạng thái Chờ duyệt (đã duyệt, đang giao, hoàn thành hoặc đã hủy).',
                    'Đơn tạo từ hợp đồng bán nhưng vượt quá số lượng sản phẩm quy định trên hợp đồng (khi bật ràng buộc số lượng).',
                ],
                relatedObjectsVi: ['Công nợ khách hàng', 'Tồn kho', 'Tích hợp kế toán (MISA, Safebooks, Ecount)', 'Automation & Webhook'],
                sideEffectsVi: [
                    'Cập nhật công nợ phải thu khách hàng, thời gian hoạt động sản phẩm, kích hoạt Automation/Webhook và đồng bộ sang phần mềm kế toán nếu có kết nối.',
                ],
                rollbackAndRecoveryVi: [
                    'Không có nút bỏ duyệt trực tiếp; khi cần dừng đơn đã duyệt phải thực hiện quy trình Hủy đơn (đáp ứng điều kiện chưa xuất kho hoặc đã hoàn trả đủ).',
                ],
            },
        ],
    },
    {
        lifecycleId: 'don-hang-mua',
        entityNameVi: 'Đơn hàng mua',
        moduleNameVi: 'Đơn hàng',
        aliases: ['don hang mua', 'don mua', 'purchase order'],
        statesVi: ['Chờ duyệt', 'Đã duyệt', 'Đang giao hàng', 'Đã hoàn thành', 'Đã hủy', 'Đã nhập hết'],
        versionScopeVi: 'Getfly CRM v6 hiện hành (cần đối chiếu riêng khi đã nhập đủ)',
        transitions: [
            {
                requestedActionVi: 'Hủy đơn hàng mua',
                actionKeywords: ['huy', 'cancel', 'nhap kho', 'tra hang'],
                allowedFromStatesVi: ['Chờ duyệt', 'Đã duyệt'],
                targetStateVi: 'Đã hủy',
                requiredPermissionsVi: ['Quyền hủy / xóa đơn hàng mua trong phân quyền nhóm Đơn hàng mua'],
                requiredConditionsVi: [
                    'Đơn mua đang ở Chờ duyệt hoặc Đã duyệt.',
                    'Chưa nhập kho hoặc đã hoàn trả hàng nhập kho đúng điều kiện.',
                ],
                blockingConditionsVi: [
                    'Đơn mua đang ở trạng thái Đã hủy, Đã hoàn thành hoặc Đang giao hàng → CHẶN.',
                    'Đơn mua nhập một phần bị chặn. Khi đã nhập đủ và chưa trả, cần xác minh điều kiện trên từng dòng.',
                ],
                relatedObjectsVi: ['Phiếu nhập kho', 'Phiếu xuất trả nhà cung cấp', 'Phiếu chi & Quỹ tiền', 'Công nợ phải trả'],
                sideEffectsVi: ['Cập nhật lại công nợ phải trả và trạng thái đơn mua; phiếu chi đã chi tiền trong Quỹ cần xử lý riêng theo quy trình Quỹ.'],
                rollbackAndRecoveryVi: ['Có thể khôi phục đơn mua từ trạng thái Đã hủy về Chờ duyệt nếu người thao tác có quyền hủy/khôi phục đơn hàng mua.'],
            },
        ],
    },
    {
        lifecycleId: 'phieu-chuyen-quy',
        entityNameVi: 'Phiếu chuyển quỹ',
        moduleNameVi: 'Quỹ',
        aliases: ['phieu chuyen quy', 'chuyen quy', 'fund transfer'],
        statesVi: ['Chờ duyệt', 'Đã duyệt', 'Từ chối', 'Đã hủy'],
        versionScopeVi: 'Getfly CRM v6 hiện hành',
        transitions: [
            {
                requestedActionVi: 'Hủy phiếu chuyển quỹ',
                actionKeywords: ['huy', 'duyet', 'tu choi', 'sua', 'xoa'],
                allowedFromStatesVi: ['Chờ duyệt', 'Đã duyệt (chỉ khi đáp ứng điều kiện ngày khóa kỳ & quyền hủy)'],
                targetStateVi: 'Đã hủy',
                requiredPermissionsVi: ['Quyền thao tác duyệt/hủy phiếu chuyển quỹ hoặc quản lý quỹ tương ứng'],
                requiredConditionsVi: ['Kỳ hạch toán không bị khóa tại ngày chứng từ của phiếu chuyển quỹ.'],
                blockingConditionsVi: [
                    'Phiếu đã ở trạng thái Đã hủy hoặc Từ chối.',
                    'Ngày chứng từ rơi vào kỳ kế toán đã bị khóa hạch toán.',
                    'Không sửa hoặc xóa trực tiếp phiếu đã duyệt như phiếu nháp/chờ duyệt.',
                ],
                relatedObjectsVi: ['Quỹ tiền nguồn', 'Quỹ tiền đích', 'Sổ nhật ký chung / Chứng từ hạch toán'],
                sideEffectsVi: ['Hủy/đảo ảnh hưởng số dư tồn quỹ của cả quỹ chuyển và quỹ nhận nếu ngày chứng từ phát sinh sau ngày chốt số dư đầu kỳ của quỹ tương ứng.'],
                rollbackAndRecoveryVi: ['Sau khi hủy không khôi phục trực tiếp; lập phiếu chuyển quỹ mới nếu cần thực hiện lại giao dịch.'],
            },
        ],
    },
    {
        lifecycleId: 'phieu-tam-ung-luong',
        entityNameVi: 'Phiếu tạm ứng lương',
        moduleNameVi: 'Bảng lương – Tạm ứng',
        aliases: ['phieu tam ung luong', 'tam ung luong', 'salary advance'],
        statesVi: ['Chờ duyệt', 'Đã duyệt', 'Từ chối', 'Đã hủy', 'Đã hoàn ứng'],
        versionScopeVi: 'Getfly CRM v6 hiện hành',
        transitions: [
            {
                requestedActionVi: 'Duyệt / Hủy phiếu tạm ứng lương',
                actionKeywords: ['duyet', 'huy', 'hoan ung', 'tu choi'],
                allowedFromStatesVi: ['Chờ duyệt (để duyệt/từ chối/hủy)', 'Đã duyệt (chỉ hủy khi chưa bị khóa bởi kỳ bảng lương đã chốt)'],
                targetStateVi: 'Đã duyệt / Từ chối / Đã hủy',
                requiredPermissionsVi: ['Quyền duyệt hoặc quản lý phiếu tạm ứng lương trong phân hệ Nhân sự – Bảng lương'],
                requiredConditionsVi: ['Phiếu chưa được quyết toán khóa trong bảng lương đã chốt hoàn tất.'],
                blockingConditionsVi: [
                    'Không thể sửa/hủy trực tiếp phiếu tạm ứng đã khấu trừ hoàn ứng vào bảng lương đã chốt.',
                    'Phiếu đã bị từ chối hoặc đã hủy không được duyệt lại thành phiếu hiệu lực.',
                ],
                relatedObjectsVi: ['Bảng lương nhân sự', 'Khoản hoàn ứng lương', 'Phiếu chi quỹ (nếu chi tiền từ quỹ)'],
                sideEffectsVi: ['Chỉ phiếu tạm ứng ở trạng thái hiệu lực/đã duyệt có kỳ hoàn ứng khớp mới được tính vào tổng khoản hoàn ứng trừ trên bảng lương.'],
                rollbackAndRecoveryVi: ['Nếu bảng lương đã chốt cần mở lại kỳ lương (nếu có quyền) trước khi điều chỉnh khoản hoàn ứng liên quan.'],
            },
        ],
    },
    {
        lifecycleId: 'cong-viec',
        entityNameVi: 'Công việc',
        moduleNameVi: 'Công việc',
        aliases: ['cong viec', 'task', 'giao viec'],
        statesVi: ['Mới', 'Lập kế hoạch', 'Đang tiến hành', 'Chờ xác nhận hoàn thành', 'Hoàn thành', 'Chậm tiến độ', 'Đã hoàn thành trước đó', 'Đã hủy'],
        versionScopeVi: 'Getfly CRM v6 hiện hành',
        transitions: [
            {
                requestedActionVi: 'Nhận việc / Sửa / Hủy / Khôi phục công việc',
                actionKeywords: ['nhan viec', 'huy', 'khoi phuc', 'sua', 'xoa', 'hoan thanh', 'nguoi thuc hien'],
                allowedFromStatesVi: ['Mới (nhận việc)', 'Đang tiến hành / Chậm tiến độ / Chờ xác nhận (hủy)', 'Hoàn thành / Đã hủy (khôi phục)'],
                targetStateVi: 'Đang tiến hành / Đã hủy / Khôi phục trạng thái hoạt động',
                requiredPermissionsVi: [
                    'Quyền sửa/hủy/xóa công việc theo phân quyền hệ thống và vai trò trên công việc (người giao, người thực hiện, quản lý dự án/phòng ban)',
                ],
                requiredConditionsVi: ['Dự án chứa công việc không bị khóa.'],
                blockingConditionsVi: [
                    'Dự án bị khóa → CHẶN sửa công việc bên trong.',
                    'Không hủy công việc đang ở Lập kế hoạch, Hoàn thành hoặc Đã hủy qua thao tác hủy thường.',
                    'Không xóa công việc đã Hoàn thành hoặc Hoàn thành chậm qua thao tác xóa thường.',
                    'Chỉ nhận công việc ở trạng thái Mới và chưa có người thực hiện (hoặc theo điều kiện người liên quan).',
                ],
                relatedObjectsVi: ['Dự án', 'Người thực hiện / Người giao việc / Người liên quan', 'Khách hàng / Cơ hội', 'KPI', 'Automation'],
                sideEffectsVi: ['Thay đổi tiến độ dự án, thông báo cho người liên quan, cập nhật chỉ số KPI công việc và kích hoạt Automation (nếu cấu hình).'],
                rollbackAndRecoveryVi: ['Công việc đã hoàn thành hoặc đã hủy có thể được khôi phục nếu dự án không bị khóa và người thao tác đủ quyền.'],
            },
        ],
    },
];
function normSimple(input) {
    return input
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'd')
        .toLowerCase()
        .replace(/[^a-z0-9\s]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}
export function matchConditionalLifecycle(query) {
    const qNorm = normSimple(businessText(query));
    // Prevent matching "đơn hàng" when user asks specifically about "đơn từ" / "đơn xin nghỉ"
    if (/\bdon\s+(?:tu|xin\s+nghi|nghi\s+phep|tang\s+ca)\b/.test(qNorm)) {
        return null;
    }
    let bestProfile = null;
    let bestScore = 0;
    for (const profile of CONDITIONAL_LIFECYCLE_PROFILES) {
        let score = 0;
        for (const alias of profile.aliases) {
            const aNorm = normSimple(alias);
            if (qNorm.includes(aNorm)) {
                score = Math.max(score, aNorm.length * 4);
            }
        }
        // Disambiguate Sales Order vs Purchase Order cleanly
        if (profile.lifecycleId === 'don-hang-ban' && /\bdon\s+(?:hang\s+)?mua\b/.test(qNorm)) {
            score = 0;
        }
        if (profile.lifecycleId === 'don-hang-mua' && /\bdon\s+(?:hang\s+)?ban\b/.test(qNorm)) {
            score = 0;
        }
        if (score > bestScore) {
            bestScore = score;
            bestProfile = profile;
        }
    }
    if (!bestProfile || bestScore === 0)
        return null;
    if (bestProfile.lifecycleId.startsWith('don-hang-')) {
        if (/\b(?:kiotviet|hoa don|van don|huy phieu|don hang mua va don hang ban)\b/.test(qNorm))
            return null;
        const action = /\bhuy\b/.test(qNorm) ? 'huy' : /\bduyet\b/.test(qNorm) ? 'duyet' : '';
        if (!action && !/\b(?:vong doi|cac trang thai|lifecycle)\b/.test(qNorm))
            return null;
        if (action) {
            const selected = bestProfile.transitions.filter(t => normSimple(t.requestedActionVi).startsWith(action + ' '));
            return selected.length ? { profile: bestProfile, matchedTransitions: selected } : null;
        }
    }
    const matchedTransitions = bestProfile.transitions.filter((tr) => tr.actionKeywords.some((kw) => qNorm.includes(normSimple(kw))));
    return {
        profile: bestProfile,
        matchedTransitions: matchedTransitions.length > 0 ? matchedTransitions : [...bestProfile.transitions],
    };
}
export function formatConditionalLifecycleMarkdown(profile, transitions) {
    const lines = [
        `### Vòng đời có điều kiện: ${profile.entityNameVi} (${profile.moduleNameVi})`,
        `- **Phạm vi phiên bản**: ${profile.versionScopeVi}`,
        `- **Tập trạng thái**: ${profile.statesVi.join(' → ')}`,
        '',
    ];
    for (const tr of transitions) {
        lines.push(`#### Hành động: ${tr.requestedActionVi}`);
        lines.push(`- **Trạng thái nguồn được phép**: ${tr.allowedFromStatesVi.join(', ')}`);
        lines.push(`- **Trạng thái đích**: ${tr.targetStateVi}`);
        lines.push('- **Quyền hạn bắt buộc**:');
        for (const p of tr.requiredPermissionsVi)
            lines.push(`  - ${p}`);
        lines.push('- **Điều kiện bắt buộc để thực hiện**:');
        for (const c of tr.requiredConditionsVi)
            lines.push(`  - ${c}`);
        lines.push('- **Điều kiện CHẶN (kiểm tra trước khi xét hệ quả)**:');
        for (const b of tr.blockingConditionsVi)
            lines.push(`  - ${b}`);
        lines.push('- **Đối tượng & phân hệ liên quan**: ' + tr.relatedObjectsVi.join(', '));
        lines.push('- **Hệ quả liên phân hệ (khi thỏa điều kiện thực hiện)**:');
        for (const s of tr.sideEffectsVi)
            lines.push(`  - ${s}`);
        lines.push('- **Khôi phục / Xử lý đảo ngược (Rollback / Recovery)**:');
        for (const r of tr.rollbackAndRecoveryVi)
            lines.push(`  - ${r}`);
        lines.push('');
    }
    return lines;
}
