// Data audit only. This file never opens an MCP connection.
import { readFileSync, readdirSync } from 'node:fs';
import { fixtures, hash } from '../quality/fixtures.mjs';
import { cases } from '../../evaluation/cases.mjs';
import { matrix, confirmation, regression } from '../advanced/fixtures.mjs';
import { bank, development, norm, verifySource } from './fixtures.mjs';
import { independent as previous } from './previous.mjs';
import { independent } from './holdout.mjs';
import assert from 'node:assert/strict';
const tokens = (text) => new Set(norm(text).match(/[a-z0-9]+/g) ?? []);
const normalized = (text) => [...tokens(text)].join(' ');

export function audit() {
  const history = cases(),
    legacy = fixtures();
  const advanced = [...matrix(), ...confirmation(), ...confirmation(true), ...regression()];
  const dev = development();
  const old = [
    ...legacy.map((r) => [r.reference_source, r.query]),
    ...history.map((r) => [r.evidence?.[0], r.question]),
    ...advanced.map((r) => [r.source, r.query]),
    ...previous().map((r) => [r.source, r.stem]),
    ...dev.map((r) => [r.source, r.stem ?? r.query]),
  ];
  const sourceIds = new Set(old.map(([id]) => id));
  const hashes = new Set(history.map((r) => r.reference));
  const texts = old.map(([, q]) => tokens(q));
  const known = new Set(
    [...bank.values()].flatMap((r) => [r.questionVi, ...(r.alternativeQuestionsVi ?? [])]).map(normalized),
  );
  for (const dir of [
    'tests/advanced',
    'tests/quality',
    'tests/integrations',
    'tests/intelligence',
    'evaluation',
    'src/mcp',
  ]) {
    for (const file of readdirSync(dir).filter((f) => /\.(?:mjs|ts|json)$/.test(f))) {
      const body = readFileSync(dir + '/' + file, 'utf8');
      for (const id of body.match(/\bvi-\d+\b/g) ?? []) sourceIds.add(id);
    }
  }
  for (const id of sourceIds) if (bank.has(id)) hashes.add(hash(bank.get(id).answerVi));
  const withheld = independent();
  const topics = [...new Map(withheld.map((r) => [r.source, r])).values()];
  assert.equal(withheld.length, topics.length * 11);
  assert.equal(topics.length, 8);
  assert.equal(new Set(topics.map((t) => hash(bank.get(t.source).answerVi))).size, topics.length);
  const groups = topics.map((r) => {
    assert(verifySource(r), 'Unverified expectation ' + r.source);
    assert(!sourceIds.has(r.source), 'Reused document ' + r.source);
    assert(!hashes.has(hash(bank.get(r.source).answerVi)), 'Reused answer ' + r.source);
    assert(!known.has(normalized(r.stem)), 'Verbatim request ' + r.source);
    assert(!dev.some((d) => d.module === r.module), 'Reserved module in this development matrix');
    const a = tokens(r.stem);
    let maxJaccard = 0;
    for (const b of texts) {
      let overlap = 0;
      for (const t of a) if (b.has(t)) overlap++;
      maxJaccard = Math.max(maxJaccard, overlap / (a.size + b.size - overlap));
    }
    assert(maxJaccard < 0.6, 'Near duplicate ' + r.source);
    return { source: r.source, module: r.module, maxJaccard };
  });
  return {
    checked: texts.length,
    groups,
    known: known.size,
    panelHash: hash(JSON.stringify(withheld, (_, v) => (v instanceof RegExp ? String(v) : v))),
  };
}
