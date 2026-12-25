/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Structured Output Engine (Section 37) for AI Agents & MCP Clients.
 *              Produces and validates a deterministic machine-readable JSON schema v1.0
 *              while remaining 100% backward-compatible with text responses.
 */
import { createHash } from 'node:crypto';
export function buildStructuredOutput(input) {
    const reqHash = createHash('sha256')
        .update(`${input.query}|${input.userContext.audience}|${input.status}`)
        .digest('hex')
        .slice(0, 12);
    const reqs = input.completeness?.requirements ?? [];
    const answered = reqs
        .filter((r) => r.status === 'VERIFIED' || r.status === 'PARTIALLY_VERIFIED')
        .map((r) => ({ kind: r.kind, label_vi: r.labelVi, status: r.status }));
    const unanswered = reqs
        .filter((r) => r.status === 'NOT_FOUND' || r.status === 'CONFLICTED')
        .map((r) => ({ kind: r.kind, label_vi: r.labelVi, status: r.status }));
    const claims = input.detailsVi.slice(0, 5).map((detail, idx) => ({
        claim_id: `CLM-${reqHash}-${idx + 1}`,
        statement_vi: detail.slice(0, 320),
        verification_status: input.status === 'ANSWER_FOUND'
            ? 'SOURCE_AND_TEST_VERIFIED'
            : input.status === 'PARTIAL_ANSWER'
                ? 'PARTIALLY_VERIFIED'
                : 'UNVERIFIED',
    }));
    const returned = input.evidence.length;
    const limit = input.limit ?? Math.max(returned, 1);
    return {
        schema_version: '1.0',
        request_id: `req-${reqHash}`,
        status: input.status,
        reason_code: input.reasonCode,
        audience: input.userContext.audience,
        query_understanding: {
            primary_intent: input.primaryIntent,
            entities: input.entities,
            conditions: input.conditions,
            domain_scope: input.domainScope,
        },
        answer: {
            summary: input.summaryVi,
            details: input.detailsVi,
            conditions: input.conditions,
            exceptions: input.exceptionsVi,
            steps: input.stepsVi,
        },
        claims,
        evidence: input.evidence,
        answered_requirements: answered,
        unanswered_requirements: unanswered,
        related_modules: input.relatedModules,
        conflicts: input.conflicts ?? [],
        limitations: input.limitations,
        pagination: input.limit !== undefined
            ? {
                limit,
                returned,
                has_more: (input.totalAvailable ?? returned) > returned,
            }
            : null,
        metadata: {
            product_version: input.userContext.productVersion,
            knowledge_version: input.knowledgeVersion,
            verified_at: input.verifiedAt,
        },
    };
}
const VALID_STATUSES = new Set([
    'ANSWER_FOUND',
    'PARTIAL_ANSWER',
    'KNOWLEDGE_GAP',
    'OUT_OF_DOMAIN',
    'AMBIGUOUS_QUERY',
    'CONFLICTING_EVIDENCE',
    'INSUFFICIENT_EVIDENCE',
    'ACCESS_DENIED',
    'INVALID_QUERY',
    'SYSTEM_ERROR',
]);
export function validateStructuredOutput(payload) {
    const errors = [];
    if (payload.schema_version !== '1.0')
        errors.push('Invalid schema_version');
    if (!payload.request_id || typeof payload.request_id !== 'string')
        errors.push('Missing request_id');
    if (!VALID_STATUSES.has(payload.status))
        errors.push(`Invalid status: ${String(payload.status)}`);
    if (!payload.reason_code)
        errors.push('Missing reason_code');
    if (!payload.audience)
        errors.push('Missing audience');
    if (!payload.query_understanding || !Array.isArray(payload.query_understanding.entities)) {
        errors.push('Invalid query_understanding');
    }
    if (!payload.answer || typeof payload.answer.summary !== 'string' || !Array.isArray(payload.answer.details)) {
        errors.push('Invalid answer block');
    }
    if (!Array.isArray(payload.claims) || !Array.isArray(payload.evidence)) {
        errors.push('Invalid claims/evidence arrays');
    }
    if (!Array.isArray(payload.answered_requirements) || !Array.isArray(payload.unanswered_requirements)) {
        errors.push('Invalid requirements arrays');
    }
    if (!payload.metadata || !payload.metadata.product_version || !payload.metadata.knowledge_version) {
        errors.push('Invalid metadata');
    }
    return { valid: errors.length === 0, errors };
}
