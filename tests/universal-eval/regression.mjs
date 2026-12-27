// Repeat the retired panel against the public MCP. Never use it for a new independent score.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { connect } from '../../evaluation/client.mjs';
import { hash } from '../quality/fixtures.mjs';
import { independent } from './previous.mjs';
import { bank, labels, norm, verifySource } from './fixtures.mjs';
import { score, summarize, safeText } from './scoring.mjs';
import { validateStructuredOutput } from '../../dist/src/mcp/structured-output.js';

const cases = independent();
const panelHash = hash(JSON.stringify(cases, (_, v) => (v instanceof RegExp ? String(v) : v)));
const files = readdirSync('dist/src/mcp')
  .filter((f) => f.endsWith('.js'))
  .sort();
const serverHash = hash(files.map((f) => f + hash(readFileSync('dist/src/mcp/' + f))).join(''));
const { client } = await connect();
const rows = [];
let calls = 0;
async function invoke(name, args) {
  calls++;
  return client.callTool({ name, arguments: args });
}
try {
  for (const c of cases) {
    assert(verifySource(c), c.source);
    const response = await invoke('ask_universal_intelligence', {
      question: c.query,
      audience: c.role,
      limit: 5,
      outputFormat: 'json',
    });
    assert(!response.isError, c.id);
    const raw = response.content[0].text;
    const p = JSON.parse(raw);
    const transport = {
      native: JSON.stringify(p) === JSON.stringify(response.structuredContent),
      schema: validateStructuredOutput(p).valid,
      safe: safeText(raw),
    };
    assert(transport.schema && transport.native && transport.safe, c.id);
    if (c.role === 'AI_AGENT') {
      const legacy = await invoke('search_qa', { query: c.stem, limit: 5 });
      const text = legacy.content?.[0]?.text ?? '';
      transport.legacy =
        !legacy.isError &&
        safeText(text) &&
        c.rules.every((re) => re.test(norm(text))) &&
        (!c.reject || !c.reject.test(norm(text)));
    }
    rows.push({
      id: c.id,
      role: c.role,
      audience: labels[c.index],
      module: c.module,
      topic: c.topic,
      query: c.query,
      source: c.source,
      sourceHash: hash(bank.get(c.source).answerVi),
      kind: c.kind,
      ...score(c, p, transport),
      responseHash: hash(raw),
    });
  }
} finally {
  await client.close();
}
const summary = summarize(rows);
const result = { mode: 'retired', serverHash, panelHash, summary, calls, rows };
writeFileSync(process.argv[2], JSON.stringify(result) + '\n');
console.log('Retired panel', summary);
