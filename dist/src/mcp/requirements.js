import { caseCount } from './case-count.js';
import { fold } from './business-focus.js';
import { z } from 'zod';
const matchLabels = (s, patterns) => Object.entries(patterns)
    .filter(([, p]) => p.test(s))
    .map(([key]) => key);
export const scopeSchema = z
    .object({
    version: z.array(z.string()),
    platform: z.array(z.string()),
    screen: z.array(z.string()),
    integration: z.array(z.string()),
    configuration: z.array(z.string()),
})
    .strict();
export function requestScope(text) {
    const q = fold(text);
    const version = [...q.matchAll(/\b(?:v\s*|phien ban\s+)(\d+)\b/g)].map((m) => 'V' + m[1]);
    for (const match of q.matchAll(/\bphien ban\s+\d+\s*(?:va|voi|so voi|hoac|\/)\s*(\d+)\b(?!\s+(?:dong|muc|tieu chi|ca|khach|don|phut|lan)\b)/g))
        version.push('V' + match[1]);
    if (/google sheets?/.test(q) &&
        /\b(?:ban cu|ban thuong va ban v2|google sheets? va google sheets? v2)\b/.test(q))
        version.push('V1');
    return {
        version: [...new Set(version)],
        platform: matchLabels(q, {
            Web: /\bweb\b/,
            Mobile: /\b(?:mobile|app di dong|ios|android)\b/,
            API: /\bapi\b/,
            Automation: /\b(?:automation|tu dong hoa)\b/,
            Import: /\b(?:import|nhap tep)\b/,
        }),
        screen: matchLabels(q, {
            'Form đầy đủ': /\b(?:form|man hinh|tao(?: cong viec)?) (?:day du|thong thuong)\b/,
            'Ngăn kéo': /\bngan keo\b/,
            Kanban: /\bkanban\b/,
            Lịch: /\b(?:(?:va|tren|dang|hoac|bang|o|theo|man hinh|kanban) lich(?! (?:su|di|cham))|lich va kanban)\b/,
            'Danh sách': /\b(?:dang|man hinh) danh sach\b/,
        }),
        integration: matchLabels(q, {
            'Google Sheets': /\bgoogle sheets?\b/,
            'Google Translate': /\bgoogle translate\b/,
            KiotViet: /\bkiot\s?viet\b/,
            'KiotViet Salon': /\bkiot\s?viet salon\b/,
            Zalo: /\bzalo\b/,
            Facebook: /\bfacebook\b/,
            MISA: /\bmisa\b/,
            SafeBooks: /\bsafebooks\b/,
            Ecount: /\becount\b/,
            Shopee: /\bshopee\b/,
            GHN: /\bghn\b/,
            GHTK: /\bghtk\b/,
            'Viettel Post': /\bviettel post\b/,
            VNPost: /\bvnpost\b/,
            Ahamove: /\bahamove\b/,
        }),
        configuration: matchLabels(q, {
            'Chống trùng': /\b(?:chong trung|khong (?:cho phep )?trung)\b/,
            'Cho phép trùng': /(?<!khong )\bcho phep trung\b/,
            'Tắt tích hợp': /\btat tich hop\b/,
        }),
    };
}
export function participants(s) {
    const q = fold(s);
    const identify = (pattern) => {
        const m = q.match(pattern);
        return m?.[1] ? s.slice(m.index + m[0].lastIndexOf(m[1]), m.index + m[0].length) : null;
    };
    return {
        business_actor: identify(/\b(nhan vien kinh doanh|nhan vien|truong phong|cap tren|nguoi lap|nguoi giao viec|nguoi thuc hien|nguoi lien quan|quan tri vien)(?= (?:co|duoc|khong|can|muon|huy|sua|xoa|xem|tao|nhan|da|dang)\b)/),
        record_creator: identify(/\b(?:do|boi) (truong phong|nhan vien kinh doanh|nhan vien|nguoi khac|cap tren)(?= (?:tao|lap)\b)/),
        recipient: identify(/\b(?:gui|cho|voi) (khach hang|khach|giam doc|nhan vien|doi ho tro)\b/),
    };
}
export function metrics(text) {
    const q = fold(text);
    return matchLabels(q, {
        'Dòng đã đọc': /\b(?:so dong|dong .{0,28}da doc|dong da doc|xep (?:hang )?cho|hang cho|dong (?:da )?dong bo)\b/,
        'Khách mới': /\b(?:khach (?:hang )?(?:moi|thuc te|da tao|duoc tao|tao thanh cong)|tao (?:du )?khach|ho so moi)\b/,
        'Doanh số': /\bdoanh so\b/,
        'Doanh thu': /\bdoanh thu\b/,
        'Thực thu': /\bthuc thu\b/,
        'Tồn khả dụng': /\bton (?:kho )?kha dung\b/,
        'Tồn kho': /\bton kho(?! kha dung)\b/,
        'Số đã gửi': /\bso (?:luong )?(?:da )?gui\b/,
        'Nhận thành công': /\bnhan thanh cong\b/,
        'Tổng công việc': /\btong (?:so )?cong viec\b/,
        'Công việc hoàn thành': /\b(?:cong viec |viec )?(?:da )?hoan thanh\b/,
        'Số bản ghi': /\bso (?:luong )?ban ghi\b/,
        'Xử lý thành công': /\bxu ly thanh cong\b/,
        'Số đơn hàng': /\bso (?:luong )?don hang\b/,
        'Số chứng từ': /\bso (?:luong )?chung tu\b/,
        KPI: /\bkpi\b/,
        'Dữ liệu nguồn': /\bdu lieu nguon\b/,
    });
}
export const goalSchema = z
    .object({
    label: z.string().min(1),
    status: z.enum([
        'ANSWERED',
        'PARTIAL',
        'MISSING_EVIDENCE',
        'NEED_CLARIFICATION',
        'NOT_APPLICABLE',
        'ACCESS_RESTRICTED',
    ]),
    evidence_ids: z.array(z.string()),
})
    .strict();
export function subgoals(f, d) {
    const goals = [];
    const q = fold(f.query);
    const proof = fold([
        f.coreSummaryVi,
        ...(f.review?.profile?.supporting ?? []).map((s) => s.statement),
        ...(f.review?.steps ?? []),
    ].join(' '));
    function add(label, ok, ids) {
        if (goals.some((g) => g.label === label))
            return;
        goals.push({
            label,
            status: ok
                ? 'ANSWERED'
                : f.status === 'NEED_CLARIFICATION'
                    ? 'NEED_CLARIFICATION'
                    : f.status === 'ACCESS_DENIED'
                        ? 'ACCESS_RESTRICTED'
                        : 'MISSING_EVIDENCE',
            evidence_ids: ok ? (ids ?? f.evidence.slice(0, 1).map((e) => e.evidence_id)) : [],
        });
    }
    if (!f.evidence.length)
        return goals;
    const p = f.review?.profile;
    for (const step of p?.goals ?? [])
        add(step.label, step.supported, step.ids);
    if (f.constraints?.objective === 'PRESALES')
        add('Kịch bản demo', d?.kind === 'demo' &&
            ((!!p?.data && !!p.steps?.length) ||
                (!!f.business?.inputs.length && !!f.business.expected_results.length && !!f.procedure?.steps.length)));
    if (f.constraints?.requested !== undefined)
        add('Đủ ' + f.constraints.requested + ' mục', caseCount(d) === f.constraints.requested);
    if (f.constraints?.compare && d?.kind === 'comparison')
        for (const [i, label] of d.columns.slice(1).entries())
            add(label, d.rows.length > 0 && d.rows.every((r) => !r[i + 1]?.startsWith('Chưa xác minh')), d.column_sources?.[i]);
    if (participants(f.query).record_creator)
        add('Quyền đối với bản ghi do người khác tạo', /do (?:truong phong|nguoi khac) (?:tao|lap)|nguoi lap la/.test(proof));
    // Match independent actions after conjunctions, never split a condition or a list of fields.
    for (const m of q.matchAll(/\b(?:roi|sau do|tiep theo|dong thoi|va|kem theo|truoc khi|sau khi|ngoai tru|bao gom|so sanh them|giai thich them)\s+((?:xuat|gui|tao|sua|dong bo|xoa|huy|duyet|tinh|nhap|khoi phuc) (?:hoa don dien tu|hoa don|don hang|khach hang|phieu thu|phieu chi|co hoi|cong no|cong viec|email|sms|du lieu|bao cao))\b/g)) {
        const action = m[1];
        const index = m.index + m[0].lastIndexOf(action);
        // A completed event before a configuration change is test setup.
        // Keep requested actions after the switch as independent subgoals.
        const sentence = q.slice(0, index).split(/[.!?]/).at(-1);
        if (p?.kind === 'CONFIGURATION' &&
            p.examples?.length &&
            /\bda\b/.test(sentence) &&
            /^[^.!?]*[.!?]\s+(?:toi |quan tri vien )?(?:bat|tat)\b/.test(q.slice(index)))
            continue;
        add(f.query.slice(index, index + action.length), proof.includes(action));
    }
    if (/\b(?:chinh xac bao nhieu|so lieu thuc te)\b/.test(q))
        add('Số liệu đã xác minh', /\d+\s+(?:dong|khach|don|lan|ban ghi|ngay|gio|phut)\b/.test(fold(f.coreSummaryVi)));
    if (/\b(?:cho vi du|kem vi du)\b/.test(q))
        add('Ví dụ minh họa', !!p?.data || /vi du|minh hoa/.test(proof) || !!d?.cases?.length);
    return goals;
}
