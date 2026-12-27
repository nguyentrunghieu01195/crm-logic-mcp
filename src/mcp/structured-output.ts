import { caseCount } from './case-count.js';
import { conditionFields, conditionsFor, type ConditionFields } from './conditions.js';
import { goalSchema, participants, requestScope, metrics, type Goal } from './requirements.js';
import { targets } from './comparison.js';
import { businessSchema, type BusinessFacts, uniq } from './semantic.js';
import { testCaseSchema } from './test-case-generator.js';
import type { Presentation } from './presentation.js';
import type { Deliverable } from './deliverable.js';
import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { ALL_AUDIENCE_ROLES } from './user-context.js';
import { analyzeBusinessQuery } from './query-pipeline.js';
import { fold } from './business-focus.js';
import type { RuleReview } from './reviewed-rules.js';
/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Structured Output Engine (Section 37) for AI Agents & MCP Clients.
 *              Produces and validates a deterministic machine-readable JSON schema v1.0
 *              while remaining 100% backward-compatible with text responses.
 */

import { createHash } from 'node:crypto';
import type { AnswerStatus } from './answer-status.js';
import type { CompletenessValidationResult } from './answer-completeness.js';
import type { AudienceRole, UserContext } from './user-context.js';

export interface StructuredClaim {
  claim_id: string;
  statement_vi: string;
  evidence_id: string;
  verification_status:
    'SOURCE_AND_TEST_VERIFIED' | 'SOURCE_VERIFIED' | 'DOCUMENT_VERIFIED' | 'PARTIALLY_VERIFIED' | 'UNVERIFIED';
}

export interface StructuredEvidenceRef {
  evidence_id: string;
  source_type:
    | 'qa_bank'
    | 'business_rule'
    | 'permission_rule'
    | 'lifecycle'
    | 'setting'
    | 'playbook'
    | 'screen'
    | 'troubleshooting'
    | 'creation_flow';
  access_level?: 'public_business';
  scope?: string;
  last_verified?: string | null;
  rule_id?: string;
  title_vi: string;
  module_vi: string;
  verification_status: 'SOURCE_AND_TEST_VERIFIED' | 'SOURCE_VERIFIED' | 'DOCUMENT_VERIFIED';
  version_scope: string;
}

export interface StructuredRequirementItem {
  kind: 'channel' | 'impact_domain' | 'field' | 'action';
  label_vi: string;
  status: 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'NOT_FOUND' | 'CONFLICTED' | 'NOT_APPLICABLE';
}

export interface UniversalStructuredResponse extends ConditionFields {
  subgoals: Goal[];
  schema_version: '1.0';
  business_facts?: BusinessFacts;
  allow_conditions: string[];
  exceptions: string[];
  state_transitions: string[];
  missing_evidence: string[];
  completion_status: 'COMPLETE' | 'INCOMPLETE' | 'NOT_APPLICABLE';
  decision_detail: {
    value: 'UNKNOWN' | 'BLOCKED' | 'ALLOWED' | 'CONDITIONAL' | 'NOT_APPLICABLE';
    reason: string;
    evidence_ids: string[];
  };
  requested_count: number | null;
  required_fields: string[];

  deliverable?: Deliverable;
  conditions: string[];
  blocking_conditions: string[];
  business_rules: { rule_id: string; description: string; evidence_id: string }[];
  assumptions: string[];
  warnings: string[];
  side_effects: string[];
  decision: string | null;

  request_id: string;
  status: AnswerStatus;
  reason_code: string;
  audience: AudienceRole;
  audience_guidance: string[];
  permissions: string[];
  missing_information: string[];
  next_actions: string[];
  confidence: null;
  query_understanding: {
    primary_entity: string | null;
    business_actor: string | null;
    record_creator: string | null;
    recipient: string | null;
    versions: string[];
    screens: string[];
    comparison_targets: string[];
    metrics: string[];
    platform: string[];
    version: string | null;
    negations: string[];
    secondary_intents: string[];
    module: string | null;
    action: string[];
    current_state: string[];
    target_state: string | null;
    time_context: string[];
    business_context: string[];
    integration: string[];
    requested_format: string;
    detail_level: string;
    ambiguity: boolean;
    primary_intent: string;
    entities: string[];
    conditions: string[];
    domain_scope: string;
  };
  answer: {
    summary: string;
    details: string[];
    conditions: string[];
    exceptions: string[];
    steps: string[];
  };
  claims: StructuredClaim[];
  evidence: StructuredEvidenceRef[];
  answered_requirements: StructuredRequirementItem[];
  unanswered_requirements: StructuredRequirementItem[];
  related_modules: string[];
  conflicts: string[];
  limitations: string[];
  pagination: {
    limit: number;
    returned: number;
    has_more: boolean;
  } | null;
  metadata: {
    product_version: string;
    knowledge_version: string;
    verified_at: string;
  };
}

export interface BuildStructuredOutputInput {
  subgoals?: Goal[];
  business?: BusinessFacts;
  constraints?: Presentation;
  gaps?: string[];
  query: string;
  status: AnswerStatus;
  reasonCode: string;
  userContext: UserContext;
  review?: RuleReview;
  guidance?: string[];
  deliverable?: Deliverable;
  primaryIntent: string;
  entities: string[];
  conditions: string[];
  domainScope: string;
  summaryVi: string;
  detailsVi: string[];
  exceptionsVi: string[];
  stepsVi: string[];
  evidence: StructuredEvidenceRef[];
  completeness?: CompletenessValidationResult;
  relatedModules: string[];
  conflicts?: string[];
  limitations: string[];
  limit?: number;
  totalAvailable?: number;
  knowledgeVersion: string;
  verifiedAt: string;
}

export function buildStructuredOutput(input: BuildStructuredOutputInput): UniversalStructuredResponse {
  const reqHash = createHash('sha256')
    .update(`${input.query}|${input.userContext.audience}|${input.status}`)
    .digest('hex')
    .slice(0, 12);

  const reqs = input.completeness?.requirements ?? [];
  const answered: StructuredRequirementItem[] = reqs
    .filter((r) => r.status === 'VERIFIED' || r.status === 'PARTIALLY_VERIFIED')
    .map((r) => ({ kind: r.kind, label_vi: r.labelVi, status: r.status }));
  const unanswered: StructuredRequirementItem[] = reqs
    .filter((r) => r.status === 'NOT_FOUND' || r.status === 'CONFLICTED')
    .map((r) => ({ kind: r.kind, label_vi: r.labelVi, status: r.status }));

  const claims: StructuredClaim[] = input.evidence.flatMap((e, i) => {
    const statement = input.detailsVi[i];
    return statement
      ? [
          {
            claim_id: 'CLM-' + reqHash + '-' + (i + 1),
            statement_vi: statement,
            evidence_id: e.evidence_id,
            verification_status: input.status === 'CONFLICTING_EVIDENCE' ? 'UNVERIFIED' : e.verification_status,
          },
        ]
      : [];
  });
  const ctx =
    input.status === 'ACCESS_DENIED' || input.status === 'OUT_OF_DOMAIN'
      ? null
      : analyzeBusinessQuery(input.query);
  const q = fold(ctx?.query.nfc ?? '');
  const states = Array.from(
    q.matchAll(
      /\b(?:da |chua |dang )?(?:xuat kho|nhap kho|thanh toan|thu|tra hang|hoan tra|duyet|giao hang|hoan thanh)(?: mot phan| het| du)?\b/g,
    ),
    (m) => ctx!.query.nfc.slice(m.index, m.index! + m[0].length),
  );
  const missing = [
    ...new Set([
      ...(input.review?.missing ?? []),
      ...(input.gaps ?? []),
      ...(input.completeness?.missingRequirements.map((r) => r.labelVi) ?? []),
    ]),
  ];
  if (
    !missing.length &&
    ['INSUFFICIENT_EVIDENCE', 'PARTIAL_ANSWER'].includes(input.status) &&
    input.completeness?.missingNoteVi
  )
    missing.push(input.completeness.missingNoteVi);
  if (!missing.length && ['AMBIGUOUS_QUERY', 'NEED_CLARIFICATION', 'KNOWLEDGE_GAP'].includes(input.status))
    missing.push(input.summaryVi);
  const b = input.business;
  if (
    ['PARTIAL_ANSWER', 'INSUFFICIENT_EVIDENCE', 'CONFLICTING_EVIDENCE'].includes(input.status) &&
    !missing.length
  )
    missing.push(
      input.evidence.length
        ? 'Cần xác nhận phạm vi áp dụng của nguồn “' +
            input.evidence[0]!.title_vi +
            '” cho tình huống đã nêu. Các tài liệu liên quan chưa đủ để kết luận.'
        : 'Chưa có nguồn trực tiếp xác nhận thao tác và đối tượng đã nêu.',
    );
  for (const reason of missing)
    if (!unanswered.some((x) => x.label_vi === reason))
      unanswered.push({
        kind: 'action',
        label_vi: reason,
        status: input.status === 'CONFLICTING_EVIDENCE' ? 'CONFLICTED' : 'NOT_FOUND',
      });
  const conditions = uniq([...(b?.conditions ?? []), ...input.conditions, ...states]);
  const returned = input.evidence.length;
  const limit = input.limit ?? Math.max(returned, 1);

  return {
    schema_version: '1.0',
    ...conditionsFor(b, q, missing, input.status === 'ACCESS_DENIED'),
    subgoals: input.subgoals ?? [],
    request_id: `req-${reqHash}`,
    deliverable: input.deliverable,
    conditions,
    business_facts: b,
    allow_conditions: b?.allow ?? [],
    exceptions: b?.exceptions ?? input.exceptionsVi,
    state_transitions: b?.transitions ?? [],
    completion_status: missing.length
      ? 'INCOMPLETE'
      : input.status === 'ANSWER_FOUND'
        ? 'COMPLETE'
        : 'NOT_APPLICABLE',
    missing_evidence: missing,
    decision_detail: {
      value: b?.conclusion ?? 'UNKNOWN',
      reason: b?.reason ?? 'Chưa có quyết định trên bản ghi cụ thể.',
      evidence_ids: b ? [b.evidence_id] : [],
    },
    requested_count: input.constraints?.requested ?? null,
    required_fields: input.constraints?.required ?? [],
    blocking_conditions: b?.blocking ?? input.review?.blockers ?? [],
    business_rules: claims
      .filter((c) =>
        input.evidence.some((e) => e.source_type === 'business_rule' && e.evidence_id === c.evidence_id),
      )
      .map((c) => ({ rule_id: c.evidence_id, description: c.statement_vi, evidence_id: c.evidence_id })),
    assumptions: [],
    warnings: input.limitations,
    side_effects: b?.side_effects ?? [],
    decision: null,
    status: input.status,
    reason_code: input.reasonCode,
    audience: input.userContext.audience,
    audience_guidance: input.guidance ?? [],
    permissions: input.review?.permissions ?? [],
    missing_information: missing,
    next_actions: [...missing, ...input.stepsVi],
    confidence: null,
    query_understanding: {
      primary_entity: input.entities[0] ?? null,
      ...participants(ctx ? input.query : ''),
      versions: requestScope(q).version,
      screens: requestScope(q).screen,
      metrics: metrics(q),
      comparison_targets: input.constraints?.compare ? targets(q) : [],
      secondary_intents: ctx?.intents.filter((v) => v !== input.primaryIntent) ?? [],
      negations: ctx?.query.negations ?? [],
      platform: q.match(/\b(?:web|mobile|ios|android|api|excel)\b/g) ?? [],
      version: q.match(/\b(?:v\d+|phien ban \d+)\b/)?.[0] ?? null,
      module: input.evidence[0]?.module_vi ?? ctx?.route.primary ?? null,
      action: ctx?.actions ?? [],
      current_state: [...new Set([...(ctx?.statuses ?? []), ...states])],
      target_state: input.review?.target ?? null,
      time_context: q.match(/\b(?:truoc|sau|dau|cuoi|giua) (?:ngay chot|ngay|ky|thang|nam)\b/g) ?? [],
      business_context: ctx?.intents ?? [],
      integration:
        q.match(
          /\b(?:kiot\s?viet(?: salon)?|google sheets?(?: v[12])?|google translate|zalo|facebook|misa|ghtk|ghn|safebooks|shopee|ecount)\b/g,
        ) ?? [],
      requested_format: input.userContext.requestedOutputFormat,
      detail_level: input.userContext.preferredDetailLevel,
      ambiguity: ['NEED_CLARIFICATION', 'AMBIGUOUS_QUERY'].includes(input.status),
      primary_intent: input.primaryIntent,
      entities: input.entities,
      conditions,
      domain_scope: input.domainScope,
    },
    answer: {
      summary: input.summaryVi,
      details: input.detailsVi,
      conditions,
      exceptions: input.exceptionsVi,
      steps: input.stepsVi,
    },
    claims,
    evidence: input.evidence,
    answered_requirements: answered,
    unanswered_requirements: unanswered,
    related_modules: input.relatedModules,
    conflicts: input.conflicts ?? (input.status === 'CONFLICTING_EVIDENCE' ? missing : []),
    limitations: input.limitations,
    pagination:
      input.limit !== undefined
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

const text = z.string().min(1);
const list = z.array(text);
const level = z.enum(['SOURCE_AND_TEST_VERIFIED', 'SOURCE_VERIFIED', 'DOCUMENT_VERIFIED']);
const requirement = z
  .object({
    kind: z.enum(['channel', 'impact_domain', 'field', 'action']),
    label_vi: text,
    status: z.enum(['VERIFIED', 'PARTIALLY_VERIFIED', 'NOT_FOUND', 'CONFLICTED', 'NOT_APPLICABLE']),
  })
  .strict();
const contract = z
  .object({
    schema_version: z.literal('1.0'),
    ...conditionFields,
    subgoals: z.array(goalSchema),
    business_facts: businessSchema.optional(),
    allow_conditions: list,
    exceptions: list,
    state_transitions: list,
    missing_evidence: list,
    completion_status: z.enum(['COMPLETE', 'INCOMPLETE', 'NOT_APPLICABLE']),
    decision_detail: z
      .object({
        value: z.enum(['UNKNOWN', 'BLOCKED', 'ALLOWED', 'CONDITIONAL', 'NOT_APPLICABLE']),
        reason: text,
        evidence_ids: list,
      })
      .strict(),
    requested_count: z.number().int().nonnegative().nullable(),
    required_fields: list,
    request_id: text,
    deliverable: z
      .object({
        kind: text,
        title: text,
        columns: list,
        rows: z.array(list),
        source_id: text,
        cases: z.array(testCaseSchema).optional(),
        message: text.optional(),
        column_sources: z.array(list).optional(),
        acceptance: z
          .array(
            z
              .object({ given: text, input: text, when: text, then: text, fail: text, evidence_id: text })
              .strict(),
          )
          .optional(),
      })
      .strict()
      .optional(),
    conditions: list,
    blocking_conditions: list,
    business_rules: z.array(z.object({ rule_id: text, description: text, evidence_id: text }).strict()),
    assumptions: list,
    warnings: list,
    side_effects: list,
    decision: text.nullable(),
    reason_code: text,
    status: z.enum([
      'ANSWER_FOUND',
      'PARTIAL_ANSWER',
      'NEED_CLARIFICATION',
      'KNOWLEDGE_GAP',
      'OUT_OF_DOMAIN',
      'AMBIGUOUS_QUERY',
      'CONFLICTING_EVIDENCE',
      'INSUFFICIENT_EVIDENCE',
      'ACCESS_DENIED',
      'INVALID_QUERY',
      'SYSTEM_ERROR',
      'INTERNAL_ERROR',
    ]),
    audience: z.enum([...ALL_AUDIENCE_ROLES] as [AudienceRole, ...AudienceRole[]]),
    audience_guidance: list,
    permissions: list,
    missing_information: list,
    next_actions: list,
    confidence: z.null(),
    query_understanding: z
      .object({
        primary_intent: text,
        entities: list,
        conditions: list,
        domain_scope: text,
        module: text.nullable(),
        primary_entity: text.nullable(),
        business_actor: text.nullable(),
        record_creator: text.nullable(),
        recipient: text.nullable(),
        versions: list,
        screens: list,
        comparison_targets: list,
        metrics: list,
        platform: list,
        version: text.nullable(),
        negations: list,
        secondary_intents: list,
        action: list,
        current_state: list,
        target_state: text.nullable(),
        time_context: list,
        business_context: list,
        integration: list,
        requested_format: z.enum(['markdown', 'json']),
        detail_level: z.enum(['concise', 'standard', 'detailed', 'evidence', 'machine']),
        ambiguity: z.boolean(),
      })
      .strict(),
    answer: z
      .object({ summary: text, details: list, conditions: list, exceptions: list, steps: list })
      .strict(),
    claims: z.array(
      z
        .object({
          claim_id: text,
          statement_vi: text,
          evidence_id: text,
          verification_status: z.union([level, z.enum(['UNVERIFIED', 'PARTIALLY_VERIFIED'])]),
        })
        .strict(),
    ),
    evidence: z.array(
      z
        .object({
          evidence_id: text,
          source_type: z.enum([
            'qa_bank',
            'business_rule',
            'permission_rule',
            'lifecycle',
            'setting',
            'playbook',
            'screen',
            'troubleshooting',
            'creation_flow',
          ]),
          title_vi: text,
          module_vi: text,
          verification_status: level,
          version_scope: text,
          scope: text.optional(),
          access_level: z.literal('public_business').optional(),
          last_verified: text.nullable().optional(),
          rule_id: text.optional(),
        })
        .strict(),
    ),
    answered_requirements: z.array(requirement),
    unanswered_requirements: z.array(requirement),
    related_modules: list,
    conflicts: list,
    limitations: list,
    pagination: z
      .object({
        limit: z.number().int().positive(),
        returned: z.number().int().nonnegative(),
        has_more: z.boolean(),
      })
      .strict()
      .nullable(),
    metadata: z.object({ product_version: text, knowledge_version: text, verified_at: text }).strict(),
  })
  .strict();
export const responseJsonSchema = zodToJsonSchema(contract, { name: 'UniversalResponse' });
export function validateStructuredOutput(payload: unknown) {
  const result = contract.safeParse(payload);
  if (!result.success)
    return { valid: false, errors: result.error.issues.map((e) => e.path.join('.') + ' ' + e.message) };
  const data = result.data;
  const errors: string[] = [];
  if (data.claims.some((c) => !data.evidence.some((e) => e.evidence_id === c.evidence_id)))
    errors.push('Missing claim evidence');
  if (
    data.deliverable &&
    (!data.evidence.some((e) => e.evidence_id === data.deliverable?.source_id) ||
      data.deliverable.rows.some((row) => row.length !== data.deliverable?.columns.length))
  )
    errors.push('Invalid deliverable');
  if (data.business_rules.some((rule) => !data.evidence.some((e) => e.evidence_id === rule.evidence_id)))
    errors.push('Unlinked rule');
  if (
    ['OUT_OF_DOMAIN', 'ACCESS_DENIED', 'INTERNAL_ERROR'].includes(data.status) &&
    (data.evidence.length ||
      data.claims.length ||
      data.deliverable ||
      data.answer.steps.length ||
      data.business_rules.length)
  )
    errors.push('Unexpected material');
  if (
    data.status === 'ACCESS_DENIED' &&
    (data.evidence.length || data.answer.steps.length || data.claims.length)
  )
    errors.push('Access denied must be empty');
  if (data.status === 'ANSWER_FOUND' && !data.evidence.length && data.reason_code !== 'MCP_QUALITY_META')
    errors.push('Missing evidence');
  const ids = new Set(data.evidence.map((e) => e.evidence_id)),
    b = data.business_facts,
    d = data.deliverable;
  const derived = conditionsFor(b, '', data.missing_information, data.status === 'ACCESS_DENIED');
  for (const field of [
    'required_conditions',
    'sufficient_conditions',
    'configuration_dependencies',
    'unknown_conditions',
    'condition_availability',
  ] as const)
    if (JSON.stringify(data[field]) !== JSON.stringify(derived[field])) errors.push('Invalid ' + field);
  const structural = (rows: ConditionFields['condition_details']) =>
    rows.map(({ evaluation, actual_value, ...rest }) => rest);
  if (
    JSON.stringify(structural(data.condition_details)) !== JSON.stringify(structural(derived.condition_details))
  )
    errors.push('Condition role drift');
  if (
    data.evidence.some(
      (e) =>
        e.rule_id &&
        (!['business_rule', 'permission_rule'].includes(e.source_type) || e.evidence_id !== e.rule_id),
    )
  )
    errors.push('Document mistaken for rule');
  if (
    data.subgoals.some(
      (g) =>
        g.evidence_ids.some((id) => !ids.has(id)) ||
        (data.status === 'ANSWER_FOUND' && !['ANSWERED', 'NOT_APPLICABLE'].includes(g.status)),
    )
  )
    errors.push('Invalid subgoal');
  if (
    data.condition_details.some(
      (c) =>
        c.evidence_ids.some((id) => !ids.has(id)) ||
        (c.type !== 'UNKNOWN' && !c.evidence_ids.length) ||
        c.evaluation !== (c.actual_value === null ? 'UNKNOWN' : c.actual_value ? 'TRUE' : 'FALSE'),
    )
  )
    errors.push('Invalid condition');
  if (b && (b.dependencies.some((l) => !ids.has(l.source)) || b.evidence_ids.some((id) => !ids.has(id))))
    errors.push('Unlinked dependency');
  if (
    b &&
    [
      [b.required, data.required_conditions],
      [b.allow, data.allow_conditions],
      [b.blocking, data.blocking_conditions],
      [b.permissions, data.permissions],
    ].some(([a, v]) => JSON.stringify(a) !== JSON.stringify(v))
  )
    errors.push('Condition group drift');
  // Inputs and expected results form pairs. A valid outcome for a different
  // boundary, state or account is still an invalid test.
  const matchesOutcome = (value: string, result: string) =>
    !b?.inputs.length || b.inputs.some((input, i) => input === value && b.expected_results[i] === result);
  if (b?.inputs.length && b.inputs.length !== b.expected_results.length) errors.push('Unpaired test data');
  if (
    d?.acceptance?.some(
      (a) =>
        !ids.has(a.evidence_id) ||
        !matchesOutcome(a.input, a.then) ||
        a.given === a.then ||
        a.when === a.then ||
        a.then === a.fail ||
        b?.required.includes(a.then),
    )
  )
    errors.push('Invalid pass criterion');
  if (
    d?.column_sources &&
    (d.column_sources.length !== d.columns.length - 1 || d.column_sources.flat().some((id) => !ids.has(id)))
  )
    errors.push('Unlinked comparison');
  if (b && !ids.has(b.evidence_id)) errors.push('Unlinked fact');
  if (
    data.decision_detail.evidence_ids.some((id) => !ids.has(id)) ||
    data.decision_detail.value !== (b?.conclusion ?? 'UNKNOWN')
  )
    errors.push('Unlinked decision');
  if (data.decision_detail.value === 'ALLOWED' && !data.allow_conditions.length)
    errors.push('Missing permission evidence');
  if (data.decision_detail.value === 'BLOCKED' && !data.blocking_conditions.length)
    errors.push('Missing blocking evidence');
  if (data.decision !== null || data.confidence !== null) errors.push('Unsupported decision or confidence');
  if (b?.conditions.some((t) => !data.conditions.includes(t))) errors.push('Lost conditions');
  if (
    data.status === 'ANSWER_FOUND' &&
    (data.unanswered_requirements.length ||
      data.missing_information.length ||
      data.completion_status !== 'COMPLETE' ||
      data.conflicts.length)
  )
    errors.push('Incomplete result');
  if (data.missing_information.length && !data.unanswered_requirements.length)
    errors.push('Missing requirements');
  if (data.status === 'ANSWER_FOUND' && data.requested_count !== null && caseCount(d) !== data.requested_count)
    errors.push('Wrong count');
  if (
    d?.cases?.some(
      (c) =>
        c.evidence.some((id) => !ids.has(id)) ||
        !c.steps.length ||
        !c.expected_results.length ||
        !b ||
        c.source_fact_id !== b.fact_id ||
        !c.test_data.value ||
        c.expected_results.some((t) => c.preconditions.includes(t) || !matchesOutcome(c.test_data.value!, t)) ||
        c.business_rule_ids.some((id) => !data.evidence.some((e) => e.rule_id === id)),
    ) ||
    (d?.cases &&
      (new Set(d.cases.map((c) => c.id)).size !== d.cases.length || d.cases.length !== d.rows.length))
  )
    errors.push('Invalid cases');
  if (d?.message && /vi-\d+|\.php|…/.test(d.message)) errors.push('Unsafe customer message');
  return { valid: !errors.length, errors };
}
