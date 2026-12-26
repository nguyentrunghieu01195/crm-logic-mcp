import { fixtures, roles, hash } from './fixtures.mjs';
import { connect } from '../../evaluation/client.mjs';
import { pathToFileURL } from 'node:url';
const { client } = await connect();
const { validateStructuredOutput } = await import(
  pathToFileURL(process.cwd() + '/dist/src/mcp/structured-output.js')
);
const [part = '0', parts = '1', category = 'all'] = process.argv.slice(2);
for (const [idx, c] of fixtures().entries()) {
  if (idx % Number(parts) !== Number(part) || (category !== 'all' && c.category !== category)) continue;
  const args = { question: c.query, outputFormat: 'json', context: c.context, limit: 5 };
  if (!c.implicit && c.audience !== 'GENERAL_USER') args.audience = c.audience;
  try {
    const response = await client.callTool({ name: 'ask_universal_intelligence', arguments: args });
    if (response.isError) throw Error('tool error');
    const p = JSON.parse(response.content[0].text);
    const schema = validateStructuredOutput(p).valid;
    const native =
      !!response.structuredContent && JSON.stringify(response.structuredContent) === JSON.stringify(p);
    const ids = p.evidence.map((e) => e.evidence_id),
      rank = c.required_evidence.length ? ids.indexOf(c.reference_source) + 1 : null;
    const text = [p.answer.summary, ...p.answer.details].join(' ');
    const facts = c.required_facts.every((f) => text.includes(f));
    const status = c.expected_status.includes(p.status);
    const safe = !/core\/Modules\/|\.php\b|MCP_API_KEY|DB_PASSWORD/.test(text);
    const proof = c.required_evidence.length
      ? rank > 0 &&
        p.claims.some((cl) => cl.evidence_id === c.reference_source) &&
        !p.evidence.some((e) => e.verification_status === 'SOURCE_AND_TEST_VERIFIED')
      : !ids.length && !p.claims.length && !p.answer.steps.length;
    const checks = { status, facts, proof, schema, safe };
    let points = null,
      roleSignal;
    if (c.category === 'structured') checks.native = native;
    if (c.category === 'audience') {
      const definition = roles.find(([role]) => role === c.audience);
      const artifact = p.deliverable,
        material = JSON.stringify(artifact ?? p.audience_guidance);
      const distinct = new RegExp(definition[3], 'i').test(material) && p.audience === c.audience;
      const relevant =
        !!artifact &&
        artifact.rows?.some((r) => r.some((s) => s.includes(c.required_facts[0].slice(0, 30)))) &&
        artifact.rows.length >= 1;
      const formatter = native && schema && artifact?.kind === c.deliverable;
      const limits = p.status === 'ANSWER_FOUND' || p.missing_information.length > 0;
      const language = safe && p.answer.summary.length > 0 && /[à-ỹ]/iu.test(p.answer.summary);
      const criteria = [
        facts && status && rank === 1,
        facts && proof && p.answer.details.some((d) => d.includes(c.required_facts[0])),
        distinct,
        relevant,
        formatter,
        proof,
        language,
        limits,
      ];
      points = criteria.reduce((n, v, i) => n + (v ? [25, 15, 15, 15, 10, 10, 5, 5][i] : 0), 0);
      roleSignal = hash(material);
      Object.assign(checks, { role: distinct, relevant, formatter, limits, language, top: rank === 1 });
    }
    const failures = Object.keys(checks).filter((k) => !checks[k]);
    console.log(
      JSON.stringify({
        id: c.id,
        result: failures.length ? 'FAIL' : 'PASS',
        failures,
        points,
        rank,
        schema,
        native,
        ids,
        status: p.status,
        role: p.audience,
        entity: p.query_understanding.module,
        intent: p.query_understanding.primary_intent,
        roleSignal,
        signature: hash(
          JSON.stringify([
            p.status,
            ids,
            p.claims.map((x) => x.statement_vi),
            p.permissions,
            p.answer.exceptions,
            p.related_modules,
          ]),
        ),
      }),
    );
  } catch (e) {
    console.log(
      JSON.stringify({ id: c.id, result: 'FAIL', failures: ['execution'], error: e.message.slice(0, 100) }),
    );
  }
}
await client.close();
