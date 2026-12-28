// Expand synonyms for retrieval only. Require the same complete observation
// from the original request before promoting any alias match.
import { canon } from './fact-catalog.js';
import { articleCheck, articleTerms } from './document-checks.js';
import { sequenceEvidence } from './sequence-evidence.js';
import type { SearchHitVi } from './search.js';

export function articleEvidence(query: string): SearchHitVi | undefined {
  const q = canon(query);
  const normalized = articleTerms(q);
  if (normalized === q) return;
  const hit = sequenceEvidence(normalized);
  if (!hit) return;
  const check = articleCheck(hit.titleVi, hit.summaryVi, query, normalized);
  if (check && check.expected === hit.review?.profile?.examples?.[0]?.expected) return hit;
  return;
}
