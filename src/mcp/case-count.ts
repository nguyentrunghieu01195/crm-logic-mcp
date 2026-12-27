// Count business items, not supporting checklist rows or handover notes.
export function caseCount(d?: { kind: string; rows: unknown[]; acceptance?: unknown[]; cases?: unknown[] }) {
  if (d?.kind === 'uat') return d.acceptance?.length ?? 0;
  if (d?.kind === 'test_cases') return d.cases?.length ?? 0;
  return d?.kind === 'comparison' ? d.rows.length : 0;
}
