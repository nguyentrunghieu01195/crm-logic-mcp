import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fold } from './fixtures.mjs';
const metadata = JSON.parse(fs.readFileSync('knowledge/vi/manifest.json'));
const qa = JSON.parse(fs.readFileSync('knowledge/vi/qa/qa-bank.json'));
const rules = JSON.parse(fs.readFileSync('knowledge/vi/rules/index.json'));
const groups = {
  controllers: /Controller/,
  routes: /[Rr]oute/,
  requests: /Request/,
  validation: /Validat|Rules?\b/,
  policy: /Policy|Permission|Ability/,
  events: /Event|Listener|Observer/,
  tasks: /Jobs?|Commands?|Schedule/,
  settings: /Config|Settings?/,
  schema: /[Mm]igrations?|[Ee]num|Constant/,
  modules: /Module/,
  models: /Model|Repositories|Repository/,
  business: /Services?|Actions?/,
  tests: /[Tt]est/,
  ui: /Screen|Component|Form|Dialog|Page/,
  middleware: /Middleware/,
};
const signals = {
  permission: /can_edit|permission|canApprove|userAbility/i,
  validation: /validation|validate|isRequired/i,
  workflow: /status_|transition|approved|completed/i,
  display: /disabled|readOnly|isHidden/,
  api: /axios|apiClient|request\(/,
  flags: /featureFlag|isEnabled|moduleEnabled/i,
  formula: /calculat|round\(|total_amount/i,
  confirmation: /confirm|modal/i,
};
const connections = new Map();
const sides = {};
for (const [side, root, folders] of [
  [
    'be',
    process.env.GETFLY_BE ?? '../crm-backend-master',
    ['core/Modules', 'app', 'routes', 'config', 'database', 'tests'],
  ],
  ['fe', process.env.GETFLY_FE ?? '../crm-frontend', ['src']],
]) {
  if (!fs.existsSync(root + '/.git')) {
    sides[side] = { status: 'NOT_AVAILABLE' };
    continue;
  }
  const git = (...args) =>
    execFileSync('git', ['-C', root, ...args], {
      stdio: ['ignore', 'pipe', 'inherit'],
      encoding: 'utf8',
      maxBuffer: 48000000,
    }).trim();
  const pinned = metadata[side].commitSha;
  const head = git('rev-parse', 'HEAD');
  const paths = git('ls-files', '--recurse-submodules', '--', ...folders)
    .split('\n')
    .filter((s) => /\.(php|tsx?|jsx?)$/.test(s));
  const counts = {},
    mentions = {},
    unreadable = [];
  for (const file of paths) {
    for (const [name, p] of Object.entries(groups)) if (p.test(file)) counts[name] = (counts[name] ?? 0) + 1;
    const provider = file.match(/\/(?:Integrations?|ThirdParty|Connectors?)\/([^/]+)\//i)?.[1];
    if (
      provider &&
      !/^(?:Application|Infrastructure|Domain|Services|Models|Components|Pages|Tests|Views)$/i.test(provider)
    )
      connections.set(provider, (connections.get(provider) ?? 0) + 1);
    try {
      const data = fs.readFileSync(root + '/' + file, 'utf8');
      for (const [name, p] of Object.entries(signals))
        if (p.test(data)) mentions[name] = (mentions[name] ?? 0) + 1;
    } catch {
      unreadable.push(file);
    }
  }
  const touched = git('diff', '--name-status', pinned, head, '--', ...folders)
    .split('\n')
    .filter(Boolean);
  const submodules =
    side === 'be'
      ? git('submodule', 'status')
          .split('\n')
          .filter((s) => /^[+U-]/.test(s))
          .map((s) => s.split(' ')[1])
      : [];
  const linked = git('diff', '--raw', '--no-abbrev', pinned, head, '--', ...folders)
    .split('\n')
    .filter((x) => x.startsWith(':160000 160000'))
    .map((x) => {
      const [, , from, to, , file] = x.split(/[\t ]+/);
      try {
        return { file, from, to, changed: git('-C', file, 'diff', '--name-only', from, to).split('\n') };
      } catch {
        return { file, from, to, changed: null };
      }
    });
  sides[side] = {
    head,
    pinned,
    status: head !== pinned || submodules.length ? 'REVIEW_REQUIRED' : 'MATCH',
    n: paths.length,
    unreadable,
    counts,
    mentions,
    touched,
    submodules,
    linked,
  };
}
const names = [
  ...connections.keys(),
  'Google Sheets',
  'Google Translate',
  'KiotViet',
  'Facebook',
  'Zalo',
  'Email',
  'SMS',
  'Tổng đài',
  'Giao vận',
  'Thanh toán',
  'Hóa đơn điện tử',
  'Webhook',
  'API',
];
const integrations = [...new Set(names)].sort().map((label) => {
  const refs = qa.filter((q) =>
    fold(q.questionVi + ' ' + q.moduleNameVi).includes(fold(label.replace(/Integration$/, ''))),
  );
  return {
    label,
    pathHits: connections.get(label) ?? 0,
    documentHits: refs.length,
    sample: refs.slice(0, 4).map((x) => x.id),
  };
});
const normalized = (s) =>
  fold(s)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const aliases = new Map();
for (const r of qa)
  for (const q of [r.questionVi, ...(r.alternativeQuestionsVi ?? [])]) {
    const k = normalized(q),
      a = aliases.get(k) ?? new Map();
    a.set(r.id, normalized(r.answerVi));
    aliases.set(k, a);
  }
const conflicts = [...aliases.values()].filter((a) => new Set(a.values()).size > 1).map((a) => [...a.keys()]);
const pairs = [];
const byModule = Map.groupBy(rules, (x) => x.moduleId);
for (const rows of byModule.values()) {
  const entities = [...new Set(rows.map((r) => r.entityVi).filter(Boolean))];
  for (const [i, left] of entities.entries())
    for (const right of entities.slice(i + 1)) {
      const leftSet = new Set(normalized(left).split(' ')),
        tokens = normalized(right).split(' ');
      const overlap = tokens.filter((t) => leftSet.has(t)).length;
      if (overlap >= 2 && overlap / Math.max(tokens.length, leftSet.size) >= 0.55) pairs.push([left, right]);
    }
}
console.log(JSON.stringify({ sides, integrations, conflicts, pairs }, null, 2));
