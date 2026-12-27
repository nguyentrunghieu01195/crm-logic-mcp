import { connect } from '../../evaluation/client.mjs';
import { hash } from '../quality/fixtures.mjs';
import { writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { matrix } from './panel.mjs';
import { preservesDependencies } from './dependencies.mjs';
import { score } from './score.mjs';
import assert from 'node:assert/strict';
const [out, mode = 'matrix'] = process.argv.slice(2);
const panels = {
  matrix,
  eligibility: async () => (await import('./eligibility.mjs')).eligibility(),
  clearance: async () => (await import('./clearance.mjs')).clearance(),
  grouped: async () => (await import('./grouped.mjs')).grouped(),
  recheck: async () => (await import('./recheck-settings.mjs')).recheckSettings(),
  grants: async () => (await import('./grants.mjs')).grants(),
  remaining: async () => (await import('./remaining-settings.mjs')).remainingSettings(),
  allowed: async () => (await import('./allowed.mjs')).allowed(),
  scenarios: async () => (await import('./setting-scenarios.mjs')).settingScenarios(),
  polarity: async () => (await import('./polarity.mjs')).polarity(),
  configuration: async () => (await import('./configuration-check.mjs')).configurationCheck(),
  options: async () => (await import('./setting-validation.mjs')).settingValidation(),
  nested: async () => (await import('./nested.mjs')).nested(),
  fresh: async () => (await import('./fresh.mjs')).fresh(),
  blind: async () => (await import('./independent.mjs')).independent(),
  next: async () => (await import('./next.mjs')).next(),
  validation: async () => (await import('./validation.mjs')).validation(),
  unseen: async () => (await import('./unseen.mjs')).unseen(),
  controlled: async () => (await import('./controlled.mjs')).controlled(),
  settings: async () => (await import('./settings.mjs')).settings(),
  chains: async () => (await import('./chains.mjs')).chains(),
  transfer: async () => (await import('./transfer.mjs')).transfer(),
};
assert(out && Object.hasOwn(panels, mode));
const panel = await panels[mode]();
const serialize = (obj) => JSON.stringify(obj, (_, v) => (v instanceof RegExp ? String(v) : v));
const server = hash(
  readdirSync('dist/src/mcp')
    .filter((f) => f.endsWith('.js'))
    .sort()
    .map((f) => f + hash(readFileSync('dist/src/mcp/' + f)))
    .join(''),
);
const clean = [
  'controlled',
  'chains',
  'transfer',
  'nested',
  'polarity',
  'allowed',
  'grants',
  'grouped',
  'clearance',
  'eligibility',
].includes(mode)
  ? (await import('./controlled.mjs')).stage(
      ['nested', 'polarity', 'allowed', 'grants', 'grouped', 'clearance', 'eligibility'].includes(mode)
        ? panel.filter((r) => r.variant === 0)
        : panel,
    )
  : undefined;
if (clean) process.once('exit', clean);
const { validateStructuredOutput } = await import(
  pathToFileURL(process.cwd() + '/dist/src/mcp/structured-output.js')
);
const { client } = await connect();
const rows = [];
try {
  for (const c of panel) {
    const args = { question: c.question, ...c.params, limit: 5, outputFormat: 'json' };
    let payload;
    try {
      const answer = await client.callTool({ name: 'ask_universal_intelligence', arguments: args });
      if (answer.isError) throw Error('MCP error');
      const p = JSON.parse(answer.content[0].text);
      payload = score(
        c,
        p,
        validateStructuredOutput(p).valid && JSON.stringify(p) === JSON.stringify(answer.structuredContent),
      );
      if (
        ['allowed', 'grants', 'grouped', 'clearance', 'eligibility'].includes(mode) &&
        c.role === 'QA' &&
        payload.rows.some((r) => r.type !== (c.variant ? 'negative' : 'positive'))
      ) {
        payload.lost.push('branchType');
        if (payload.result === 'PASS') payload.result = 'PARTIAL';
      }
      if (c.dependencies) {
        if (!payload.rows.length || !payload.rows.every((r) => preservesDependencies(c.dependencies, r))) {
          payload.lost.push('dependencies');
          if (payload.result === 'PASS') payload.result = 'PARTIAL';
        }
      }
    } catch (e) {
      payload = { result: 'BLOCKED', lost: ['transport'], error: e.message.slice(0, 150) };
    }
    rows.push({
      id: c.id,
      role: c.role,
      module: c.module,
      source: c.source,
      kind: c.kind,
      question: c.question,
      params: c.params,
      ...payload,
    });
  }
} finally {
  await client.close();
  if (clean) {
    process.off('exit', clean);
    clean();
  }
}
writeFileSync(out, JSON.stringify({ server, panelHash: hash(serialize(panel)), rows }));
for (const key of ['role', 'kind', 'result'])
  for (const value of new Set(rows.map((r) => r[key]))) {
    const part = rows.filter((r) => r[key] === value);
    console.log(value, part.filter((r) => r.result === 'PASS').length, '/', part.length);
  }
