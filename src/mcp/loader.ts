/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Cached loader reading exclusively from knowledge/vi/ (100% pure Vietnamese logic, ZERO code).
 */

import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  AutomationRuleVi,
  BusinessRuleIndexVi,
  BusinessRuleVi,
  DataFieldGroupVi,
  ModuleDirectoryItem,
  PermissionRuleIndexVi,
  PermissionRuleVi,
  ScreenInfoVi,
  StatusDefinitionVi,
  VietnameseChangelogEntry,
  VietnameseDocEntry,
  VietnameseManifest,
  TroubleshootingVi,
  SystemSettingVi,
  LifecycleVi,
  CreationFlowVi,
  QuestionAnswerVi,
} from '../types/vietnamese-logic.js';
import { sanitizeSlug } from './helpers.js';

let cachedViRoot: string | null = null;

export function resolveViKnowledgeRoot(): string {
  if (cachedViRoot) return cachedViRoot;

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

const jsonCache = new Map<string, unknown>();
const textCache = new Map<string, string>();
let lastManifestVersion: string | undefined;
let lastFreshnessCheckMs = 0;

function invalidateKnowledgeCaches(): void {
  jsonCache.clear();
  textCache.clear();
  checkedQuestions = undefined;
  checkedAnswerEvidence = undefined;
  playbookSections = undefined;
}

export function clearKnowledgeCache(): void {
  invalidateKnowledgeCaches();
  lastManifestVersion = undefined;
  lastFreshnessCheckMs = 0;
}

function ensureFreshCache(): void {
  const now = Date.now();
  if (now - lastFreshnessCheckMs < 3000) {
    return;
  }
  lastFreshnessCheckMs = now;
  const manifestPath = path.join(resolveViKnowledgeRoot(), 'manifest.json');
  try {
    const stat = fs.statSync(manifestPath);
    const version = [stat.ino, stat.mtimeMs, stat.ctimeMs, stat.size].join(':');
    if (lastManifestVersion !== undefined && lastManifestVersion !== version) {
      invalidateKnowledgeCaches();
    }
    lastManifestVersion = version;
  } catch {
    // Ignore when manifest is absent
  }
}

function resolveSafeKnowledgePath(relativePath: string): string | null {
  const root = path.resolve(resolveViKnowledgeRoot());
  const resolved = path.resolve(root, relativePath);
  const rel = path.relative(root, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }
  return resolved;
}

function readJsonCached<T>(relativePath: string, fallback: T): T {
  ensureFreshCache();
  const fullPath = resolveSafeKnowledgePath(relativePath);
  if (!fullPath) {
    return fallback;
  }
  if (jsonCache.has(fullPath)) {
    return jsonCache.get(fullPath) as T;
  }
  if (!fs.existsSync(fullPath)) {
    return fallback;
  }
  const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as T;
  jsonCache.set(fullPath, parsed);
  return parsed;
}

function readTextCached(relativePath: string): string | null {
  ensureFreshCache();
  const fullPath = resolveSafeKnowledgePath(relativePath);
  if (!fullPath) {
    return null;
  }
  if (textCache.has(fullPath)) {
    return textCache.get(fullPath) ?? null;
  }
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  const content = fs.readFileSync(fullPath, 'utf-8');
  textCache.set(fullPath, content);
  return content;
}

export function getManifest(): VietnameseManifest | null {
  return readJsonCached<VietnameseManifest | null>('manifest.json', null);
}

export function getSummaryMarkdown(): string {
  return readTextCached('summary.md') ?? 'Kho kiến thức nghiệp vụ chưa sẵn sàng. Hãy liên hệ quản trị viên để kiểm tra.';
}

export function getModulesDirectory(): ModuleDirectoryItem[] {
  return readJsonCached<ModuleDirectoryItem[]>('modules.json', []);
}

export function getPermissionRulesIndex(): PermissionRuleIndexVi[] {
  return readJsonCached<PermissionRuleIndexVi[]>('permissions/index.json', []);
}

export function getPermissionRulesByModule(moduleId: string): PermissionRuleVi[] {
  return readJsonCached<PermissionRuleVi[]>(`permissions/${sanitizeSlug(moduleId)}.json`, []);
}

export function getBusinessRulesIndex(): BusinessRuleIndexVi[] {
  return readJsonCached<BusinessRuleIndexVi[]>('rules/index.json', []);
}

export function getBusinessRulesByModule(moduleId: string): BusinessRuleVi[] {
  return readJsonCached<BusinessRuleVi[]>(`rules/${sanitizeSlug(moduleId)}.json`, []);
}

export function getScreens(): ScreenInfoVi[] {
  return readJsonCached<ScreenInfoVi[]>('features/screens.json', []);
}

export function getDataFieldGroups(): DataFieldGroupVi[] {
  return readJsonCached<DataFieldGroupVi[]>('features/data-fields.json', []);
}

export function getAutomations(): AutomationRuleVi[] {
  return readJsonCached<AutomationRuleVi[]>('features/automations.json', []);
}

export function getStatuses(): StatusDefinitionVi[] {
  return readJsonCached<StatusDefinitionVi[]>('definitions/statuses.json', []);
}

export function getDocsIndex(): VietnameseDocEntry[] {
  return readJsonCached<VietnameseDocEntry[]>('docs/index.json', []);
}

/** Editorial handbooks are already scanned by the same publication guard as other docs. */
export function getDiscoverableDocs(): VietnameseDocEntry[] {
  const handbooks = new Map<string,VietnameseDocEntry>();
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
      headingsVi: [entry.headingVi], summaryVi: entry.contentVi.split('\n')[0]?.slice(0,230) ?? '',
    });
  }
  return [...getDocsIndex(), ...handbooks.values()];
}

export function getDocContent(docIdOrTitle: string): { entry: VietnameseDocEntry; content: string } | null {
  const docs = getDiscoverableDocs();
  const q = docIdOrTitle.trim().toLowerCase();
  const entry =
    docs.find((d) => d.id.toLowerCase() === q) ??
    docs.find((d) => d.titleVi.toLowerCase().includes(q));
  if (!entry) return null;
  const content = readTextCached(entry.contentFile);
  if (content === null) return null;
  return { entry, content };
}

export function getChangelogsIndex(): VietnameseChangelogEntry[] {
  return readJsonCached<VietnameseChangelogEntry[]>('changelogs/index.json', []);
}

export function getChangelogContent(markdownFile: string): string | null {
  return readTextCached(markdownFile);
}

export interface PlaybookSectionVi {
  id: string;
  playbookTitleVi: string;
  headingVi: string;
  contentVi: string;
}

export function getTroubleshooting(): TroubleshootingVi[] {
  return readJsonCached('troubleshooting/errors.json', []);
}

export function getSystemSettings(): SystemSettingVi[] {
  return readJsonCached('settings/options.json', []);
}

export function getLifecycles(): LifecycleVi[] {
  return readJsonCached('lifecycles/index.json', []);
}

export function getCreationFlows(): CreationFlowVi[] {
  return readJsonCached('flows/creation-flows.json', []);
}

let checkedQuestions: QuestionAnswerVi[] | undefined;

export interface EvidenceRelationVi {
 id:string;
 titleVi:string;
 topicTermsVi:string[];
 qaIds:string[];
 playbookSlugs:string[];
}
/** Editorial business dependencies, not source internals. Validated with the bank in regression. */
export function getEvidenceRelations():EvidenceRelationVi[]{
 return readJsonCached<EvidenceRelationVi[]>('qa/evidence-relations.json',[]);
}

/** Optional customer-facing conditions extracted from an existing reviewed
 * answer; not a separate canonical Q&A or a ranking field. */
export interface QaAnswerEvidenceVi {
 id:string;
 answerDigest:string;
 conditionsVi?:string;
 formulaVi?:string;
 exceptionsVi?:string;
 scopeVi?:string;
}
/** Raw rows are inspected by publication/regression checks. Never render a
 * stale annotation if an editorial answer under the same ID was changed. */
export function getQaAnswerEvidenceRows():QaAnswerEvidenceVi[]{
 return readJsonCached<QaAnswerEvidenceVi[]>('qa/answer-evidence.json',[]);
}
export function qaAnswerDigest(q:Pick<QuestionAnswerVi,'id'|'questionVi'|'answerVi'>):string{
 return createHash('sha256').update(JSON.stringify([q.id,q.questionVi,q.answerVi])).digest('hex');
}
let checkedAnswerEvidence:QaAnswerEvidenceVi[]|undefined;
export function getQaAnswerEvidence():QaAnswerEvidenceVi[]{
 ensureFreshCache();
 if(checkedAnswerEvidence)return checkedAnswerEvidence;
 const byId=new Map(getQuestionAnswers().map(row=>[row.id,row]));
 checkedAnswerEvidence=getQaAnswerEvidenceRows().filter(row=>{
   const canonical=byId.get(row.id);
   return !!canonical&&row.answerDigest===qaAnswerDigest(canonical);
 });
 return checkedAnswerEvidence;
}

export function getQuestionAnswers(): QuestionAnswerVi[] {
  ensureFreshCache();
  if (checkedQuestions) return checkedQuestions;
  const rows = readJsonCached<QuestionAnswerVi[]>('qa/qa-bank.json', []);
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

let playbookSections: PlaybookSectionVi[] | undefined;

export function getPlaybookSections(): PlaybookSectionVi[] {
  ensureFreshCache();
  if (playbookSections) return playbookSections;
  const root = path.join(resolveViKnowledgeRoot(), 'playbooks');
  if (!fs.existsSync(root)) return [];
  const result: PlaybookSectionVi[] = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isFile() || !/^[a-z0-9-]+\.md$/.test(entry.name)) continue;
    const markdown = readTextCached('playbooks/' + entry.name);
    if (!markdown) continue;
    const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim();
    if (!title) continue;
    let heading = 'Tổng quan';
    let body: string[] = [];
    let index = 0;
    const flush = (): void => {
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
      } else if (!/^#\s+/.test(line)) {
        body.push(line);
      }
    }
    flush();
  }
  playbookSections = result;
  return result;
}

export interface BusinessImpactFlowVi {
  id: string;
  sourceEntityVi: string;
  moduleVi: string;
  aliasesVi: string[];
  upstreamSourcesVi: string[];
  directImpactsVi?: string[];
  indirectImpactsVi?: string[];
  configDependentImpactsVi?: string[];
  downstreamChainVi: string[];
  requiredPermissionsVi: string[];
  blockingConditionsVi: string[];
  exceptionsVi: string[];
}

export interface BusinessGraphVi {
  version: string;
  updatedAt: string;
  descriptionVi: string;
  flows: BusinessImpactFlowVi[];
}

export interface QualitySummaryVi {
  version: string;
  generatedAt: string;
  knowledgeSnapshot: {
    modulesCount: number;
    qaCount: number;
    reviewedAnswerEvidenceCount: number;
    permissionRulesCount: number;
    validationRulesCount: number;
    calculationRulesCount: number;
    lifecyclesCount: number;
    creationFlowsCount: number;
    settingsCount: number;
    troubleshootingCount: number;
    playbooksCount: number;
    verifiedSourceAnchorsCount: number;
    verifiedFieldGroupsCount: number;
    exactDuplicatesCount: number;
    trueContradictionsCount: number;
  };
  benchmarkMetrics: {
    datasetSize: number;
    devSize: number;
    holdoutSize: number;
    splitLeakageGroups: number;
    exactQaCopies: number;
    precisionAt1: number;
    truePrecisionAt5: number;
    recallAt5: number;
    recallAt10: number;
    mrr: number;
    ndcgAt10: number;
    duplicateResultRate: number;
    contradictionRate: number;
    intentAccuracy: number;
    moduleAccuracy: number;
    answerCorrectness: number;
    answerCompleteness: number;
    evidenceAccuracy: number;
    unsupportedClaimRate: number;
    abstentionAccuracy: number;
    regressionPassRate: number;
    crossToolConsistencyRate?: number;
    adversarialPassRate?: number;
    p50LatencyMs: number;
    p95LatencyMs: number;
    p99LatencyMs: number;
    avgResponseBytes: number;
  };
  weightedScore100: {
    totalScore: number;
    breakdown: Array<{ criterionVi: string; maxPoints: number; earnedPoints: number; basisVi: string }>;
  };
  coverageReport?: {
    inventoryBasisVi: string;
    dimensions: Array<{ dimensionVi: string; coveredCount: number; noteVi: string }>;
  };
  sourceProvenance?: {
    backendCommitShort: string;
    frontendCommitShort: string;
    evidenceDigestShort: string;
    verifiedAnchorFilesCount: number;
    syncedAt: string;
  };
  performanceSnapshot?: {
    coldStartMs: number;
    warmP50Ms: number;
    warmP95Ms: number;
    warmP99Ms: number;
    uncachedP50Ms: number;
    uncachedP95Ms: number;
    uncachedP99Ms: number;
    throughputQps: number;
    concurrent50Ms: number;
    concurrent50Errors: number;
    stressTestsPassed: string;
    knowledgeBundleSizeMb: number;
  };
  regressionSummary?: {
    permanentRegression: string;
    formulaTests: string;
    financialPropertyTests: string;
    mcpSecurityTests: string;
    crossToolConsistency: string;
    adversarialTests: string;
    smokeTests: string;
    multiModule100Benchmark: string;
    ciGate550Benchmark: string;
  };
  freshness?: {
    lastSyncedAt: string;
    incrementalSyncStatusVi: string;
    outdatedRulesCount: number;
    searchIndexStatusVi: string;
    regressionStatusVi: string;
  };
  knowledgeGaps?: {
    totalScanned: number;
    trueKnowledgeGaps: number;
    retrievalRankingErrors: number;
    topClusters: Array<{
      moduleVi: string;
      gapType: string;
      count: number;
      severity: string;
      priorityScore: number;
      recommendedActionVi: string;
    }>;
  };
  categoryBreakdown?: Record<string, { total: number; pass: number; passRate: number; recallAt10: number; truePrecisionAt5: number }>;
  knownLimitationsVi: string[];
}

export function getBusinessGraph(): BusinessGraphVi {
  return readJsonCached<BusinessGraphVi>('business-graph.json', {
    version: '0.0.0',
    updatedAt: '',
    descriptionVi: '',
    flows: [],
  });
}

export function getQualitySummary(): QualitySummaryVi | null {
  return readJsonCached<QualitySummaryVi | null>('quality-summary.json', null);
}
