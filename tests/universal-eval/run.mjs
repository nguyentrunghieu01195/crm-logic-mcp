import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { connect } from '../../evaluation/client.mjs';
import { hash } from '../quality/fixtures.mjs';
import { bank, development, labels, read, verifySource, norm } from './fixtures.mjs';
import { safeText, score, summarize, rubric } from './scoring.mjs';

const [, , mode, out] = process.argv;
if (!['development', 'holdout'].includes(mode) || !out)
  throw Error('Usage: node tests/universal-eval/run.mjs development|holdout results.json');
const isolation = mode === 'holdout' ? (await import('./isolation.mjs')).audit() : undefined;
const cases = mode === 'holdout' ? (await import('./holdout.mjs')).independent() : development();
const { validateStructuredOutput } = await import(
  pathToFileURL(process.cwd() + '/dist/src/mcp/structured-output.js')
);
const files = readdirSync('dist/src/mcp')
  .filter((s) => s.endsWith('.js'))
  .sort();
const serverHash = hash(files.map((file) => file + hash(readFileSync('dist/src/mcp/' + file))).join(''));
const kbHash = hash(readFileSync('knowledge/vi/qa/qa-bank.json'));
const evaluatorHash = hash(
  ['fixtures', 'modules', 'run', 'scoring']
    .map((file) => hash(readFileSync(new URL('./' + file + '.mjs', import.meta.url))))
    .join(''),
);
const result = [];
let calls = 0;
const { client } = await connect();
async function invoke(args, name = 'ask_universal_intelligence') {
  calls++;
  return await client.callTool({ name, arguments: args });
}
const base = (c) => ({
  id: c.id,
  role: c.role,
  audience: labels[c.index],
  module: c.module,
  topic: c.topic,
  split: c.split,
  kind: c.kind,
  source: c.source,
  sourceHash: bank.has(c.source) ? hash(bank.get(c.source).answerVi) : null,
  variation: c.variation,
  query: c.query,
  context: c.context,
  requestedCount: c.count,
});
const failed = (c, result, reason) => ({
  ...base(c),
  result,
  points: 0,
  unknown: result === 'FAIL' ? 0 : 100,
  reasons: [reason],
});
try {
  for (const c of cases) {
    if (!verifySource(c)) {
      result.push(failed(c, 'UNVERIFIED', 'missing-or-changed-reference'));
      continue;
    }
    const args = { question: c.query, audience: c.role, limit: 5, outputFormat: 'json', context: c.context };
    let response;
    try {
      response = await invoke(args);
    } catch {
      result.push(failed(c, 'BLOCKED', 'transport-exception'));
      continue;
    }
    const raw = response.content?.[0]?.text ?? '';
    let p;
    try {
      p = JSON.parse(raw);
    } catch {
      /* Handle absent and malformed JSON below. */
    }
    if (response.isError || !p || typeof p !== 'object') {
      result.push(failed(c, 'FAIL', response.isError ? 'mcp-error' : 'invalid-json'));
      continue;
    }
    const transport = {
      native: JSON.stringify(p) === JSON.stringify(response.structuredContent),
      schema: validateStructuredOutput(p).valid,
      safe: safeText(raw),
    };
    if (!transport.schema) {
      result.push({ ...failed(c, 'FAIL', 'invalid-schema'), checks: transport });
      continue;
    }
    // One paired interaction counts as one scenario. Verify a genuine legacy request separately.
    if (c.format === 'markdown' || c.role === 'AI_AGENT') {
      const args2 =
        c.format === 'markdown' ? { ...args, outputFormat: 'markdown' } : { query: c.stem, limit: 5 };
      try {
        const pair = await invoke(args2, c.format === 'markdown' ? 'ask_universal_intelligence' : 'search_qa');
        const text = pair.content?.[0]?.text ?? '';
        const agrees =
          !pair.isError &&
          safeText(text) &&
          c.rules.every((re) => re.test(norm(text))) &&
          (!c.reject || !c.reject.test(norm(text)));
        if (c.format === 'markdown')
          transport.markdown = agrees && [c.source, ...(c.aliases ?? [])].some((id) => text.includes(id));
        else transport.legacy = agrees;
      } catch {
        result.push(failed(c, 'BLOCKED', 'second-call-exception'));
        continue;
      }
    }
    const r = score(c, p, transport);
    if (transport.markdown === false) {
      r.reasons.push('markdown-disagreement');
      r.points = 0;
      r.result = 'FAIL';
    }
    result.push({ ...base(c), ...r, responseHash: hash(raw) });
  }
} finally {
  await client.close();
}
const grouped = (field) =>
  Object.fromEntries([...Map.groupBy(result, (r) => r[field])].map(([k, rs]) => [k, summarize(rs)]));
const data = {
  mode,
  measuredAt: new Date().toISOString(),
  serverHash,
  evaluatorHash,
  kbHash,
  version: read('manifest').version,
  tool: 'ask_universal_intelligence',
  legacyTool: 'search_qa',
  calls,
  isolation,
  summary: summarize(result),
  splits: grouped('split'),
  audiences: grouped('audience'),
  modules: grouped('module'),
  outputs: grouped('kind'),
  rubric,
  rows: result,
};
writeFileSync(out, JSON.stringify(data) + '\n');
console.log(mode, calls, data.summary, data.splits);
