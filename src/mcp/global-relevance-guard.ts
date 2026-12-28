import { withoutModuleLabel } from './business-focus.js';
import type { RuleReview } from './reviewed-rules.js';
/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Global Relevance Guard 2.0 (Sections 3, 4 & 5).
 *              Combines:
 *              1. Semantic Query Structure Analysis (Primary Action/Object vs Secondary Entity/Instrument)
 *                 so a secondary CRM entity ("bằng dữ liệu khách hàng", "từ đơn hàng") NEVER overrides
 *                 an ungrounded/non-CRM primary capability ("dự báo động đất", "điều khiển vệ tinh", ...).
 *              2. Corpus Statistical Vocabulary Grounding (diacritic-aware IDF & bigram DF — ZERO hardcoded
 *                 OOD topic blacklists).
 *              3. Candidate-Level Relevance Validation (drops candidates matching only boilerplate or
 *                 only secondary entities while missing the primary action/object).
 *              4. Answer Completeness Validation (prevents ANSWER_FOUND when an explicit channel/field
 *                 requirement such as API is missing from retrieved evidence).
 */

import type { AnswerStatus } from './answer-status.js';
import { validateAnswerCompleteness, type CompletenessValidationResult } from './answer-completeness.js';
import { getCorpusVocabulary, GENERIC_NON_DOMAIN_WORDS } from './domain-classifier.js';
import {
  stripConversationalPreamble,
  stripParentheticalNegation,
  type ExtractedBusinessContext,
} from './query-pipeline.js';
import { analyzeQuerySemantics, type StructuredQuerySemantics } from './query-semantics.js';

/**
 * Ultra-generic Vietnamese function/meta words that can form high-DF corpus bigrams
 * (e.g. "thời gian", "dữ liệu", "hệ thống", "kết quả", "thông tin") even inside a
 * completely non-CRM query. A bigram composed exclusively of these generic words
 * MUST NOT by itself vouch for CRM domain grounding.
 */
const GENERIC_BIGRAM_WORDS: ReadonlySet<string> = new Set([
  'thoi', 'gian', 'du', 'lieu', 'thong', 'tin', 'he', 'thong', 'phan', 'mem',
  'ket', 'qua', 'tinh', 'nang', 'chuc', 'quy', 'trinh', 'cong', 'cu', 'tu', 'dong',
  'so', 'luong', 'muc', 'do', 'phuong', 'phap', 'dieu', 'kien', 'xu', 'ly', 'ho', 'tro',
  'xac', 'dinh', 'toan', 'kiem', 'tra', 'loai', 'tim', 'bao', 'doan',
]);

function isNonGenericStrongBigram(bg: string, bigramDf: ReadonlyMap<string, number>): boolean {
  if ((bigramDf.get(bg) ?? 0) < 15) return false;
  const parts = bg.split(' ').map((w) => stripDiacriticsSimple(w));
  if (parts.length === 2 && GENERIC_BIGRAM_WORDS.has(parts[0]!) && GENERIC_BIGRAM_WORDS.has(parts[1]!)) {
    return false;
  }
  return true;
}

export interface GuardCandidate {
  titleVi: string;
  categoryVi: string;
  summaryVi: string;
  score: number;
  relatedOnly?: boolean;
  review?: RuleReview;
}

export interface GlobalGuardResult<T extends GuardCandidate> {
  status: AnswerStatus;
  accepted: T[];
  rejectedCount: number;
  reasonVi: string;
  semantics: StructuredQuerySemantics;
  completeness: CompletenessValidationResult;
}

const FRAMING_PHRASES_DIA: ReadonlyArray<RegExp> = [
  /\b(?:làm\s+sao|tại\s+sao|vì\s+sao|ra\s+sao|như\s+thế\s+nào|thế\s+nào|có\s+thể|có\s+phải|có\s+được|được\s+không|hay\s+không|là\s+gì|tích\s+hợp|tính\s+năng|chức\s+năng|hỗ\s+trợ|hệ\s+thống|phần\s+mềm|ứng\s+dụng|công\s+cụ|hướng\s+dẫn\s+cách|hướng\s+dẫn|quy\s+trình\s+thực\s+hiện|chi\s+tiết\s+từng\s+bước|từng\s+bước|getfly\s+crm\s+v6|getfly\s+crm|getfly|crm)\b/giu,
];

const FRAMING_SINGLE_DIA: ReadonlySet<string> = new Set([
  'getfly', 'crm', 'v6', 'có', 'không', 'tự', 'được', 'bị', 'là', 'gì', 'ở', 'đâu',
  'khi', 'nào', 'của', 'cho', 'với', 'và', 'hay', 'hoặc', 'trong', 'trên', 'từ', 'về',
  'để', 'những', 'các', 'một', 'này', 'đó', 'thì', 'mà', 'nếu', 'đã', 'chưa', 'sẽ',
  'đang', 'phải', 'cần', 'muốn', 'hãy', 'giúp', 'tôi', 'mình', 'em', 'anh', 'chị', 'bạn',
  'tích', 'hợp', 'tính', 'năng', 'chức', 'hỗ', 'trợ', 'hệ', 'thống', 'phần', 'mềm',
  'cách', 'làm', 'dùng', 'chạy', 'dữ', 'liệu', 'thông', 'tin', 'người', 'hiện', 'tại',
  'hướng', 'dẫn', 'chi', 'tiết', 'từng', 'bước', 'thực', 'bằng',
]);

function stripDiacriticsSimple(input: string): string {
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

export function extractSubjectTokens(rawQuery: string): {
  hasDiacritics: boolean;
  subjectTokens: string[];
  subjectBigrams: string[];
} {
  const nfc = rawQuery.normalize('NFC').toLowerCase();
  const hasDiacritics = /[^\u0000-\u007f]/.test(nfc);

  let cleaned = nfc;
  if (hasDiacritics) {
    for (const re of FRAMING_PHRASES_DIA) {
      cleaned = cleaned.replace(re, ' ');
    }
  } else {
    cleaned = cleaned.replace(
      /\b(?:lam\s+sao|tai\s+sao|vi\s+sao|ra\s+sao|nhu\s+the\s+nao|the\s+nao|co\s+the|co\s+phai|duoc\s+khong|hay\s+khong|la\s+gi|tich\s+hop|tinh\s+nang|chuc\s+nang|ho\s+tro|he\s+thong|phan\s+mem|huong\s+dan\s+cach|huong\s+dan|quy\s+trinh\s+thuc\s+hien|chi\s+tiet\s+tung\s+buoc|tung\s+buoc|getfly\s+crm\s+v6|getfly\s+crm|getfly|crm)\b/g,
      ' ',
    );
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
  const subjectBigrams: string[] = [];
  for (let i = 0; i + 1 < subjectTokens.length; i++) {
    subjectBigrams.push(`${subjectTokens[i]!} ${subjectTokens[i + 1]!}`);
  }

  return { hasDiacritics, subjectTokens, subjectBigrams };
}

export interface UngroundedFeatureAssessment {
  isUngroundedOutOfDomain: boolean;
  zeroDfBigramCount: number;
  ultraRareBigramCount: number;
  totalBigrams: number;
  oovSubjectTokenCount: number;
  reasonVi: string | null;
}

/**
 * Purely statistical, zero-blacklist assessment of whether a query's PRIMARY CAPABILITY
 * (with any secondary instrumental CRM data clause stripped!) refers to an ungrounded/non-CRM
 * capability outside Getfly CRM v6's corpus vocabulary.
 */
export function assessUngroundedFeatureSubject(
  rawQuery: string,
  normalizedQuery: string,
  hasMatchedModuleOrEntity: boolean,
): UngroundedFeatureAssessment {
  const vocab = getCorpusVocabulary();
  if (vocab.exactQaSet.has(normalizedQuery)) {
    return {
      isUngroundedOutOfDomain: false,
      zeroDfBigramCount: 0,
      ultraRareBigramCount: 0,
      totalBigrams: 0,
      oovSubjectTokenCount: 0,
      reasonVi: null,
    };
  }

  const cleanRaw = stripParentheticalNegation(stripConversationalPreamble(rawQuery));
  const sem = analyzeQuerySemantics(cleanRaw);

  // CRITICAL v9.0 UPGRADE (Section 3.2):
  // If the query has a secondary instrumental clause ("bằng dữ liệu khách hàng", "từ dữ liệu đơn hàng", ...)
  // evaluate the PRIMARY CAPABILITY CLAUSE independently ("dự báo động đất", "điều khiển vệ tinh", ...)
  // so Secondary Entity NEVER masks an ungrounded Primary Intent!
  if (sem.secondaryInstrumentClause && sem.primaryCapabilityClause) {
    const purpose=stripDiacriticsSimple(sem.primaryCapabilityClause.toLowerCase()).replace(/[^a-z0-9 ]/g,' ').trim();
    const purposeWords=purpose.split(/\s+/);
    const unknownPurpose=purposeWords.length>=3 && !purposeWords.slice(1).some((w,i)=>vocab.bigramDf.has(purposeWords[i]+' '+w));
    const targetPhrase = sem.primaryObject && sem.primaryObject.length >= 3 ? sem.primaryObject : sem.primaryCapabilityClause;
    const prim = extractSubjectTokens(targetPhrase);
    const pWordDf = prim.hasDiacritics ? vocab.diaWordDf : vocab.wordDf;
    const pBigramDf = prim.hasDiacritics ? vocab.diaBigramDf : vocab.bigramDf;
    const pOov = prim.subjectTokens.filter((t) => (pWordDf.get(t) ?? 0) === 0);
    const pZeroBgs = prim.subjectBigrams.filter((bg) => (pBigramDf.get(bg) ?? 0) === 0);
    const pNonGenericStrongBgs = prim.subjectBigrams.filter((bg) => isNonGenericStrongBigram(bg, pBigramDf));
    // A common verb or CRM instrument alone does not establish a capability.
    // Require corpus support for the object at the end of a purpose clause.
    const weakObject = prim.subjectBigrams.length>=3 &&
      (pBigramDf.get(prim.subjectBigrams.at(-1)!)??0)<=1 &&
      prim.subjectBigrams.every(bg=>(pBigramDf.get(bg)??0)<25) &&
      !sem.primaryAction;
    const pZeroRatio = prim.subjectBigrams.length > 0 ? pZeroBgs.length / prim.subjectBigrams.length : 0;

    if (
      weakObject || unknownPurpose || (pNonGenericStrongBgs.length === 0 &&
        (pOov.length >= 1 || (prim.subjectBigrams.length >= 2 && pZeroBgs.length >= 2 && pZeroRatio >= 0.5))) ||
      pOov.length >= 2 ||
      (pZeroBgs.length >= 2 && pZeroRatio >= 0.65 && pNonGenericStrongBgs.length <= 1)
    ) {
      return {
        isUngroundedOutOfDomain: true,
        zeroDfBigramCount: pZeroBgs.length,
        ultraRareBigramCount: pZeroBgs.length,
        totalBigrams: prim.subjectBigrams.length,
        oovSubjectTokenCount: pOov.length,
        reasonVi: `Ý định chính ("${sem.primaryCapabilityClause}") không thuộc phạm vi nghiệp vụ Getfly CRM v6 (dù có nhắc tới dữ liệu phụ "${sem.secondaryEntities.join(', ') || sem.secondaryInstrumentClause}")`,
      };
    }
  }

  // Standard unrouted check when no CRM module/entity matched
  if (hasMatchedModuleOrEntity) {
    return {
      isUngroundedOutOfDomain: false,
      zeroDfBigramCount: 0,
      ultraRareBigramCount: 0,
      totalBigrams: 0,
      oovSubjectTokenCount: 0,
      reasonVi: null,
    };
  }

  const { hasDiacritics, subjectTokens, subjectBigrams } = extractSubjectTokens(cleanRaw);
  const wordDf = hasDiacritics ? vocab.diaWordDf : vocab.wordDf;
  const bigramDf = hasDiacritics ? vocab.diaBigramDf : vocab.bigramDf;

  const oovSubjectTokens = subjectTokens.filter((t) => (wordDf.get(t) ?? 0) === 0);
  const zeroDfBigrams = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) === 0);
  const ultraRareBigrams = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) <= 3);

  const totalBigrams = subjectBigrams.length;
  const zeroRatio = totalBigrams > 0 ? zeroDfBigrams.length / totalBigrams : 0;
  const strongBigrams = subjectBigrams.filter((bg) => isNonGenericStrongBigram(bg, bigramDf)).length;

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

  const ultraRareRatio = totalBigrams > 0 ? ultraRareBigrams.length / totalBigrams : 0;

  if (
    subjectTokens.length <= 8 &&
    totalBigrams >= 3 &&
    strongBigrams === 0 &&
    ((zeroDfBigrams.length >= 3 && zeroRatio >= 0.65) ||
      (zeroDfBigrams.length >= 2 && ultraRareBigrams.length >= 3 && ultraRareRatio >= 0.75))
  ) {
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

function tokenizeDocForGuard(text: string, preserveDiacritics: boolean): Set<string> {
  const norm = preserveDiacritics
    ? text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    : stripDiacriticsSimple(text);
  return new Set(norm.split(/\s+/).filter((w) => w.length >= 2));
}

const EMPTY_COMPLETENESS: CompletenessValidationResult = {
  requirements: [],
  verifiedCount: 0,
  missingRequirements: [],
  coverageRatio: 0,
  recommendedStatus: 'OUT_OF_DOMAIN',
  missingNoteVi: null,
};

/**
 * Post-Retrieval Global Relevance Guard 2.0 applied uniformly across all retrieval tools.
 * Enforces:
 * 1. Primary Intent / Primary Action-Object Grounding (even when Secondary CRM Entity is present).
 * 2. Candidate-Level Substantive Overlap Validation (rejects boilerplate-only & secondary-entity-only hits).
 * 3. Answer Completeness Validation (downgrades ANSWER_FOUND -> PARTIAL_ANSWER / INSUFFICIENT_EVIDENCE
 *    whenever an explicit channel/field requirement in the query is unverified in accepted candidates).
 */
export function applyGlobalRelevanceGuard<T extends GuardCandidate>(
  rawQuery: string,
  ctx: ExtractedBusinessContext,
  candidates: readonly T[],
): GlobalGuardResult<T> {
  const cleanQuery = stripParentheticalNegation(stripConversationalPreamble(rawQuery));
  const top = candidates[0];
  const requirements = top?.review && (top.review.permissions.length || top.review.validation?.length)
    ? withoutModuleLabel(cleanQuery, top.categoryVi) : cleanQuery;
  const semantics = analyzeQuerySemantics(requirements);

  if (!rawQuery || rawQuery.trim().length < 2) {
    return {
      status: 'INVALID_QUERY',
      accepted: [],
      rejectedCount: candidates.length,
      reasonVi: 'Câu hỏi quá ngắn hoặc không hợp lệ.',
      semantics,
      completeness: { ...EMPTY_COMPLETENESS, recommendedStatus: 'INVALID_QUERY' },
    };
  }

  if (ctx.isOutOfScope) {
    return {
      status: 'OUT_OF_DOMAIN',
      accepted: [],
      rejectedCount: candidates.length,
      reasonVi: ctx.domain.reasonVi || 'Câu hỏi nằm ngoài phạm vi nghiệp vụ Getfly CRM v6.',
      semantics,
      completeness: EMPTY_COMPLETENESS,
    };
  }

  const vocab = getCorpusVocabulary();
  const hasMatchedModuleOrEntity = ctx.route.matched.length > 0 || ctx.entities.length > 0;
  const ungrounded = assessUngroundedFeatureSubject(cleanQuery, ctx.query.normalized, hasMatchedModuleOrEntity);
  if (ungrounded.isUngroundedOutOfDomain) {
    return {
      status: 'OUT_OF_DOMAIN',
      accepted: [],
      rejectedCount: candidates.length,
      reasonVi: ungrounded.reasonVi ?? 'Câu hỏi nằm ngoài phạm vi nghiệp vụ Getfly CRM v6.',
      semantics,
      completeness: EMPTY_COMPLETENESS,
    };
  }

  // Secondary-Entity Hijack Guard (handles queries WITH CRM entity + unrelated non-CRM action/object
  // even WITHOUT "bằng dữ liệu", e.g., "Đơn hàng có thể điều khiển vệ tinh không?" or "Khách hàng dự báo động đất"):
  const rule=candidates[0]?.review;
  if (rule) {
    const hit=candidates[0]!;
    const completeness=validateAnswerCompleteness(semantics,[hit.titleVi+' '+hit.categoryVi+' '+hit.summaryVi],rule.status);
    const status=rule.status==='ANSWER_FOUND'?completeness.recommendedStatus:rule.status;
    const reasonVi=[...rule.missing,completeness.missingNoteVi].filter(Boolean).join(' ');
    return {status, accepted:[hit], rejectedCount:candidates.length-1, reasonVi, semantics,
      completeness:{...completeness,recommendedStatus:status,missingNoteVi:reasonVi||null}};
  }
  // Inspect primaryObject tokens when primaryAction + primaryObject exist and have zero-DF corpus bigrams!
  let ungroundedPrimaryObjectTokens: string[] = [];
  if (!vocab.exactQaSet.has(ctx.query.normalized) && hasMatchedModuleOrEntity && semantics.primaryAction && semantics.primaryObject) {
    const objSubj = extractSubjectTokens(`${semantics.primaryAction} ${semantics.primaryObject}`);
    const objWordDf = objSubj.hasDiacritics ? vocab.diaWordDf : vocab.wordDf;
    const objBigramDf = objSubj.hasDiacritics ? vocab.diaBigramDf : vocab.bigramDf;
    const objZeroWords = objSubj.subjectTokens.filter((t) => (objWordDf.get(t) ?? 0) === 0);
    const objZeroBgs = objSubj.subjectBigrams.filter((bg) => (objBigramDf.get(bg) ?? 0) === 0);
    const objStrongBgs = objSubj.subjectBigrams.filter((bg) => isNonGenericStrongBigram(bg, objBigramDf));
    if (
      objSubj.subjectTokens.length <= 7 &&
      objStrongBgs.length === 0 &&
      (objZeroWords.length >= 2 ||
        (objZeroWords.length >= 1 && objZeroBgs.length >= 2) ||
        (objSubj.subjectBigrams.length >= 2 &&
          objZeroBgs.length >= 2 &&
          objZeroBgs.length / objSubj.subjectBigrams.length >= 0.6))
    ) {
      ungroundedPrimaryObjectTokens = objSubj.subjectTokens;
    }
  }

  // Verb-independent OOV-pair & Capability-OOV guard for novel non-CRM domains combined with a CRM entity
  // (e.g. "Bảng lương có hỗ trợ điêu khắc tượng đá không?", "Có thể xác định nhóm máu khách hàng không?"):
  // Applies strictly to accented Vietnamese queries so bilingual EN->VI alias-expanded queries are untouched.
  if (ungroundedPrimaryObjectTokens.length === 0 && hasMatchedModuleOrEntity) {
    const allSubj = extractSubjectTokens(cleanQuery);
    const wDf = allSubj.hasDiacritics ? vocab.diaWordDf : vocab.wordDf;
    const bgDf = allSubj.hasDiacritics ? vocab.diaBigramDf : vocab.bigramDf;
    const oovSubst = allSubj.hasDiacritics
      ? allSubj.subjectTokens.filter((t) => t.length >= 3 && (wDf.get(t) ?? 0) === 0 && /[^\u0000-\u007f]/.test(t))
      : [];
    if (oovSubst.length >= 2) {
      let adjacentOovPair = false;
      for (let i = 0; i + 1 < allSubj.subjectTokens.length; i++) {
        const a = allSubj.subjectTokens[i]!;
        const b = allSubj.subjectTokens[i + 1]!;
        if (a.length >= 3 && b.length >= 3 && (wDf.get(a) ?? 0) === 0 && (wDf.get(b) ?? 0) === 0) {
          adjacentOovPair = true;
          break;
        }
      }
      if (adjacentOovPair) {
        ungroundedPrimaryObjectTokens = oovSubst;
      }
    }
    // Single accented-Vietnamese OOV noun inside primaryObject of an explicit capability inquiry
    // ("có thể ... không?", "dùng ... để ...") where ALL incident bigrams around that OOV token have DF=0
    // -> require candidates to ground that concept (scoped to primaryObject so colloquial preambles never trigger false positives).
    if (ungroundedPrimaryObjectTokens.length === 0 && semantics.isCapabilityInquiry && semantics.primaryObject) {
      const objOnly = extractSubjectTokens(semantics.primaryObject);
      const objOov = objOnly.hasDiacritics
        ? objOnly.subjectTokens.filter((t) => t.length >= 3 && (wDf.get(t) ?? 0) === 0 && /[^\u0000-\u007f]/.test(t))
        : [];
      const isolatedOov = objOov.filter((tok) => {
        const incident = objOnly.subjectBigrams.filter((bg) => bg.startsWith(`${tok} `) || bg.endsWith(` ${tok}`));
        return incident.length > 0 && incident.every((bg) => (bgDf.get(bg) ?? 0) === 0);
      });
      if (isolatedOov.length >= 1) {
        ungroundedPrimaryObjectTokens = isolatedOov;
      }
    }
  }

  if (candidates.length === 0) {
    if (ctx.domainScope === 'AMBIGUOUS' && !vocab.exactQaSet.has(ctx.query.normalized)) {
      return {
        status: 'AMBIGUOUS_QUERY',
        accepted: [],
        rejectedCount: 0,
        reasonVi: ctx.domain.disambiguationHintVi ?? ctx.domain.reasonVi,
        semantics,
        completeness: { ...EMPTY_COMPLETENESS, recommendedStatus: 'AMBIGUOUS_QUERY' },
      };
    }
    const emptyStatus: AnswerStatus =
      ungroundedPrimaryObjectTokens.length > 0
        ? 'OUT_OF_DOMAIN'
        : hasMatchedModuleOrEntity || ctx.domain.hasCrmProductAnchor
          ? 'KNOWLEDGE_GAP'
          : 'OUT_OF_DOMAIN';
    return {
      status: emptyStatus,
      accepted: [],
      rejectedCount: 0,
      reasonVi:
        emptyStatus === 'KNOWLEDGE_GAP'
          ? 'Câu hỏi thuộc phạm vi nghiệp vụ Getfly CRM v6 nhưng kho kiến thức hiện chưa có mục xác minh trực tiếp.'
          : 'Không tìm thấy đối tượng hoặc khả năng nghiệp vụ Getfly CRM v6 phù hợp với ý định chính của câu hỏi.',
      semantics,
      completeness: { ...EMPTY_COMPLETENESS, recommendedStatus: emptyStatus },
    };
  }

  const { hasDiacritics, subjectTokens, subjectBigrams } = extractSubjectTokens(cleanQuery);
  const wordDf = hasDiacritics ? vocab.diaWordDf : vocab.wordDf;
  const bigramDf = hasDiacritics ? vocab.diaBigramDf : vocab.bigramDf;
  const totalDocs = 7500;

  const zeroDfCount = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) === 0).length;
  const ultraRareCount = subjectBigrams.filter((bg) => (bigramDf.get(bg) ?? 0) <= 3).length;
  const zeroRatio = subjectBigrams.length > 0 ? zeroDfCount / subjectBigrams.length : 0;
  const ultraRareRatio = subjectBigrams.length > 0 ? ultraRareCount / subjectBigrams.length : 0;
  const isSuspectUngrounded =
    !hasMatchedModuleOrEntity &&
    subjectTokens.length <= 7 &&
    subjectBigrams.length >= 2 &&
    ((zeroDfCount >= 2 && zeroRatio >= 0.5) || (zeroDfCount >= 1 && ultraRareRatio >= 0.67));

  const distinguishingTokens = subjectTokens.filter((tok) => {
    const asciiTok = stripDiacriticsSimple(tok);
    if (GENERIC_NON_DOMAIN_WORDS.has(asciiTok)) {
      if (!hasDiacritics) return false;
      const dDf = wordDf.get(tok) ?? 0;
      return dDf <= 120;
    }
    return (wordDf.get(tok) ?? 0) <= 900;
  });

  const accepted: T[] = [];
  let rejectedCount = 0;

  for (const cand of candidates) {
    const docText = `${cand.titleVi} ${cand.categoryVi} ${cand.summaryVi}`;
    const docWords = tokenizeDocForGuard(docText, hasDiacritics);
    const docAsciiWords = tokenizeDocForGuard(docText, false);

    // Candidate-Level Primary Action/Object Grounding (blocks Secondary-Entity Hijack!)
    if (ungroundedPrimaryObjectTokens.length > 0) {
      const objHits = ungroundedPrimaryObjectTokens.filter((t) =>
        hasDiacritics ? docWords.has(t) : docAsciiWords.has(t),
      ).length;
      const objCov = objHits / ungroundedPrimaryObjectTokens.length;
      if (objCov < 0.6) {
        rejectedCount += 1;
        continue;
      }
    }

    if (!hasMatchedModuleOrEntity && (isSuspectUngrounded || distinguishingTokens.length >= 2)) {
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
    const rejStatus: AnswerStatus =
      ungroundedPrimaryObjectTokens.length > 0 || !hasMatchedModuleOrEntity ? 'OUT_OF_DOMAIN' : 'KNOWLEDGE_GAP';
    return {
      status: rejStatus,
      accepted: [],
      rejectedCount,
      reasonVi:
        rejStatus === 'OUT_OF_DOMAIN'
          ? 'Ý định và đối tượng hành động chính của câu hỏi không thuộc phạm vi nghiệp vụ Getfly CRM v6; hệ thống đã loại bỏ các kết quả chỉ trùng từ khóa hoặc thực thể phụ.'
          : 'Các kết quả tìm được không khớp trực tiếp chủ thể câu hỏi; kho kiến thức chưa có đủ bằng chứng xác minh.',
      semantics,
      completeness: { ...EMPTY_COMPLETENESS, recommendedStatus: rejStatus },
    };
  }

  let baseStatus: AnswerStatus = 'ANSWER_FOUND';
  let reasonVi = 'Đã tìm thấy kiến thức nghiệp vụ phù hợp và nhất quán với chủ thể câu hỏi.';

  if (ctx.domainScope === 'AMBIGUOUS' && !vocab.exactQaSet.has(ctx.query.normalized)) {
    baseStatus = 'AMBIGUOUS_QUERY';
    reasonVi = ctx.domain.disambiguationHintVi ?? ctx.domain.reasonVi;
  } else if (accepted.every((c) => Boolean(c.relatedOnly))) {
    baseStatus = 'INSUFFICIENT_EVIDENCE';
    reasonVi = 'Chỉ có mục liên quan gián tiếp, chưa đủ bằng chứng trực tiếp để kết luận toàn bộ câu hỏi.';
  } else if (accepted.some((c) => Boolean(c.relatedOnly))) {
    baseStatus = 'PARTIAL_ANSWER';
    reasonVi = 'Đã tìm thấy kiến thức liên quan, trong đó có mục chỉ bao phủ một phần tình huống.';
  }

  // Run Answer Completeness Validator (Section 5) on accepted candidates
  const completeness = validateAnswerCompleteness(
    semantics,
    accepted.map((c) => `${c.titleVi} ${c.categoryVi} ${c.summaryVi}`),
    baseStatus,
  );
  const finalStatus = completeness.recommendedStatus;
  if (completeness.missingNoteVi && finalStatus !== baseStatus) {
    reasonVi = completeness.missingNoteVi;
  }

  return {
    status: finalStatus,
    accepted,
    rejectedCount,
    reasonVi,
    semantics,
    completeness,
  };
}
