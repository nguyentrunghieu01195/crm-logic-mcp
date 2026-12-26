/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Cached loader reading exclusively from knowledge/vi/ (100% pure Vietnamese logic, ZERO code).
 */
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sanitizeSlug } from './helpers.js';
let cachedViRoot = null;
export function resolveViKnowledgeRoot() {
    if (cachedViRoot)
        return cachedViRoot;
    const currentDir = path.dirname(fileURLToPath(import.meta.url));
    const candidates = [
        path.resolve(process.cwd(), 'knowledge/vi'),
        path.resolve(currentDir, '../../knowledge/vi'),
        path.resolve(currentDir, '../../../knowledge/vi'),
    ];
    for (const candidate of candidates) {
        if (fs.existsSync(path.join(candidate, 'manifest.json'))) {
            cachedViRoot = candidate;
            return candidate;
        }
    }
    return candidates[0] ?? path.resolve(process.cwd(), 'knowledge/vi');
}
const jsonCache = new Map();
const textCache = new Map();
let lastManifestVersion;
let lastFreshnessCheckMs = 0;
function invalidateKnowledgeCaches() {
    jsonCache.clear();
    textCache.clear();
    checkedQuestions = undefined;
    checkedAnswerEvidence = undefined;
    playbookSections = undefined;
}
// Prepare a complete candidate before replacing any live cache. A rejected
// generation leaves the last good snapshot (including already parsed QA) intact.
function stageKnowledge(root) {
    const json = new Map(), text = new Map();
    function collect(dir) {
        for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = path.join(dir, file.name);
            if (file.isSymbolicLink())
                throw Error('Unexpected knowledge link');
            if (file.isDirectory())
                collect(name);
            else if (file.name.endsWith('.json'))
                json.set(name, JSON.parse(fs.readFileSync(name, 'utf8')));
            else if (file.name.endsWith('.md'))
                text.set(name, fs.readFileSync(name, 'utf8'));
        }
    }
    collect(root);
    const manifest = json.get(path.join(root, 'manifest.json'));
    const rows = json.get(path.join(root, 'qa/qa-bank.json'));
    if (!manifest || !Array.isArray(rows) || !rows.length || (manifest.stats && rows.length !== manifest.stats.qaCount))
        throw Error('Incomplete knowledge');
    if (manifest.stats) {
        for (const key of ['modules.json', 'permissions/index.json', 'rules/index.json', 'lifecycles/index.json', 'troubleshooting/errors.json', 'features/screens.json']) {
            if (!Array.isArray(json.get(path.join(root, key))))
                throw Error('Incomplete catalog');
        }
    }
    const ids = new Set(), phrases = new Set();
    for (const row of rows) {
        const aliases = row.alternativeQuestionsVi;
        if (!row.id || ids.has(row.id) || !row.answerVi?.trim() || !row.moduleNameVi?.trim() || !Array.isArray(row.tags) ||
            (aliases !== undefined && (!Array.isArray(aliases) || aliases.length < 2 || aliases.length > 3)))
            throw Error('Invalid QA');
        ids.add(row.id);
        for (const question of [row.questionVi, ...aliases ?? []]) {
            const key = question.normalize('NFD').toLowerCase().replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
            if (!key || phrases.has(key))
                throw Error('Duplicate question or conflicting answer');
            phrases.add(key);
        }
    }
    return { json, text };
}
function refreshSnapshot(force) {
    const root = resolveViKnowledgeRoot();
    const stat = fs.statSync(path.join(root, 'manifest.json'));
    const version = [stat.ino, stat.mtimeMs, stat.ctimeMs, stat.size].join(':');
    if (!force && version === lastManifestVersion)
        return;
    const staged = stageKnowledge(root);
    invalidateKnowledgeCaches();
    for (const [key, value] of staged.json)
        jsonCache.set(key, value);
    for (const [key, value] of staged.text)
        textCache.set(key, value);
    lastManifestVersion = version;
}
export function clearKnowledgeCache() {
    refreshSnapshot(true);
    lastFreshnessCheckMs = Date.now();
}
function ensureFreshCache() {
    const now = Date.now();
    if (now - lastFreshnessCheckMs < 3000)
        return;
    lastFreshnessCheckMs = now;
    try {
        refreshSnapshot(false);
    }
    catch {
        if (!lastManifestVersion) {
            lastFreshnessCheckMs = 0;
            throw Error('No valid knowledge snapshot');
        }
        console.warn('Rejected new knowledge generation. Keeping previous snapshot.');
    }
}
function resolveSafeKnowledgePath(relativePath) {
    const root = path.resolve(resolveViKnowledgeRoot());
    const resolved = path.resolve(root, relativePath);
    const rel = path.relative(root, resolved);
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
        return null;
    }
    return resolved;
}
function readJsonCached(relativePath, fallback) {
    ensureFreshCache();
    const fullPath = resolveSafeKnowledgePath(relativePath);
    if (!fullPath) {
        return fallback;
    }
    if (jsonCache.has(fullPath)) {
        return jsonCache.get(fullPath);
    }
    if (lastManifestVersion || !fs.existsSync(fullPath)) {
        return fallback;
    }
    const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
    jsonCache.set(fullPath, parsed);
    return parsed;
}
function readTextCached(relativePath) {
    ensureFreshCache();
    const fullPath = resolveSafeKnowledgePath(relativePath);
    if (!fullPath) {
        return null;
    }
    if (textCache.has(fullPath)) {
        return textCache.get(fullPath) ?? null;
    }
    if (lastManifestVersion || !fs.existsSync(fullPath)) {
        return null;
    }
    const content = fs.readFileSync(fullPath, 'utf-8');
    textCache.set(fullPath, content);
    return content;
}
export function getManifest() {
    // The Vercel health function deliberately ships only the manifest.
    if (!lastManifestVersion && !fs.existsSync(path.join(resolveViKnowledgeRoot(), 'qa/qa-bank.json'))) {
        try {
            return JSON.parse(fs.readFileSync(path.join(resolveViKnowledgeRoot(), 'manifest.json'), 'utf8'));
        }
        catch {
            return null;
        }
    }
    return readJsonCached('manifest.json', null);
}
export function getSummaryMarkdown() {
    return readTextCached('summary.md') ?? 'Kho kiến thức nghiệp vụ chưa sẵn sàng. Hãy liên hệ quản trị viên để kiểm tra.';
}
export function getModulesDirectory() {
    return readJsonCached('modules.json', []);
}
export function getPermissionRulesIndex() {
    return readJsonCached('permissions/index.json', []);
}
export function getPermissionRulesByModule(moduleId) {
    return readJsonCached(`permissions/${sanitizeSlug(moduleId)}.json`, []);
}
export function getBusinessRulesIndex() {
    return readJsonCached('rules/index.json', []);
}
export function getBusinessRulesByModule(moduleId) {
    return readJsonCached(`rules/${sanitizeSlug(moduleId)}.json`, []);
}
let screenProjection;
export function getScreens() {
    const rows = readJsonCached('features/screens.json', []);
    if (screenProjection?.rows !== rows) {
        // The parent navigation group is shared. Use the localized purchase detail label.
        screenProjection = { rows, value: rows.map(row => row.screenNameVi === 'bán hàng' && row.requiredPermissionsVi.some(p => p.includes('(Đơn hàng mua)')) ?
                { ...row, screenNameVi: 'Đơn nhập hàng (đơn hàng mua)' } : row) };
    }
    return screenProjection.value;
}
export function getDataFieldGroups() {
    return readJsonCached('features/data-fields.json', []);
}
export function getAutomations() {
    return readJsonCached('features/automations.json', []);
}
export function getStatuses() {
    return readJsonCached('definitions/statuses.json', []);
}
export function getDocsIndex() {
    return readJsonCached('docs/index.json', []);
}
/** Editorial handbooks are already scanned by the same publication guard as other docs. */
export function getDiscoverableDocs() {
    const handbooks = new Map();
    for (const entry of getPlaybookSections()) {
        const slug = entry.id.replace(/-\d+$/, '');
        const known = handbooks.get(slug);
        if (known) {
            known.headingsVi.push(entry.headingVi);
            continue;
        }
        handbooks.set(slug, {
            id: 'cam-nang-' + slug, titleVi: entry.playbookTitleVi,
            categoryVi: 'Cẩm nang nghiệp vụ', contentFile: 'playbooks/' + slug + '.md',
            headingsVi: [entry.headingVi], summaryVi: entry.contentVi.split('\n')[0]?.slice(0, 230) ?? '',
        });
    }
    return [...getDocsIndex(), ...handbooks.values()];
}
export function getDocContent(docIdOrTitle) {
    const docs = getDiscoverableDocs();
    const q = docIdOrTitle.trim().toLowerCase();
    const entry = docs.find((d) => d.id.toLowerCase() === q) ??
        docs.find((d) => d.titleVi.toLowerCase().includes(q));
    if (!entry)
        return null;
    const content = readTextCached(entry.contentFile);
    if (content === null)
        return null;
    return { entry, content };
}
export function getChangelogsIndex() {
    return readJsonCached('changelogs/index.json', []);
}
export function getChangelogContent(markdownFile) {
    return readTextCached(markdownFile);
}
export function getTroubleshooting() {
    return readJsonCached('troubleshooting/errors.json', []);
}
export function getSystemSettings() {
    return readJsonCached('settings/options.json', []);
}
export function getLifecycles() {
    return readJsonCached('lifecycles/index.json', []);
}
export function getCreationFlows() {
    return readJsonCached('flows/creation-flows.json', []);
}
let checkedQuestions;
/** Editorial business dependencies, not source internals. Validated with the bank in regression. */
export function getEvidenceRelations() {
    return readJsonCached('qa/evidence-relations.json', []);
}
/** Raw rows are inspected by publication/regression checks. Never render a
 * stale annotation if an editorial answer under the same ID was changed. */
export function getQaAnswerEvidenceRows() {
    return readJsonCached('qa/answer-evidence.json', []);
}
export function qaAnswerDigest(q) {
    return createHash('sha256').update(JSON.stringify([q.id, q.questionVi, q.answerVi])).digest('hex');
}
let checkedAnswerEvidence;
export function getQaAnswerEvidence() {
    ensureFreshCache();
    if (checkedAnswerEvidence)
        return checkedAnswerEvidence;
    const byId = new Map(getQuestionAnswers().map(row => [row.id, row]));
    checkedAnswerEvidence = getQaAnswerEvidenceRows().filter(row => {
        const canonical = byId.get(row.id);
        return !!canonical && row.answerDigest === qaAnswerDigest(canonical);
    });
    return checkedAnswerEvidence;
}
export function getQuestionAnswers() {
    ensureFreshCache();
    if (checkedQuestions)
        return checkedQuestions;
    const rows = readJsonCached('qa/qa-bank.json', []);
    for (const row of rows) {
        const aliases = row.alternativeQuestionsVi;
        if (aliases !== undefined && (!Array.isArray(aliases) || aliases.length < 2 || aliases.length > 3 ||
            aliases.some((alias) => typeof alias !== 'string' || !alias.trim()))) {
            throw new Error('Mỗi mục có cách hỏi tương đương phải có hai hoặc ba câu có nội dung.');
        }
    }
    checkedQuestions = rows;
    return rows;
}
let playbookSections;
export function getPlaybookSections() {
    ensureFreshCache();
    if (playbookSections)
        return playbookSections;
    const root = path.join(resolveViKnowledgeRoot(), 'playbooks');
    const result = [];
    for (const file of [...textCache.keys()].filter(k => path.dirname(k) === root).sort((a, b) => a.localeCompare(b))) {
        const entry = { name: path.basename(file) };
        if (!/^[a-z0-9-]+\.md$/.test(entry.name))
            continue;
        const markdown = readTextCached('playbooks/' + entry.name);
        if (!markdown)
            continue;
        const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim();
        if (!title)
            continue;
        let heading = 'Tổng quan';
        let body = [];
        let index = 0;
        const flush = () => {
            const content = body.join('\n').trim();
            if (content) {
                index += 1;
                result.push({
                    id: entry.name.slice(0, -3) + '-' + index,
                    playbookTitleVi: title,
                    headingVi: heading,
                    contentVi: content,
                });
            }
            body = [];
        };
        for (const line of markdown.split(/\r?\n/)) {
            const section = /^##\s+(.+)$/.exec(line);
            if (section?.[1]) {
                flush();
                heading = section[1].trim();
            }
            else if (!/^#\s+/.test(line)) {
                body.push(line);
            }
        }
        flush();
    }
    playbookSections = result;
    return result;
}
export function getBusinessGraph() {
    return readJsonCached('business-graph.json', {
        version: '0.0.0',
        updatedAt: '',
        descriptionVi: '',
        flows: [],
    });
}
export function getQualitySummary() {
    return readJsonCached('quality-summary.json', null);
}
