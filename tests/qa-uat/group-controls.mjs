// Negative controls: a request with an unknown mandatory fact or a
// contradiction has no uniquely established result. Check both transports.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { grouped } from './grouped.mjs';
import { clearance } from './clearance.mjs';
import { eligibility } from './eligibility.mjs';
import { lexical } from './lexical.mjs';
import { handoff } from './handoff.mjs';
import { stage } from './controlled.mjs';
import { connect } from '../../evaluation/client.mjs';
const out = resolve(process.argv[2]);
const target = process.argv[3] ?? 'grouped';
const panels = { grouped, clearance, eligibility, lexical, handoff };
assert(Object.hasOwn(panels, target));
const panel = panels[target]().filter((c) => c.variant === 0);
const clean = stage(panel);
process.once('exit', clean);
const { validateStructuredOutput } = await import(
  pathToFileURL(process.cwd() + '/dist/src/mcp/structured-output.js')
);
const { client } = await connect();
const rows = [];
try {
  for (const c of panel) {
    for (const [i, stem] of c.controls.entries()) {
      const question = stem + c.question.slice(c.stem.length);
      const answer = await client.callTool({
        name: 'ask_universal_intelligence',
        arguments: { question, limit: 5, outputFormat: 'json' },
      });
      assert(!answer.isError, c.id);
      const p = JSON.parse(answer.content[0].text);
      assert.equal(JSON.stringify(p), JSON.stringify(answer.structuredContent));
      assert(validateStructuredOutput(p).valid, c.id);
      const key = i ? 'conflict' : 'missing';
      const d = p.deliverable;
      const observations = [...(d?.cases ?? []), ...(d?.acceptance ?? [])];
      const roleMatches = p.audience === (c.role === 'QA' ? 'QA_TESTER' : 'IMPLEMENTATION_CONSULTANT');
      const withheld =
        ['NEED_CLARIFICATION', 'PARTIAL_ANSWER', 'KNOWLEDGE_GAP'].includes(p.status) &&
        observations.length === 0;
      rows.push({
        id: c.id + '-' + key,
        module: c.module,
        role: c.role,
        key,
        question,
        status: p.status,
        roleMatches,
        withheld,
        observations,
        clarification: p.missing_information,
        ...(c.subject ? { subject: c.subject } : {}),
      });
    }
  }
} finally {
  await client.close();
  process.off('exit', clean);
  clean();
}
assert.equal(rows.length, 208);
assert.equal(new Set(rows.map((r) => r.question)).size, rows.length);
writeFileSync(out, JSON.stringify(rows));
for (const [k, group] of Map.groupBy(rows, (r) => r.key))
  console.log(
    k,
    group.filter((r) => r.withheld && r.roleMatches).length,
    '/',
    group.length,
    'withheld',
    group.filter((r) => r.withheld).length,
  );
