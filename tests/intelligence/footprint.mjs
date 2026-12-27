import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { nodeFileTrace } from '@vercel/nft';
const t = performance.now();
const kb = await import(pathToFileURL(resolve('dist/src/mcp/loader.js')));
const loaded = [
  'getManifest',
  'getQuestionAnswers',
  'getPlaybookSections',
  'getModulesDirectory',
  'getPermissionRulesIndex',
  'getBusinessRulesIndex',
  'getScreens',
  'getLifecycles',
  'getSystemSettings',
].map((k) => kb[k]());
const loadMs = performance.now() - t;
const dir = 'knowledge/vi/';
const files = readdirSync(dir, { recursive: true })
  .map((f) => dir + f)
  .filter((f) => statSync(f).isFile());
const trace = await nodeFileTrace(['dist/api/mcp.js'], { base: process.cwd() });
const include = JSON.parse(readFileSync('vercel.json')).functions['api/mcp.ts'].includeFiles;
const bundle = [...new Set([...trace.fileList, ...(include === dir + '**' ? files : [])])];
const sizes = (a) => a.reduce((s, f) => s + statSync(f).size, 0);
const fixtures = bundle.filter((f) =>
  /^(?:dist\/)?(?:tests|evaluation|reports)\/|^dist\/src\/mcp\/(?:smoke-test|benchmark|regression-suite|security-e2e-test)/.test(
    f,
  ),
);
console.log(
  JSON.stringify({
    loadMs,
    indexJsonBytes: Buffer.byteLength(JSON.stringify(loaded)),
    kbBytes: sizes(files),
    kbCount: files.length,
    traceBytes: sizes(bundle),
    traceFiles: bundle.length,
    fixtureCount: fixtures.length,
    missing: files.filter((f) => !bundle.includes(f)).length,
    traceWarnings: trace.warnings.size,
    version: loaded[0].version,
  }),
);
if (fixtures.length || files.some((f) => !bundle.includes(f))) process.exitCode = 1;
