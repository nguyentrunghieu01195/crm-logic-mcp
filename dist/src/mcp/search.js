import { compatibleTopic, externalPurpose } from './business-focus.js';
import { reviewedRule } from './reviewed-rules.js';
/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Pure Vietnamese business logic search engine with diacritic-insensitive
 *              matching and Vietnamese business synonym expansion.
 */
import { createHash } from 'node:crypto';
import { computeModuleBitmask, detectQueryIntent, } from './intent-router.js';
import { analyzeBusinessQuery, prepareEntityDisambiguationScorer, expandBusinessAliases, hasSevereDiacriticCollision, isForeignModuleHit, isUnrequestedThirdPartyHit, stripConversationalPreamble, stripParentheticalNegation, } from './query-pipeline.js';
import { GENERIC_NON_DOMAIN_WORDS } from './domain-classifier.js';
import { getAutomations, getBusinessRulesIndex, getBusinessRulesByModule, getChangelogsIndex, getDataFieldGroups, getDiscoverableDocs, getDocContent, getDocsIndex, getPermissionRulesIndex, getPermissionRulesByModule, getScreens, getStatuses, getCreationFlows, getLifecycles, getPlaybookSections, getQuestionAnswers, getSystemSettings, getTroubleshooting, } from './loader.js';
export const SEARCH_SCOPES_VI = [
    'all', 'permission', 'rule', 'screen', 'field', 'automation', 'status', 'doc', 'changelog',
    'troubleshooting', 'setting', 'lifecycle', 'creation_flow', 'qa_bank', 'playbook',
];
const VI_SYNONYMS = [
    ['sua', ['chinh sua', 'cap nhat']],
    ['tao', ['tao moi', 'them moi', 'lap']],
    ['xoa', ['go bo']],
    ['duyet', ['phe duyet']],
    ['so du dau ky', ['ton dau ky', 'ngay chot']],
    ['ton quy', ['so du dau ky', 'quy tien', 'phieu thu', 'phieu chi']],
    ['hach toan', ['but toan', 'so nhat ky chung', 'chung tu hach toan']],
    ['don hang', ['don hang ban', 'don hang mua']],
    ['cong viec', ['du an']],
    ['truong tuy chinh', ['truong bo sung', 'truong rieng', 'custom field']],
    ['custom field', ['truong tuy chinh', 'truong bo sung', 'truong rieng']],
    ['truong bo sung', ['truong tuy chinh', 'truong rieng']],
    ['chiet khau', ['giam gia']],
    ['thue vat', ['thue gia tri gia tang', 'thue']],
    ['phep nam', ['ngay phep', 'nghi phep']],
    ['tang ca', ['lam them']],
    ['yeu cau chi phi', ['de nghi chi']],
    ['yeu cau ho tro', ['ticket', 'phieu ho tro']],
    ['import excel', ['nhap excel', 'nhap tep']],
    ['export excel', ['xuat excel']],
    ['hoa don dien tu', ['hddt']],
    ['cuoc goi nho', ['cuoc goi lo', 'goi den lo', 'goi di lo']],
    ['chua phan cong', ['chua co nguoi thuc hien', 'chua giao']],
    ['chua co nguoi nhan', ['chua co nguoi thuc hien', 'chua giao']],
    ['chua giao', ['chua co nguoi thuc hien', 'khong co nguoi thuc hien']],
    ['khong co nguoi thuc hien', ['chua co nguoi thuc hien', 'chua giao']],
    ['bo trong', ['khong chon', 'chua co', 'de trong']],
    ['nguoi nhan viec', ['nguoi thuc hien']],
    ['tao viec', ['tao cong viec']],
];
const STOP_WORDS = new Set([
    'ai',
    'co',
    'duoc',
    'the',
    'nao',
    'la',
    'gi',
    'cua',
    'cho',
    'toi',
    'hoi',
    'khi',
    'thi',
    'hay',
    'khong',
    'va',
    'hoac',
    'nhung',
    'nhu',
    'cac',
    'mot',
    'trong',
    've',
    'de',
    'tai',
    'sao',
    'bi',
    'lam',
    'tu',
    'noi',
    'tra',
    'logic',
    'nguoi',
    'khac',
]);
export function normalizeVi(input) {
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
export function tokenizeVi(query) {
    let norm = normalizeVi(query);
    const extras = [];
    for (const [phrase, syns] of VI_SYNONYMS) {
        if (norm.includes(phrase)) {
            extras.push(...syns);
        }
    }
    if (extras.length > 0) {
        norm = `${norm} ${extras.join(' ')}`;
    }
    return Array.from(new Set(norm.split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t))));
}
const SCORE_FILLER_TOKENS = new Set([
    'getfly', 'crm', 'v6', 'cai', 'dat', 'cau', 'hinh', 'cach', 'huong', 'dan',
    'he', 'thong', 'phan', 'mem', 'tinh', 'toan', 'quy', 'trinh', 'xu', 'ly',
]);
export function scoreViMatch(rawQuery, tokens, primaryText, secondaryText = '') {
    const pNorm = normalizeVi(primaryText);
    const sNorm = normalizeVi(secondaryText);
    const qNorm = normalizeVi(rawQuery);
    const pWords = new Set(pNorm.split(' ')), sWords = new Set(sNorm.split(' '));
    const inPrimary = (term) => (' ' + pNorm + ' ').includes(' ' + term + ' ');
    const inSecondary = (term) => (' ' + sNorm + ' ').includes(' ' + term + ' ');
    let score = 0;
    if (qNorm.length >= 3) {
        if (pNorm === qNorm)
            score += 100;
        else if (inPrimary(qNorm))
            score += 85;
        else if (inSecondary(qNorm))
            score += 35;
    }
    let matched = 0;
    let specificMatched = 0;
    for (const tok of tokens) {
        const isGeneric = SCORE_FILLER_TOKENS.has(tok) || GENERIC_NON_DOMAIN_WORDS.has(tok);
        const pW = isGeneric ? 5 : 18;
        const sW = isGeneric ? 2 : 8;
        if (pWords.has(tok)) {
            score += pW;
            matched += 1;
            if (!isGeneric)
                specificMatched += 1;
        }
        else if (sWords.has(tok)) {
            score += sW;
            matched += 1;
            if (!isGeneric)
                specificMatched += 1;
        }
    }
    const allRaw = Array.from(meaningfulTokenSet(qNorm));
    const specificRaw = allRaw.filter((w) => !SCORE_FILLER_TOKENS.has(w));
    const raw = specificRaw.length > 0 ? specificRaw : allRaw;
    // Require at least one non-generic domain term when the query contains specific words.
    if (specificRaw.length > 0 && specificMatched === 0 && !inPrimary(qNorm))
        return 0;
    // Generic whole-word coverage, rather than substring matching one syllable
    // across unrelated Vietnamese terms such as documents, reports or insurance.
    const rawMatched = raw.filter((w) => pWords.has(w) || sWords.has(w)).length;
    if (raw.length >= 2 && rawMatched < Math.min(2, raw.length) && matched < 2)
        return 0;
    if (raw.length >= 3 && raw.length <= 5 && rawMatched < Math.ceil(raw.length * 0.55) && !inPrimary(qNorm) && !inSecondary(qNorm))
        return 0;
    let primaryPairs = 0, secondaryPairs = 0;
    for (let i = 0; i + 1 < raw.length; i++) {
        const phrase = raw[i] + ' ' + raw[i + 1];
        if (inPrimary(phrase))
            primaryPairs++;
        else if (inSecondary(phrase))
            secondaryPairs++;
    }
    score += Math.min(72, primaryPairs * 20) + Math.min(24, secondaryPairs * 7);
    if (tokens.length > 1 && matched >= Math.min(tokens.length, 3) && (specificRaw.length === 0 || specificMatched >= 1))
        score += 22;
    return score;
}
function normalizePermissionAction(value) {
    return normalizeVi(value)
        .replace(/\b(?:chinh sua|cap nhat)\b/g, 'sua')
        .replace(/\b(?:them moi|tao moi|lap moi|lap)\b/g, 'tao')
        .replace(/\b(?:phe duyet)\b/g, 'duyet')
        .replace(/\b(?:go bo)\b/g, 'xoa');
}
export const PERMISSION_DIRECT_MATCH_FLOOR = 300;
export function scorePermissionMatch(query, tokens, title, action, entity, summary) {
    const rawScore = scoreViMatch(query, tokens, title + ' ' + action + ' ' + entity, summary);
    // Monotonic compression preserves ranking rather than tying all long matches at a hard cap.
    // Exact action/object matches still retain their separate priority tier.
    const base = 220 * rawScore / (rawScore + 100);
    const focus = normalizePermissionAction(query)
        .replace(/^.*?\b(?:ai co quyen|ai duoc phep|ai duoc|can (?:duoc )?cap quyen|can quyen|quyen)\b\s*/, '')
        .replace(/^(?:he thong )?(?:nao )?(?:de |cho )?/, '')
        .replace(/\b(?:trong getfly(?: crm)?|tren getfly(?: crm)?|cua nguoi khac|thi sao|nhu the nao)\b\s*$/g, '')
        .trim();
    const actionNorm = normalizePermissionAction(action);
    const entityNorm = normalizeVi(entity);
    if (!focus || !actionNorm)
        return base;
    if (focus === actionNorm)
        return PERMISSION_DIRECT_MATCH_FLOOR + Math.min(100, base);
    const [verb, ...objectParts] = focus.split(' ');
    const object = objectParts.join(' ');
    // For generic orders, the sale and purchase variants directly answer the
    // question. Related warehouse slips or other created objects do not.
    if (verb && object === 'don hang' && /^(?:don hang ban|don hang mua)$/.test(entityNorm)
        && actionNorm === verb + ' ' + entityNorm)
        return PERMISSION_DIRECT_MATCH_FLOOR + Math.min(100, base);
    if (verb && object && entityNorm === object && actionNorm.startsWith(verb + ' '))
        return base + 90;
    return base;
}
const FOCUS_IGNORED_VI = new Set([
    'xin', 'giup', 'vui', 'long', 'noi', 'nhung', 'nhu', 'the', 'nao', 'dau',
]);
const KNOWLEDGE_WEIGHTS = {
    qa_bank: 28,
    playbook: 25,
    troubleshooting: 17,
    setting: 14,
    lifecycle: 14,
    creation_flow: 14,
};
function meaningfulTokenSet(input) {
    return new Set(input.split(' ').filter((word) => word.length >= 2 && !STOP_WORDS.has(word) && !FOCUS_IGNORED_VI.has(word)));
}
function rewriteFocusedQuery(normalized, type) {
    const common = normalized
        .replace(/\bdon ban\b/g, 'don hang ban')
        .replace(/\bdon mua\b/g, 'don hang mua')
        .replace(/\bphieu bao ho tro\b/g, 'phieu ho tro')
        .replace(/\btao viec\b/g, 'tao cong viec')
        .replace(/\bnguoi nhan viec\b/g, 'nguoi thuc hien cong viec')
        .replace(/\bcong viec khong co nguoi phu trach\b/g, 'cong viec khong co nguoi thuc hien')
        .replace(/\bcong viec chua co nguoi nhan\b/g, 'cong viec chua co nguoi thuc hien')
        .replace(/\bcong viec chua phan cong\b/g, 'cong viec chua co nguoi thuc hien')
        .replace(/\bkhong giao viec cho ai\b/g, 'tao cong viec khong co nguoi thuc hien')
        .replace(/\bkhong chon nhan vien\b/g, 'khong co nguoi thuc hien')
        .replace(/\bbo trong nguoi thuc hien cong viec\b/g, 'tao cong viec khong co nguoi thuc hien');
    switch (type) {
        case 'creation_flow':
            return common.replace(/\b(?:co the|tao tu|lap tu|nguon tao|duoc tao|khoi tao|nhung noi|noi nao|nhung dau|dau ra|lien ket)\b/g, ' ');
        case 'lifecycle':
            return common.replace(/\b(?:vong doi|trang thai|cac buoc|cac moc|trai qua|bi chan|gom may|bao gom)\b/g, ' ');
        case 'setting':
            return common.replace(/\b(?:cai dat|cau hinh|tac dung|hoat dong)\b/g, ' ');
        default:
            return common;
    }
}
const focusCache = new WeakMap();
const preparedScopeCache = new Map();
const FOCUS_AVG_DETAIL_LEN = 95;
function prepareFocus(record) {
    let prepared = focusCache.get(record);
    if (prepared)
        return prepared;
    const primary = normalizeVi(record.focus);
    const title = normalizeVi(record.title);
    const categoryNorm = record.category ? normalizeVi(record.category) : '';
    const detailNorm = normalizeVi(record.detail);
    const primaryWords = phraseWords(primary);
    const detailWords = phraseWords(detailNorm);
    const detailTf = new Map();
    for (const w of detailWords)
        detailTf.set(w, (detailTf.get(w) ?? 0) + 1);
    prepared = {
        primary,
        title,
        titleTokens: meaningfulTokenSet(title),
        categoryNorm,
        moduleMask: computeModuleBitmask(`${title} ${categoryNorm}`),
        primaryTokens: meaningfulTokenSet(primary),
        detailTokens: meaningfulTokenSet(detailNorm),
        detailTf,
        detailLen: detailWords.length,
        primaryPhrases: phrasePairs(primaryWords),
        detailPhrases: phrasePairs(detailWords),
    };
    focusCache.set(record, prepared);
    return prepared;
}
function prepareFocusQuery(query, type) {
    const rawNorm = normalizeVi(query);
    if (!rawNorm)
        return null;
    const full = expandBusinessAliases(rawNorm);
    const focus = rewriteFocusedQuery(full, type).replace(/\s+/g, ' ').trim();
    const wanted = meaningfulTokenSet(focus);
    const ix = getQaIndex();
    const totalDocs = ix.entries.length + 1;
    const maxIdf = 1 + Math.log(totalDocs);
    const wordIdfs = [];
    let totalIdf = 0;
    let oovCount = 0;
    for (const word of wanted) {
        const df = ix.postings.get(word)?.length ?? 0;
        if (df === 0)
            oovCount += 1;
        const idf = df > 0 ? 1 + Math.log(totalDocs / (df + 1)) : maxIdf;
        totalIdf += idf;
        wordIdfs.push({ word, idf });
    }
    const ctx = analyzeBusinessQuery(query);
    const ungrounded = ctx.route.primary === null && ctx.entities.length === 0;
    return {
        full,
        focus,
        wanted,
        wordIdfs,
        totalIdf: Math.max(1, totalIdf),
        oovCount,
        qPairs: phrasePairs(phraseWords(focus)),
        ungrounded,
    };
}
function focusScorePrepared(pq, record) {
    if (!pq)
        return 0;
    const { full, focus, wanted, wordIdfs, totalIdf, oovCount, qPairs, ungrounded } = pq;
    const prepared = prepareFocus(record);
    const { primary, title, titleTokens, primaryTokens, detailTokens, detailTf, detailLen, primaryPhrases, detailPhrases } = prepared;
    if (full.length >= 3 && full === title)
        return 205;
    if (full.length >= 4 && primary.includes(full))
        return 145;
    if (focus.length >= 3 && focus === title)
        return 194;
    if (wanted.size === 0)
        return 0;
    let primaryMatches = 0;
    let titleMatches = 0;
    let detailMatches = 0;
    let primaryIdf = 0;
    let titleIdf = 0;
    let detailBm25Idf = 0;
    const k1 = 1.2;
    const b = 0.75;
    const lenRatio = Math.max(0.4, detailLen / FOCUS_AVG_DETAIL_LEN);
    const bm25DenomBase = k1 * (1 - b + b * lenRatio);
    for (const { word, idf } of wordIdfs) {
        if (primaryTokens.has(word)) {
            primaryMatches += 1;
            primaryIdf += idf;
            if (titleTokens.has(word)) {
                titleMatches += 1;
                titleIdf += idf;
            }
        }
        else if (detailTokens.has(word)) {
            detailMatches += 1;
            const tf = detailTf.get(word) ?? 1;
            const bm25Factor = (tf * (k1 + 1)) / (tf + bm25DenomBase);
            detailBm25Idf += idf * Math.min(1.15, bm25Factor);
        }
    }
    let primaryPairMatches = 0;
    let detailPairMatches = 0;
    for (const pair of qPairs) {
        if (primaryPhrases.has(pair))
            primaryPairMatches += 1;
        else if (detailPhrases.has(pair))
            detailPairMatches += 1;
    }
    // Reject out-of-domain queries containing unknown words without phrase grounding.
    if (wanted.size >= 5 && oovCount / wanted.size > 0.25 && primaryPairMatches === 0)
        return 0;
    if (oovCount >= 2 && primaryPairMatches === 0)
        return 0;
    if (oovCount >= 1 && primaryPairMatches === 0 && detailPairMatches === 0)
        return 0;
    if (ungrounded && (oovCount >= 1 || (wanted.size >= 5 && primaryPairMatches === 0)))
        return 0;
    const matched = primaryMatches + detailMatches;
    const idfCoverage = (primaryIdf + detailBm25Idf * 0.75) / totalIdf;
    if (matched / wanted.size < 0.65 || (primaryMatches === 0 && wanted.size < 3))
        return 0;
    // Prevent long encyclopedic playbook tables from hijacking specific operational queries
    // when their title/heading barely matches the user's question.
    const isLongDoc = detailLen > 200;
    if (isLongDoc && primaryMatches === 0 && primaryPairMatches === 0)
        return 0;
    const longDocPenalty = isLongDoc && primaryMatches < Math.max(2, Math.ceil(wanted.size * 0.28)) && primaryPairMatches === 0
        ? 52
        : isLongDoc && primaryPairMatches === 0 && primaryMatches / wanted.size < 0.38
            ? 30
            : 0;
    const adjacency = focus.length >= 4 && primary.includes(focus) ? 44 : 0;
    const bodyOnlyPenalty = wanted.size >= 6 && primaryMatches < 2 ? 28 : 0;
    const detailLenDamper = detailLen > 160 ? Math.max(0.32, 160 / detailLen) : 1;
    const primaryScore = Math.min(72, primaryMatches * 12 + Math.round(24 * (primaryIdf / totalIdf)) + Math.round(12 * (titleIdf / totalIdf)) + (titleMatches >= 2 ? 4 : 0));
    const detailScore = Math.min(32, Math.round((detailMatches * 5 + 16 * (detailBm25Idf / totalIdf)) * detailLenDamper));
    const phraseBonus = Math.min(22, primaryPairMatches * 9) + Math.min(8, Math.round(detailPairMatches * 3 * detailLenDamper));
    const coverageBonus = Math.round(16 * Math.min(1, idfCoverage));
    return Math.max(0, adjacency + primaryScore + detailScore + phraseBonus + coverageBonus - bodyOnlyPenalty - longDocPenalty);
}
function focusScore(query, record) {
    return focusScorePrepared(prepareFocusQuery(query, record.type), record);
}
let preparedQa;
function phraseTriples(words) {
    const out = new Set();
    for (let i = 0; i + 2 < words.length; i++)
        out.add(words[i] + ' ' + words[i + 1] + ' ' + words[i + 2]);
    return out;
}
function qaField(text) {
    const normalized = rewriteFocusedQuery(normalizeVi(text)).trim();
    const words = meaningfulTokenSet(normalized);
    for (const word of normalized.split(' '))
        if (/^\d$/.test(word))
            words.add(word);
    const pWords = phraseWords(normalized);
    return { normalized, words, phrases: phrasePairs(pWords), trigrams: phraseTriples(pWords) };
}
function appendPosting(map, key, index) {
    if (!key)
        return;
    const list = map.get(key);
    if (list)
        list.push(index);
    else
        map.set(key, [index]);
}
function getQaIndex() {
    const source = getQuestionAnswers();
    if (preparedQa?.source === source)
        return preparedQa;
    const entries = [];
    const postings = new Map();
    const exact = new Map();
    const phraseDf = new Map();
    const tagDf = new Map();
    let totalAnswerWords = 0;
    // Reuse unchanged document features across generations. Rebuild postings
    // and global statistics because ordinals and document frequencies can change.
    const previous = new Map(preparedQa?.source.map((item, i) => [item.id, { item, entry: preparedQa.entries[i] }]));
    for (const item of source) {
        const old = previous.get(item.id);
        const reusable = old && JSON.stringify(old.item) === JSON.stringify(item) ? old.entry : undefined;
        const question = reusable?.question ?? qaField(item.questionVi);
        const aliases = reusable?.aliases ?? (item.alternativeQuestionsVi ?? []).map(qaField);
        const tags = reusable?.tags ?? qaField(item.tags.join(' '));
        const tagTerms = reusable?.tagTerms ?? [...new Set(item.tags.map(t => qaField(t).normalized).filter(t => t.split(' ').length >= 2))];
        for (const tag of tagTerms)
            tagDf.set(tag, (tagDf.get(tag) ?? 0) + 1);
        const category = reusable?.category ?? qaField(item.moduleNameVi + ' ' + item.questionType);
        const answer = reusable?.answer ?? qaField(item.answerVi);
        totalAnswerWords += answer.words.size;
        const entryIndex = entries.length;
        const documentPhrases = new Set([...question.phrases, ...aliases.flatMap(a => [...a.phrases]), ...answer.phrases]);
        for (const phrase of documentPhrases)
            phraseDf.set(phrase, (phraseDf.get(phrase) ?? 0) + 1);
        for (const q of new Set([question, ...aliases].map((f) => f.normalized)))
            appendPosting(exact, q, entryIndex);
        const words = new Set();
        for (const field of [question, ...aliases, tags, category, answer])
            for (const word of field.words)
                words.add(word);
        for (const word of words)
            appendPosting(postings, word, entryIndex);
        entries.push(reusable ?? {
            question,
            titleAndAliasNorm: `${question.normalized} ${aliases.map(a => a.normalized).join(' ')}`,
            aliases,
            aliasWords: new Set(aliases.flatMap(a => [...a.words])),
            aliasPhrases: new Set(aliases.flatMap(a => [...a.phrases])),
            aliasTrigrams: new Set(aliases.flatMap(a => [...a.trigrams])),
            anchorFlags: namedAnchorFlags(normalizeVi(item.questionVi)),
            moduleMask: computeModuleBitmask(`${question.normalized} ${normalizeVi(item.moduleNameVi)}`),
            tags,
            tagTerms,
            category,
            answer,
            hit: {
                type: 'qa_bank', referenceId: item.id, titleVi: item.questionVi, summaryVi: item.answerVi,
                categoryVi: 'Hỏi đáp • ' + item.moduleNameVi + ' • ' + item.questionType,
            },
        });
    }
    const avgAnswerWords = entries.length > 0 ? Math.max(12, totalAnswerWords / entries.length) : 35;
    preparedQa = { source, entries, postings, exact, phraseDf, tagDf, avgAnswerWords };
    return preparedQa;
}
/** Soft topic-intent anchoring for payroll calculation queries. A scenario may mention
 * P1/P2/P3, insurance and contracts together while asking about a different document.
 * Use named business objects/conditions from the title, not an ID, numerical example,
 * or a blanket HRM filter. Never change exact matches or create unsupported evidence. */
function payrollIntentScorer(query) {
    const advance = /\b(?:tam ung|hoan ung|ung luong|ngay ung|ty le ung)\b/;
    const compensation = /\b(?:luong|p1|p2|p3|hop dong lao dong)\b/;
    const setup = /\b(?:cau hinh|thiet lap|cai dat|ty le)\b/;
    const period = /\b(?:phu|hieu luc|het han|bat dau|tron thang|dau thang|cuoi thang|giua thang)\b/;
    const activeAdvance = advance.test(query) && compensation.test(query);
    const activeP3 = /\bp3\b/.test(query) && setup.test(query);
    const activeInsurance = /\bbao hiem\b/.test(query) && setup.test(query) && period.test(query);
    // A report edit is a different business object from the payroll calculator.
    // Softly prioritize named report questions, not every title mentioning rates.
    const report = /\bbao cao\b/;
    const activeHrReport = report.test(query) && /\b(?:bao hiem|cham cong|nhan su|bang luong|tien luong)\b/.test(query);
    // Compile query intent only once for every search, rather than repeatedly
    // matching unrelated titles in all modules. Equivalent ranking on V4 rules.
    if (!activeAdvance && !activeP3 && !activeInsurance && !activeHrReport)
        return () => 0;
    return title => {
        if (activeAdvance && advance.test(title))
            return 44;
        if (activeP3 && /\bp3\b/.test(title) && setup.test(title))
            return 32;
        if (activeHrReport && report.test(title))
            return 34;
        if (activeInsurance && /\bbao hiem\b/.test(title) && period.test(title))
            return 28;
        return 0;
    };
}
/** Business topics across HRM and KPI, using explicit query vocabulary only.
 * A named module is stronger than overlapping generic words ("log", "khách",
 * "hồ sơ"). This is soft evidence ranking, never a permission or rule inference.
 * Keep cross-module results available, prefer exact KPI version only if named. */
function businessTopicScorer(query) {
    const kpi = /\bkpi\b|\bchi tieu hieu suat\b/;
    const attendance = /\b(?:cham cong|chot cong|ca lam|ca cham cong|cong chuan|nhat ky cong|ngay cong)\b/;
    const profile = /\b(?:ho so nhan su|ho so nhan vien|nhan su|hrm)\b/;
    const profileField = /\b(?:ho so|chuc danh|quan ly|bao hiem|bhxh|ma so)\b/;
    const insuranceId = /\b(?:bhxh|bao hiem xa hoi)\b/;
    const manual = /\b(?:nhap tay|nhap cong|nhap thu cong|dieu chinh cong|chinh cong)\b/;
    const selfClose = /\b(?:tu chot|chot cong)\b/;
    const period = /\b(?:thang hien tai|thang truoc|ky hien tai|ky truoc|thang da qua)\b/;
    const namedVersion = query.match(/\bkpi (?:v\s*|phien ban\s*)?([23])\b/)?.[1];
    const activeKpi = kpi.test(query) && (!/\b(?:p3|bang luong|tinh luong)\b/.test(query) || !!namedVersion);
    const activeAttendance = attendance.test(query);
    const activeProfile = profile.test(query) && profileField.test(query);
    const activeInsuranceId = insuranceId.test(query) && /\b(?:so|ma|ho so|nhan su|nhan vien)\b/.test(query);
    if (!activeKpi && !activeAttendance && !activeProfile && !activeInsuranceId)
        return () => 0;
    const versionRe = namedVersion ? new RegExp('\\bkpi (?:v\\s*|phien ban\\s*)?' + namedVersion + '\\b') : null;
    return (title, category) => {
        let bonus = 0;
        if (activeKpi) {
            bonus += kpi.test(title) ? 22 : kpi.test(category) ? 10 : 0;
            if (versionRe && (versionRe.test(title) || versionRe.test(category)))
                bonus += 12;
        }
        if (activeAttendance) {
            bonus += attendance.test(title) ? 22 : attendance.test(category) ? 10 : 0;
            if (manual.test(query) && manual.test(title) && attendance.test(title + ' ' + category))
                bonus += 12;
            if (selfClose.test(query) && period.test(query) && selfClose.test(title))
                bonus += period.test(title) ? 17 : 8;
        }
        if (activeProfile)
            bonus += profile.test(title) && profileField.test(title) ? 22 : profile.test(category) ? 10 : 0;
        if (activeInsuranceId && insuranceId.test(title))
            bonus += 18;
        return Math.min(38, bonus);
    };
}
/** Operational intent disambiguation where generic words (đơn, tặng,
 * tỷ lệ, nguồn) cross business modules. Only add soft evidence weights
 * with explicit subject/action combinations, not isolated numeric values. */
function operationalTopicScorer(query) {
    const leave = /\b(?:phep nam|ngay phep|so phep|cong phep|tang phep|phep cu|phep moi|phep da dung|phep thang)\b/;
    const hr = /\b(?:nhan su|hrm|cham cong|luong)\b/;
    const timeRequest = /\b(?:don thuong|don tu|don nghi|don lam them|di muon|cham cong)\b/;
    const timeBoundary = /\b(?:gio|thoi gian|ngay) (?:bat dau|ket thuc)\b/;
    const payroll = /\b(?:bang luong|tinh luong|luong|tien luong)\b/;
    const holiday = /\b(?:ngay le|nghi le)\b/;
    const kpi = /\bkpi\b|\bchi tieu hieu suat\b/;
    const weight = /\b(?:trong so|diem dong gop|diem kpi|ty le hoan thanh)\b/;
    const recalc = /\b(?:tinh lai|cap nhat|lam moi)\b/;
    const permission = /\b(?:quyen|phan quyen|duoc phep|ai)\b/;
    const accounting = /\b(?:hach toan|but toan|so nhat ky|chung tu ke toan|ke toan)\b/;
    const transfer = /\bket chuyen\b/;
    const copy = /\b(?:tu dong|tu dien|lay|sao chep|copy|tu lay)\b/;
    const other = /\bnguon khac\b/;
    const activeLeave = leave.test(query);
    const activeTime = timeRequest.test(query) && timeBoundary.test(query) && !/\b(?:don hang|don ban|giao hang|van don)\b/.test(query);
    const activeHoliday = payroll.test(query) && holiday.test(query);
    const activeWeight = kpi.test(query) && weight.test(query);
    const activeKpiPermission = kpi.test(query) && recalc.test(query) && permission.test(query);
    const activeTransfer = transfer.test(query);
    const activeOther = other.test(query) && accounting.test(query);
    if (!activeLeave && !activeTime && !activeHoliday && !activeWeight && !activeKpiPermission && !activeTransfer && !activeOther)
        return () => 0;
    return (title, category, aliases) => {
        const titleOrAlias = (r) => r.test(title) || !!aliases?.some(a => r.test(a.normalized));
        let bonus = 0;
        if (activeLeave) {
            bonus += titleOrAlias(leave) ? 22 : hr.test(category) ? 8 : 0;
        }
        if (activeTime && titleOrAlias(timeRequest)) {
            bonus += 16;
            if (titleOrAlias(timeBoundary))
                bonus += 12;
        }
        if (activeHoliday && titleOrAlias(holiday) && payroll.test(title + ' ' + category))
            bonus += 20;
        if (activeWeight && kpi.test(title + ' ' + category) && titleOrAlias(weight))
            bonus += 22;
        if (activeKpiPermission && kpi.test(title + ' ' + category) && titleOrAlias(recalc) && permission.test(title + ' ' + category))
            bonus += 24;
        if (activeTransfer && titleOrAlias(transfer)) {
            bonus += 22;
            if (copy.test(query) && titleOrAlias(copy))
                bonus += 10;
        }
        if (activeOther && titleOrAlias(other) && accounting.test(title + ' ' + category))
            bonus += 25;
        return Math.min(34, bonus);
    };
}
const CHANNEL_HIT_RES = {
    export_excel: /\b(?:xuat excel|export excel|xuat file|file excel|xuat du lieu|xuat danh sach)\b/,
    import_excel: /\b(?:nhap excel|import excel|nhap tep|upload|tai len|hai trang tinh)\b/,
    pdf_print: /\b(?:mau in|in pdf|xuat pdf|bien tron|in phieu|in don)\b/,
    open_api: /\b(?:open api|api|rest api)\b/,
    mobile: /\b(?:mobile|app di dong|ung dung)\b/,
    autofly: /\bautofly\b/,
    report: /\b(?:bao cao|thong ke)\b/,
    dashboard: /\b(?:dashboard|bang dieu khien)\b/,
    webhook: /\bwebhook\b/,
    email_channel: /\b(?:email marketing|email tiep thi|chien dich email)\b/,
};
/**
 * Phase 4 — Direct Answer Alignment & Entity Disambiguation Scorer.
 * Evaluates how directly a candidate answers the user's actual entity, channel,
 * and question form (e.g. Yes/No execution vs indirect config/location question).
 */
function directAnswerScoreDelta(ctx, titleAndAliasNorm, categoryNorm, answerNorm, scoreEntity) {
    let delta = scoreEntity(`${titleAndAliasNorm} ${categoryNorm}`);
    // Channel facet alignment (e.g., Export Excel, Import Excel, AutoFly, PDF Print, Open API)
    for (const ch of ctx.channels) {
        const re = CHANNEL_HIT_RES[ch];
        if (re.test(titleAndAliasNorm) || re.test(categoryNorm)) {
            delta += ch === 'autofly' ? 26 : 34;
        }
        else if (re.test(answerNorm)) {
            delta += 14;
        }
        else if (ch === 'export_excel' || ch === 'import_excel' || ch === 'autofly' || ch === 'open_api' || ch === 'pdf_print') {
            delta -= 16;
        }
    }
    // Operation-Facet Alignment (Phase 6): distinguish create vs edit/clear vs filter vs report vs template vs self-claim
    // so asking about creating/editing an unassigned task or required field does not surface filter/template/report noise.
    const facets = ctx.operationFacets;
    const hitIsFilter = /\b(?:bo loc|loc danh sach|loc .* nguoi thuc hien)\b/.test(titleAndAliasNorm);
    const hitIsTemplate = /\b(?:mau quy trinh|tu mau|danh sach mau)\b/.test(titleAndAliasNorm);
    const hitIsReport = /\b(?:bao cao|bang khoi luong|cong so cac the|hoat dong nhan vien)\b/.test(titleAndAliasNorm);
    const hitIsSelfClaim = /\b(?:bam nhan viec|duoc phep bam nhan viec|lich su nhan viec|nhan viec vao dung luc)\b/.test(titleAndAliasNorm);
    const hitIsEditClear = /\b(?:chuyen ve chua giao|go nguoi thuc hien|xoa bo hoac bo trong|da co nguoi thuc hien)\b/.test(titleAndAliasNorm);
    const hitIsCreateField = /\b(?:khi tao moi|tao cong viec|tao moi|co the chon khong co nguoi|bat buoc chon|gia tri mac dinh|bo trong .* khi tao)\b/.test(titleAndAliasNorm);
    const hitIsAutoConsequence = /\b(?:kich hoat nhung he qua|he qua nao)\b/.test(titleAndAliasNorm);
    if (facets.includes('edit_clear')) {
        if (hitIsEditClear)
            delta += 30;
        else if (hitIsFilter || hitIsTemplate || hitIsReport)
            delta -= 22;
    }
    else if (facets.includes('create') || (facets.includes('field_constraint') && !facets.includes('filter_search') && !facets.includes('report_kpi') && !facets.includes('self_claim') && !facets.includes('template'))) {
        if (hitIsCreateField)
            delta += 24;
        if (hitIsFilter && !facets.includes('filter_search'))
            delta -= 24;
        if (hitIsTemplate && !facets.includes('template'))
            delta -= 22;
        if (hitIsReport && !facets.includes('report_kpi'))
            delta -= 20;
        if (hitIsSelfClaim && !facets.includes('self_claim'))
            delta -= 16;
        if (hitIsAutoConsequence && !ctx.intents.includes('automation'))
            delta -= 22;
    }
    if (facets.includes('report_kpi') && hitIsReport)
        delta += 22;
    if (facets.includes('filter_search') && hitIsFilter)
        delta += 22;
    if (facets.includes('template') && hitIsTemplate)
        delta += 22;
    if (facets.includes('self_claim') && hitIsSelfClaim)
        delta += 22;
    // Question-form directness: Yes/No behavior/capability questions prefer direct
    // Yes/No/rule-answering entries over "ở đâu" / "bắt đầu ở bước nào" / "lọc thế nào".
    if (ctx.questionForm === 'yes_no') {
        const asksLocationOrStep = /\b(?:o dau|bat dau o buoc nao|man nao|cau hinh o dau|loc .* nhu the nao)\b/.test(titleAndAliasNorm);
        const answersDirectly = /^(?:co\b|khong\b|co the\b|khong duoc\b|khong mac nhien\b|co tru\b|dung\b)/.test(answerNorm);
        if (asksLocationOrStep)
            delta -= 16;
        else if (answersDirectly)
            delta += 10;
    }
    return Math.max(-80, Math.min(76, delta));
}
function searchQaIndex(query, refine = false) {
    const ix = getQaIndex();
    const rawQ = qaField(query);
    if (!rawQ.normalized)
        return [];
    const exact = ix.exact.get(rawQ.normalized);
    if (exact?.length)
        return exact.map((i) => {
            const e = ix.entries[i];
            return { ...e.hit, score: e.question.normalized === rawQ.normalized ? 1000 : 950 };
        });
    // Expand standard EN->VI CRM aliases on the query side only so bilingual/English
    // queries seamlessly retrieve verified Vietnamese Q&As without altering exact matches.
    const aliasExpanded = expandBusinessAliases(normalizeVi(query));
    let q = aliasExpanded !== normalizeVi(query) ? qaField(aliasExpanded) : rawQ;
    // Multiple pricing policies + an explicit choice is a priority question, not
    // a product quantity or a request to read a single price. Only reinterpret
    // after exact editorial matches, and never turn a numerical example about
    // products/gifts/percentages into a policy-priority query.
    const severalPrices = /\b(?:hai|2|nhieu) (?:chinh sach gia|bang gia)\b/.test(q.normalized);
    const asksChoice = /\b(?:(?:lay|chon|dung|ap dung) (?:cai|gia|bang|bang gia|chinh sach)(?: gia)? nao|uu tien)\b/.test(q.normalized);
    // For the bare symptom, retrieve how prices are selected, not an invented
    // cause. A query naming a more specific circumstance retains that evidence.
    const bareWrongPrice = /^(?:(?:tai sao|vi sao|sao) )?(?:lai )?(?:ap|ap dung) (?:nham|sai) (?:chinh sach )?gia$/.test(q.normalized);
    if ((severalPrices && asksChoice) || bareWrongPrice) {
        q = qaField('thứ tự ưu tiên chính sách giá');
    }
    // Lead assignment percentages are not revenue-share statistics. Require
    // both an explicit refusal to receive new leads and a percentage context.
    const refusesLead = /\b(?:tat|bo|khong) (?:nhan|tiep nhan) (?:co hoi|lead)\b/.test(q.normalized);
    const percentage = /\b(?:ty le|phan tram|phan bo|chia)\b/.test(q.normalized);
    if (refusesLead && percentage)
        q = qaField('Tắt nhận cơ hội của một nhân viên nhưng để tỷ lệ chia 10% được không?');
    // Distinguish a generic points refund from a specific net-balance example.
    const removesPointPayment = /\b(?:xoa|huy)\b/.test(q.normalized) && /\b(?:tra bang diem|thanh toan bang diem|thanh toan diem|khoan tra diem)\b/.test(q.normalized);
    if (removesPointPayment && /\b(?:hoan|tra lai|cong lai|diem da dung)\b/.test(q.normalized) && !/\b(?:thuong|thieu|du|rong|\d+)\b/.test(q.normalized)) {
        q = qaField('Xóa khoản trả bằng điểm có trả lại số điểm đã dùng không?');
    }
    if (!q.words.size)
        return [];
    const candidates = new Set();
    let allWeight = 0;
    const oovWords = [...q.words].filter(w => !ix.postings.has(w));
    const usableWords = q.words.size >= 6 ? [...q.words].filter(w => ix.postings.has(w)) : [...q.words];
    if (!usableWords.length || (q.words.size >= 6 && usableWords.length / q.words.size < 0.70))
        return [];
    const maxIdf = 1 + Math.log(ix.entries.length + 1);
    const weights = usableWords.map((word) => {
        const rows = ix.postings.get(word) ?? [];
        for (const i of rows)
            candidates.add(i);
        const weight = 1 + Math.log((ix.entries.length + 1) / (rows.length + 1));
        allWeight += weight;
        return { word, weight };
    });
    const effectiveAllWeight = allWeight + oovWords.length * maxIdf;
    // Document frequency of whole Vietnamese word sequences distinguishes important
    // concepts from generic individual syllables. Do not assign high score to an OOV phrase.
    const phraseWeights = [...q.phrases].flatMap(p => {
        const df = ix.phraseDf.get(p) ?? 0;
        return df > 0 ? [{ p, weight: 1 + Math.log((ix.entries.length + 1) / (df + 1)), df }] : [];
    });
    const phraseTotal = phraseWeights.reduce((sum, x) => sum + x.weight, 0) || 1;
    // Detect full, corpus-authored topic phrases. Unlike answer-body matches, a
    // tag independently establishes the subject of an editorial question.
    const matchedTags = new Map();
    const rawWords = q.normalized.split(' ');
    for (let i = 0; refine && i < rawWords.length; i++)
        for (let j = i + 2; j <= Math.min(rawWords.length, i + 6); j++) {
            const term = rawWords.slice(i, j).join(' '), df = ix.tagDf.get(term) ?? 0;
            if (df > 0 && df < ix.entries.length * 0.20)
                matchedTags.set(term, 1 + Math.log((ix.entries.length + 1) / (df + 1)));
        }
    const maxTag = Math.max(1, ...matchedTags.values());
    // For a close tie with a manual's broad headings, a question-shaped request
    // prefers an editorial Q&A that passed the same evidence thresholds below.
    const questionBonus = /[?？]/.test(query) || /\b(?:tai sao|vi sao|the nao|duoc khong)\b/.test(q.normalized) ? 6 : 0;
    const result = [];
    const related = [];
    const queryAnchors = namedAnchorFlags(normalizeVi(query));
    const bizCtx = analyzeBusinessQuery(query);
    const scoreEntity = prepareEntityDisambiguationScorer(bizCtx.query.expandedForSearch, bizCtx.intents.includes('comparison'));
    const route = bizCtx.route;
    const ungroundedQuery = route.primary === null && bizCtx.entities.length === 0;
    const rareDfCutoff = ix.entries.length * 0.025;
    const unmatchedSpecificityPenalty = (entry) => {
        if (q.words.size < 4)
            return 0;
        let unmatchedRare = 0;
        let matchedRare = 0;
        for (const w of entry.question.words) {
            const df = ix.postings.get(w)?.length ?? 0;
            const isRare = (df > 0 && df < rareDfCutoff) || /^\d+$/.test(w);
            if (!isRare)
                continue;
            if (q.words.has(w))
                matchedRare += 1;
            else
                unmatchedRare += 1;
        }
        if (unmatchedRare < 2 || unmatchedRare <= matchedRare)
            return 0;
        return Math.min(24, (unmatchedRare - 1) * 8);
    };
    const payrollScorer = payrollIntentScorer(q.normalized);
    const businessScorer = businessTopicScorer(q.normalized);
    const namedTopicScorer = softNamedTopicScorer(q.normalized);
    const operationalScorer = operationalTopicScorer(q.normalized);
    const payrollIntent = (entry) => payrollScorer(entry.question.normalized) + businessScorer(entry.question.normalized, entry.category.normalized) + namedTopicScorer(entry.question.normalized, entry.aliases) + operationalScorer(entry.question.normalized, entry.category.normalized, entry.aliases);
    const candidateDirectDelta = (e) => directAnswerScoreDelta(bizCtx, e.titleAndAliasNorm, e.category.normalized, e.answer.normalized.slice(0, 500), scoreEntity);
    for (const index of candidates) {
        const e = ix.entries[index];
        // Mild BM25 length normalization on answer body so concise focused answers
        // beat sprawling multi-topic paragraphs on body-only word overlaps.
        const answerLenNorm = 1 / (0.65 + 0.35 * Math.min(3, e.answer.words.size / ix.avgAnswerWords));
        const answerSlotWeight = 0.45 * answerLenNorm;
        let found = 0, covered = 0, fieldWeight = 0;
        for (const { word, weight } of weights) {
            const value = e.question.words.has(word) ? 1 : e.aliasWords.has(word) ? 0.94
                : e.tags.words.has(word) ? 0.70 : e.answer.words.has(word) ? answerSlotWeight
                    : e.category.words.has(word) ? 0.22 : 0;
            if (value) {
                found++;
                covered += weight;
                fieldWeight += weight * value;
            }
        }
        const tagFit = Math.max(0, ...e.tagTerms.map(t => matchedTags.get(t) ?? 0)) / maxTag;
        const titleOrAliasPhrase = phraseWeights.some(t => t.df < ix.entries.length * 0.08 && (e.question.phrases.has(t.p) || e.aliasPhrases.has(t.p)));
        const primaryPhrase = phraseWeights.reduce((sum, t) => sum + t.weight * (e.question.phrases.has(t.p) ? 1 : e.aliasPhrases.has(t.p) ? 0.94 : e.answer.phrases.has(t.p) ? (refine ? 0.40 : 0.70) : 0), 0);
        const phraseEvidence = primaryPhrase / phraseTotal;
        const rarePhrase = phraseWeights.some(t => t.df < ix.entries.length * 0.08 && (e.question.phrases.has(t.p) || e.aliasPhrases.has(t.p) || e.answer.phrases.has(t.p)));
        const trigramMatches = [...q.trigrams].filter(tg => e.question.trigrams.has(tg) || e.aliasTrigrams.has(tg)).length;
        const trigramBonus = Math.min(18, trigramMatches * 9);
        const strongCoverage = found / weights.length >= 0.65 && covered / allWeight >= 0.60;
        // Long incidents often contain two different business conditions. Offer lower-confidence
        // evidence on one condition only when there are multiple distinctive question/tag terms.
        // Guard against out-of-domain queries whose unknown terms were stripped before scoring.
        if (strongCoverage && ungroundedQuery && (oovWords.length >= 2 || (oovWords.length >= 1 && !titleOrAliasPhrase)))
            continue;
        if (!strongCoverage) {
            if (q.words.size < 6 || found < 3 || covered / allWeight < 0.27)
                continue;
            // When a query matches ZERO CRM modules and ZERO CRM entities, refuse loose relatedOnly
            // fallback on OOV words or weak syllable collisions to prevent out-of-domain hallucination.
            if (ungroundedQuery) {
                if (oovWords.length >= 1)
                    continue;
                if (covered / allWeight < 0.45 || !titleOrAliasPhrase)
                    continue;
            }
            if (oovWords.length >= 2) {
                // When a query contains multiple out-of-vocabulary terms (typical of off-domain
                // questions), require strong effective coverage AND an explicit rare CRM phrase
                // grounded in the question/aliases.
                if (covered / effectiveAllWeight < 0.36 || !titleOrAliasPhrase)
                    continue;
            }
            else if (oovWords.length === 1 && covered / effectiveAllWeight < 0.26) {
                continue;
            }
            const primary = weights.filter(({ word }) => !/^\d$/.test(word) && (e.question.words.has(word) || e.aliasWords.has(word)));
            const distinct = primary.filter(({ word }) => (ix.postings.get(word)?.length ?? 0) < ix.entries.length * 0.32);
            const rareDistinct = primary.filter(({ word }) => (ix.postings.get(word)?.length ?? 0) < ix.entries.length * 0.10);
            if (primary.length < 2 || (distinct.length < 2 && (primary.length < 3 || distinct.length < 1)))
                continue;
            // Require genuine phrase, tag, or multiple rare-term grounding so random single-syllable
            // Vietnamese collisions never fabricate CRM answers for unrelated domains.
            if (primaryPhrase === 0 && tagFit === 0 && rareDistinct.length < 2)
                continue;
            const rareWeight = distinct.reduce((sum, t) => sum + t.weight, 0);
            const baseRelatedScore = Math.round(24 + 50 * covered / allWeight + 35 * fieldWeight / allWeight + 40 * rareWeight / allWeight + (rarePhrase ? 18 * phraseEvidence : 0) + 20 * tagFit + trigramBonus + payrollIntent(e));
            if (baseRelatedScore < 68)
                continue;
            if (ungroundedQuery && baseRelatedScore < 105)
                continue;
            if (oovWords.length >= 1 && baseRelatedScore < 82 && !titleOrAliasPhrase)
                continue;
            if (baseRelatedScore < 74 && primaryPhrase === 0 && tagFit === 0)
                continue;
            const directDelta = candidateDirectDelta(e);
            if (directDelta <= -35)
                continue;
            const routeScore = route.scoreHitByMask(e.moduleMask);
            const extraSpecPenalty = unmatchedSpecificityPenalty(e);
            const relatedScore = Math.max(1, baseRelatedScore + routeScore + Math.round(directDelta * 0.7) - extraSpecPenalty - specificityPenalty(queryAnchors, e.anchorFlags));
            related.push({ ...e.hit, relatedOnly: true, score: relatedScore });
            continue;
        }
        let close = 0, phrase = 0;
        for (const f of [e.question, ...e.aliases]) {
            if (!f.words.size)
                continue;
            const matched = weights.reduce((sum, t) => sum + (f.words.has(t.word) ? t.weight : 0), 0);
            const precision = weights.filter((t) => f.words.has(t.word)).length / f.words.size;
            close = Math.max(close, (matched / allWeight) * (0.7 + 0.3 * precision));
            if (q.normalized.length >= 6 && (' ' + f.normalized + ' ').includes(' ' + q.normalized + ' '))
                phrase = 34;
            else if (q.words.size <= 6) {
                const parts = [...q.words];
                let pairs = 0;
                for (let i = 0; i + 1 < parts.length; i++)
                    if ((' ' + f.normalized + ' ').includes(' ' + parts[i] + ' ' + parts[i + 1] + ' '))
                        pairs++;
                phrase = Math.max(phrase, Math.min(28, pairs * 12));
            }
        }
        if (fieldWeight / allWeight < 0.44 || (q.words.size < 3 && close === 0))
            continue;
        const routeScore = route.scoreHitByMask(e.moduleMask);
        const directDelta = candidateDirectDelta(e);
        const extraSpecPenalty = unmatchedSpecificityPenalty(e);
        // Domain acronym precision boost (e.g., P1/P2/P3, OT, 2FA, POS, KPI, SLA, C3S, DMS)
        let acronymDelta = 0;
        for (const acr of ['p1', 'p2', 'p3', 'ot', '2fa', 'pos', 'kpi', 'sla', 'c3s', 'dms']) {
            if (q.words.has(acr)) {
                if (e.question.words.has(acr) || e.aliasWords.has(acr))
                    acronymDelta += 22;
                else if (!e.answer.words.has(acr))
                    acronymDelta -= 14;
            }
        }
        const score = Math.round(60 * covered / allWeight + 58 * fieldWeight / allWeight + 64 * close + phrase + (refine ? 32 : 22) * phraseEvidence + 24 * tagFit + trigramBonus);
        const finalQaScore = score + KNOWLEDGE_WEIGHTS.qa_bank + questionBonus + routeScore + directDelta + acronymDelta - specificityPenalty(queryAnchors, e.anchorFlags) - extraSpecPenalty + payrollIntent(e);
        if (finalQaScore <= 20)
            continue;
        result.push({ ...e.hit, score: Math.max(1, finalQaScore) });
    }
    return [...result, ...related.sort((a, b) => b.score - a.score || a.referenceId.localeCompare(b.referenceId)).slice(0, 20)];
}
function listLabel(label, values) {
    return values.length ? label + ': ' + values.join('; ') + '.' : '';
}
const summaryLines = (...items) => items.filter(Boolean).join('\n');
function knowledgeRecords(scope) {
    switch (scope) {
        case 'troubleshooting': {
            const source = getTroubleshooting();
            const cached = preparedScopeCache.get(scope);
            if (cached?.source === source)
                return cached.records;
            const records = source.map((item) => ({
                id: item.id, type: scope, title: item.errorMessageVi,
                category: 'Xử lý lỗi • ' + item.moduleNameVi,
                focus: item.errorMessageVi + ' ' + item.moduleNameVi,
                module: item.moduleNameVi,
                // A generated record that only restates the constraint is distinct
                // from advice tied to a verified, concrete business operation.
                ranksAfterSpecificAdvice: normalizeVi(item.causeVi).startsWith('dieu kien ma he thong kiem tra khong dat '),
                detail: item.causeVi + ' ' + item.howToResolveVi,
                answer: summaryLines('Nguyên nhân: ' + item.causeVi, 'Cách xử lý: ' + item.howToResolveVi),
            }));
            preparedScopeCache.set(scope, { source, records });
            return records;
        }
        case 'setting': {
            const source = getSystemSettings();
            const cached = preparedScopeCache.get(scope);
            if (cached?.source === source)
                return cached.records;
            const records = source.map((item) => ({
                id: item.id, type: scope, title: item.settingNameVi,
                category: 'Cài đặt • ' + item.moduleNameVi,
                focus: item.settingNameVi + ' ' + item.moduleNameVi,
                detail: [item.whereToConfigVi, item.effectWhenEnabledVi, item.effectWhenDisabledVi, ...item.relatedFeaturesVi].join(' '),
                answer: summaryLines(item.whereToConfigVi && 'Nơi cài đặt: ' + item.whereToConfigVi, item.effectWhenEnabledVi && 'Khi bật hoặc áp dụng: ' + item.effectWhenEnabledVi, item.effectWhenDisabledVi && 'Khi tắt hoặc không áp dụng: ' + item.effectWhenDisabledVi, listLabel('Tính năng liên quan', item.relatedFeaturesVi)),
            }));
            preparedScopeCache.set(scope, { source, records });
            return records;
        }
        case 'lifecycle': {
            const source = getLifecycles();
            const cached = preparedScopeCache.get(scope);
            if (cached?.source === source)
                return cached.records;
            const records = source.map((item) => ({
                id: item.id, type: scope, title: item.entityNameVi,
                category: 'Vòng đời • ' + item.moduleNameVi,
                focus: item.entityNameVi + ' ' + item.moduleNameVi + ' ' + item.statesVi.join(' '),
                detail: [...item.transitionsVi, ...item.blockedWhenVi].join(' '),
                answer: summaryLines(listLabel('Trạng thái đã ghi nhận', item.statesVi), listLabel('Thao tác và chuyển trạng thái', item.transitionsVi), listLabel('Trường hợp bị chặn', item.blockedWhenVi)),
            }));
            preparedScopeCache.set(scope, { source, records });
            return records;
        }
        case 'creation_flow': {
            const source = getCreationFlows();
            const cached = preparedScopeCache.get(scope);
            if (cached?.source === source)
                return cached.records;
            const records = source.map((item) => ({
                id: item.id, type: scope, title: item.entityNameVi,
                category: 'Luồng liên kết • ' + item.moduleNameVi,
                focus: item.entityNameVi + ' ' + item.moduleNameVi,
                detail: [...item.sourcesVi, ...item.createsVi].join(' '),
                answer: summaryLines(listLabel('Có thể tạo từ', item.sourcesVi), listLabel('Đối tượng có thể tạo hoặc liên kết', item.createsVi)),
            }));
            preparedScopeCache.set(scope, { source, records });
            return records;
        }
        case 'qa_bank': return []; // Queried by the prepared field index.
        case 'playbook': {
            const source = getPlaybookSections();
            const cached = preparedScopeCache.get(scope);
            if (cached?.source === source)
                return cached.records;
            const records = source.map((item) => ({
                id: item.id, type: scope, title: item.headingVi + ' — ' + item.playbookTitleVi,
                category: 'Cẩm nang • ' + item.playbookTitleVi,
                focus: item.headingVi + ' ' + item.playbookTitleVi,
                detail: item.contentVi,
                answer: item.contentVi,
            }));
            preparedScopeCache.set(scope, { source, records });
            return records;
        }
    }
}
const KNOWLEDGE_SCOPES = [
    'qa_bank', 'playbook', 'troubleshooting', 'setting', 'lifecycle', 'creation_flow',
];
export function isKiotVietTopic(input) {
    return /(?:^| )kiotviet(?: |$)/.test(normalizeVi(input));
}
function matchesKiotVietHit(hit) {
    return isKiotVietTopic(hit.titleVi + ' ' + hit.categoryVi);
}
// Only rewrite the named integration, not arbitrary Vietnamese text. Preserve
// exact editorial aliases and narrow version questions before overview routing.
const GOOGLE_SHEET_TOPIC = /\b(?:google\s+(?:sheets?|spreadsheets?)|gg\s+sheets?|bang tinh google)\b/;
export function isGoogleSheetTopic(input) {
    return GOOGLE_SHEET_TOPIC.test(normalizeVi(input));
}
function googleSheetQuery(input) {
    return normalizeVi(input).replace(GOOGLE_SHEET_TOPIC, 'google sheet');
}
// Resolve a few narrowly verified intent families, after exact question/alias
// matching. These are existing editorial questions, not inferred answers.
function googleSheetIntentQuery(input) {
    const q = googleSheetQuery(input);
    if (/\b(?:moi|tung|cac|hai) tab\b/.test(q) && /\b(?:map|anh xa|ghep cot)\b/.test(q) && /\b(?:rieng|chung|cung)\b/.test(q) && !/\b(?:v1|ban cu|sau khi|da xep|doi|sua|ke thua|sao chep|tab moi)\b/.test(q))
        return 'Các tab Google Sheets v2 có bắt buộc dùng cùng tên cột và chung ánh xạ không?';
    if (/\b(?:mat|thieu|khong co|chua co|khong duoc cap) (?:quyen|quyen doc)\b/.test(q) && /\b(?:file|tep|bang tinh)\b/.test(q) && !/\b(?:tab|v1|ban cu|apps script)\b/.test(q))
        return 'Tại sao file Google Sheets không hiện trong danh sách của tích hợp v2?';
    if (/\bv2\b/.test(q) && /\b(?:don hang|san pham|ton kho|co hoi)\b/.test(q) && /\b(?:nhap|dong bo|tao|lay|co)\b/.test(q))
        return 'Google Sheets v2 có nhập đơn hàng, sản phẩm hay tự tạo cơ hội bán hàng không?';
    if (/\btrung\b/.test(q) && /\bkhach\b/.test(q) && /\btao\b/.test(q) && !/\b(?:v1|ban cu|co hoi|dat lai)\b/.test(q))
        return 'Trùng một email hoặc số điện thoại trên Google Sheets v2 có được tạo khách mới không?';
    if (/\b(?:dong|hang) trong\b/.test(q) && !/\bcot\b/.test(q) && !/\b(?:ten|sdt|so dien thoai|email|nhan dien)\b/.test(q))
        return 'Số dòng bỏ qua trên màn Đồng bộ ngay có tính hết khách trùng sau khi xử lý không?';
    if (/\b(?:dong|hang)\b/.test(q) && /\b(?:sua|chinh sua|cap nhat)\b/.test(q) && !/\b(?:anh xa|dat lai|cau hinh|cot|tieu de)\b/.test(q))
        return 'Sửa thông tin trên dòng đã từng đồng bộ Google Sheets có sửa hồ sơ Getfly ngay không?';
    return undefined;
}
function isGoogleSheetOverview(input) {
    if (!isGoogleSheetTopic(input) || isKiotVietTopic(input))
        return false;
    const rest = normalizeVi(input).replace(GOOGLE_SHEET_TOPIC, ' ').replace(/\bv(?:1|2)\b/g, ' ');
    const allowed = new Set(['cach', 'tich', 'hop', 'ket', 'noi', 'cai', 'dat', 'huong', 'dan', 'tong', 'quan', 'bat', 'dau', 'su', 'dung', 'lam', 'the', 'nao', 'nhu', 'gi', 'la', 'vao', 'getfly', 'crm', 'dong', 'bo', 'khach', 'hang', 'tu', 'lay', 'du', 'lieu', 'ho', 'tro', 'chi', 'toi', 'minh', 'xin', 'cho', 'biet', 'thiet', 'lap', 'quy', 'trinh', 'cac', 'buoc', 'co', 'ban', 'muon', 'can', 'de', 'va', 'trien', 'khai', 've', 'phan', 'mem', 'tren', 'nhe', 'a', 'voi', 'ra', 'sao', 'hay', 'gioi', 'thieu', 'nhap', 'bang', 'tinh']);
    return rest.trim().split(/\s+/).filter(Boolean).every(word => allowed.has(word));
}
function googleSheetOverviewHit(query) {
    if (!isGoogleSheetOverview(query))
        return undefined;
    const doc = getDiscoverableDocs().find(d => d.id === 'cam-nang-huong-dan-tich-hop-google-sheets');
    if (!doc)
        return undefined;
    const content = getDocContent(doc.id)?.content;
    if (!content)
        return undefined;
    const summary = content.replace(/^# [^\n]+\n+/, '').trim();
    return { type: 'playbook', titleVi: doc.titleVi, categoryVi: 'Cẩm nang • Tích hợp Google Sheets',
        referenceId: doc.id, summaryVi: summary + '\n\nXem cẩm nang đầy đủ bằng read_doc: ' + doc.id, score: 800 };
}
export function isKiotVietSalonTopic(input) {
    const normalized = normalizeVi(input);
    return /\bkiotvietsalon\b/.test(normalized) || (isKiotVietTopic(input) && /\bsalon\b/.test(normalized));
}
function isKiotVietComparison(input) {
    const q = normalizeVi(input);
    return isKiotVietSalonTopic(input) && /\b(?:ban le|ban thuong|kiotviet thuong)\b/.test(q)
        && /\b(?:so sanh|khac|phan biet|doi chieu|vs|versus|va|voi)\b/.test(q);
}
export function matchesKiotVietScope(query, label) {
    if (isKiotVietComparison(query))
        return isKiotVietTopic(label) || isKiotVietSalonTopic(label);
    if (isKiotVietSalonTopic(query))
        return isKiotVietSalonTopic(label);
    if (isKiotVietTopic(query))
        return isKiotVietTopic(label) && !isKiotVietSalonTopic(label);
    return true;
}
function salonOverviewHit(query) {
    if (!isKiotVietSalonTopic(query) || isGoogleSheetTopic(query))
        return undefined;
    const remaining = normalizeVi(query).replace(/\bkiotvietsalon\b|\bkiotviet\b|\bsalon\b/g, ' ');
    const words = new Set(['cach', 'tich', 'hop', 'ket', 'noi', 'cai', 'dat', 'huong', 'dan', 'tong', 'quan', 'bat', 'dau', 'su', 'dung', 'lam', 'the', 'nao', 'nhu', 'gi', 'la', 'vao', 'getfly', 'crm', 'dong', 'bo', 'khach', 'hang', 'tu', 'lay', 'du', 'lieu', 'chi', 'toi', 'minh', 'xin', 'cho', 'biet', 'thiet', 'lap', 'quy', 'trinh', 'cac', 'buoc', 'co', 'ban', 'muon', 'can', 'de', 'va', 'tren', 'voi', 'ra', 'sao', 'gioi', 'thieu', 'don']);
    if (!remaining.trim().split(/\s+/).filter(Boolean).every(word => words.has(word)))
        return undefined;
    const doc = getDiscoverableDocs().find(d => d.id === 'cam-nang-huong-dan-kiotviet-salon');
    const content = doc && getDocContent(doc.id)?.content;
    if (!doc || !content)
        return undefined;
    return { type: 'playbook', titleVi: doc.titleVi, categoryVi: 'Cẩm nang • KiotViet Salon',
        referenceId: doc.id, summaryVi: content.replace(/^# [^\n]+\n+/, '').trim(), score: 800 };
}
// Broad requests for a verified named feature should return the curated
// setup/verification guide, not a single report formula or an unrelated vendor.
// Narrow questions and existing exact editorial aliases still win.
const NAMED_OVERVIEWS = [
    { pattern: /\bmisa(?: amis(?: ke toan)?)?\b/, doc: 'huong-dan-misa-safebooks-hilo', section: /\bmisa\b/ },
    { pattern: /\bsafebooks\b/, doc: 'huong-dan-misa-safebooks-hilo', section: /\bsafebooks\b/ },
    { pattern: /\bhilo\b/, doc: 'huong-dan-misa-safebooks-hilo', section: /\bhilo\b/ },
    { pattern: /\bsubiz\b/, doc: 'huong-dan-subiz-insider-bluesea', section: /^subiz\b/ },
    { pattern: /\binsider\b/, doc: 'huong-dan-subiz-insider-bluesea', section: /^insider\b/ },
    { pattern: /\bbluesea\b/, doc: 'huong-dan-subiz-insider-bluesea', section: /^bluesea\b/ },
    { pattern: /\bvn\s?post(?: v2)?\b/, doc: 'huong-dan-doi-soat-van-chuyen-theo-hang', section: /\bvnpost\b/ },
    { pattern: /\bems\b/, doc: 'huong-dan-doi-soat-van-chuyen-theo-hang', section: /^ems\b/ },
    { pattern: /\bnhat tin\b/, doc: 'huong-dan-doi-soat-van-chuyen-theo-hang', section: /^nhat tin\b/ },
    { pattern: /\baha\s?move\b/, doc: 'huong-dan-doi-soat-van-chuyen-theo-hang', section: /^ahamove\b/ },
    { pattern: /\bspx(?: express)?\b/, doc: 'huong-dan-doi-soat-van-chuyen-theo-hang', section: /^spx\b/ },
    { pattern: /\bladi\s?page\b/, doc: 'huong-dan-cnv-hana-fchat-ladipage' },
    { pattern: /\bcnv loyalty\b/, doc: 'huong-dan-cnv-hana-fchat-ladipage' },
    { pattern: /\bhana ai\b/, doc: 'huong-dan-cnv-hana-fchat-ladipage' },
    { pattern: /\bfchat\b/, doc: 'huong-dan-cnv-hana-fchat-ladipage' },
    { pattern: /\b(?:lich di tuyen|dms)\b/, doc: 'huong-dan-thiet-lap-lich-di-tuyen' },
    { pattern: /\b(?:email marketing|email tiep thi|mailgun|smtp|sendgrid|amazon ses)\b/, doc: 'huong-dan-tich-hop-email-marketing' },
    { pattern: /\b(?:sms marketing|sms tiep thi|sms|esms|vietguys|cmc(?: v3)?|fpt(?: v2)?|mobifone(?: v3)?)\b/, doc: 'huong-dan-tich-hop-sms-marketing' },
    { pattern: /\b(?:cloudfone|mitek|mipbx|stringee|oncall cx|omicall)\b/, doc: 'huong-dan-tong-dai-theo-hang' },
    { pattern: /\b(?:kpi v3|kpi phien ban moi)\b/, doc: 'huong-dan-kpi-v3-thiet-lap-chot-ket-qua' },
    { pattern: /\b(?:quy trinh don tu|don tu nhan su|don tu|phieu yeu cau nhan su)\b/, doc: 'huong-dan-quy-trinh-va-ket-qua-don-tu' },
    { pattern: /\b(?:circle|c3s|cong khach hang)\b/, doc: 'huong-dan-c3s-circle' },
    { pattern: /\b(?:yeu cau ho tro|support ticket|ticket)\b/, doc: 'huong-dan-yeu-cau-ho-tro-va-bao-hanh' },
    { pattern: /\b(?:bao hanh)\b/, doc: 'huong-dan-yeu-cau-ho-tro-va-bao-hanh', section: /bao hanh/ },
    { pattern: /\b(?:quan ly tai lieu|kho tai lieu|tai lieu noi bo)\b/, doc: 'huong-dan-quan-ly-tai-lieu' },
    { pattern: /\b(?:pos|ban le tai quay|ban hang tai quay)\b/, doc: 'huong-dan-pos-doi-soat-ban-le' },
    { pattern: /\b(?:chinh sach gia|bang gia|qua tang|tich diem)\b/, doc: 'huong-dan-chinh-sach-gia-qua-diem' },
    { pattern: /\b(?:mau in|bien tron)\b/, doc: 'huong-dan-mau-in-bien-tron-chung-tu' },
    { pattern: /\b(?:bang luong|tinh luong)\b/, doc: 'huong-dan-bang-luong-doi-soat' },
    { pattern: /\bbao hiem\b/, doc: 'huong-dan-bao-hiem-phuc-loi-tam-ung', section: /^bao hiem/ },
    { pattern: /\bphuc loi\b/, doc: 'huong-dan-bao-hiem-phuc-loi-tam-ung', section: /^phuc loi/ },
    { pattern: /\bkhen thuong\b/, doc: 'huong-dan-bao-hiem-phuc-loi-tam-ung', section: /^khen thuong/ },
    { pattern: /\btam ung luong\b/, doc: 'huong-dan-bao-hiem-phuc-loi-tam-ung', section: /^tam ung/ },
    { pattern: /\b(?:lich cham soc|ke hoach cham soc)\b/, doc: 'huong-dan-cham-soc-va-autofly', section: /^lich cham soc/ },
    { pattern: /\bautofly\b/, doc: 'huong-dan-cham-soc-va-autofly', section: /autofly/ },
    { pattern: /\b(?:danh muc san pham|quan ly san pham|bien the san pham)\b/, doc: 'huong-dan-danh-muc-san-pham' },
    { pattern: /\b(?:bao gia|(?<!danh sach )hop dong(?: mua| ban)?)\b/, doc: 'huong-dan-bao-gia-hop-dong-va-duyet' },
    { pattern: /\b(?:excel kho|nhap excel phieu nhap|nhap excel kiem kho|nhap excel chuyen kho)\b/, doc: 'huong-dan-nhap-excel-va-doi-soat-kho' },
    { pattern: /\b(?:ngan sach|hang muc ngan sach)\b/, doc: 'huong-dan-ngan-sach-theo-mau' },
    { pattern: /\bnhap excel khach hang\b/, doc: 'huong-dan-nhap-va-doi-soat-khach-hang' },
    { pattern: /\bmau quy trinh cong viec\b/, doc: 'huong-dan-du-an-cong-viec-chi-tiet' },
    { pattern: /\bkiem ke quy\b/, doc: 'huong-dan-thu-chi-quy-va-doi-soat' },
    { pattern: /\bquy trinh automation\b/, doc: 'huong-dan-automation-dieu-kien-hanh-dong' },
    { pattern: /\bbao cao telesales\b/, doc: 'huong-dan-co-hoi-va-bao-cao-ban-hang' },
    { pattern: /\bthiet lap thong bao\b/, doc: 'huong-dan-thong-bao-va-nguoi-dung' },
    { pattern: /\bphan loai khach hang\b/, doc: 'huong-dan-phan-loai-va-chuyen-giao-khach-hang' },
    { pattern: /\blich cong viec\b/, doc: 'huong-dan-lich-cong-viec-va-danh-gia' },
    { pattern: /\btrang dich\b/, doc: 'huong-dan-landing-pages-va-bieu-mau' },
    { pattern: /\bluot di tuyen\b/, doc: 'huong-dan-doi-soat-luot-di-tuyen' },
    { pattern: /\bthanh toan theo ky\b/, doc: 'huong-dan-ky-thu-va-lich-su-thanh-toan' },
    { pattern: /\bbao cao tai chinh tu thiet lap\b/, doc: 'huong-dan-hach-toan-va-de-nghi-chi' },
    { pattern: /\btra hang don(?: hang)? mua\b/, doc: 'huong-dan-don-mua-va-hang-tra' },
    { pattern: /\bkiem duyet kho\b/, doc: 'huong-dan-doi-soat-kho-va-chung-tu' },
    { pattern: /\bcau hinh chien dich\b/, doc: 'huong-dan-cau-hinh-va-doi-soat-chien-dich' },
    { pattern: /\bkpi phien ban cu\b/, doc: 'huong-dan-kpi-va-chi-tieu-hieu-suat' },
    { pattern: /\bgetfly form\b/, doc: 'huong-dan-getfly-form-va-phan-hoi-khach-hang' },
    { pattern: /\bho so nhan su\b/, doc: 'huong-dan-ho-so-va-hop-dong-nhan-su' },
    { pattern: /\btiep thi lien ket\b/, doc: 'huong-dan-cong-tac-vien-va-tiep-thi-lien-ket' },
    { pattern: /\bmau thu\b/, doc: 'huong-dan-mau-thu-va-tin-nhan' },
    { pattern: /\blien he khach hang\b/, doc: 'huong-dan-lien-he-va-ho-so-khach-hang' },
    { pattern: /\bloc kho theo truong bo sung\b/, doc: 'huong-dan-danh-muc-va-loc-kho-truong-bo-sung' },
    { pattern: /\bbo loc ho tro\b/, doc: 'huong-dan-bo-loc-kanban-va-mau-ho-tro' },
    { pattern: /\bso nhat ky chung\b/, doc: 'huong-dan-hach-toan-so-nhat-ky-va-kiem-tra' },
    { pattern: /\bhoi thoai da kenh\b/, doc: 'huong-dan-doi-soat-hoi-thoai-da-kenh' },
    { pattern: /\bmau automation\b/, doc: 'huong-dan-mau-va-nhat-ky-automation' },
    { pattern: /\bphep nam\b/, doc: 'huong-dan-phep-nam-va-lich-nghi-le' },
    { pattern: /\bchan dung khach hang\b/, doc: 'huong-dan-phan-tich-khach-hang' },
    { pattern: /\bdoi soat don giao hang\b/, doc: 'huong-dan-doi-soat-don-giao-hang' },
    { pattern: /\btep dinh kem chung tu\b/, doc: 'huong-dan-tep-dinh-kem-cac-phan-he' },
    { pattern: /\bbang cong ca nhan\b/, doc: 'huong-dan-bang-cong-ca-va-vi-pham' },
    { pattern: /\beasyinvoice\b/, doc: 'huong-dan-easyinvoice-minvoice-wininvoice' },
    { pattern: /\bnhom quy trinh\b/, doc: 'huong-dan-thu-vien-nhom-va-ap-dung-mau-cong-viec' },
    { pattern: /\bnhap gia ban le\b/, doc: 'huong-dan-nhap-bang-gia-ban-le-pos' },
    { pattern: /\bnhap nganh nghe\b/, doc: 'huong-dan-nhap-excel-danh-muc-nganh-nghe' },
    { pattern: /\bton kho theo phan loai\b/, doc: 'huong-dan-doi-soat-ton-bien-the-va-the-kho' },
    { pattern: /\bthiet lap ca lam viec\b/, doc: 'huong-dan-thiet-lap-ca-va-hinh-thuc-cham-cong' },
    { pattern: /\bshopee\b/, doc: 'huong-dan-doi-soat-don-shopee' },
    { pattern: /\bdanh muc ho tro\b/, doc: 'huong-dan-danh-muc-ho-tro-va-bao-hanh' },
    { pattern: /\bdashboard cong viec\b/, doc: 'huong-dan-dashboard-va-bo-loc-cong-viec' },
    { pattern: /\bloc phieu quy\b/, doc: 'huong-dan-loc-phieu-quy-va-trang-chu-tai-chinh' },
    { pattern: /\bthong ke ho tro\b/, doc: 'huong-dan-doi-soat-thong-ke-support-ticket' },
    { pattern: /\bphu cap khac\b/, doc: 'huong-dan-phu-cap-giam-tru-va-phuc-loi' },
    { pattern: /\bhtsoft\b/, doc: 'huong-dan-doi-soat-du-lieu-htsoft' },
    { pattern: /\bdanh muc nguon\b/, doc: 'huong-dan-danh-muc-nguon-nhom-va-moi-quan-he' },
    { pattern: /\blich su co hoi\b/, doc: 'huong-dan-lich-su-co-hoi-san-pham-va-don-khach' },
    { pattern: /\bdanh sach hop dong\b/, doc: 'huong-dan-doi-soat-danh-sach-hop-dong-ban-mua' },
    { pattern: /\bthong ke tong hop phong ban\b/, doc: 'huong-dan-thong-ke-tong-hop-phong-ban' },
    { pattern: /\blalamove\b/, doc: 'huong-dan-doi-soat-lalamove' },
];
const OVERVIEW_WORDS = new Set(['cach', 'tich', 'hop', 'ket', 'noi', 'cai', 'dat', 'huong', 'dan', 'tong', 'quan', 'bat', 'dau', 'su', 'dung', 'lam', 'the', 'nao', 'nhu', 'gi', 'la', 'vao', 'getfly', 'crm', 'dong', 'bo', 'khach', 'hang', 'tu', 'lay', 'du', 'lieu', 'ho', 'tro', 'chi', 'toi', 'minh', 'xin', 'cho', 'biet', 'thiet', 'lap', 'quy', 'trinh', 'cac', 'buoc', 'co', 'ban', 'muon', 'can', 'de', 'va', 'trien', 'khai', 've', 'phan', 'mem', 'tren', 'nhe', 'a', 'voi', 'ra', 'sao', 'hay', 'gioi', 'thieu', 'tao', 'moi', 'setup', 'config', 'cau', 'hinh', 'gui', 'don', 'van', 'chuyen', 'tong', 'dai', 'sms', 'email', 'v6', 'goi']);
function namedGuideOverview(query) {
    const normalized = normalizeVi(query);
    if (isKiotVietTopic(query) || isGoogleSheetTopic(query))
        return undefined;
    const candidates = NAMED_OVERVIEWS.filter(row => row.pattern.test(normalized));
    if (candidates.length !== 1)
        return undefined;
    const selected = candidates[0];
    const rest = normalized.replace(new RegExp(selected.pattern.source, 'g'), ' ').trim();
    if (!rest.split(/\s+/).filter(Boolean).every(word => OVERVIEW_WORDS.has(word)))
        return undefined;
    const docId = 'cam-nang-' + selected.doc;
    const full = getDocContent(docId);
    if (!full)
        return undefined;
    const section = selected.section;
    const parts = getPlaybookSections().filter(row => row.id.startsWith(selected.doc + '-'));
    const focused = section ? parts.filter(row => section.test(normalizeVi(row.headingVi))) : [];
    const common = section ? parts.filter(row => /^(?:tong quan|chon dung noi cau hinh|truoc khi tao van don)$/.test(normalizeVi(row.headingVi))) : [];
    const summary = focused.length
        ? [...common, ...focused].map(row => row.headingVi + '\n' + row.contentVi).join('\n\n')
        : full.content.replace(/^# [^\n]+\n+/, '').trim();
    return { type: 'playbook', titleVi: full.entry.titleVi, categoryVi: 'Cẩm nang nghiệp vụ',
        referenceId: docId, summaryVi: summary + '\n\nXem cẩm nang đầy đủ bằng read_doc: ' + docId, score: 800 };
}
// Brand anchoring is based on existing named knowledge. It prevents generic language about
// shipments or imports from returning another provider's procedure.
const BRAND_ANCHORS = [
    /\blala\s?move\b/, /\bshopee\b/, /\bhtsoft\b/, /\bharavan\b/, /\bnhanh\s?vn\b/,
    /\b(?:ghn|giao hang nhanh)\b/, /\b(?:ghtk|giao hang tiet kiem)\b/, /\bahamove\b/,
    /\bvn\s?post\b/, /\bviettel post\b/, /\bjt express\b/, /\bship60\b/, /\bpancake\b/,
    /\bvietqr\b/, /\bsepay\b/, /\bmisa\b/, /\bsafebooks\b/, /\bhilo\b/, /\bladi\s?page\b/,
    /\bstringee\b/, /\bcloudfone\b/, /\b(?:zalo zns|zns)\b/, /\b(?:facebook|fb)\b/,
    /\btiktok\b/, /\b(?:zalo ads|quang cao zalo)\b/
];
// Explicit names from the editorial corpus. Additional names are soft
// evidence only, not a hard filter or proof that a provider is connected.
const ADDITIONAL_PROVIDER_ANCHORS = [
    /\b(?:ecount|e count)\b/, /\bwhatsapp\b/, /\b(?:google calendar|lich google)\b/,
    /\b(?:google drive|drive google)\b/, /\bdropbox\b/, /\bsubiz\b/, /\binsider\b/,
    /\b(?:bluesea|blue sea)\b/, /\b(?:mailgun|mail gun)\b/
];
const SOFT_IDENTITY_ANCHORS = [
    ...ADDITIONAL_PROVIDER_ANCHORS, /\bmisa\b/, /\bsafebooks\b/, /\bhilo\b/,
    /\b(?:optin|opt in) form\b/, /\baction feed\b/
];
function namedProviderCount(query) {
    const normalized = normalizeVi(query);
    return [...BRAND_ANCHORS, ...ADDITIONAL_PROVIDER_ANCHORS].filter(p => p.test(normalized)).length +
        (isKiotVietTopic(query) ? 1 : 0) + (isGoogleSheetTopic(query) ? 1 : 0);
}
/** Match named product/feature in canonical or explicit alternate question.
 * Shared module/category or answer-body mention alone is not provider scope. */
function softNamedTopicScorer(query) {
    const requested = SOFT_IDENTITY_ANCHORS.filter(p => p.test(query));
    if (!requested.length)
        return () => 0;
    return (title, aliases) => {
        let best = 0;
        for (const p of requested) {
            if (p.test(title))
                best = Math.max(best, 24);
            else if (aliases?.some(a => p.test(a.normalized)))
                best = Math.max(best, 14);
        }
        return best;
    };
}
const FEATURE_ANCHORS = [
    /\bautofly\b|\btu dong hoa ai\b/, /\bkpi\b|\bchi tieu hieu suat\b/,
    /\bpos\b|\bban le tai quay\b/, /\bmcp\b|\btro ly ai\b/,
    /\bc3s\b|\bcong khach hang\b/, /\bkiotviet\b/, /\bgoogle sheets?\b|\bbang tinh google\b/,
    /\bticket\b|\bphieu ho tro\b/, /\bzalo oa\b/
];
const ALL_ANCHORS = [...BRAND_ANCHORS, ...FEATURE_ANCHORS];
function namedAnchorFlags(normalized) {
    const flags = new Set();
    for (let i = 0; i < ALL_ANCHORS.length; i++)
        if (ALL_ANCHORS[i].test(normalized))
            flags.add(i);
    return flags;
}
function specificityPenalty(query, title) {
    let extras = 0;
    for (const n of title)
        if (!query.has(n))
            extras++;
    return Math.min(24, extras * 15);
}
function filterNamedIntegration(query, hits) {
    const kiot = isKiotVietTopic(query), sheet = isGoogleSheetTopic(query);
    const q = normalizeVi(query);
    // Explicitly named login protection is a separate feature from payroll
    // verification, private records and field security. Scope only queries
    // that name login 2FA without a second explicit security topic.
    const login2fa = /\b(?:2fa|(?:xac thuc|bao mat) hai lop)\b/;
    if (login2fa.test(q) && !/\b(?:bang luong|du lieu nhay cam|bao mat moi quan he|khach hang rieng tu)\b/.test(q) && !getQaIndex().exact.has(qaField(query).normalized)) {
        const explicit = hits.filter(h => login2fa.test(normalizeVi(h.titleVi + ' ' + h.categoryVi)));
        if (explicit.length)
            return explicit;
        const supported = hits.filter(h => login2fa.test(normalizeVi(h.summaryVi)));
        if (supported.length)
            return supported;
    }
    // Preserve both named providers in cross-provider questions. A narrow
    // single-provider filter must not erase a second explicitly named one.
    if (namedProviderCount(query) > 1)
        return hits;
    if (isKiotVietComparison(query) && !sheet)
        return hits.filter(h => matchesKiotVietScope(query, h.titleVi + ' ' + h.categoryVi));
    if (isKiotVietSalonTopic(query) && !sheet)
        return hits.filter(h => isKiotVietSalonTopic(h.titleVi + ' ' + h.categoryVi));
    if (kiot && !sheet)
        return hits.filter(h => matchesKiotVietHit(h) && !isKiotVietSalonTopic(h.titleVi + ' ' + h.categoryVi));
    if (sheet && !kiot)
        return hits.filter(h => isGoogleSheetTopic(h.titleVi + ' ' + h.categoryVi));
    if (!kiot && !sheet && !getQaIndex().exact.has(qaField(query).normalized)) {
        const brands = BRAND_ANCHORS.filter(p => p.test(normalizeVi(query)));
        if (brands.length === 1) {
            // Keep only items with a brand-specific title/category or content, plus explicit generic
            // policy records that match directly. Do not replace a missing provider rule with another provider.
            const p = brands[0];
            const anchored = hits.filter(h => p.test(normalizeVi(h.titleVi + ' ' + h.categoryVi)));
            if (anchored.length)
                return anchored;
            return hits.filter(h => p.test(normalizeVi(h.summaryVi)));
        }
    }
    return hits.filter((h) => h.score >= 800 || !isUnrequestedThirdPartyHit(query, h.titleVi, h.categoryVi));
}
/** Alternative query language only: never changes stored questions, identity or answer semantics.
 * Expand conservative, common abbreviations and equivalent wording. Each variant is scored
 * separately and slightly downweighted; comparison, permission and negation remain intact.
 */
function isOutOfDomainCodeOrInjectionProbe(query) {
    return analyzeBusinessQuery(query).isOutOfScope;
}
function naturalQueryVariant(query) {
    const original = normalizeVi(query);
    let variant = original
        // Strip polite conversational fillers only in the alternate search variant so
        // natural CSKH prompts ("Em ơi ...", "Cho mình hỏi bên Getfly...") don't dilute query coverage.
        .replace(/^(?:(?:em|anh|chi|ban|shop|ad|admin)\s+oi\s+)?(?:(?:cho\s+(?:minh|em|toi|anh|chi)\s+hoi|cho\s+hoi|vui\s+long\s+cho\s+biet|xin\s+hoi)\s+)?/, '')
        .replace(/\s+(?:luon a|nhe|nha|nhi)$/, '')
        .replace(/\bsalary\s+advance\s+ticket\s+lifecycle\b/g, 'phieu tam ung luong vong doi')
        .replace(/\bsalary\s+advance\s+ticket\b/g, 'phieu tam ung luong')
        .replace(/\bsalary\s+advance\b/g, 'tam ung luong')
        .replace(/\blifecycle\b/g, 'vong doi trang thai')
        .replace(/\b(?:states?|stages?)\b/g, 'trang thai')
        .replace(/\bopening\s+balance\b/g, 'so du dau ky')
        .replace(/\baccounts?\s+receivable\b/g, 'cong no phai thu')
        .replace(/\baccounts?\s+payable\b/g, 'cong no phai tra')
        .replace(/\bstock\s+transfer(?:\s+voucher)?\b/g, 'phieu chuyen kho')
        .replace(/\bstock\s+in(?:\s+voucher)?\b/g, 'phieu nhap kho')
        .replace(/\bstock\s+out(?:\s+voucher)?\b/g, 'phieu xuat kho')
        .replace(/\bstocktake\b/g, 'phieu kiem kho')
        .replace(/\bfund\s+transfer(?:\s+voucher)?\b/g, 'phieu chuyen quy')
        .replace(/\bfund\s+receipt(?:\s+voucher)?\b/g, 'phieu thu quy')
        .replace(/\bfund\s+payment(?:\s+voucher)?\b/g, 'phieu chi quy')
        .replace(/\bcost\s+request\b/g, 'yeu cau chi phi')
        .replace(/\bsales?\s+order\b/g, 'don hang ban')
        .replace(/\bpurchase\s+order\b/g, 'don hang mua')
        .replace(/\bsupport\s+ticket\b/g, 'yeu cau ho tro')
        .replace(/\bwarranty(?:\s+ticket)?\b/g, 'bao hanh')
        .replace(/\bresignation(?:\s+ticket)?\b/g, 'don nghi viec')
        .replace(/\bwithholding\s+tax\b/g, 'thue khau tru vang lai')
        .replace(/\bcross\s+module\b/g, 'lien phan he')
        .replace(/\bpayroll\b/g, 'bang luong')
        .replace(/\binventory\b/g, 'kho hang ton kho')
        .replace(/\bquote\b/g, 'bao gia')
        .replace(/\bcontract\b/g, 'hop dong')
        .replace(/\btask\b/g, 'cong viec')
        .replace(/\bproject\b/g, 'du an')
        .replace(/\bcampaign\b/g, 'chien dich')
        .replace(/\bopportunity\b/g, 'co hoi')
        .replace(/\bcustomer\b/g, 'khach hang')
        .replace(/\bdeduction\b/g, 'khau tru')
        .replace(/\bapproval\b/g, 'duyet')
        .replace(/\btroubleshooting\b/g, 'xu ly loi')
        .replace(/\bpermission\b/g, 'phan quyen')
        .replace(/\bgia von\b/g, 'don gia binh quan xuat nhap ton')
        .replace(/\bluong thuc linh\b/g, 'thu nhap sau thue tong thanh toan')
        .replace(/\bvi sao\b/g, 'tai sao')
        .replace(/\b(?:ben getfly(?: crm)?|tren getfly(?: crm)?|tren phan mem|tren he thong|he thong|phan mem)\b/g, ' ')
        .replace(/\bnhan vien bam xoa\b/g, 'khong xoa duoc')
        .replace(/\bcomment\b/g, 'binh luan')
        .replace(/\bphong cha\b/g, 'phong me')
        .replace(/\bxnt\b/g, 'xuat nhap ton')
        .replace(/\bsdt\b/g, 'so dien thoai')
        .replace(/\bmst\b/g, 'ma so thue')
        .replace(/\bcskh\b/g, 'cham soc khach hang')
        .replace(/\bnv\b/g, 'nhan vien')
        .replace(/\bkh\b/g, 'khach hang')
        .replace(/\bfile excel\b/g, 'tep excel')
        .replace(/\bimport excel\b/g, 'nhap excel')
        .replace(/\bexport excel\b/g, 'xuat excel')
        .replace(/\b(?:2 sheet|sheet 2|sheet thu hai)\b/g, 'hai trang tinh')
        .replace(/\bnhieu sheet\b/g, 'hai trang tinh')
        .replace(/\bdong sheet\b/g, 'dong google sheet')
        .replace(/\bsheet\b/g, 'trang tinh')
        .replace(/\btep tin\b/g, 'tep')
        .replace(/\bfile\b/g, 'tep')
        .replace(/\bchuyen quyen phu trach khach hang\b/g, 'chuyen giao khach hang')
        .replace(/\bthue vat\b/g, 'thue gia tri gia tang')
        .replace(/\b(?:truong du lieu tuy chinh|truong tuy chinh) custom field\b/g, 'truong rieng')
        .replace(/\b(?:truong du lieu tuy chinh|custom field)\b/g, 'truong rieng')
        .replace(/\bcuoc goi nho\b/g, 'cuoc goi lo')
        .replace(/\bquy tien\b/g, 'quy')
        .replace(/\b(?:khong cho xoa|khong xoa duoc|bam xoa)\b/g, 'khong xoa duoc')
        .replace(/\bhet hieu luc\b/g, 'het han')
        .replace(/\b(?:xin ot|tang ca)\b/g, 'lam them')
        .replace(/\blap (phieu|don hang|bao gia|hop dong)\b/g, 'tao $1')
        .replace(/\bthiet lap\b/g, 'cau hinh')
        // Alternate search wording only; the original is always searched and
        // terminology does not establish an equivalence of business rules.
        .replace(/\bphieu dieu chuyen(?: kho)?\b/g, 'phieu chuyen kho')
        .replace(/\bdieu chuyen kho\b/g, 'chuyen kho')
        .replace(/\bnguoi lap\b/g, 'nguoi tao')
        .replace(/\bma (?:mat hang|hang)\b/g, 'ma san pham')
        .replace(/\blink don\b/g, 'lien ket don hang')
        .replace(/\blich su tra tien\b/g, 'lich su thanh toan')
        .replace(/\s+/g, ' ')
        .trim();
    // The corpus uses both the Vietnamese name and the acronym 2FA. This
    // search-only alias preserves the original query and distinguishes login
    // protection from the separate payroll verification mechanism.
    if (/\b2fa\b/.test(variant))
        variant = variant.replace(/\b2fa\b/g, 'xac thuc hai lop');
    else if (/\b(?:xac thuc|bao mat) hai lop\b/.test(variant))
        variant = variant.replace(/\b(?:xac thuc|bao mat) hai lop\b/g, '2fa');
    if (/\b(?:phieu chuyen kho|dieu chuyen kho|kho xuat|kho nhap)\b/.test(variant)) {
        variant = variant.replace(/\bkho (?:nguon|gui)\b/g, 'kho xuat').replace(/\bkho (?:nhan|dich)\b/g, 'kho nhap');
    }
    // "Che" and "ẩn" can describe different behaviors. Search both only as
    // related wording for a brief symptom; never treat this as a business equivalence.
    if (qaField(query).words.size <= 5 && !/\bcot\b|\bbinh luan\b|\bco hoi\b|\bmenu\b/.test(original)) {
        variant = variant.replace(/\ban (email|so dien thoai|truong du lieu|thong tin)\b/g, 'che $1');
    }
    // Payroll advance shorthand is only expanded when the request names
    // compensation or contract pay components. Retain the original retrieval.
    if (/\b(?:tam ung|hoan ung|ung luong|ngay ung|ty le ung)\b/.test(variant) && /\b(?:luong|p1|p2|p3)\b/.test(variant)) {
        variant = variant.replace(/\bngay ung\b/g, 'ngay tam ung').replace(/\bty le ung\b/g, 'ty le tam ung').replace(/\bhoan thang\b/g, 'hoan ung thang').replace(/\bhd\b/g, 'hop dong').replace(/\bluong goc\b/g, 'luong chinh thuc');
    }
    if (/\b(?:bao hiem|bao cao bao hiem)\b/.test(variant)) {
        variant = variant.replace(/\bnld\b/g, 'nguoi lao dong').replace(/\bdn\b/g, 'doanh nghiep').replace(/\bty le(?=\d)/g, 'ty le ');
    }
    // Common HR insurance acronyms are alternate search terms only.
    variant = variant.replace(/\bbhxh\b/g, 'bao hiem xa hoi').replace(/\bbhyt\b/g, 'bao hiem y te').replace(/\bbhtn\b/g, 'bao hiem that nghiep');
    if (/\b(?:cham cong|chot cong|ca lam|ngay cong)\b/.test(variant)) {
        variant = variant.replace(/\blog cham cong\b/g, 'nhat ky cham cong').replace(/\bnhap thu cong\b/g, 'nhap tay');
    }
    if (/\bkpi\b/.test(variant)) {
        // Everyday names for existing temporary KPI calculation rows and manual
        // actual-value input. Search both original and normalized phrasing.
        variant = variant.replace(/\bdong tam\b/g, 'du lieu tam').replace(/\bgo tay\b/g, 'nhap tay').replace(/\bnhap tay thuc hien\b/g, 'nhap ket qua thu cong');
    }
    // Normalize explicit name spelling only; retain original search path.
    variant = variant.replace(/\be count\b/g, 'ecount').replace(/\bmail gun\b/g, 'mailgun')
        .replace(/\bblue sea\b/g, 'bluesea').replace(/\bopt in form\b/g, 'optin form');
    if (/\bdon thuong\b/.test(variant) && /\b(?:gio|thoi gian|ngay) (?:bat dau|ket thuc)\b/.test(variant) && !/\b(?:don hang|don ban|giao hang|van don)\b/.test(variant)) {
        variant = variant.replace(/\bdon thuong\b/g, 'don tu thong thuong');
    }
    if (/\bkpi\b/.test(variant) && /\bdiem trong so\b/.test(variant))
        variant = variant.replace(/\bdiem trong so\b/g, 'diem dong gop trong so');
    return variant !== original ? variant : undefined;
}
function phraseWords(text) {
    return normalizeVi(text).split(' ').filter(w => w.length >= 2 && !STOP_WORDS.has(w) && !FOCUS_IGNORED_VI.has(w));
}
function phrasePairs(words) {
    const out = new Set();
    for (let i = 0; i + 1 < words.length; i++)
        out.add(words[i] + ' ' + words[i + 1]);
    return out;
}
function overlap(a, b) {
    let common = 0;
    for (const v of a)
        if (b.has(v))
            common++;
    return common / Math.max(1, a.size + b.size - common);
}
/**
 * Keep the first ranked answer. For remaining slots, use marginal evidence coverage
 * and reduce redundant near-identical question/guide chunks. No irrelevant result is
 * invented, and partial hits remain explicitly partial.
 */
function rankEvidenceCandidates(query, sorted, limit) {
    const count = Math.max(1, Math.min(limit, 40));
    if (count < 4 || sorted.length <= count)
        return sorted.slice(0, count);
    const words = phraseWords(query), wanted = new Set(words), phrases = phrasePairs(words);
    const ix = getQaIndex();
    const weight = new Map([...wanted].map(w => [w, 1 + Math.log((ix.entries.length + 1) / ((ix.postings.get(w)?.length ?? 0) + 1))]));
    const total = [...weight.values()].reduce((a, b) => a + b, 0) || 1;
    const candidates = sorted.slice(0, Math.min(sorted.length, Math.max(count * 4, 30))).map(hit => {
        const title = new Set(phraseWords(hit.titleVi)), body = new Set(phraseWords(hit.summaryVi.slice(0, 5000)));
        const pair = phrasePairs(phraseWords(hit.titleVi + ' ' + hit.categoryVi));
        return { hit, title, body, pair, coverage: new Set([...wanted].filter(w => title.has(w) || body.has(w))) };
    });
    const chosen = [];
    const covered = new Set(), coveredPairs = new Set();
    const use = (row) => {
        chosen.push(row);
        for (const w of row.coverage)
            covered.add(w);
        for (const p of row.pair)
            if (phrases.has(p))
                coveredPairs.add(p);
    };
    use(candidates.shift());
    // Preserve two strongest verified results, including exact/overview.
    if (candidates.length && candidates[0].hit.score >= chosen[0].hit.score * .92 && !candidates[0].hit.relatedOnly)
        use(candidates.shift());
    while (candidates.length && chosen.length < count) {
        let best = 0, score = -Infinity;
        for (let i = 0; i < candidates.length; i++) {
            const row = candidates[i];
            const newWords = [...row.coverage].filter(w => !covered.has(w)).reduce((a, w) => a + (weight.get(w) ?? 1), 0) / total;
            const newPairs = [...row.pair].filter(p => phrases.has(p) && !coveredPairs.has(p)).length / Math.max(1, phrases.size);
            const redundancy = Math.max(0, ...chosen.map(x => overlap(row.title, x.title)));
            const sameGuide = row.hit.type === 'playbook' && chosen.some(x => x.hit.type === 'playbook' && x.hit.referenceId.replace(/-\d+$/, '') === row.hit.referenceId.replace(/-\d+$/, ''));
            const adjusted = row.hit.score + 50 * newWords + 24 * newPairs - 22 * Math.max(0, redundancy - .35) - (sameGuide ? 8 : 0);
            if (adjusted > score) {
                score = adjusted;
                best = i;
            }
        }
        use(candidates.splice(best, 1)[0]);
    }
    return chosen.map(r => r.hit);
}
/** Select matching complete paragraphs/rows before clipping a long guide; preserve context
 * and label excerpts. Full original guide remains accessible through read_doc.
 */
function focusEvidenceExcerpt(query, hit, limit) {
    if (hit.type !== 'playbook' || hit.summaryVi.length <= limit || hit.score >= 800 && limit > 1500)
        return hit;
    const raw = hit.summaryVi;
    const wanted = new Set(phraseWords(query));
    if (wanted.size < 2)
        return hit;
    const lines = raw.split('\n');
    const blocks = [];
    let heading = '', tableHead = '';
    let offset = 0;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i], trim = line.trim();
        if (/^#{1,4}\s/.test(trim)) {
            heading = trim;
            tableHead = '';
        }
        if (trim.startsWith('|') && i + 1 < lines.length && /^\s*\|[\s:|-]+\|/.test(lines[i + 1])) {
            tableHead = line + '\n' + lines[i + 1];
            offset += line.length + 1;
            continue;
        }
        if (/^\s*\|[\s:|-]+\|/.test(line)) {
            offset += line.length + 1;
            continue;
        }
        if (trim) {
            const w = new Set(phraseWords(trim)), pairs = phrasePairs(phraseWords(trim));
            const matched = [...wanted].filter(x => w.has(x)).length;
            const qm = phrasePairs([...wanted]);
            const pairMatch = [...pairs].filter(x => qm.has(x)).length;
            const score = matched / Math.max(1, wanted.size) * 70 + pairMatch * 11 + Math.min(12, matched / Math.max(1, w.size) * 35);
            const body = (heading && !trim.startsWith('#') ? heading + '\n' : '') + (trim.startsWith('|') && tableHead ? tableHead + '\n' : '') + line;
            if (matched >= 2)
                blocks.push({ text: body, index: offset, score });
        }
        offset += line.length + 1;
    }
    if (!blocks.length)
        return hit;
    const preferred = blocks.sort((a, b) => b.score - a.score || a.index - b.index);
    const selected = [];
    let used = 70;
    for (const block of preferred) {
        if (used + block.text.length + 3 > limit - 80)
            continue;
        if (selected.some(b => b.text === block.text))
            continue;
        selected.push(block);
        used += block.text.length + 3;
        if (selected.length >= 5)
            break;
    }
    if (!selected.length)
        return hit;
    const text = selected.sort((a, b) => a.index - b.index).map(b => b.text).join('\n\n');
    return { ...hit, summaryVi: 'Trích đoạn phù hợp; xem cẩm nang đầy đủ để đối chiếu điều kiện và ngoại lệ.\n\n' + text };
}
function incidentClauses(query, limit) {
    if (limit < 4 || qaField(query).words.size < 8 || getQaIndex().exact.has(qaField(query).normalized) || isKiotVietComparison(query))
        return [];
    // Split bare conjunction only between two independent questions. A list of
    // fields, multiple conditions, or a single shared predicate must stay intact.
    const interrogativeEnd = /(?:\bkhong|\bo dau|\btu dau|\bnao|\bbao nhieu|\bthe nao|\bra sao|\bla gi|\bla ai|\bcua ai)\s*$/;
    const splitQuestions = (part) => {
        const pieces = part.split(/(\s+(?:và|va)\s+)/iu);
        const out = [];
        let current = pieces[0] ?? '';
        for (let i = 1; i < pieces.length; i += 2) {
            const join = pieces[i], next = pieces[i + 1] ?? '';
            const tail = pieces.slice(i + 1).join(''), right = normalizeVi(tail), left = normalizeVi(current);
            const hasQuestion = interrogativeEnd.test(right) || /\b(?:tai sao|vi sao|lam the nao|ai co quyen|co phai)\b/.test(right);
            if (interrogativeEnd.test(left) && hasQuestion && qaField(current).words.size >= 3 && qaField(tail).words.size >= 3) {
                out.push(current);
                current = next;
            }
            else
                current += join + next;
        }
        out.push(current);
        return out;
    };
    const parts = query.split(/[;?!。]+|\.(?:\s|$)|,?\s+(?:đồng thời|cùng lúc|ngoài ra|sau đó|và còn|dong thoi|cung luc|ngoai ra|sau do|va con)\s+/iu)
        .flatMap(splitQuestions).map(x => x.trim()).filter(x => qaField(x).words.size >= 3);
    if (parts.length < 2)
        return [];
    const q = normalizeVi(query);
    // Inherit one unambiguous multi-word corpus topic across clauses. Only terms
    // explicitly present in the original request qualify; avoid guessing subjects.
    const qWords = qaField(query).normalized.replace(/\bphieu dieu chuyen(?: kho)?\b/g, 'phieu chuyen kho').split(' '), ix = getQaIndex();
    const topicCandidates = [];
    for (let i = 0; i < qWords.length; i++)
        for (let j = i + 2; j <= Math.min(qWords.length, i + 5); j++) {
            const tag = qWords.slice(i, j).join(' '), df = ix.tagDf.get(tag) ?? 0;
            if (df >= 3 && df < ix.entries.length * .15)
                topicCandidates.push(tag);
        }
    // A shared phrase not repeated in another clause can signal the same object.
    // Prefer more specific multiword tags, but not a list of unrelated facets.
    const topic = topicCandidates.filter(t => !topicCandidates.some(u => u !== t && (' ' + u + ' ').includes(' ' + t + ' ')))
        .sort((a, b) => b.split(' ').length - a.split(' ').length || (ix.tagDf.get(b) ?? 0) - (ix.tagDf.get(a) ?? 0))[0];
    const anchors = [
        ...BRAND_ANCHORS.flatMap(p => q.match(p)?.[0] ?? []),
        ...(isKiotVietSalonTopic(query) ? ['kiotviet salon'] : isKiotVietTopic(query) ? ['kiotviet'] : []),
        ...(isGoogleSheetTopic(query) ? ['google sheet'] : []),
        // An explicitly named payroll P3 concept remains the subject of an
        // otherwise underspecified follow-up about settings or calculation.
        ...(/\bp3\b/.test(q) && !/\b(?:tam ung|hoan ung|bao hiem|thue tncn|pit|quy noi bo|phu cap)\b/.test(q) ? ['p3'] : []),
        ...(topic ? [topic] : [])
    ];
    return parts.slice(0, 4).map(p => {
        const n = normalizeVi(p);
        return [...anchors.filter(a => !n.includes(a)), p].join(' ');
    });
}
function joinIncidentEvidence(query, whole, parts, limit) {
    const seen = new Map();
    const put = (hit, partial = false) => {
        if (seen.size >= limit)
            return;
        if (!seen.has(hit.type + '|' + hit.referenceId))
            seen.set(hit.type + '|' + hit.referenceId, partial ? { ...hit, relatedOnly: true } : hit);
    };
    for (const hit of whole.slice(0, 2))
        put(hit);
    const focused = parts.map(hits => filterNamedIntegration(query, hits));
    // Preserve evidence for the complete scenario; clause lists may contain a
    // generic hit even after context inheritance. Balance both instead of filling
    // most of the budget with loosely related clause-only answers.
    for (const hits of focused)
        if (hits[0])
            put(hits[0], true);
    for (const hit of whole.slice(2, 4))
        put(hit);
    for (let i = 1; i < 3; i++)
        for (const hits of focused)
            if (hits[i])
                put(hits[i], true);
    for (const hit of whole)
        put(hit);
    return [...seen.values()];
}
function searchKnowledgeScopesInternal(query, scopes, limit, split = true) {
    if (isOutOfDomainCodeOrInjectionProbe(query))
        return [];
    const clauses = split ? incidentClauses(query, limit) : [];
    if (clauses.length && scopes.includes('qa_bank'))
        return joinIncidentEvidence(query, searchKnowledgeScopes(query, scopes, limit, false), clauses.map(q => searchKnowledgeScopes(q, scopes, Math.min(limit, 6), false)), limit);
    if (limit > 1 && namedProviderCount(query) <= 1 && isKiotVietComparison(query) && !getQaIndex().exact.has(qaField(query).normalized)) {
        const topic = normalizeVi(query).replace(/\b(?:kiotvietsalon|kiotviet|salon|ban le|ban thuong|thuong|so sanh|phan biet|doi chieu|khac nhau|vs|versus|va|voi)\b/g, ' ').replace(/\s+/g, ' ').trim();
        const left = searchKnowledgeScopes('kiotviet ' + topic, scopes, limit);
        const right = searchKnowledgeScopes('kiotviet salon ' + topic, scopes, limit);
        // Each side gets a slot. The user requested a comparison, not a single Salon answer.
        const distinct = new Map();
        const comparison = scopes.includes('playbook') ? getDocContent('cam-nang-doi-chieu-kiotviet-ban-le-va-salon') : null;
        if (comparison)
            distinct.set(comparison.entry.id, { type: 'playbook', referenceId: comparison.entry.id, titleVi: comparison.entry.titleVi, categoryVi: 'Cẩm nang • KiotViet bán lẻ và KiotViet Salon', summaryVi: comparison.content, score: 850 });
        for (let i = 0; i < Math.max(left.length, right.length); i++) {
            for (const hit of [left[i], right[i]])
                if (hit && !distinct.has(hit.referenceId))
                    distinct.set(hit.referenceId, hit);
        }
        return [...distinct.values()].slice(0, Math.max(1, Math.min(limit, 40)));
    }
    const hits = [];
    const scopedCtx = analyzeBusinessQuery(query);
    const scopedRoute = scopedCtx.route;
    const scoreScopedEntity = prepareEntityDisambiguationScorer(scopedCtx.query.expandedForSearch, false);
    const scopedBusinessScorer = businessTopicScorer(scopedCtx.query.expandedForSearch);
    const scopedNamedTopicScorer = softNamedTopicScorer(scopedCtx.query.expandedForSearch);
    const scopedOperationalScorer = operationalTopicScorer(scopedCtx.query.expandedForSearch);
    const overview = scopes.includes('playbook') ? (googleSheetOverviewHit(query) ?? salonOverviewHit(query) ?? namedGuideOverview(query)) : undefined;
    if (overview && !getQaIndex().exact.has(qaField(query).normalized))
        hits.push(overview);
    for (const scope of scopes) {
        if (scope === 'qa_bank') {
            const directHits = searchQaIndex(query, limit >= 4);
            const variant = naturalQueryVariant(query);
            const variantHits = variant && !getQaIndex().exact.has(qaField(query).normalized)
                ? searchQaIndex(variant, limit >= 4).map(h => ({ ...h, score: h.score - 8 })) : [];
            const combined = new Map();
            for (const h of [...directHits, ...variantHits])
                if ((combined.get(h.referenceId)?.score ?? -1) < h.score)
                    combined.set(h.referenceId, h);
            const exactOrFuzzy = [...combined.values()];
            const canonical = isGoogleSheetTopic(query) ? googleSheetQuery(query) : query;
            if (canonical !== normalizeVi(query) && !getQaIndex().exact.has(qaField(query).normalized)) {
                const rewritten = searchQaIndex(canonical, limit >= 4);
                const best = new Map();
                for (const hit of [...exactOrFuzzy, ...rewritten])
                    if ((best.get(hit.referenceId)?.score ?? -1) < hit.score)
                        best.set(hit.referenceId, hit);
                hits.push(...best.values());
            }
            else
                hits.push(...exactOrFuzzy);
            if (isGoogleSheetTopic(query) && !getQaIndex().exact.has(qaField(query).normalized)) {
                const intent = googleSheetIntentQuery(query);
                if (intent && getQaIndex().exact.has(qaField(intent).normalized)) {
                    const direct = searchQaIndex(intent);
                    for (const hit of direct)
                        hits.push({ ...hit, score: 760 });
                }
            }
            continue;
        }
        let records = knowledgeRecords(scope);
        let literalError = '';
        if (scope === 'troubleshooting') {
            const wholeQuery = ' ' + normalizeVi(query) + ' ';
            const exactLabels = records.map((record) => normalizeVi(record.title))
                .filter((label) => label.length >= 12 && wholeQuery.includes(' ' + label + ' '));
            literalError = exactLabels.sort((a, b) => b.length - a.length)[0] ?? '';
            if (literalError) {
                records = records.filter((record) => normalizeVi(record.title) === literalError);
                const words = meaningfulTokenSet(wholeQuery.replace(' ' + literalError + ' ', ' '));
                const contextual = records.map((record) => {
                    const moduleWords = meaningfulTokenSet(normalizeVi(record.module ?? ''));
                    let matched = 0;
                    for (const word of words)
                        if (moduleWords.has(word))
                            matched += 1;
                    return { record, matched };
                });
                const most = Math.max(0, ...contextual.map((row) => row.matched));
                if (most > 0)
                    records = contextual.filter((row) => row.matched === most).map((row) => row.record);
            }
        }
        else if (scope === 'lifecycle' || scope === 'creation_flow' || scope === 'setting') {
            const requested = normalizeVi(query);
            const focused = rewriteFocusedQuery(requested, scope).replace(/\s+/g, ' ').trim();
            const exact = records.filter((record) => {
                const title = normalizeVi(record.title);
                return title === requested || title === focused;
            });
            if (exact.length > 0) {
                records = exact;
            }
            else if (!scopedCtx.intents.includes('comparison')) {
                // Exact entity substring pruning (BUG-009): when a single-entity query explicitly
                // names a recorded entity (e.g., "phiếu chuyển quỹ"), return ONLY matching entity
                // record(s) instead of padding with sibling entities from the same module.
                const paddedReq = ` ${scopedCtx.query.expandedForSearch} `;
                const entityMatches = records.filter((record) => {
                    const titleNorm = normalizeVi(record.title);
                    return titleNorm.length >= 6 && paddedReq.includes(` ${titleNorm} `);
                });
                if (entityMatches.length > 0) {
                    records = entityMatches;
                }
            }
        }
        const variant = naturalQueryVariant(query);
        const pqDirect = literalError ? null : prepareFocusQuery(query, scope);
        const pqSheet = !literalError && isGoogleSheetTopic(query) ? prepareFocusQuery(googleSheetQuery(query), scope) : null;
        const pqVariant = !literalError && variant ? prepareFocusQuery(variant, scope) : null;
        for (const record of records) {
            const directScore = literalError
                ? 205
                : Math.max(focusScorePrepared(pqDirect, record), pqSheet ? focusScorePrepared(pqSheet, record) : 0);
            const variantScore = !literalError && pqVariant ? Math.max(0, focusScorePrepared(pqVariant, record) - 6) : 0;
            const score = Math.max(directScore, variantScore);
            if (!score || !record.answer.trim())
                continue;
            const prep = prepareFocus(record);
            if (!literalError && hasSevereDiacriticCollision(query, `${record.title} ${record.category} ${record.detail.slice(0, 600)}`)) {
                continue;
            }
            const routeDelta = Math.round(scopedRoute.scoreHitByMask(prep.moduleMask) * 0.75);
            // On single-scope specialized queries (e.g., ask_lifecycle / ask_creation_sources / ask_setting),
            // never substitute an entity from a completely unrelated module when the user targeted one module.
            if (scopedRoute.isSingleModule && routeDelta < 0 && scopes.length === 1 && scopes[0] !== 'qa_bank') {
                continue;
            }
            const finalScore = score + KNOWLEDGE_WEIGHTS[scope] + routeDelta + Math.round(scopedBusinessScorer(prep.title, prep.categoryNorm) * 0.5) + Math.round(scopedNamedTopicScorer(prep.title) * 0.5) + Math.round(scopedOperationalScorer(prep.title, prep.categoryNorm) * 0.5) - (record.ranksAfterSpecificAdvice ? 10 : 0);
            if (finalScore <= 0)
                continue;
            hits.push({
                type: scope, titleVi: record.title, categoryVi: record.category,
                summaryVi: record.answer, referenceId: record.id,
                score: finalScore,
            });
        }
    }
    const distinct = new Map();
    for (const hit of filterNamedIntegration(query, hits)) {
        const key = hit.type + '|' + hit.referenceId;
        if ((distinct.get(key)?.score ?? -1) < hit.score)
            distinct.set(key, hit);
    }
    const sorted = [...distinct.values()]
        .filter((h) => !hasSevereDiacriticCollision(query, `${h.titleVi} ${h.categoryVi} ${h.summaryVi.slice(0, 500)}`))
        .filter((h) => !(scopedRoute.isSingleModule && h.score < 800 && isForeignModuleHit(scopedRoute, h.titleVi, h.categoryVi)))
        .filter((h) => {
        if (h.score >= 800 || scopedCtx.intents.includes('comparison'))
            return true;
        const disambig = scoreScopedEntity(normalizeVi(`${h.titleVi} ${h.categoryVi}`));
        return disambig > -35;
    })
        .sort((a, b) => b.score - a.score || a.titleVi.localeCompare(b.titleVi, 'vi') || a.referenceId.localeCompare(b.referenceId));
    // Adaptive Result Count (Phase 4 & 6): principled score-drop & tail-noise cutoff
    // across all non-related direct hits (score >= 120) so low-relevance trailing hits are
    // pruned instead of padded to limit, lifting TRUE Precision@5 without harming Top-1..3 recall.
    let adaptiveSorted = sorted;
    if (sorted.length > 1 && limit > 1 && clauses.length === 0 && sorted[0].score >= 120 && !sorted[0].relatedOnly) {
        const topScore = sorted[0].score;
        const pruned = sorted.filter((h, idx) => {
            if (idx === 0)
                return true;
            if (h.relatedOnly)
                return false;
            if (topScore >= 800)
                return h.score >= 300;
            if (topScore >= 260) {
                const ratio = idx >= 3 ? 0.85 : idx >= 2 ? 0.80 : 0.76;
                const maxGap = idx >= 2 ? 60 : 72;
                return h.score >= Math.max(190, Math.round(topScore * ratio)) && topScore - h.score <= maxGap;
            }
            const ratio = idx >= 3 ? 0.84 : idx >= 2 ? 0.80 : 0.77;
            const minAbs = idx >= 2 ? 120 : 105;
            return h.score >= Math.max(minAbs, Math.round(topScore * ratio));
        });
        if (pruned.length > 0)
            adaptiveSorted = pruned;
    }
    const deduplicated = deduplicateSearchHits(adaptiveSorted);
    const ranked = rankEvidenceCandidates(query, deduplicated, limit);
    return limit >= 4 ? ranked.map((h) => focusEvidenceExcerpt(query, h, 1500)) : ranked;
}
const CONTRASTING_ENTITY_PAIRS = [
    [/\bdon hang mua\b|\bdon mua\b/, /\bdon hang ban\b|\bdon ban\b/],
    [/\bnhap kho\b|\bphieu nhap\b/, /\bxuat kho\b|\bphieu xuat\b/],
    [/\btruoc thue\b/, /\bsau thue\b/],
    [/\bdau ky\b/, /\bcuoi ky\b/],
    [/\bkhach hang rieng tu\b|\bkhach rieng tu\b/, /\bdu lieu nhay cam\b|\bche so\b/],
    [/\btao mau\b/, /\bap dung mau\b/],
    [/\bnhan su\b|\bhrm\b/, /\bkhach hang\b/],
    [/\bkiotviet salon\b|\bsalon\b/, /\bkiotviet\b(?!\s*salon)/],
    [/\bphieu chuyen kho\b/, /\bphieu chuyen quy\b/],
    [/\bphai thu\b/, /\bphai tra\b/],
];
function hasContrastingRulePolarity(aNorm, bNorm) {
    for (const [reA, reB] of CONTRASTING_ENTITY_PAIRS) {
        const aHas1 = reA.test(aNorm);
        const aHas2 = reB.test(aNorm);
        const bHas1 = reA.test(bNorm);
        const bHas2 = reB.test(bNorm);
        if ((aHas1 && !aHas2 && bHas2 && !bHas1) || (aHas2 && !aHas1 && bHas1 && !bHas2)) {
            return true;
        }
    }
    return false;
}
function tokenJaccard(a, b) {
    if (a.size === 0 || b.size === 0)
        return 0;
    let inter = 0;
    for (const w of a)
        if (b.has(w))
            inter += 1;
    return inter / (a.size + b.size - inter);
}
/**
 * Tier 3/5 Answer Validation — Semantic Result Deduplication (Bug #2).
 * Never return two near-identical Q&As describing the exact same canonical rule
 * in a single search response; keep the highest-ranked canonical hit and let
 * complementary rules/exceptions occupy remaining slots.
 */
export function deduplicateSearchHits(hits) {
    if (hits.length <= 1)
        return [...hits];
    const kept = [];
    for (const hit of hits) {
        const tNorm = normalizeVi(hit.titleVi);
        const tWords = meaningfulTokenSet(tNorm);
        const sWords = meaningfulTokenSet(normalizeVi(hit.summaryVi.slice(0, 600)));
        let isDuplicate = false;
        for (const prev of kept) {
            // Never suppress cross-type structural records (e.g. lifecycle vs qa_bank) unless exact title match,
            // and never merge identical troubleshooting error titles from DIFFERENT modules (categoryVi).
            if (prev.hit.type !== hit.type && prev.tNorm !== tNorm)
                continue;
            if (hit.type === 'troubleshooting' && prev.hit.categoryVi !== hit.categoryVi)
                continue;
            if (hasContrastingRulePolarity(prev.tNorm, tNorm))
                continue;
            const qJac = tokenJaccard(prev.tWords, tWords);
            const aJac = tokenJaccard(prev.sWords, sWords);
            if (qJac >= 0.54 || (qJac >= 0.36 && aJac >= 0.42) || aJac >= 0.58) {
                isDuplicate = true;
                break;
            }
        }
        if (!isDuplicate) {
            kept.push({ hit, tNorm, tWords, sWords });
        }
    }
    return kept.map((k) => k.hit);
}
// Version-bound cache of public knowledge results only. Hashed query keys avoid
// retaining raw query text. Same search functions and ranking on a cache miss.
let hitsCount = 0, misses = 0;
export function cacheStats() { return { hits: hitsCount, misses, entries: resultCache.size }; }
const resultCache = new Map();
let resultCacheVersion;
function cachedSearch(key, compute) {
    const version = getQuestionAnswers();
    if (resultCacheVersion !== version) {
        resultCache.clear();
        resultCacheVersion = version;
    }
    const hashed = createHash('sha256').update(key).digest('hex');
    const found = resultCache.get(hashed), now = Date.now();
    if (found && now - found.time < 120000) {
        hitsCount++;
        resultCache.delete(hashed);
        resultCache.set(hashed, found);
        return found.hits.map(h => ({ ...h }));
    }
    misses++;
    const hits = compute();
    resultCache.delete(hashed);
    resultCache.set(hashed, { time: now, hits: hits.map(h => ({ ...h })) });
    while (resultCache.size > 128)
        resultCache.delete(resultCache.keys().next().value);
    return hits;
}
export function searchKnowledgeScopes(query, scopes, limit, split = true) {
    const literal = getQaIndex().exact.has(qaField(query).normalized);
    if (isOutOfDomainCodeOrInjectionProbe(query) || (!literal && externalPurpose(query)))
        return [];
    const clean = literal ? query : stripParentheticalNegation(stripConversationalPreamble(query));
    const exact = literal || getQaIndex().exact.has(qaField(clean).normalized);
    const focused = !exact && scopes.some(s => s === 'qa_bank' || s === 'lifecycle' || s === 'troubleshooting') ? reviewedRule(normalizeVi(clean)) : undefined;
    if (focused && (scopes.includes('qa_bank') || focused.review?.target || (scopes.includes('troubleshooting') && /^(?:stock|fund)\./.test(focused.referenceId))))
        return [focused];
    if (!split)
        return searchKnowledgeScopesInternal(clean, scopes, limit, split);
    return cachedSearch(JSON.stringify(['knowledge', clean, scopes, limit]), () => {
        const hits = searchKnowledgeScopesInternal(clean, scopes, limit, true);
        return exact ? hits : hits.filter(h => compatibleTopic(normalizeVi(clean), normalizeVi(h.titleVi + ' ' + h.categoryVi)));
    });
}
/** Selected permissions and business rules already have a safe complete detail record.
 * Do not make the caller rely on the compact index preview alone. */
function enrichStructuredHit(hit) {
    if (hit.type === 'phan_quyen') {
        const idx = getPermissionRulesIndex().find(r => r.id === hit.referenceId);
        const p = idx && getPermissionRulesByModule(idx.moduleId).find(r => r.id === idx.id);
        if (p)
            return { ...hit, summaryVi: summaryLines(p.descriptionVi, listLabel('Quyền hệ thống liên quan', p.requiredSystemPermissionsVi), listLabel('Điều kiện bắt buộc', p.mustSatisfyAllVi), listLabel('Một trong các điều kiện', p.satisfyAnyOfVi), listLabel('Trạng thái', p.stateConditionsVi), listLabel('Bị chặn khi', p.blockedWhenVi), listLabel('Lưu ý', p.notesVi)) };
    }
    if (hit.type === 'quy_tac_nghiep_vu') {
        const idx = getBusinessRulesIndex().find(r => r.id === hit.referenceId);
        const r = idx && getBusinessRulesByModule(idx.moduleId).find(x => x.id === idx.id);
        if (r)
            return { ...hit, summaryVi: summaryLines(r.descriptionVi, listLabel('Quy tắc', r.rulesVi), listLabel('Công thức', r.formulaVi), listLabel('Ngoại lệ hoặc bị chặn', r.blockedWhenVi), listLabel('Lưu ý', r.notesVi)) };
    }
    return hit;
}
const catalogCache = new Map();
function getPreparedCatalog(key, source, build) {
    const cached = catalogCache.get(key);
    if (cached?.source === source)
        return cached.rows;
    const rows = source.map((item) => {
        const built = build(item);
        const pNorm = normalizeVi(built.primary);
        const sNorm = normalizeVi(built.secondary);
        return {
            item,
            pNorm,
            sNorm,
            pWords: new Set(pNorm.split(' ')),
            sWords: new Set(sNorm.split(' ')),
            focusRecord: { title: built.title, focus: built.focus, detail: built.detail },
        };
    });
    catalogCache.set(key, { source, rows });
    return rows;
}
function scorePreparedViMatch(qNorm, rawTokens, tokens, pNorm, sNorm, pWords, sWords) {
    const inPrimary = (term) => (' ' + pNorm + ' ').includes(' ' + term + ' ');
    const inSecondary = (term) => (' ' + sNorm + ' ').includes(' ' + term + ' ');
    let score = 0;
    if (qNorm.length >= 3) {
        if (pNorm === qNorm)
            score += 100;
        else if (inPrimary(qNorm))
            score += 85;
        else if (inSecondary(qNorm))
            score += 35;
    }
    let matched = 0;
    for (const tok of tokens) {
        if (pWords.has(tok)) {
            score += 18;
            matched += 1;
        }
        else if (sWords.has(tok)) {
            score += 8;
            matched += 1;
        }
    }
    let rawMatched = 0;
    for (const w of rawTokens)
        if (pWords.has(w) || sWords.has(w))
            rawMatched += 1;
    if (rawTokens.length >= 2 && rawMatched < Math.min(2, rawTokens.length) && matched < 2)
        return 0;
    if (rawTokens.length >= 3 && rawTokens.length <= 5 && rawMatched < Math.ceil(rawTokens.length * 0.55) && !inPrimary(qNorm) && !inSecondary(qNorm))
        return 0;
    let primaryPairs = 0, secondaryPairs = 0;
    for (let i = 0; i + 1 < rawTokens.length; i++) {
        const phrase = rawTokens[i] + ' ' + rawTokens[i + 1];
        if (inPrimary(phrase))
            primaryPairs++;
        else if (inSecondary(phrase))
            secondaryPairs++;
    }
    score += Math.min(72, primaryPairs * 20) + Math.min(24, secondaryPairs * 7);
    if (tokens.length > 1 && matched >= Math.min(tokens.length, 3))
        score += 22;
    return score;
}
function scorePermissionPrepared(query, qNorm, rawTokens, tokens, row) {
    const rawScore = scorePreparedViMatch(qNorm, rawTokens, tokens, row.pNorm, row.sNorm, row.pWords, row.sWords);
    if (rawScore <= 0)
        return 0;
    const base = 220 * rawScore / (rawScore + 100);
    const focus = normalizePermissionAction(query)
        .replace(/^.*?\b(?:ai co quyen|ai duoc phep|ai duoc|can (?:duoc )?cap quyen|can quyen|quyen)\b\s*/, '')
        .replace(/^(?:he thong )?(?:nao )?(?:de |cho )?/, '')
        .replace(/\b(?:trong getfly(?: crm)?|tren getfly(?: crm)?|cua nguoi khac|thi sao|nhu the nao)\b\s*$/g, '')
        .trim();
    const actionNorm = normalizePermissionAction(row.item.actionVi);
    const entityNorm = normalizeVi(row.item.entityVi);
    if (!focus || !actionNorm)
        return base;
    if (focus === actionNorm)
        return PERMISSION_DIRECT_MATCH_FLOOR + Math.min(100, base);
    const [verb, ...objectParts] = focus.split(' ');
    const object = objectParts.join(' ');
    if (verb && object === 'don hang' && /^(?:don hang ban|don hang mua)$/.test(entityNorm)
        && actionNorm === verb + ' ' + entityNorm)
        return PERMISSION_DIRECT_MATCH_FLOOR + Math.min(100, base);
    if (verb && object && entityNorm === object && actionNorm.startsWith(verb + ' '))
        return base + 90;
    return base;
}
function detectQueryIntentBoost(query) {
    const intent = detectQueryIntent(query);
    if (!intent.primary)
        return () => 0;
    return (hit) => {
        if (hit.score >= 800)
            return 0; // Never disturb exact editorial or overview matches.
        let bonus = 0;
        if (intent.has('formula')) {
            if (hit.type === 'quy_tac_nghiep_vu' && hit.categoryVi.startsWith('Công thức & Tính toán'))
                bonus += 40;
            else if (hit.type === 'qa_bank' && hit.categoryVi.includes('Công thức tính'))
                bonus += 12;
        }
        if (intent.has('troubleshooting')) {
            if (hit.type === 'troubleshooting')
                bonus += 24;
            else if (hit.type === 'qa_bank' && hit.categoryVi.includes('Xử lý lỗi'))
                bonus += 12;
        }
        if (intent.has('lifecycle')) {
            if (hit.type === 'lifecycle')
                bonus += 48;
            else if (hit.type === 'qa_bank' && hit.categoryVi.includes('Trạng thái'))
                bonus += 12;
            else if (intent.primary === 'lifecycle' && !intent.has('troubleshooting') && hit.type === 'troubleshooting')
                bonus -= 10;
        }
        if (intent.has('creation_flow')) {
            if (hit.type === 'creation_flow')
                bonus += 36;
            else if (hit.type === 'qa_bank' && hit.categoryVi.includes('Nguồn tạo'))
                bonus += 14;
            else if (intent.primary === 'creation_flow' && !intent.has('permission') && (hit.type === 'phan_quyen' || (hit.type === 'qa_bank' && hit.categoryVi.includes('Phân quyền'))))
                bonus -= 18;
        }
        if (intent.has('permission')) {
            if (hit.type === 'phan_quyen')
                bonus += 32;
            else if (hit.type === 'qa_bank' && hit.categoryVi.includes('Phân quyền'))
                bonus += 16;
            else if (intent.primary === 'permission' && !intent.has('creation_flow') && (hit.type === 'creation_flow' || (hit.type === 'qa_bank' && hit.categoryVi.includes('Nguồn tạo'))))
                bonus -= 16;
            if (intent.primary === 'permission' && !intent.has('troubleshooting') && (hit.type === 'troubleshooting' || (hit.type === 'qa_bank' && (/^(?:tai sao|vi sao)\b/.test(normalizeVi(hit.titleVi)) || hit.categoryVi.includes('Xử lý lỗi')))))
                bonus -= 18;
            if (intent.primary === 'permission' && hit.type === 'qa_bank' && hit.categoryVi.includes('Kiểm tra dữ liệu') && !/\b(?:bat buoc|bo trong|hop le|dinh dang)\b/.test(normalizeVi(query)))
                bonus -= 22;
        }
        if (intent.has('setting')) {
            if (hit.type === 'setting')
                bonus += 24;
            else if (hit.type === 'qa_bank' && hit.categoryVi.includes('Cài đặt'))
                bonus += 12;
        }
        if (intent.has('automation')) {
            if (hit.type === 'tu_dong_hoa')
                bonus += 24;
            else if (hit.type === 'qa_bank' && hit.categoryVi.includes('Tự động hóa'))
                bonus += 12;
        }
        return bonus;
    };
}
function searchVietnameseLogicInternal(rawQuery, scope = 'all', limit = 15) {
    if (isOutOfDomainCodeOrInjectionProbe(rawQuery))
        return [];
    const query = stripParentheticalNegation(stripConversationalPreamble(rawQuery));
    const tokens = tokenizeVi(query);
    if (tokens.length === 0 && query.trim().length === 0)
        return [];
    // No other scope can outrank a verified exact question/alias. Avoid scanning
    // the full permission/rules catalogs when the caller wants only that answer.
    if (scope === 'all' && limit === 1 && getQaIndex().exact.has(qaField(query).normalized)) {
        return searchKnowledgeScopes(query, ['qa_bank'], 1);
    }
    if (scope === 'all' && limit > 1 && namedProviderCount(query) <= 1 && isKiotVietComparison(query) && !getQaIndex().exact.has(qaField(query).normalized)) {
        return searchKnowledgeScopes(query, KNOWLEDGE_SCOPES, limit);
    }
    const activeKnowledge = KNOWLEDGE_SCOPES.filter((item) => scope === 'all' || scope === item);
    const hits = searchKnowledgeScopes(query, activeKnowledge, scope === 'all' && limit >= 4 ? Math.min(40, limit * 3) : limit, false);
    const qNorm = normalizeVi(query);
    const rawTokens = Array.from(meaningfulTokenSet(qNorm));
    const variant = naturalQueryVariant(query);
    const focusRecordByHit = new WeakMap();
    if (scope === 'all' || scope === 'permission') {
        const rows = getPreparedCatalog('permission', getPermissionRulesIndex(), (p) => ({
            primary: `${p.titleVi} ${p.actionVi} ${p.entityVi}`,
            secondary: p.summaryVi,
            title: p.titleVi,
            focus: `${p.titleVi} Phân quyền • ${p.moduleNameVi}`,
            detail: p.summaryVi,
        }));
        for (const row of rows) {
            const score = scorePermissionPrepared(query, qNorm, rawTokens, tokens, row);
            if (score > 0) {
                const hit = {
                    type: 'phan_quyen',
                    titleVi: row.item.titleVi,
                    categoryVi: `Phân quyền • ${row.item.moduleNameVi}`,
                    summaryVi: row.item.summaryVi,
                    referenceId: row.item.id,
                    score: score + 18,
                };
                focusRecordByHit.set(hit, row.focusRecord);
                hits.push(hit);
            }
        }
    }
    if (scope === 'all' || scope === 'rule') {
        const rows = getPreparedCatalog('rule', getBusinessRulesIndex(), (r) => {
            const catLabel = r.category === 'calculation'
                ? 'Công thức & Tính toán'
                : r.category === 'validation'
                    ? 'Kiểm tra dữ liệu'
                    : 'Điều kiện trạng thái';
            return {
                primary: r.searchKeywordsVi,
                secondary: r.summaryVi,
                title: r.titleVi,
                focus: `${r.titleVi} ${catLabel} • ${r.moduleNameVi}`,
                detail: `${r.searchKeywordsVi} ${r.summaryVi}`,
            };
        });
        for (const row of rows) {
            const r = row.item;
            const score = scorePreparedViMatch(qNorm, rawTokens, tokens, row.pNorm, row.sNorm, row.pWords, row.sWords);
            if (score > 0) {
                const catLabel = r.category === 'calculation'
                    ? 'Công thức & Tính toán'
                    : r.category === 'validation'
                        ? 'Kiểm tra dữ liệu'
                        : 'Điều kiện trạng thái';
                const hit = {
                    type: 'quy_tac_nghiep_vu',
                    titleVi: r.titleVi,
                    categoryVi: `${catLabel} • ${r.moduleNameVi}`,
                    summaryVi: r.summaryVi,
                    referenceId: r.id,
                    score: score + 16,
                };
                focusRecordByHit.set(hit, row.focusRecord);
                hits.push(hit);
            }
        }
    }
    if (scope === 'all' || scope === 'status') {
        const rows = getPreparedCatalog('status', getStatuses(), (st) => ({
            primary: `${st.groupVi} ${st.labelVi}`,
            secondary: st.value,
            title: `${st.labelVi} (Giá trị: ${st.value})`,
            focus: `${st.labelVi} (Giá trị: ${st.value}) Định nghĩa / Phân loại • ${st.groupVi}`,
            detail: `${st.groupVi}: ${st.labelVi}`,
        }));
        for (const row of rows) {
            const st = row.item;
            const score = scorePreparedViMatch(qNorm, rawTokens, tokens, row.pNorm, row.sNorm, row.pWords, row.sWords);
            if (score > 0) {
                const hit = {
                    type: 'trang_thai',
                    titleVi: `${st.labelVi} (Giá trị: ${st.value})`,
                    categoryVi: `Định nghĩa / Phân loại • ${st.groupVi}`,
                    summaryVi: `${st.groupVi}: ${st.labelVi}`,
                    referenceId: `${st.groupVi}:${st.value}`,
                    score: score + 10,
                };
                focusRecordByHit.set(hit, row.focusRecord);
                hits.push(hit);
            }
        }
    }
    if (scope === 'all' || scope === 'field') {
        const rows = getPreparedCatalog('field', getDataFieldGroups(), (grp) => ({
            primary: `${grp.titleVi} ${grp.moduleNameVi}`,
            secondary: `${grp.descriptionVi} ${grp.fieldsVi.slice(0, 12).join(' ')}`,
            title: grp.titleVi,
            focus: `${grp.titleVi} Trường dữ liệu • ${grp.moduleNameVi}`,
            detail: grp.fieldsVi.slice(0, 4).join('; '),
        }));
        for (const row of rows) {
            const grp = row.item;
            const score = scorePreparedViMatch(qNorm, rawTokens, tokens, row.pNorm, row.sNorm, row.pWords, row.sWords);
            if (score > 0) {
                const hit = {
                    type: 'truong_du_lieu',
                    titleVi: grp.titleVi,
                    categoryVi: `Trường dữ liệu • ${grp.moduleNameVi}`,
                    summaryVi: grp.fieldsVi.slice(0, 4).join('; '),
                    referenceId: grp.id,
                    score: score + 8,
                };
                focusRecordByHit.set(hit, row.focusRecord);
                hits.push(hit);
            }
        }
    }
    if (scope === 'all' || scope === 'screen') {
        const rows = getPreparedCatalog('screen', getScreens(), (sc) => {
            const summary = sc.requiredPermissionsVi.length > 0
                ? `Yêu cầu quyền: ${sc.requiredPermissionsVi.join(', ')}`
                : 'Màn hình tính năng';
            return {
                primary: `${sc.screenNameVi} ${sc.featureGroupVi}`,
                secondary: `${sc.requiredPermissionsVi.join(' ')} ${sc.requiredModulesVi.join(' ')}`,
                title: sc.screenNameVi,
                focus: `${sc.screenNameVi} Màn hình • ${sc.featureGroupVi}`,
                detail: summary,
            };
        });
        for (const row of rows) {
            const sc = row.item;
            const score = scorePreparedViMatch(qNorm, rawTokens, tokens, row.pNorm, row.sNorm, row.pWords, row.sWords);
            if (score > 0) {
                const hit = {
                    type: 'man_hinh',
                    titleVi: sc.screenNameVi,
                    categoryVi: `Màn hình • ${sc.featureGroupVi}`,
                    summaryVi: sc.requiredPermissionsVi.length > 0
                        ? `Yêu cầu quyền: ${sc.requiredPermissionsVi.join(', ')}`
                        : 'Màn hình tính năng',
                    referenceId: sc.id,
                    score,
                };
                focusRecordByHit.set(hit, row.focusRecord);
                hits.push(hit);
            }
        }
    }
    if (scope === 'all' || scope === 'automation') {
        const rows = getPreparedCatalog('automation', getAutomations(), (auto) => ({
            primary: `${auto.triggerEventVi} ${auto.moduleNameVi}`,
            secondary: `${auto.descriptionVi} ${auto.automaticActionsVi.join(' ')}`,
            title: `Khi ${auto.triggerEventVi}`,
            focus: `Khi ${auto.triggerEventVi} Xử lý tự động • ${auto.moduleNameVi}`,
            detail: auto.automaticActionsVi.slice(0, 4).join('; '),
        }));
        for (const row of rows) {
            const auto = row.item;
            const score = scorePreparedViMatch(qNorm, rawTokens, tokens, row.pNorm, row.sNorm, row.pWords, row.sWords);
            if (score > 0) {
                const hit = {
                    type: 'tu_dong_hoa',
                    titleVi: `Khi ${auto.triggerEventVi}`,
                    categoryVi: `Xử lý tự động • ${auto.moduleNameVi}`,
                    summaryVi: auto.automaticActionsVi.slice(0, 4).join('; '),
                    referenceId: auto.id,
                    score,
                };
                focusRecordByHit.set(hit, row.focusRecord);
                hits.push(hit);
            }
        }
    }
    if (scope === 'all' || scope === 'doc') {
        const docsKey = scope === 'doc' ? 'discoverable_docs' : 'docs';
        const docsSource = scope === 'doc' ? getDiscoverableDocs() : getDocsIndex();
        const rows = getPreparedCatalog(docsKey, docsSource, (d) => ({
            primary: d.titleVi,
            secondary: `${d.headingsVi.join(' ')} ${d.summaryVi}`,
            title: d.titleVi,
            focus: `${d.titleVi} ${d.categoryVi}`,
            detail: d.summaryVi || d.headingsVi.slice(0, 4).join(' • '),
        }));
        for (const row of rows) {
            const d = row.item;
            const score = isGoogleSheetTopic(query) && isGoogleSheetTopic(d.titleVi)
                ? 300
                : scorePreparedViMatch(qNorm, rawTokens, tokens, row.pNorm, row.sNorm, row.pWords, row.sWords);
            if (score > 0) {
                const hit = {
                    type: 'tai_lieu',
                    titleVi: d.titleVi,
                    categoryVi: d.categoryVi,
                    summaryVi: d.summaryVi || d.headingsVi.slice(0, 4).join(' • '),
                    referenceId: d.id,
                    score: score + 10,
                };
                focusRecordByHit.set(hit, row.focusRecord);
                hits.push(hit);
            }
        }
    }
    if (scope === 'all' || scope === 'changelog') {
        const rows = getPreparedCatalog('changelog', getChangelogsIndex(), (cl) => ({
            primary: `${cl.date} ${cl.affectedModulesVi.join(' ')}`,
            secondary: '',
            title: `Cập nhật nghiệp vụ ngày ${cl.date}`,
            focus: `Cập nhật nghiệp vụ ngày ${cl.date} Nhật ký cập nhật`,
            detail: cl.affectedModulesVi.join(', ') || 'Cập nhật hệ thống',
        }));
        for (const row of rows) {
            const cl = row.item;
            const score = scorePreparedViMatch(qNorm, rawTokens, tokens, row.pNorm, row.sNorm, row.pWords, row.sWords);
            if (score > 0) {
                const hit = {
                    type: 'cap_nhat',
                    titleVi: `Cập nhật nghiệp vụ ngày ${cl.date}`,
                    categoryVi: 'Nhật ký cập nhật',
                    summaryVi: cl.affectedModulesVi.join(', ') || 'Cập nhật hệ thống',
                    referenceId: cl.markdownFile,
                    score,
                };
                focusRecordByHit.set(hit, row.focusRecord);
                hits.push(hit);
            }
        }
    }
    // Re-score older indexes on their actual customer-facing text to avoid
    // unrelated keyword or synonym overlap dominating aggregate results.
    const allCtx = scope === 'all' ? analyzeBusinessQuery(query) : null;
    const intentBoost = scope === 'all' ? detectQueryIntentBoost(allCtx.query.expandedForSearch) : () => 0;
    const allRoute = scope === 'all' ? allCtx.route : null;
    const pqAllDirect = scope === 'all' ? prepareFocusQuery(query) : null;
    const pqAllVariant = scope === 'all' && variant ? prepareFocusQuery(variant) : null;
    const relevant = scope !== 'all' ? hits : hits.flatMap((hit) => {
        if (KNOWLEDGE_SCOPES.some((kind) => kind === hit.type)) {
            const boost = intentBoost(hit);
            return [boost ? { ...hit, score: Math.max(1, hit.score + boost) } : hit];
        }
        const focusRec = focusRecordByHit.get(hit) ?? {
            title: hit.titleVi, focus: hit.titleVi + ' ' + hit.categoryVi, detail: hit.summaryVi,
        };
        const directLexical = focusScorePrepared(pqAllDirect, focusRec);
        const variantLexical = pqAllVariant ? Math.max(0, focusScorePrepared(pqAllVariant, focusRec) - 6) : 0;
        const lexical = Math.max(directLexical, variantLexical);
        const permissionExact = hit.type === 'phan_quyen' && hit.score >= PERMISSION_DIRECT_MATCH_FLOOR;
        const score = permissionExact ? Math.max(180, lexical) : lexical;
        if (!score)
            return [];
        const weight = hit.type === 'phan_quyen' ? 21 : hit.type === 'quy_tac_nghiep_vu' ? 14 : 8;
        const routeDelta = allRoute ? Math.round(allRoute.scoreHit(normalizeVi(hit.titleVi), normalizeVi(hit.categoryVi)) * 0.75) : 0;
        const rescored = { ...hit, score: score + weight + routeDelta };
        const boost = intentBoost(rescored);
        const finalScore = rescored.score + boost;
        if (finalScore <= 0)
            return [];
        return [{ ...rescored, score: finalScore }];
    });
    const filteredRelevant = relevant
        .filter((h) => !hasSevereDiacriticCollision(query, `${h.titleVi} ${h.categoryVi} ${h.summaryVi.slice(0, 500)}`))
        .filter((h) => !(h.type !== 'tai_lieu' && h.type !== 'playbook' && isUnrequestedThirdPartyHit(query, h.titleVi, h.categoryVi)))
        .filter((h) => !(allRoute?.isSingleModule && h.score < 800 && isForeignModuleHit(allRoute, h.titleVi, h.categoryVi)));
    const sortedRaw = filterNamedIntegration(query, filteredRelevant)
        .sort((a, b) => b.score - a.score || a.titleVi.localeCompare(b.titleVi, 'vi') || a.referenceId.localeCompare(b.referenceId));
    const sorted = rankEvidenceCandidates(query, deduplicateSearchHits(sortedRaw), limit);
    const clauses = scope === 'all' ? incidentClauses(query, limit) : [];
    const final = clauses.length ? joinIncidentEvidence(query, sorted, clauses.map(q => searchKnowledgeScopes(q, activeKnowledge, Math.min(limit, 6), false)), limit) : sorted;
    return final.map(enrichStructuredHit);
}
export function searchVietnameseLogic(query, scope = 'all', limit = 15) {
    const literal = getQaIndex().exact.has(qaField(query).normalized);
    if (isOutOfDomainCodeOrInjectionProbe(query) || (!literal && externalPurpose(query)))
        return [];
    const clean = literal ? query : stripParentheticalNegation(stripConversationalPreamble(query));
    const exact = literal || getQaIndex().exact.has(qaField(clean).normalized);
    if (exact && scope === 'all' && limit === 1 && !isOutOfDomainCodeOrInjectionProbe(query))
        return searchQaIndex(clean).slice(0, 1);
    const norm = normalizeVi(clean);
    const focused = !exact && scope === 'all' ? reviewedRule(norm) : undefined;
    if (focused)
        return [focused];
    return cachedSearch(JSON.stringify(['all', clean, scope, limit]), () => {
        const hits = searchVietnameseLogicInternal(clean, scope, limit);
        return exact ? hits : hits.filter(h => compatibleTopic(norm, normalizeVi(h.titleVi + ' ' + h.categoryVi)));
    });
}
