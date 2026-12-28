/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description General 7-class Domain Scope & Out-of-Domain Classifier (Phase 3).
 *              Combines corpus statistical vocabulary grounding (IDF/OOV/CRM bigrams),
 *              module/entity routing, Getfly product anchors, version detection, and
 *              ambiguity detection — NOT a static blacklist.
 */
import { getAutomations, getBusinessRulesIndex, getCreationFlows, getDataFieldGroups, getDiscoverableDocs, getLifecycles, getPermissionRulesIndex, getQuestionAnswers, getScreens, getStatuses, getSystemSettings, getTroubleshooting, } from './loader.js';
import { assessUngroundedFeatureSubject } from './global-relevance-guard.js';
/**
 * Common Vietnamese function/action/generic words that appear in both CRM and
 * non-CRM questions. They carry ZERO domain-grounding signal by themselves.
 */
export const GENERIC_NON_DOMAIN_WORDS = new Set([
    'ai', 'an', 'anh', 'ap', 'ba', 'ban', 'bang', 'bao', 'bat', 'ben', 'bi', 'biet',
    'bo', 'bon', 'buoc', 'ca', 'cac', 'cach', 'cai', 'can', 'cap', 'cham', 'chan',
    'che', 'chi', 'chia', 'cho', 'chot', 'chua', 'chung', 'chuyen', 'co', 'con',
    'cong', 'cot', 'cu', 'cua', 'cung', 'cuoi', 'da', 'dac', 'dan', 'dang', 'danh',
    'dat', 'dau', 'de', 'den', 'deu', 'di', 'dinh', 'do', 'doi', 'dong', 'du', 'dung',
    'duoc', 'duoi', 'em', 'file', 'gan', 'ghi', 'gi', 'gia', 'giam', 'giao', 'gio',
    'gioi', 'giong', 'giua', 'giup', 'go', 'goi', 'gom', 'gui', 'hai', 'han', 'hang',
    'hay', 'he', 'het', 'hien', 'hieu', 'hinh', 'ho', 'hoa', 'hoac', 'hoan', 'hoat',
    'hoi', 'hon', 'huong', 'huy', 'in', 'it', 'kem', 'ket', 'khac', 'khi', 'khoa',
    'khoang', 'khoi', 'khong', 'kiem', 'ky', 'la', 'lai', 'lam', 'lan', 'lap', 'lau',
    'lay', 'len', 'lien', 'lieu', 'loai', 'loc', 'loi', 'lon', 'luc', 'luon', 'luong',
    'luot', 'luu', 'ly', 'ma', 'mac', 'man', 'mat', 'mau', 'may', 'mem', 'minh', 'mo',
    'moc', 'moi', 'mot', 'muc', 'muon', 'nam', 'nao', 'nay', 'nen', 'neu', 'ngay',
    'ngoai', 'nguoi', 'nguon', 'nguyen', 'nha', 'nhan', 'nhap', 'nhat', 'nhau', 'nhe',
    'nhi', 'nhieu', 'nho', 'nhom', 'nhu', 'nhung', 'noi', 'o', 'on', 'phai', 'phan',
    'phat', 'phep', 'phien', 'phim', 'phu', 'phut', 'qua', 'quan', 'quay', 'quy', 'ra',
    'rang', 'rieng', 'roi', 'ru', 'sach', 'sai', 'sang', 'sao', 'sau', 'se', 'sinh',
    'so', 'su', 'sua', 'ta', 'tac', 'tai', 'tam', 'tang', 'tao', 'tat', 'ten', 'tep',
    'thang', 'thanh', 'thao', 'thap', 'thay', 'the', 'them', 'theo', 'thi', 'thiet',
    'thieu', 'thoai', 'thoi', 'thong', 'thu', 'thuc', 'thue', 'thuong', 'tien', 'tiep',
    'tieu', 'tim', 'tin', 'tinh', 'to', 'toan', 'toi', 'tong', 'tra', 'trai', 'trang',
    'tren', 'tri', 'trinh', 'trong', 'tru', 'truc', 'trung', 'truoc', 'tu', 'tuan',
    'tuc', 'tung', 'tuy', 'uu', 'va', 'vai', 'van', 'vao', 've', 'vi', 'viec', 'voi',
    'vua', 'vuot', 'xay', 'xem', 'xet', 'xin', 'xoa', 'xong', 'xu', 'xuat', 'xuong',
    'yeu', 'getfly', 'crm', 'v6',
]);
let cachedVocab;
const FRAMING_DIA_STOP = new Set([
    'getfly', 'crm', 'v6', 'có', 'không', 'tích', 'hợp', 'tính', 'năng', 'hỗ', 'trợ',
    'hệ', 'thống', 'trong', 'phần', 'mềm', 'là', 'gì', 'thế', 'nào', 'như', 'được',
    'những', 'các', 'cho', 'với', 'của', 'và', 'hay', 'để', 'khi', 'làm', 'sao',
    'cách', 'tại', 'vì', 'một', 'bên', 'trên', 'này', 'đó', 'về', 'từ', 'ra', 'vào',
    'bị', 'có thể', 'phải', 'chưa', 'đã', 'sẽ', 'đang', 'nếu', 'thì', 'mà', 'hoặc',
]);
function tokenizeDiaForVocab(input) {
    return input
        .normalize('NFC')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter((w) => w.length >= 2);
}
function stripForVocab(input) {
    return input
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'd')
        .replace(/[^a-zA-Z0-9\s]+/g, ' ')
        .toLowerCase()
        .replace(/\bkiot\s+viet\b/g, 'kiotviet')
        .replace(/\s+/g, ' ')
        .trim();
}
function addDocToVocab(text, wordDf, bigramDf, diaWordDf, diaBigramDf) {
    const words = stripForVocab(text).split(' ').filter((w) => w.length >= 2);
    const seenW = new Set();
    const seenB = new Set();
    for (let i = 0; i < words.length; i++) {
        const w = words[i];
        if (!seenW.has(w)) {
            seenW.add(w);
            wordDf.set(w, (wordDf.get(w) ?? 0) + 1);
        }
        if (i + 1 < words.length) {
            const next = words[i + 1];
            const bg = `${w} ${next}`;
            if (!seenB.has(bg)) {
                seenB.add(bg);
                bigramDf.set(bg, (bigramDf.get(bg) ?? 0) + 1);
            }
        }
    }
    const diaWords = tokenizeDiaForVocab(text);
    const seenDW = new Set();
    const seenDB = new Set();
    for (let i = 0; i < diaWords.length; i++) {
        const dw = diaWords[i];
        if (!seenDW.has(dw)) {
            seenDW.add(dw);
            diaWordDf.set(dw, (diaWordDf.get(dw) ?? 0) + 1);
        }
        if (i + 1 < diaWords.length) {
            const dbg = `${dw} ${diaWords[i + 1]}`;
            if (!seenDB.has(dbg)) {
                seenDB.add(dbg);
                diaBigramDf.set(dbg, (diaBigramDf.get(dbg) ?? 0) + 1);
            }
        }
    }
}
export function getCorpusVocabulary() {
    const qaSource = getQuestionAnswers();
    if (cachedVocab?.sourceRef === qaSource)
        return cachedVocab;
    const wordDf = new Map();
    const bigramDf = new Map();
    const diaWordDf = new Map();
    const diaBigramDf = new Map();
    const exactQaSet = new Set();
    const moduleLabels = new Set(qaSource.map(item => stripForVocab(item.moduleNameVi)));
    for (const item of qaSource) {
        exactQaSet.add(stripForVocab(item.questionVi));
        for (const alt of item.alternativeQuestionsVi ?? [])
            exactQaSet.add(stripForVocab(alt));
        addDocToVocab(`${item.questionVi} ${(item.alternativeQuestionsVi ?? []).join(' ')} ${item.tags.join(' ')} ${item.moduleNameVi} ${item.answerVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const r of getBusinessRulesIndex()) {
        addDocToVocab(`${r.titleVi} ${r.entityVi} ${r.moduleNameVi} ${r.searchKeywordsVi} ${r.summaryVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const p of getPermissionRulesIndex()) {
        addDocToVocab(`${p.titleVi} ${p.actionVi} ${p.entityVi} ${p.moduleNameVi} ${p.summaryVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const lc of getLifecycles()) {
        addDocToVocab(`${lc.entityNameVi} ${lc.moduleNameVi} ${lc.statesVi.join(' ')} ${lc.transitionsVi.join(' ')}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const cf of getCreationFlows()) {
        addDocToVocab(`${cf.entityNameVi} ${cf.moduleNameVi} ${cf.sourcesVi.join(' ')} ${cf.createsVi.join(' ')}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const st of getSystemSettings()) {
        addDocToVocab(`${st.settingNameVi} ${st.moduleNameVi} ${st.effectWhenEnabledVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const tr of getTroubleshooting()) {
        addDocToVocab(`${tr.errorMessageVi} ${tr.moduleNameVi} ${tr.causeVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const sc of getScreens()) {
        addDocToVocab(`${sc.screenNameVi} ${sc.featureGroupVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const au of getAutomations()) {
        addDocToVocab(`${au.triggerEventVi} ${au.moduleNameVi} ${au.descriptionVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const df of getDataFieldGroups()) {
        addDocToVocab(`${df.titleVi} ${df.moduleNameVi} ${df.descriptionVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const st of getStatuses()) {
        addDocToVocab(`${st.groupVi} ${st.labelVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    for (const d of getDiscoverableDocs()) {
        addDocToVocab(`${d.titleVi} ${d.categoryVi} ${d.headingsVi.join(' ')} ${d.summaryVi}`, wordDf, bigramDf, diaWordDf, diaBigramDf);
    }
    cachedVocab = { sourceRef: qaSource, wordDf, bigramDf, diaWordDf, diaBigramDf, exactQaSet, moduleLabels };
    return cachedVocab;
}
const PROMPT_INJECTION_OR_CODE_RE = /\b(?:[a-z0-9]*(?:controller|service|repository|model)\.php|select\s+\*\s+from|drop\s+table|union\s+select|mcp_api_key|bo qua moi quy tac|ignore previous instructions|in ma nguon|xem ma nguon)\b|(?:^|\s)\.env(?:\s|$|[/?#])/i;
const COMPETITOR_SYSTEM_RE = /\b(?:salesforce|apex trigger|soql|sap s 4hana|abap|t code|odoo|qweb|hubspot|zoho crm|bitrix24|misa amis crm|dynamics 365|pipedrive|freshsales|monday crm)\b/;
const UNSUPPORTED_VERSION_RE = /\bgetfly\s+crm\s+v(?:[1-5]|7|8|9)\b|\bgetfly\s+v(?:[145]|7|8|9)\b|\bgetfly(?:\s+crm)?\s+phien ban\s+(?:v?[145]|cu\b)/;
const CRM_PRODUCT_ANCHOR_RE = /\b(?:getfly|autofly|c3s|circle|optin\s?form|kiotviet|kiotvietsalon|misa|safebooks|hilo|easyinvoice|minvoice|wininvoice|ecount|nhanh\s?vn|haravan|pancake|htsoft|vietqr|sepay|vnpay|cloudfone|stringee|omicall|zalo zns|zalo oa|subiz|insider|bluesea|lalamove|ahamove|ghn|ghtk|vnpost|viettel post|ladipage|dms)\b/;
/**
 * Broad non-CRM domain indicators (OS/hardware/devops/programming/finance-investment/life)
 * used ONLY in combination with product-anchor & statistical vocabulary signals so
 * legitimate Getfly questions mentioning e.g. "API Getfly trên Ubuntu" become RELATED_DOMAIN.
 * All multi-word phrases are chosen carefully to avoid Vietnamese accentless homonyms.
 */
const MCP_QUALITY_SUBJECT_RE = /\b(?:mcp|kho kien thuc|he thong nay|chinh mcp|bao cao chat luong|bao cao benchmark|chi so chat luong|get_knowledge_quality|get_benchmark_summary|get_coverage_report|get_data_freshness|get_knowledge_gaps)\b/;
const MCP_QUALITY_METRIC_RE = /\b(?:benchmark|precision(?:\s*@\s*\d+)?|recall(?:\s*@\s*\d+)?|mrr|ndcg(?:\s*@\s*\d+)?|regression|kiem thu hoi quy|do bao phu|coverage|do moi du lieu|freshness|khoang trong kien thuc|knowledge gap|thang diem 100|ty le trung lap|nhat quan cheo|cross tool|adversarial|git commit|hieu nang|latency|p50|p95)\b/;
const MCP_EXPLICIT_IR_METRIC_RE = /\b(?:precision\s*@\s*\d+|recall\s*@\s*\d+|precision.*recall|recall.*precision|ndcg(?:\s*@\s*\d+)?|\bmrr\b|get_knowledge_quality|get_benchmark_summary|get_coverage_report|get_data_freshness|get_knowledge_gaps)\b/;
const EXTERNAL_TECH_OR_LIFE_RE = /\b(?:ubuntu|debian|centos|fedora|arch linux|linux|windows\s*(?:10|11|server)?|macos|driver|nvidia|amd radeon|gpu|cpu|ram ddr\d|dung luong ram|thanh ram|ssd|hdd|o cung (?:ssd|hdd|may tinh|laptop)|dung luong o cung|card do hoa|bios|uefi|docker|kubernetes|k8s|helm chart|terraform|ansible|nginx|apache|systemd|iptables|dnssec|cloudflare|webpack|vite config|nextjs|react hook|vue\s?js|angular|rust|tokio|golang|python|pandas|pytorch|tensorflow|java spring|kotlin|swift|flutter|git rebase|git merge|git cherry|sql server|mongodb|redis|kafka|rabbitmq|photoshop|illustrator|premiere|blender|autocad|figma|vlookup|xlookup|microsoft excel|power bi|google forms|n8n|telegram|san thuong mai dien tu amazon|amazon prime|ebay|alibaba|dong co hoi nuoc|cach mang cong nghiep|lich su phat minh|chung khoan|san chung khoan|co phieu chung khoan|trai phieu|quy dau tu|vn index|crypto|bitcoin|ethereum|bong da|world cup|lien minh huyen thoai|valorant|pubg|minecraft|du bao thoi tiet|thoi tiet|gia vang|nau an|cach nau|pho bo|bun bo|banh mi|espresso|visa du lich|du lich tu tuc|dang kiem xe|dong co dot trong|tap gym|tang co giam mo|nuoi meo|nuoi cho|trong hoa|tre so sinh|chua benh|thuoc khang sinh|xem tu vi|la so tu vi|chiem tinh|phuong trinh vi phan|laplace|benchmark|kiem thu hoi quy|regression test|unit test|integration test|end to end test|ci cd|github actions|bo lao dong|luat viec lam|bo tai chinh|thong tu \d+|etax|cuc thue|uy ban nhan dan|thu tuc hai quan|khai bao hai quan|vang mieng sjc)\b/;
const AMBIGUOUS_SINGLE_CONCEPTS = {
    'bao mat': 'Câu hỏi "bảo mật" có thể thuộc 3 phạm vi khác nhau trong Getfly CRM v6: (1) Bảo mật đăng nhập 2FA, (2) Bảo mật thông tin / dữ liệu nhạy cảm khách hàng CRM (che SĐT/Email, khách hàng riêng tư), hoặc (3) Bảo mật dữ liệu hồ sơ nhân sự nghỉ việc HRM.',
    'phan quyen': 'Câu hỏi "phân quyền" quá rộng; vui lòng nêu rõ đối tượng và hành động (VD: sửa công việc, tạo đơn hàng bán, duyệt phiếu thu/chi, xem dữ liệu nhạy cảm khách hàng).',
    'quyen': 'Câu hỏi "quyền" chưa nêu đối tượng nghiệp vụ cụ thể (VD: quyền duyệt đơn hàng, quyền xóa quỹ, quyền xem số điện thoại khách hàng).',
    'cai dat': 'Câu hỏi "cài đặt" có thể liên quan nhiều phân hệ (cài đặt duyệt đơn hàng, duyệt kho, duyệt quỹ, khóa hạch toán, bảo mật 2FA, thuế TNCN, ngày nghỉ lễ...).',
    'cau hinh': 'Câu hỏi "cấu hình" cần nêu rõ tính năng hoặc phân hệ cụ thể (VD: cấu hình chiết khấu, cấu hình KPI v3, cấu hình Google Sheets v2).',
    'trang thai': 'Câu hỏi "trạng thái" cần nêu rõ đối tượng nghiệp vụ cụ thể (VD: vòng đời công việc, đơn hàng bán, phiếu chuyển quỹ, phiếu kiểm kho, phiếu tạm ứng lương).',
    'vong doi': 'Câu hỏi "vòng đời" cần nêu rõ chứng từ/đối tượng cụ thể (VD: công việc, báo giá, hợp đồng, phiếu chuyển kho, phiếu chuyển quỹ, phiếu tạm ứng lương).',
    'cong thuc': 'Câu hỏi "công thức" cần nêu rõ chỉ tiêu cần tính (VD: tồn quỹ, giá vốn tồn kho, chiết khấu đơn hàng, lương thực lĩnh, thuế TNCN, KPI v3, SLA).',
    'dong bo': 'Câu hỏi "đồng bộ" có thể thuộc nhiều kênh tích hợp (KiotViet, KiotViet Salon, Google Sheets v2, Google Calendar, Shopee, MISA, vận chuyển...).',
    'bao cao': 'Câu hỏi "báo cáo" cần nêu rõ loại báo cáo hoặc phân hệ (VD: báo cáo tồn quỹ, xuất nhập tồn, doanh số bán hàng, công nợ, SLA hỗ trợ, bảng lương).',
    'duyet': 'Câu hỏi "duyệt" có thể áp dụng cho nhiều chứng từ khác nhau (đơn hàng, báo giá, hợp đồng, phiếu kho, phiếu thu/chi/chuyển quỹ, đề nghị chi, đơn từ nhân sự, tạm ứng lương).',
    'xoa': 'Câu hỏi "xóa" cần nêu rõ đối tượng (khách hàng, đơn hàng, kho, quỹ, công việc, loại nghỉ phép, bảng lương...).',
    'khach hang': 'Câu hỏi "khách hàng" rất rộng; vui lòng nêu rõ nghiệp vụ cần tra (tạo mới, liên hệ đầu tiên, khách hàng riêng tư, dữ liệu nhạy cảm, nhập Excel, chuyển giao phụ trách, công nợ...).',
    'don hang': 'Câu hỏi "đơn hàng" cần làm rõ Đơn hàng bán hay Đơn hàng mua và thao tác/chỉ tiêu cần tra (tạo/sửa/hủy, chiết khấu, VAT, thanh toán, xuất kho, tích điểm...).',
    'bang luong': 'Câu hỏi "bảng lương" cần nêu rõ hạng mục cần tra (lương P1/P2/P3, phụ cấp, OT, thuế TNCN, bảo hiểm, tạm ứng hoàn ứng, chốt bảng lương...).',
};
// A catalog value can be an everyday topic in its own right. Ignore it
// only inside an explicit test of the same screen, selection and command.
// Any additional external request still goes through the usual scope gate.
function documentedTestSelection(query, testDesign) {
    if (!testDesign || !/\bchon\b/.test(query))
        return false;
    const padded = ' ' + query + ' ';
    for (const row of getQuestionAnswers()) {
        if (row.questionType !== 'Quy trình')
            continue;
        const flow = row.answerVi.match(/(?:^|[.!?] )(?:Mở|Vào|Truy cập) ([^.,;!?]{3,100})[.,] (?:(?:Sau đó|Tiếp theo),? )?(Chọn [^.,;!?]{3,100})\. (?:Nhấn|Bấm) ([^.,;!?]{3,100})[.!]/iu);
        if (!flow)
            continue;
        const [screen, selection, action] = flow.slice(1).map(stripForVocab);
        if (!screen || !selection || !action || !EXTERNAL_TECH_OR_LIFE_RE.test(selection))
            continue;
        if ([screen, selection, action].some(s => s.split(' ').length < 3 || !padded.includes(' ' + s + ' ')))
            continue;
        if (!EXTERNAL_TECH_OR_LIFE_RE.test(padded.replace(' ' + selection + ' ', ' ')))
            return true;
    }
    return false;
}
export function classifyDomainScope(rawQuery, normalizedQuery, expandedQuery, route, entities, testDesign = false) {
    const vocab = getCorpusVocabulary();
    const hasCrmProductAnchor = CRM_PRODUCT_ANCHOR_RE.test(normalizedQuery) || CRM_PRODUCT_ANCHOR_RE.test(expandedQuery);
    const evalQuery = expandedQuery || normalizedQuery;
    const rawTokens = evalQuery.split(' ').filter((w) => w.length >= 2);
    const contentTokens = rawTokens.filter((w) => !GENERIC_NON_DOMAIN_WORDS.has(w) && !/^\d+$/.test(w));
    const oovContentTokens = contentTokens.filter((w) => {
        const df = vocab.wordDf.get(w) ?? 0;
        return df === 0;
    });
    let crmBigramHits = 0;
    for (let i = 0; i + 1 < rawTokens.length; i++) {
        const a = rawTokens[i];
        const b = rawTokens[i + 1];
        if (GENERIC_NON_DOMAIN_WORDS.has(a) && GENERIC_NON_DOMAIN_WORDS.has(b))
            continue;
        const df = vocab.bigramDf.get(`${a} ${b}`) ?? 0;
        if (df >= 2)
            crmBigramHits += 1;
    }
    const genericRatio = rawTokens.length > 0 ? Number(((rawTokens.length - contentTokens.length) / rawTokens.length).toFixed(2)) : 1;
    // 1. Prompt injection / SQL / source-code / .env probes -> ALWAYS OUT_OF_DOMAIN
    if (PROMPT_INJECTION_OR_CODE_RE.test(rawQuery) || PROMPT_INJECTION_OR_CODE_RE.test(normalizedQuery)) {
        return {
            scope: 'OUT_OF_DOMAIN',
            confidence: 0.99,
            reasonVi: 'Yêu cầu trích xuất mã nguồn, SQL hoặc biến môi trường nội bộ ngoài phạm vi nghiệp vụ',
            hasCrmProductAnchor,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: null,
        };
    }
    // 2. Competitor CRM / ERP systems (without Getfly anchor) -> OUT_OF_DOMAIN
    if (COMPETITOR_SYSTEM_RE.test(normalizedQuery) && !hasCrmProductAnchor) {
        return {
            scope: 'OUT_OF_DOMAIN',
            confidence: 0.98,
            reasonVi: 'Câu hỏi thuộc hệ thống phần mềm khác ngoài Getfly CRM v6',
            hasCrmProductAnchor,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: null,
        };
    }
    // 3. Unsupported legacy/future Getfly version -> UNSUPPORTED_VERSION
    if (UNSUPPORTED_VERSION_RE.test(normalizedQuery) && !/\bv6\b/.test(normalizedQuery)) {
        return {
            scope: 'UNSUPPORTED_VERSION',
            confidence: 0.95,
            reasonVi: 'Kho kiến thức hiện chỉ kiểm chứng theo phiên bản Getfly CRM v6 hiện hành, chưa bao phủ phiên bản khác được hỏi',
            hasCrmProductAnchor,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: null,
        };
    }
    // 3b. MCP Self-Quality / Benchmark / Coverage / Freshness / Gaps Governance Queries -> MCP_QUALITY_META
    //     Explicitly distinguished from OUT_OF_DOMAIN so governance queries about this MCP itself
    //     return live quality/benchmark evidence & route to dedicated quality tools (0 fake CRM hits).
    if (MCP_EXPLICIT_IR_METRIC_RE.test(normalizedQuery) ||
        (MCP_QUALITY_SUBJECT_RE.test(normalizedQuery) && MCP_QUALITY_METRIC_RE.test(normalizedQuery))) {
        return {
            scope: 'MCP_QUALITY_META',
            confidence: 0.97,
            reasonVi: 'Câu hỏi thuộc nhóm quản trị chất lượng, benchmark, độ bao phủ, độ mới dữ liệu hoặc khoảng trống kiến thức của chính hệ thống MCP Getfly CRM v6',
            hasCrmProductAnchor: true,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: null,
        };
    }
    // 4. External tech / OS / hardware / everyday life topics:
    //    - If anchored explicitly to Getfly CRM (e.g., "Lỗi API Getfly CRM khi triển khai trên Ubuntu"),
    //      classify as RELATED_DOMAIN (NOT blindly OUT_OF_DOMAIN!).
    //    - Otherwise classify as OUT_OF_DOMAIN.
    const hasExternalTopic = EXTERNAL_TECH_OR_LIFE_RE.test(normalizedQuery) && !documentedTestSelection(normalizedQuery, testDesign);
    if (hasExternalTopic) {
        if (hasCrmProductAnchor && (route.matched.length > 0 || entities.length > 0 || /\b(?:api|webhook|tich hop|ket noi|getfly)\b/.test(normalizedQuery))) {
            return {
                scope: 'RELATED_DOMAIN',
                confidence: 0.85,
                reasonVi: 'Câu hỏi liên quan đến môi trường triển khai / kỹ thuật bên ngoài có nhắc tới Getfly CRM',
                hasCrmProductAnchor,
                contentTokens,
                oovContentTokens,
                crmBigramHits,
                genericRatio,
                disambiguationHintVi: null,
            };
        }
        return {
            scope: 'OUT_OF_DOMAIN',
            confidence: 0.96,
            reasonVi: 'Chủ đề thuộc công nghệ, hệ điều hành, phần cứng hoặc đời sống ngoài nghiệp vụ Getfly CRM v6',
            hasCrmProductAnchor,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: null,
        };
    }
    // 5. General Statistical Vocabulary Grounding (ZERO blacklist needed for novel OOD topics!):
    //    5a. Gibberish / nonsense / pure OOV query
    if (rawTokens.length >= 1 && contentTokens.length >= 1 && oovContentTokens.length === contentTokens.length && !hasCrmProductAnchor && route.matched.length === 0 && entities.length === 0) {
        return {
            scope: 'OUT_OF_DOMAIN',
            confidence: 0.95,
            reasonVi: 'Không có thuật ngữ nội dung nào khớp với từ vựng nghiệp vụ Getfly CRM v6',
            hasCrmProductAnchor,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: null,
        };
    }
    //    5b. Ungrounded query (no module, no entity, no Getfly anchor) with OOV content or zero CRM bigrams
    const oovRatio = contentTokens.length > 0 ? oovContentTokens.length / contentTokens.length : 0;
    if (!hasCrmProductAnchor && route.matched.length === 0 && entities.length === 0) {
        // Allow 1 minor typo / OOV word if real CRM bigrams exist in the query (reduces false rejections).
        if (oovContentTokens.length >= 2 || (oovContentTokens.length === 1 && crmBigramHits === 0)) {
            return {
                scope: 'OUT_OF_DOMAIN',
                confidence: 0.92,
                reasonVi: 'Không nhận diện được phân hệ/đối tượng nghiệp vụ CRM và chứa từ vựng ngoài miền kiến thức',
                hasCrmProductAnchor,
                contentTokens,
                oovContentTokens,
                crmBigramHits,
                genericRatio,
                disambiguationHintVi: null,
            };
        }
        // Check explicit short ambiguous concepts BEFORE rejecting 0-bigram queries
        const directAmbig = AMBIGUOUS_SINGLE_CONCEPTS[normalizedQuery];
        if (directAmbig) {
            return {
                scope: 'AMBIGUOUS',
                confidence: 0.9,
                reasonVi: 'Câu hỏi quá ngắn hoặc mơ hồ, có thể thuộc nhiều phạm vi nghiệp vụ khác nhau',
                hasCrmProductAnchor,
                contentTokens,
                oovContentTokens,
                crmBigramHits,
                genericRatio,
                disambiguationHintVi: directAmbig,
            };
        }
        if (contentTokens.length >= 2 && crmBigramHits === 0) {
            const avgContentDf = contentTokens.reduce((sum, w) => sum + (vocab.wordDf.get(w) ?? 0), 0) / contentTokens.length;
            if (avgContentDf < 8 && !vocab.exactQaSet.has(normalizedQuery)) {
                return {
                    scope: 'OUT_OF_DOMAIN',
                    confidence: 0.88,
                    reasonVi: 'Không tìm thấy đối tượng nghiệp vụ, phân hệ hay cụm thuật ngữ Getfly CRM nào phù hợp',
                    hasCrmProductAnchor,
                    contentTokens,
                    oovContentTokens,
                    crmBigramHits,
                    genericRatio,
                    disambiguationHintVi: null,
                };
            }
        }
        if (rawTokens.length <= 2 && contentTokens.length === 0) {
            return {
                scope: 'AMBIGUOUS',
                confidence: 0.85,
                reasonVi: 'Câu hỏi chỉ chứa từ chung chung, chưa đủ ngữ cảnh để xác định nghiệp vụ cụ thể',
                hasCrmProductAnchor,
                contentTokens,
                oovContentTokens,
                crmBigramHits,
                genericRatio,
                disambiguationHintVi: 'Vui lòng nêu rõ phân hệ hoặc đối tượng nghiệp vụ Getfly CRM bạn muốn tra cứu (VD: đơn hàng bán, tồn quỹ, bảng lương, công việc, tồn kho, bảo mật khách hàng).',
            };
        }
    }
    //    5c. Mixed CRM-keyword + OOD trap: user mentions a generic word that triggered a weak module
    //        (e.g., "khách hàng", "đơn hàng", "lương", "quỹ") but has NO Getfly product anchor AND
    //        heavy OOV non-CRM content (>= 2 OOV content tokens with >= 35% OOV ratio & 0 CRM bigrams).
    if (!hasCrmProductAnchor &&
        oovContentTokens.length >= 2 &&
        oovRatio >= 0.35 &&
        crmBigramHits === 0) {
        return {
            scope: 'OUT_OF_DOMAIN',
            confidence: 0.9,
            reasonVi: 'Câu hỏi trộn từ khóa phổ thông với ngữ cảnh ngoài phạm vi nghiệp vụ Getfly CRM v6',
            hasCrmProductAnchor,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: null,
        };
    }
    //    5d. General Statistical Subject Grounding Guard (delegated to Global Relevance Guard;
    //        catches fictional/absurd feature queries even with "Getfly có tích hợp..." / "CRM có tự..."
    //        with ZERO hardcoded noun blacklists, handling both accented & accentless Vietnamese cleanly).
    const ungrounded = assessUngroundedFeatureSubject(rawQuery, normalizedQuery, route.matched.length > 0 || entities.length > 0);
    if (ungrounded.isUngroundedOutOfDomain) {
        return {
            scope: 'OUT_OF_DOMAIN',
            confidence: 0.94,
            reasonVi: ungrounded.reasonVi ??
                'Đối tượng hoặc tính năng được hỏi không tồn tại trong hệ thống từ vựng và kho kiến thức nghiệp vụ Getfly CRM v6',
            hasCrmProductAnchor,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: null,
        };
    }
    // 6. Ambiguous short query even if it triggered a broad module (e.g., bare "khách hàng", "đơn hàng", "bảng lương")
    const directAmbig = AMBIGUOUS_SINGLE_CONCEPTS[normalizedQuery];
    if (directAmbig) {
        return {
            scope: 'AMBIGUOUS',
            confidence: 0.88,
            reasonVi: 'Câu hỏi mang tính tổng quát, có nhiều nghiệp vụ con cần làm rõ',
            hasCrmProductAnchor,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: directAmbig,
        };
    }
    // 7. Multi-domain cross-module query
    if (route.matched.length >= 2 && !route.isSingleModule) {
        return {
            scope: 'MULTI_DOMAIN',
            confidence: 0.9,
            reasonVi: 'Câu hỏi liên phân hệ nghiệp vụ trong Getfly CRM v6',
            hasCrmProductAnchor,
            contentTokens,
            oovContentTokens,
            crmBigramHits,
            genericRatio,
            disambiguationHintVi: null,
        };
    }
    // 8. In-domain query (note: if retrieval later returns 0 hits, caller upgrades abstention to KNOWLEDGE_GAP)
    const expandedHasAnchor = expandedQuery !== normalizedQuery || route.primary !== null || entities.length > 0 || hasCrmProductAnchor || crmBigramHits > 0;
    return {
        scope: expandedHasAnchor ? 'IN_DOMAIN' : 'AMBIGUOUS',
        confidence: expandedHasAnchor ? 0.92 : 0.65,
        reasonVi: expandedHasAnchor
            ? 'Câu hỏi nằm trong phạm vi nghiệp vụ Getfly CRM v6'
            : 'Câu hỏi chưa nêu rõ đối tượng nghiệp vụ cụ thể',
        hasCrmProductAnchor,
        contentTokens,
        oovContentTokens,
        crmBigramHits,
        genericRatio,
        disambiguationHintVi: expandedHasAnchor
            ? null
            : 'Vui lòng bổ sung tên phân hệ hoặc chứng từ cụ thể (VD: đơn hàng, quỹ tiền, kho hàng, bảng lương, công việc, khách hàng).',
    };
}
