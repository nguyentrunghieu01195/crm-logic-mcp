import { cases } from './cases.mjs';
import { connect } from './client.mjs';
import { pathToFileURL } from 'node:url';
const { client, call } = await connect();
const { validateStructuredOutput } = await import(
  pathToFileURL(process.cwd() + '/dist/src/mcp/structured-output.js')
);
const [part = 0, total = 1, split = 'all'] = process.argv.slice(2);
for (const [idx, c] of cases().entries()) {
  if (
    split === 'order' &&
    !/\b(?:huy|cancel)\b/.test(
      ((c.context ?? '') + ' ' + c.question).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(),
    )
  )
    continue;
  if (idx % total !== +part || (!['order', 'all'].includes(split) && split !== c.split)) continue;
  try {
    const data = JSON.parse(
      await call({ question: c.question, context: c.context, audience: c.role, outputFormat: 'json', limit: 5 }),
    );
    const ids = data.evidence.map((e) => e.evidence_id);
    const rank = c.evidence.length ? ids.indexOf(c.evidence[0]) + 1 : null;
    const reasons = [];
    const valid = validateStructuredOutput(data).valid;
    if (!valid) reasons.push('schema');
    if (data.audience !== c.role) reasons.push('role');
    if (!c.expectedStatus.includes(data.status)) reasons.push('status');
    if (rank === 0) reasons.push('missing-document');
    if (c.sourceVerified && (ids.length || data.claims.length || data.answer.steps.length))
      reasons.push('unexpected-content');
    if (data.evidence.some((e) => e.verification_status === 'SOURCE_AND_TEST_VERIFIED'))
      reasons.push('unsubstantiated-provenance');
    const text = [data.answer.summary, ...data.answer.details].join(' ');
    const factPresent = rank !== null ? text.includes(c.expectedFacts[0]) : null;
    if (factPresent === false) reasons.push('missing-excerpt');
    console.log(
      JSON.stringify({
        id: c.id,
        status: data.status,
        ids,
        rank,
        valid,
        factPresent,
        reasons,
        result: reasons.length ? 'FAIL' : 'PASS',
      }),
    );
  } catch (error) {
    console.log(
      JSON.stringify({ id: c.id, result: 'FAIL', reasons: ['execution'], error: String(error).slice(0, 120) }),
    );
  }
}
await client.close();
