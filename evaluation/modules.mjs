// Verify exact catalog navigation. Never use agreement on names to score business facts.
import { readFileSync } from 'node:fs';
import { connect } from './client.mjs';
const { client, call } = await connect();
const results = [];
for (const { nameVi, groupVi, subFeaturesVi } of JSON.parse(readFileSync('knowledge/vi/modules.json'))) {
  const text = await call({ moduleName: nameVi, section: 'overview' }, 'get_module_guide');
  const title = text.split('\n')[0];
  const missing = subFeaturesVi.filter((name) => !text.includes(name));
  const checks = [title.includes(nameVi), title.includes(groupVi), !missing.length, text.includes('ANSWER_FOUND')];
  const score = checks.filter(Boolean).length * 25;
  results.push({ nameVi, title, missing, checks, score, result: score === 100 ? 'PASS' : 'FAIL' });
}
console.log(JSON.stringify(results));
await client.close();
if (process.argv.includes('--gate') && (!results.length || results.some((row) => row.result === 'FAIL')))
  process.exitCode = 1;
