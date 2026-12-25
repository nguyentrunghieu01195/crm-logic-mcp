/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Global Relevance Guard shared across ALL retrieval MCP tools.
 *              Combines corpus-statistical subject grounding (diacritic-aware IDF & bigram DF)
 *              with post-retrieval substantive token coverage verification — ZERO hardcoded
 *              topic/noun blacklists. Ensures consistent OUT_OF_DOMAIN vs KNOWLEDGE_GAP vs
 *              INSUFFICIENT_EVIDENCE vs PARTIAL_ANSWER vs ANSWER_FOUND resolution.
 */
import { getCorpusVocabulary, GENERIC_NON_DOMAIN_WORDS } from './domain-classifier.js';
const FRAMING_PHRASES_DIA = [
    /\b(?:làm\s+sao|tại\s+sao|vì\s+sao|ra\s+sao|như\s+thế\s+nào|thế\s+nào|có\s+thể|có\s+phải|có\s+được|được\s+không|hay\s+không|là\s+gì|tích\s+hợp|tính\s+năng|chức\s+năng|hỗ\s+trợ|hệ\s+thống|phần\s+mềm|ứng\s+dụng|công\s+cụ|hướng\s+dẫn\s+cách|hướng\s+dẫn|quy\s+trình\s+thực\s+hiện|chi\s+tiết\s+từng\s+bước|từng\s+bước|getfly\s+crm\s+v6|getfly\s+crm|getfly|crm)\b/giu,
];
const FRAMING_SINGLE_DIA = new Set([
    'getfly', 'crm', 'v6', 'có', 'không', 'tự', 'được', 'bị', 'là', 'gì', 'ở', 'đâu',
    'khi', 'nào', 'của', 'cho', 'với', 'và', 'hay', 'hoặc', 'trong', 'trên', 'từ', 'về',
    'để', 'những', 'các', 'một', 'này', 'đó', 'thì', 'mà', 'nếu', 'đã', 'chưa', 'sẽ',
    'đang', 'phải', 'cần', 'muốn', 'hãy', 'giúp', 'tôi', 'mình', 'em', 'anh', 'chị', 'bạn',
    'tích', 'hợp', 'tính', 'năng', 'chức', 'hỗ', 'trợ', 'hệ', 'thống', 'phần', 'mềm',
    'cách', 'làm', 'dùng', 'chạy', 'dữ', 'liệu', 'thông', 'tin', 'người', 'hiện', 'tại',
    'hướng', 'dẫn', 'chi', 'tiết', 'từng', 'bước', 'thực',
]);
function stripDiacriticsSimple(input) {
    return input
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'd')
        .replace(/[^a-zA-Z0-9\s]+/g, ' ')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();
}
export function extractSubjectTokens(rawQuery) {
    const nfc = rawQuery.normalize('NFC').toLowerCase();
    const hasDiacritics = /[^\u0000-\u007f]/.test(nfc);
    let cleaned = nfc;
    if (hasDiacritics) {
        for (const re of FRAMING_PHRASES_DIA) {
            cleaned = cleaned.replace(re, ' ');
        }
    }
    else {
        cleaned = cleaned.replace(/\b(?:lam\s+sao|tai\s+sao|vi\s+sao|ra\s+sao|nhu\s+the\s+nao|the\s+nao|co\s+the|co\s+phai|duoc\s+khong|hay\s+khong|la\s+gi|tich\s+hop|tinh\s+nang|chuc\s+nang|ho\s+tro|he\s+thong|phan\s+mem|huong\s+dan\s+cach|huong\s+dan|quy\s+trinh\s+thuc\s+hien|chi\s+tiet\s+tung\s+buoc|tung\s+buoc|getfly\s+crm\s+v6|getfly\s+crm|getfly|crm)\b/g, ' ');
    }
    const rawTokens = cleaned
        .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter((w) => w.length >= 2 && !/^\d+$/.test(w));
    const stopSet = hasDiacritics
        ? FRAMING_SINGLE_DIA
        : new Set([...FRAMING_SINGLE_DIA].map((w) => stripDiacriticsSimple(w)));
    const subjectTokens = rawTokens.filter((w) => !stopSet.has(w));
    const subjectBigrams = [];
    for (let i = 0; i + 1 < subjectTokens.length; i++) {
        subjectBigrams.push(`${subjectTokens[i]} ${subjectTokens[i + 1]}`);
    }
    return { hasDiacritics, subjectTokens, subjectBigrams };
}
/**
 * Purely statistical, zero-blacklist assessment of whether an unrouted query
 * (no matched CRM module & no matched CRM entity) refers to an ungrounded/fictional
 * feature outside Getfly CRM v6's corpus vocabulary.
 */
export function assessUngroundedFeatureSubject(rawQuery, normalizedQuery, hasMatchedModuleOrEntity) {
    const vocab = getCorpusVocabulary();
    if (hasMatchedModuleOrEntity || vocab.exactQaSet.has(normalizedQuery)) {
        return {
            isUngroundedOutOfDomain: false,
            zeroDfBigramCount: 0,
            ultraRareBigramCount: 0,
            totalBigrams: 0,
            oovSubjectTokenCount: 0,
            reasonVi: null,
        };
    }
    const { hasDiacritics, subjectTokens, subjectBigrams } = extractSubjectTokens(rawQuery);
    const wordDf = hasDiacritics ? vocab.diaWordDf : vocab.wordDf;
    const bigramDf = hasDiacritics ? vocab.diaBigramDf : vocab.bigramDf;
    const oovSubjectTokens = subjectTokens.filter((t) => (wordDf.get(t) ?? 0) === 0);
    const zeroDfBigrams = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) === 0);
    const ultraRareBigrams = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) <= 3);
    const totalBigrams = subjectBigrams.length;
    const zeroRatio = totalBigrams > 0 ? zeroDfBigrams.length / totalBigrams : 0;
    const ultraRareRatio = totalBigrams > 0 ? ultraRareBigrams.length / totalBigrams : 0;
    // Case 1: Multiple OOV substantive subject tokens with no CRM module/entity and no strong CRM bigram
    const strongBigrams = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) >= 8).length;
    if (oovSubjectTokens.length >= 2 && strongBigrams === 0) {
        return {
            isUngroundedOutOfDomain: true,
            zeroDfBigramCount: zeroDfBigrams.length,
            ultraRareBigramCount: ultraRareBigrams.length,
            totalBigrams,
            oovSubjectTokenCount: oovSubjectTokens.length,
            reasonVi: 'Đối tượng hoặc tính năng được hỏi không tồn tại trong hệ thống từ vựng nghiệp vụ Getfly CRM v6',
        };
    }
    // Case 2 (Strict pre-retrieval): Short feature-style query (<= 8 subject tokens) where >= 3 adjacent bigrams
    //         have DF=0 (>= 70% zero-DF) and 0 strong CRM bigrams — e.g. "điều khiển vệ tinh Sao Hỏa" (4/5 = 80%),
    //         "lái tàu ngầm hạt nhân" (100%), "biến đổi gen cây trồng" (100%).
    //         Borderline cases (like "máy dịch chuyển thời gian" 2/4 = 50% or "dịch chuyển tức thời") are handled
    //         precisely in post-retrieval `applyGlobalRelevanceGuard` using actual candidate coverage + score!
    if (subjectTokens.length <= 8 && totalBigrams >= 3 && zeroDfBigrams.length >= 3 && zeroRatio >= 0.7 && strongBigrams === 0) {
        return {
            isUngroundedOutOfDomain: true,
            zeroDfBigramCount: zeroDfBigrams.length,
            ultraRareBigramCount: ultraRareBigrams.length,
            totalBigrams,
            oovSubjectTokenCount: oovSubjectTokens.length,
            reasonVi: 'Cụm khái niệm trung tâm của câu hỏi không tồn tại trong kho tri thức nghiệp vụ Getfly CRM v6',
        };
    }
    return {
        isUngroundedOutOfDomain: false,
        zeroDfBigramCount: zeroDfBigrams.length,
        ultraRareBigramCount: ultraRareBigrams.length,
        totalBigrams,
        oovSubjectTokenCount: oovSubjectTokens.length,
        reasonVi: null,
    };
}
function tokenizeDocForGuard(text, preserveDiacritics) {
    const norm = preserveDiacritics
        ? text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, ' ')
        : stripDiacriticsSimple(text);
    return new Set(norm.split(/\s+/).filter((w) => w.length >= 2));
}
/**
 * Post-Retrieval Global Relevance Guard applied uniformly across all retrieval tools.
 * Drops spurious boilerplate-only matches (matched only on "Getfly", "CRM", "tích hợp", "thời gian"...)
 * and resolves the exact standardized AnswerStatus.
 */
export function applyGlobalRelevanceGuard(rawQuery, ctx, candidates) {
    if (!rawQuery || rawQuery.trim().length < 2) {
        return {
            status: 'INVALID_QUERY',
            accepted: [],
            rejectedCount: candidates.length,
            reasonVi: 'Câu hỏi quá ngắn hoặc không hợp lệ.',
        };
    }
    if (ctx.isOutOfScope) {
        return {
            status: 'OUT_OF_DOMAIN',
            accepted: [],
            rejectedCount: candidates.length,
            reasonVi: ctx.domain.reasonVi || 'Câu hỏi nằm ngoài phạm vi nghiệp vụ Getfly CRM v6.',
        };
    }
    const vocab = getCorpusVocabulary();
    const hasMatchedModuleOrEntity = ctx.route.matched.length > 0 || ctx.entities.length > 0;
    const ungrounded = assessUngroundedFeatureSubject(rawQuery, ctx.query.normalized, hasMatchedModuleOrEntity);
    if (ungrounded.isUngroundedOutOfDomain) {
        return {
            status: 'OUT_OF_DOMAIN',
            accepted: [],
            rejectedCount: candidates.length,
            reasonVi: ungrounded.reasonVi ?? 'Câu hỏi nằm ngoài phạm vi nghiệp vụ Getfly CRM v6.',
        };
    }
    if (candidates.length === 0) {
        if (ctx.domainScope === 'AMBIGUOUS') {
            return {
                status: 'AMBIGUOUS_QUERY',
                accepted: [],
                rejectedCount: 0,
                reasonVi: ctx.domain.disambiguationHintVi ?? ctx.domain.reasonVi,
            };
        }
        return {
            status: hasMatchedModuleOrEntity || ctx.domain.hasCrmProductAnchor ? 'KNOWLEDGE_GAP' : 'OUT_OF_DOMAIN',
            accepted: [],
            rejectedCount: 0,
            reasonVi: hasMatchedModuleOrEntity
                ? 'Câu hỏi thuộc phạm vi nghiệp vụ Getfly CRM v6 nhưng kho kiến thức hiện chưa có mục xác minh trực tiếp.'
                : 'Không tìm thấy đối tượng hoặc phân hệ nghiệp vụ Getfly CRM v6 phù hợp.',
        };
    }
    // Post-retrieval substantive subject overlap guard (ONLY runs when NO CRM module/entity matched).
    // Separates genuine colloquial CRM questions (which match distinguishing tokens in top candidates)
    // from fictional/ungrounded feature queries ("máy dịch chuyển thời gian", "dịch chuyển tức thời",
    // "vệ tinh Sao Hỏa") whose candidates only match boilerplate framing words ("Getfly", "tích hợp", "thời gian").
    const { hasDiacritics, subjectTokens, subjectBigrams } = extractSubjectTokens(rawQuery);
    const wordDf = hasDiacritics ? vocab.diaWordDf : vocab.wordDf;
    const bigramDf = hasDiacritics ? vocab.diaBigramDf : vocab.bigramDf;
    const totalDocs = 7500;
    const zeroDfCount = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) === 0).length;
    const ultraRareCount = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) <= 3).length;
    const zeroRatio = subjectBigrams.length > 0 ? zeroDfCount / subjectBigrams.length : 0;
    const ultraRareRatio = subjectBigrams.length > 0 ? ultraRareCount / subjectBigrams.length : 0;
    const isSuspectUngrounded = !hasMatchedModuleOrEntity &&
        subjectTokens.length <= 7 &&
        subjectBigrams.length >= 2 &&
        ((zeroDfCount >= 2 && zeroRatio >= 0.5) || (zeroDfCount >= 1 && ultraRareRatio >= 0.67));
    const distinguishingTokens = subjectTokens.filter((tok) => {
        const asciiTok = stripDiacriticsSimple(tok);
        if (GENERIC_NON_DOMAIN_WORDS.has(asciiTok)) {
            if (!hasDiacritics)
                return false;
            const dDf = wordDf.get(tok) ?? 0;
            return dDf <= 120;
        }
        return (wordDf.get(tok) ?? 0) <= 900;
    });
    const accepted = [];
    let rejectedCount = 0;
    for (const cand of candidates) {
        const docText = `${cand.titleVi} ${cand.categoryVi} ${cand.summaryVi}`;
        if (!hasMatchedModuleOrEntity && (isSuspectUngrounded || distinguishingTokens.length >= 2)) {
            const docWords = tokenizeDocForGuard(docText, hasDiacritics);
            const docAsciiWords = tokenizeDocForGuard(docText, false);
            // For suspect ungrounded short feature queries (like "máy dịch chuyển thời gian" / "dịch chuyển tức thời"),
            // only reject candidates whose retrieval score is below the exact/high-confidence floor (< 260) AND
            // fail to match any rare subject bigram or >= 70% of subject tokens!
            if (isSuspectUngrounded && cand.score < 260) {
                const docNormForBg = hasDiacritics
                    ? docText.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, ' ').replace(/\s+/g, ' ')
                    : stripDiacriticsSimple(docText);
                const nonTimeBigrams = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) <= 10);
                const matchedRareBigram = nonTimeBigrams.some((bg) => docNormForBg.includes(bg));
                const subjMatched = subjectTokens.filter((t) => (hasDiacritics ? docWords.has(t) : docAsciiWords.has(t))).length;
                const subjRatio = subjectTokens.length > 0 ? subjMatched / subjectTokens.length : 0;
                if (!matchedRareBigram && subjRatio < 0.7) {
                    rejectedCount += 1;
                    continue;
                }
            }
            if (distinguishingTokens.length >= 2 && cand.score < 85) {
                let matchedWeight = 0;
                let totalWeight = 0;
                let matchedDistCount = 0;
                for (const tok of distinguishingTokens) {
                    const df = wordDf.get(tok) ?? 0;
                    const idf = Math.log((totalDocs + 1) / (df + 1));
                    totalWeight += idf;
                    const hit = hasDiacritics ? docWords.has(tok) : docAsciiWords.has(tok);
                    if (hit) {
                        matchedWeight += idf;
                        matchedDistCount += 1;
                    }
                }
                const idfCoverage = totalWeight > 0 ? matchedWeight / totalWeight : 1;
                if (matchedDistCount === 0 || (distinguishingTokens.length >= 3 && idfCoverage < 0.25)) {
                    rejectedCount += 1;
                    continue;
                }
            }
        }
        accepted.push(cand);
    }
    if (accepted.length === 0) {
        return {
            status: hasMatchedModuleOrEntity ? 'KNOWLEDGE_GAP' : 'OUT_OF_DOMAIN',
            accepted: [],
            rejectedCount,
            reasonVi: hasMatchedModuleOrEntity
                ? 'Các kết quả tìm được không khớp trực tiếp chủ thể câu hỏi; kho kiến thức chưa có đủ bằng chứng xác minh.'
                : 'Các kết quả chỉ trùng từ khóa chung (như Getfly/CRM/tích hợp/thời gian) nhưng không chứa chủ thể câu hỏi — nằm ngoài phạm vi nghiệp vụ Getfly CRM v6.',
        };
    }
    if (ctx.domainScope === 'AMBIGUOUS') {
        return {
            status: 'AMBIGUOUS_QUERY',
            accepted,
            rejectedCount,
            reasonVi: ctx.domain.disambiguationHintVi ?? ctx.domain.reasonVi,
        };
    }
    if (accepted.every((c) => Boolean(c.relatedOnly))) {
        return {
            status: 'INSUFFICIENT_EVIDENCE',
            accepted,
            rejectedCount,
            reasonVi: 'Chỉ có mục liên quan gián tiếp, chưa đủ bằng chứng trực tiếp để kết luận toàn bộ câu hỏi.',
        };
    }
    if (accepted.some((c) => Boolean(c.relatedOnly))) {
        return {
            status: 'PARTIAL_ANSWER',
            accepted,
            rejectedCount,
            reasonVi: 'Đã tìm thấy kiến thức liên quan, trong đó có mục chỉ bao phủ một phần tình huống.',
        };
    }
    return {
        status: 'ANSWER_FOUND',
        accepted,
        rejectedCount,
        reasonVi: 'Đã tìm thấy kiến thức nghiệp vụ phù hợp và nhất quán với chủ thể câu hỏi.',
    };
}
