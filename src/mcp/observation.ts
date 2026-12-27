import { canon } from './fact-catalog.js';

// A rule may lift a specific restriction without guaranteeing the whole
// operation. This only labels the literal outcome, it never adds an effect.
export function observationType(text: string) {
  const outcome = canon(text).replace(/\bkhong (?:bi )?(?:chan|tu choi|ngan can)\b/g, '');
  return /\b(?:chan|tu choi|khong|chua|bi cam)\b/.test(outcome) ? 'negative' : 'positive';
}
export function permittedEffect(text: string) {
  return (
    /^(?:hệ thống|phần mềm|crm|giao diện) (?:không |chỉ )?cho phép [^,;.]+$/iu.test(text) ||
    (/^[^,;.]{2,65} (?:không |chỉ )?được (?:phép|quyền) [^,;.]+$/iu.test(text) &&
      !/\b(?:kiem tra|can|phai|nen|muon|co the|chua ro|du kien|neu|khi)\b/.test(
        canon(text.replace(/(?<!\p{L})cán bộ(?!\p{L})/giu, 'nhân viên')),
      ))
  );
}
