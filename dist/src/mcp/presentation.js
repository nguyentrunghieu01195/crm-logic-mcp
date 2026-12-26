import { fold } from './business-focus.js';
const numbers = {
    mot: 1,
    hai: 2,
    ba: 3,
    bon: 4,
    nam: 5,
    sau: 6,
    bay: 7,
    tam: 8,
    chin: 9,
    muoi: 10,
};
export function presentation(turn) {
    const nfc = turn.normalize('NFC');
    const q = fold(nfc);
    const count = q.match(/\b(\d+|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi)\s+(?:negative |positive |permission |am |duong )?(?:test ?cases?|ca kiem thu|kich ban kiem thu|tieu chi)\b/);
    const requested = count ? (numbers[count[1]] ?? Number(count[1])) : undefined;
    const required = [];
    for (const [key, re] of Object.entries({
        conditions: /\b(?:conditions|dieu kien)\b/,
        permissions: /\bpermissions\b/,
        exceptions: /\b(?:exceptions|ngoai le)\b/,
        evidence: /\b(?:evidence|bang chung)\b/,
        expected_result: /ket qua mong doi|expected result/,
        steps: /cac buoc/,
        test_data: /du lieu dau vao|test data/,
    }))
        if (re.test(q))
            required.push(key);
    const compare = /\b(?:so sanh|phan biet|doi chieu|khac (?:nhau|gi)|khac v[12]|v1 va v2)\b/.test(q);
    const message = /\b(?:soan|viet|gui) (?:tin nhan|phan hoi|loi nhan|cau tra loi)\b/.test(q);
    const type = /\b(?:negative|kiem thu am|chi am)\b/.test(q)
        ? 'negative'
        : /\b(?:permission|chi (?:kiem thu )?(?:phan )?quyen)\b/.test(q)
            ? 'permission'
            : /\b(?:positive|kiem thu duong)\b/.test(q)
                ? 'positive'
                : undefined;
    let objective;
    if (/\b(?:test ?cases?|ca kiem thu|kich ban kiem thu)\b/.test(q))
        objective = 'QA_TESTER';
    else if (/\b(?:uat|checklist trien khai|kich ban dao tao|bai tap thuc hanh)\b/.test(q))
        objective = 'IMPLEMENTATION_CONSULTANT';
    else if (message || /cay (?:kiem tra|xu ly)/.test(q))
        objective = 'CUSTOMER_SUPPORT';
    else if (/\bdemo\b/.test(q))
        objective = 'PRESALES';
    else if (/\b(?:ma tran quyen|decision table|lap bang (?:so sanh|phan biet))\b/.test(q))
        objective = 'BUSINESS_ANALYST';
    else if (/\b(?:tieu chi nghiem thu|acceptance criteria)\b/.test(q))
        objective = 'PRODUCT_OWNER';
    else if (/^(?:chi )?(?:tra (?:ve )?)?json\b/.test(q))
        objective = 'AI_AGENT';
    const schemaOnly = /^(?:chi )?(?:tra (?:ve )?)?json (?:gom |chi gom )?[a-z_ ,]+[.?!]?$/.test(q) &&
        !/\b(?:ve|khi|cho|don|phieu|khach|cong viec|tao|huy)\b/.test(q.replace(/^tra ve /, ''));
    let business = nfc;
    // Strip instructions at the edges only. Actors in a permission question remain intact.
    for (const re of [
        /^(?:(?:toi|minh|em) (?:la|lam|phu trach) |voi vai tro (?:la )?)?(?:qa|ba|tester|developer|dev|cskh|po|admin|presales|giam doc(?: van hanh)?|tu van trien khai|ceo|ai agent|khach hang|quan tri he thong|dao tao)[,:]\s*/,
        /^(?:(?:xin |hay |vui long )?(?:cho |tao |viet |lap |can |soan |giup |tra ve )?(?:toi |minh )?(?:dung )?(?:(?:\d+|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi) )?(?:(?:chi )?(?:negative|permission|positive) )?(?:test ?cases?|ca kiem thu(?: am| duong)?|kich ban kiem thu|decision table|bang quyet dinh|bang so sanh|bang phan biet|ma tran quyen|tin nhan|phan hoi(?! loi)|checklist uat|checklist nghiem thu|kich ban demo|demo|json)\b(?: co ket qua mong doi)?(?: (?:khi|cho|ve|cua|voi|khach ve|khach hang ve))*[ ,:]+)/,
    ]) {
        const match = fold(business).match(re);
        if (match && business.length > match[0].length + 3)
            business = business.slice(match[0].length);
    }
    const suffix = fold(business).match(/(?:,?\s+(?:co du lieu dau vao|kem cac buoc|co ket qua mong doi|gom cac buoc|gom du lieu thu).{0,100}| (?:dang json|theo (?:\d+|nam|ba|hai) tieu chi|trong (?:\d+|nam|ba|hai) phut))[.?!]*$/);
    if (suffix?.index && suffix.index > 4)
        business = business.slice(0, suffix.index);
    return {
        wantsJson: /\bjson\b/.test(q),
        business,
        objective,
        requested,
        required,
        type,
        compare,
        message,
        schemaOnly,
    };
}
