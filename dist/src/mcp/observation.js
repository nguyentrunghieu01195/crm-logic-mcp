import { fold } from './business-focus.js';
// Search may ignore tones, but a grammar check must distinguish e.g. khí
// from khi, or chân from chặn. Preserve undiacritized keywords as a
// conservative fallback. Never put this internal token stream in user text.
const keywords = new Set([
    'khi',
    'nếu',
    'nhưng',
    'hoặc',
    'cần',
    'phải',
    'nên',
    'muốn',
    'thể',
    'chặn',
    'chưa',
    'cấm',
]);
const keys = new Set([...keywords].map(fold));
export function ruleWords(text) {
    const words = text
        .normalize('NFC')
        .toLowerCase()
        .match(/[\p{L}\p{M}\d]+/gu) ?? [];
    return words
        .map((word) => {
        const key = fold(word);
        return keys.has(key) && word !== key && !keywords.has(word) ? '_' : key;
    })
        .join(' ');
}
// Clearing a particular restriction does not imply successful completion.
export function observationType(text) {
    const outcome = ruleWords(text.replace(/(?<!\p{L})không khí(?!\p{L})/giu, 'air')).replace(/\bkhong (?:bi )?(?:chan|tu choi|ngan can)\b/g, '');
    return /\b(?:chan|tu choi|khong|chua|bi cam)\b/.test(outcome) ? 'negative' : 'positive';
}
export function permittedEffect(text) {
    const words = ruleWords(text);
    if (/\b(?:can|phai|nen|muon|co the|chua ro|du kien|neu|khi|nhung|hoac)\b/.test(words))
        return false;
    if (/^(?:hệ thống|phần mềm|crm|giao diện) (?:không |chỉ )?cho phép [^,;.]+$/iu.test(text))
        return true;
    const match = text.match(/^([^,;.]{2,65}?) (?:không |chỉ )?được (?:phép|quyền) [^,;.]+$/iu);
    return !!match && !/\b(?:kiem tra|doi chieu|thu xem)\b/.test(ruleWords(match[1]));
}
