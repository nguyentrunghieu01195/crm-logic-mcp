import { readFileSync, readdirSync } from 'node:fs';
import { fixtures, fold } from '../quality/fixtures.mjs';
import { cases } from '../../evaluation/cases.mjs';
import { matrix, confirmation, regression } from '../advanced/fixtures.mjs';
import { bank, development } from '../universal-eval/fixtures.mjs';
import { independent as previous } from '../universal-eval/previous.mjs';
import { independent } from '../universal-eval/holdout.mjs';
export const norm = (s) =>
  fold(s ?? '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
// Multiple panels in the same process consult the same immutable fixture snapshot.
let snapshot;
export function history() {
  if (snapshot) return snapshot;
  const ids = new Set(),
    questions = new Set(),
    old = [];
  for (const r of [
    ...fixtures(),
    ...cases(),
    ...matrix(),
    ...confirmation(),
    ...confirmation(true),
    ...regression(),
    ...previous(),
    ...development(),
    ...independent(),
  ]) {
    for (const x of [r.source, r.reference_source, ...(r.evidence ?? [])])
      if (typeof x === 'string') ids.add(x);
    for (const q of [r.query, r.stem, r.question])
      if (q) {
        questions.add(norm(q));
        old.push(norm(q));
      }
  }
  for (const dir of [
    'tests/advanced',
    'tests/quality',
    'tests/integrations',
    'tests/intelligence',
    'evaluation',
    'src/mcp',
  ]) {
    for (const file of readdirSync(new URL('../../' + dir, import.meta.url)).filter((f) =>
      /\.(?:mjs|ts|json)$/.test(f),
    )) {
      const body = readFileSync(new URL('../../' + dir + '/' + file, import.meta.url), 'utf8');
      for (const id of body.match(/\bvi-\d+\b/g) ?? []) ids.add(id);
    }
  }
  for (const r of bank.values())
    for (const q of [r.questionVi, ...(r.alternativeQuestionsVi ?? [])]) questions.add(norm(q));
  const answers = new Set([...ids].map((id) => bank.get(id)?.answerVi));
  snapshot = { ids, questions, answers, old: [...new Set(old)] };
  return snapshot;
}
