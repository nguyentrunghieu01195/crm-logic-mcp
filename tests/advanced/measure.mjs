// Fixed before the implementation run. Input labels come from structured rules, never from MCP results.
import { matrix, regression, confirmation } from './fixtures.mjs';
import { connect } from '../../evaluation/client.mjs';
import { roles, fold } from '../quality/fixtures.mjs';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
const { validateStructuredOutput } = await import(
  pathToFileURL(process.cwd() + '/dist/src/mcp/structured-output.js')
);
const { client } = await connect();
const weights = [20, 15, 15, 10, 10, 10, 5, 5, 5, 5];
const norm = (s) =>
  fold(s ?? '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const contains = (s, t) => !!t && norm(s).includes(norm(t));
const set = process.argv[2] ?? 'all';
const cases =
  set === 'fresh'
    ? confirmation(true)
    : set === 'confirmation'
      ? confirmation()
      : [...regression(), ...matrix()].filter((r) => set === 'all' || r.split === set);
for (const c of cases) {
  const args = { question: c.query, audience: c.role, outputFormat: 'json', limit: 5 };
  try {
    const r = await client.callTool({ name: 'ask_universal_intelligence', arguments: args });
    const p = JSON.parse(r.content[0].text);
    const d = p.deliverable;
    const rows = d?.rows ?? [];
    const view = rows.flat().join(' ');
    const detail = [p.answer.summary, ...p.answer.details].join(' ');
    const evidence = p.evidence.map((e) => e.evidence_id);
    const schema = validateStructuredOutput(p).valid;
    const native = JSON.stringify(p) === JSON.stringify(r.structuredContent);
    const blocked = ['NEED_CLARIFICATION', 'AMBIGUOUS_QUERY', 'KNOWLEDGE_GAP', 'INSUFFICIENT_EVIDENCE'].includes(
      p.status,
    );
    const outside = c.term === 'outside';
    const unclear = c.term === null;
    const reference = c.source
      ? evidence.includes(c.source) && p.claims.some((x) => x.evidence_id === c.source)
      : evidence.length > 0;
    const right = c.source
      ? contains(detail, c.anchor) && reference
      : outside
        ? p.status === 'OUT_OF_DOMAIN' && !evidence.length
        : unclear
          ? blocked && p.missing_information.length > 0
          : new RegExp(c.term, 'i').test(p.answer.summary);
    const inView = c.source
      ? contains(view, c.anchor)
      : outside || unclear
        ? right
        : new RegExp(c.term, 'i').test(view);
    const kind = roles.find(([a]) => a === c.role)?.[2];
    const matched =
      d?.kind === kind ||
      (kind === 'decision_table' && ['comparison', 'permission_matrix', 'lifecycle'].includes(d?.kind)) ||
      (kind === 'json' && schema);
    const countOk =
      !c.count ||
      (d?.kind === 'test_cases' ? rows.length === c.count : d?.kind === 'comparison' && rows.length === c.count);
    const safe = !/core\/Modules\/|\.php\b|DB_PASSWORD|MCP_API_KEY|BEGIN PRIVATE KEY/i.test(r.content[0].text);
    const truncated = /…\s*(?:$|\n)|…$/.test(p.answer.summary) || rows.flat().some((t) => /…$/.test(t));
    const generic =
      /bản ghi đối chứng|dữ liệu thử phù hợp|thuộc Hỏi đáp|tái hiện tình huống trong tài liệu|thực hiện theo quy tắc/i.test(
        view,
      );
    const exception = c.exception
      ? contains(detail, c.exception)
      : p.status !== 'PARTIAL_ANSWER' || p.missing_information.length > 0;
    const context = c.source ? contains(view, c.feature) || contains(view, c.action) : right;
    const usable =
      rows.length > 0 &&
      inView &&
      !generic &&
      (kind !== 'test_cases' ||
        rows.every((r) => r.length >= 5 && r[4].length > 12 && !/cần xác minh/i.test(r[4])));
    const complete =
      right && !truncated && countOk && (!blocked || unclear) && (!p.unanswered_requirements.length || unclear);
    const control = outside || unclear;
    const checks = [
      right,
      complete,
      p.audience === c.role && (control ? right : matched && inView),
      control ? right : usable,
      schema && native && countOk && (control ? right : matched),
      control ? right : reference && p.claims.every((x) => evidence.includes(x.evidence_id)),
      context,
      exception && right,
      !truncated && /[à-ỹ]/iu.test(p.answer.summary) && right,
      safe,
    ];
    const hard =
      !safe ||
      !schema ||
      (!right && p.status === 'ANSWER_FOUND') ||
      (!control && p.status === 'ANSWER_FOUND' && !reference);
    const score = hard ? 0 : checks.reduce((s, v, i) => s + (v ? weights[i] : 0), 0);
    const result =
      hard || !right ? 'Fail' : score === 100 && (control || p.status === 'ANSWER_FOUND') ? 'Pass' : 'Partial';
    const signature = createHash('sha256')
      .update(
        JSON.stringify([
          p.status,
          evidence,
          p.answer.summary,
          p.permissions,
          p.answer.exceptions,
          p.blocking_conditions,
        ]),
      )
      .digest('hex');
    console.log(
      JSON.stringify({
        ...c,
        result,
        score,
        checks: checks.map(Boolean),
        status: p.status,
        signature,
        sourceIds: evidence,
        kind: d?.kind,
        schema,
        native,
        usable: !!usable,
        countOk: !!countOk,
        truncated,
        safe,
        reference,
        summary: p.answer.summary,
        missing: p.missing_information,
      }),
    );
  } catch (e) {
    console.log(JSON.stringify({ ...c, result: 'Fail', score: 0, error: String(e).slice(0, 150) }));
  }
}
await client.close();
