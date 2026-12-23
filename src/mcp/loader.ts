/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Cached loader reading exclusively from knowledge/vi/ (100% pure Vietnamese logic, ZERO code).
 */

import fs from 'node:fs';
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
let lastManifestMtimeMs = 0;
let lastFreshnessCheckMs = 0;

export function clearKnowledgeCache(): void {
  jsonCache.clear();
  textCache.clear();
  lastManifestMtimeMs = 0;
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
    if (lastManifestMtimeMs > 0 && stat.mtimeMs !== lastManifestMtimeMs) {
      jsonCache.clear();
      textCache.clear();
    }
    lastManifestMtimeMs = stat.mtimeMs;
  } catch {
    // Ignore when manifest is absent
  }
}

function readJsonCached<T>(relativePath: string, fallback: T): T {
  ensureFreshCache();
  const fullPath = path.join(resolveViKnowledgeRoot(), relativePath);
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
  const fullPath = path.join(resolveViKnowledgeRoot(), relativePath);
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

export function getDocContent(docIdOrTitle: string): { entry: VietnameseDocEntry; content: string } | null {
  const docs = getDocsIndex();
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

export function getQuestionAnswers(): QuestionAnswerVi[] {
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
