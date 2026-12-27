import { z } from 'zod';
import type { BusinessFacts } from './semantic.js';
import { scopeSchema } from './requirements.js';
import { canon } from './fact-catalog.js';

const list = z.array(z.string().min(1));
const groups = [
  'required_conditions',
  'sufficient_conditions',
  'allow_conditions',
  'blocking_conditions',
  'permissions',
  'exceptions',
  'configuration_dependencies',
  'unknown_conditions',
] as const;
const availability = z.enum(['PRESENT', 'EMPTY_CONFIRMED', 'UNKNOWN', 'NOT_APPLICABLE', 'ACCESS_RESTRICTED']);
export const conditionFields = {
  required_conditions: list,
  sufficient_conditions: list,
  configuration_dependencies: list,
  unknown_conditions: list,
  condition_availability: z.object(Object.fromEntries(groups.map((k) => [k, availability]))).strict(),
  condition_details: z.array(
    z
      .object({
        id: z.string(),
        type: z.enum([
          'REQUIRED',
          'SUFFICIENT',
          'ALLOW',
          'BLOCKING',
          'PERMISSION',
          'EXCEPTION',
          'CONFIGURATION',
          'UNKNOWN',
        ]),
        description: z.string().min(1),
        scope: scopeSchema,
        operator: z.enum(['AND', 'OR', 'NOT', 'MATCH']),
        expected_value: z.boolean().nullable(),
        actual_value: z.boolean().nullable(),
        evaluation: z.enum(['TRUE', 'FALSE', 'UNKNOWN']),
        evidence_ids: list,
      })
      .strict(),
  ),
};
const conditionSchema = z.object(conditionFields);
export type ConditionFields = z.infer<typeof conditionSchema>;
export function conditionsFor(
  b: BusinessFacts | undefined,
  query: string,
  missing: string[],
  denied: boolean,
): ConditionFields {
  const required_conditions = b?.required ?? [],
    sufficient_conditions: string[] = [],
    configuration_dependencies = b?.configuration_dependencies ?? [];
  const values = [
    required_conditions,
    sufficient_conditions,
    b?.allow ?? [],
    b?.blocking ?? [],
    b?.permissions ?? [],
    b?.exceptions ?? [],
    configuration_dependencies,
    missing,
  ];
  const types = [
    'REQUIRED',
    'SUFFICIENT',
    'ALLOW',
    'BLOCKING',
    'PERMISSION',
    'EXCEPTION',
    'CONFIGURATION',
    'UNKNOWN',
  ] as const;
  const q = canon(query);
  const details: ConditionFields['condition_details'] = [];
  function add(
    type: (typeof types)[number],
    description: string,
    operator: ConditionFields['condition_details'][number]['operator'],
  ) {
    if (!b) return;
    const clause = canon(description);
    const matched =
      type === 'BLOCKING' &&
      b.conclusion === 'BLOCKED' &&
      ((/(?:xuat|nhap) (?:kho )?(?:mot phan|mot nua)/.test(q) && /mot phan/.test(clause)) ||
        ['da huy', 'da hoan thanh', 'dang giao hang'].some((t) => q.includes(t) && clause.includes(t)));
    details.push({
      id: b.fact_id + '-' + (details.length + 1),
      type,
      description,
      scope: b.scope_detail,
      operator,
      expected_value: type === 'UNKNOWN' || type === 'EXCEPTION' ? null : type !== 'BLOCKING',
      actual_value: matched ? true : null,
      evaluation: matched ? 'TRUE' : 'UNKNOWN',
      evidence_ids: type === 'UNKNOWN' ? [] : [b.evidence_id],
    });
  }
  values.forEach((items, i) =>
    items.forEach((t) => add(types[i]!, t, i === 3 ? 'NOT' : i === 0 ? 'AND' : 'MATCH')),
  );
  b?.any_of.forEach((t) => add('REQUIRED', t, 'OR'));
  const condition_availability: ConditionFields['condition_availability'] = {};
  groups.forEach(
    (key, i) =>
      (condition_availability[key] = denied
        ? 'ACCESS_RESTRICTED'
        : values[i]!.length
          ? 'PRESENT'
          : b?.conclusion === 'NOT_APPLICABLE'
            ? 'NOT_APPLICABLE'
            : 'UNKNOWN'),
  );
  return {
    required_conditions,
    sufficient_conditions,
    unknown_conditions: missing,
    configuration_dependencies,
    condition_availability,
    condition_details: details,
  };
}
