// Resolve documented predicates against statements in the request. Absence of a
// fact never establishes its negation. Keep the subject on both sides of a pair.
import { canon } from './fact-catalog.js';
import { fold } from './business-focus.js';

type State = 'true' | 'false' | 'unknown' | 'conflict';
const invert = (v: State): State => (v === 'true' ? 'false' : v === 'false' ? 'true' : v);
const outer = /^(?:khong phai(?: la| rang)?|khong dung (?:la|rang)|khong dung khi noi) /;
const pair =
  /\b(khong con|khong co|khong bi|khong duoc|khong hop le|khong du|chua du|chua tung|khong ton tai|khong hoat dong|khong hieu luc|khong bat|khong tat|con|co|bi|duoc|hop le|du|thieu|da|chua|ton tai|hoat dong|hieu luc|bat|tat)\b/;
const opposite: Record<string, string[]> = {
  con: ['khong con'],
  co: ['khong co'],
  bi: ['khong bi'],
  duoc: ['khong duoc'],
  'hop le': ['khong hop le'],
  du: ['thieu', 'khong du', 'chua du'],
  da: ['chua', 'chua tung'],
  'ton tai': ['khong ton tai'],
  'hoat dong': ['khong hoat dong'],
  'hieu luc': ['khong hieu luc'],
  bat: ['tat', 'khong bat'],
  tat: ['bat', 'khong tat'],
};
for (const [key, values] of Object.entries(opposite))
  for (const v of values) if (!opposite[v]) opposite[v] = [key];
function predicate(term: string) {
  // Folded Vietnamese nouns such as "cơ hội" are not the verb "có".
  const masked = term.replace(/\b(?:co hoi|co so|co che|da kenh|cong ty con)\b/g, (m) => '_'.repeat(m.length));
  const candidates = [...masked.matchAll(new RegExp(pair, 'g'))];
  // A predicate early in the noun phrase may be an accent-folded noun.
  // Prefer the final state, keeping compound forms such as "còn hiệu lực".
  const last = candidates.at(-1),
    prev = candidates.at(-2);
  if (
    last &&
    prev &&
    last.index === prev.index + prev[0].length + 1 &&
    /^(?:khong con|con|chua|da|khong duoc|duoc)$/.test(prev[0])
  )
    return prev;
  return last;
}
function alternatives(term: string) {
  const m = predicate(term);
  if (!m) return [];
  const result = (opposite[m[0]] ?? []).map(
    (v) => term.slice(0, m.index) + v + term.slice(m.index! + m[0].length),
  );
  if (term.endsWith(' da duyet')) result.push(term.replace(/da duyet$/, 'bi tu choi'));
  return result;
}
function atom(term: string, context: string): State {
  if (!term) return 'unknown';
  const found = new Set<boolean>();
  for (const phrase of [term, ...alternatives(term)]) {
    const m = predicate(phrase);
    const subject = m?.index ? phrase.slice(0, m.index) : '';
    const needle = ' ' + phrase + ' ',
      text = ' ' + context + ' ';
    if (subject) {
      // A negator can follow the subject instead of preceding the entire fact.
      const base = phrase.slice(subject.length);
      for (const negator of ['khong phai', 'khong phai la', 'khong dung la']) {
        if (text.includes(' ' + subject + negator + ' ' + base + ' ')) found.add(phrase !== term);
      }
    }
    for (let i = text.indexOf(needle); i !== -1; i = text.indexOf(needle, i + 1)) {
      let prefix = text.slice(0, i).trim(),
        positive = phrase === term;
      // A shorter positive substring inside a negative predicate is not a second fact.
      if (/\b(?:chua|khong|khong con|chua tung|khong duoc|khong the|bo qua|thay vi)$/.test(prefix)) continue;
      const wrapper = /\b(?:khong phai(?: la| rang)?|khong dung (?:la|rang)|khong dung khi noi)$/;
      while (wrapper.test(prefix)) {
        prefix = prefix.replace(wrapper, '').trim();
        positive = !positive;
      }
      if (
        /\b(?:chua ro|chua biet|khong ro|khong chac|chua chac|chua xac minh|co the|gia su rang|chua xac nhan)$/.test(
          prefix,
        )
      )
        return 'conflict';
      found.add(positive);
    }
  }
  return found.size > 1 ? 'conflict' : found.has(true) ? 'true' : found.has(false) ? 'false' : 'unknown';
}
type Expression =
  | { kind: 'atom'; term: string }
  | { kind: 'not'; child: Expression }
  | { kind: 'and' | 'or'; left: Expression; right: Expression };

// Parse before stripping punctuation. An ungrouped mix has no unambiguous scope.
function parse(text: string, depth = 0): Expression | undefined {
  if (depth > 10 || !text) return;
  let level = 0,
    split = -1,
    op = '';
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') level++;
    if (text[i] === ')' && --level < 0) return;
    if (!level && (text.startsWith(' va ', i) || text.startsWith(' hoac ', i))) {
      const next = text.startsWith(' va ', i) ? ' va ' : ' hoac ';
      if (op && op !== next) return;
      op = next;
      split = i;
    }
  }
  if (level) return;
  if (split >= 0) {
    const left = parse(text.slice(0, split).trim(), depth + 1);
    const right = parse(text.slice(split + op.length).trim(), depth + 1);
    if (left && right) return { kind: op === ' va ' ? 'and' : 'or', left, right };
    return;
  }
  const unary = text.match(outer);
  if (unary) {
    const child = parse(text.slice(unary[0].length), depth + 1);
    return child && { kind: 'not', child };
  }
  if (text.startsWith('(') && text.endsWith(')')) return parse(text.slice(1, -1).trim(), depth + 1);
  const term = canon(text);
  return term && !/[()]/.test(text) ? { kind: 'atom', term } : undefined;
}

type Fact = { term: string; positive: boolean };
type Proof = { state: State; facts: Fact[] };
const invalid: Proof = { state: 'conflict', facts: [] };

// Keep the signs of the observed facts even when an outer NOT flips the
// decision. A true OR or false AND only needs its decisive children.
function evaluate(node: Expression, q: string, scope = false): Proof {
  if (node.kind === 'atom') {
    const state = atom(node.term, q);
    return {
      state,
      facts: state === 'true' || state === 'false' ? [{ term: node.term, positive: state === 'true' }] : [],
    };
  }
  if (node.kind === 'not') {
    const proof = evaluate(node.child, q, scope);
    return { state: invert(proof.state), facts: proof.facts };
  }
  const a = evaluate(node.left, q, scope),
    b = evaluate(node.right, q, scope);
  if (a.state === 'conflict' || b.state === 'conflict') return invalid;
  const decisive = node.kind === 'and' ? 'false' : 'true';
  const state =
    a.state === decisive || b.state === decisive ? decisive : a.state === b.state ? a.state : 'unknown';
  // An explicitly known sibling may be in scope without having caused
  // the decision. Never present such a sibling as evidence for the outcome.
  const children = scope ? [a, b] : [a, b].filter((child) => child.state === state);
  return { state, facts: children.flatMap((child) => child.facts) };
}
const nouns = (text: string) =>
  text
    .normalize('NFC')
    .replace(/(?<!\p{L})(cờ|cơ|cổ)(?!\p{L})/giu, (noun) =>
      noun.toLowerCase() === 'cờ' ? 'coflag' : noun.toLowerCase() === 'cơ' ? 'cobase' : 'coshare',
    )
    .replace(/(?<!\p{L})(dự|dư|dụ)(?!\p{L})/giu, (noun) => 'du' + noun.toLowerCase().codePointAt(1))
    .replace(/có thẻ(?= |$)/giu, 'có thecard');
const normalized = (s: string) =>
  fold(nouns(s))
    .replace(/([a-z])\(/g, '$1 (')
    .replace(/\s+/g, ' ')
    .trim();

// A user assertion can supply individual facts only if it entails all of
// them. In particular NOT (A AND B) does not identify which fact failed.
function assertions(node: Expression, positive: boolean): string[] | undefined {
  if (node.kind === 'atom') return [(positive ? '' : 'khong phai ') + node.term];
  if (node.kind === 'not') return assertions(node.child, !positive);
  if ((node.kind === 'and') !== positive) return;
  const a = assertions(node.left, positive),
    b = assertions(node.right, positive);
  return a && b ? [...a, ...b] : undefined;
}
export function conditionContext(query: string): string | undefined {
  const q = normalized(query);
  const start = /\b(?:khong (?:phai(?: la| rang)?|dung (?:la|rang)|dung khi noi) +)+\(/g;
  let from = 0,
    result = '';
  for (let match = start.exec(q); match; match = start.exec(q)) {
    const before = q.slice(from, match.index);
    if (
      /\b(?:chua ro|chua biet|khong ro|khong chac|chua chac|chua xac minh|co the|gia su rang|chua xac nhan) $/.test(
        before,
      )
    )
      return;
    let level = 1,
      end = start.lastIndex;
    while (level && end < q.length) {
      if (q[end] === '(') level++;
      if (q[end] === ')') level--;
      end++;
    }
    if (level || q[end] === ')') return;
    const expr = parse(q.slice(match.index, end));
    const facts = expr && assertions(expr, true);
    if (!facts) return;
    result += before + facts.join(' va ');
    from = start.lastIndex = end;
  }
  return result + q.slice(from);
}
// A negator belongs to its sentence. In particular "sửa chữa. Phiếu…"
// must not turn into "chưa phiếu…" when accents and punctuation are folded.
const contextWords = (s: string) =>
  s
    .split(/[.!?;]+/u)
    .map(canon)
    .join(' . ');
function prove(condition: string, context: string | undefined, scope = false): Proof {
  const node = parse(normalized(condition));
  return node && context !== undefined ? evaluate(node, contextWords(context), scope) : invalid;
}
export function conditionTruth(condition: string, query: string): State {
  return prove(condition, conditionContext(query)).state;
}

// Preserve the original rule and add only concrete facts the user actually
// stated. Use the original wording rather than constructing an opposite.
export function establishedFacts(condition: string, query: string): string[] {
  const context = conditionContext(query);
  if (!context) return [];
  const proof = prove(condition, context);
  if (proof.state !== 'true') return [];
  const words = query.normalize('NFC').match(/[\p{L}\d]+/gu) ?? [];
  const q = ' ' + words.map(normalized).join(' ') + ' ';
  const facts: string[] = [];
  for (const { term, positive } of proof.facts) {
    for (const phrase of positive ? [term] : alternatives(term)) {
      const pos = q.indexOf(' ' + phrase + ' ');
      if (pos < 0 || atom(phrase, contextWords(context)) !== 'true') continue;
      const index = pos ? q.slice(1, pos).split(' ').length : 0;
      facts.push(words.slice(index, index + phrase.split(' ').length).join(' '));
      break;
    }
  }
  return [...new Set(facts)];
}

// Scope checks must use the complete selected condition. Splitting on
// parentheses would discard both negation and the dependency between leaves.
export function supportsState(given: string, query: string, state: string): boolean {
  const context = conditionContext(query);
  if (!context || !/^[a-z ]+$/.test(state)) return false;
  const q = contextWords(context);
  // Independent, ungrouped setup facts may be supplied by the scenario
  // rather than the requester. They only justify their own stated subject.
  const facts = given
    .split(/[.;]+/u)
    .filter((s) => s.trim() && !s.trim().startsWith('Đã xác định trên A01'))
    .flatMap((s) => (/[()]| hoặc /iu.test(s) ? [s] : s.split(/ và /iu)))
    .flatMap((condition) => {
      const proof = prove(condition, context, true);
      return proof.state === 'true' ? proof.facts : [];
    });
  const occurrences = [...q.matchAll(new RegExp('\\b' + state + '\\b', 'g'))];
  return (
    occurrences.length > 0 &&
    occurrences.every((m) => {
      const prefix = ' ' + q.slice(0, m.index! + state.length);
      return facts.some(({ term, positive }) =>
        alternatives(term).some(
          (alt) =>
            alt.endsWith(' ' + state) &&
            prefix.endsWith(' ' + alt) &&
            atom(alt, q) === (positive ? 'false' : 'true'),
        ),
      );
    })
  );
}
