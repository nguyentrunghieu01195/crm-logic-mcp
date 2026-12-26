import { connect } from './client.mjs';
import questions from './regression.json' with { type: 'json' };
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const start = performance.now();
const { client, call } = await connect();
const invoke = (question) => call({ question, outputFormat: 'json', limit: 5 });
await invoke(questions[0]);
const cold = performance.now() - start;
const { searchKnowledgeScopes, cacheStats } = await import(
  pathToFileURL(process.cwd() + '/dist/src/mcp/search.js')
);
const time = [],
  bytes = [],
  search = [],
  responses = [];
let errors = 0;
for (let i = 0; i < 4; i++)
  for (const question of questions) {
    let t = performance.now();
    try {
      const value = await invoke(question);
      time.push(performance.now() - t);
      bytes.push(Buffer.byteLength(value));
      if (!i) responses.push(JSON.parse(value));
      t = performance.now();
      searchKnowledgeScopes(question, ['qa_bank', 'playbook'], 5);
      search.push(performance.now() - t);
    } catch {
      errors++;
    }
  }
const sequentialMs = time.reduce((a, b) => a + b, 0);
const concurrentStart = performance.now();
const batch = await Promise.allSettled(questions.slice(0, 10).map(invoke));
const concurrentMs = performance.now() - concurrentStart;
const pct = (a) => {
  a.sort((a, b) => a - b);
  return [0.5, 0.95, 0.99].map((p) => a[Math.ceil(p * a.length) - 1]);
};
console.log(
  JSON.stringify({
    cold,
    peakRSSKiB: process.resourceUsage().maxRSS,
    sequentialCalls: time.length,
    callsPerSecond: (1000 * time.length) / sequentialMs,
    time: pct(time),
    bytes: pct(bytes),
    search: pct(search),
    concurrentMs,
    concurrentErrors: batch.filter((x) => x.status === 'rejected').length,
    errors,
    memory: process.memoryUsage(),
    cache: cacheStats?.(),
    responses,
  }),
);
await client.close();
