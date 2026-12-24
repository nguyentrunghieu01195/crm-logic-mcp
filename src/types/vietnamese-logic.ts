/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Pure Vietnamese business logic knowledge base types.
 *              Strictly contains human-readable Vietnamese business rules, definitions,
 *              screens, field descriptions, automations, and docs — ZERO source code.
 */

export interface SyncVersionInfo {
  branch: string;
  shortSha: string;
  commitSha: string;
  commitDate: string;
  commitSummary: string;
}

export interface VietnameseKnowledgeStats {
  modulesCount: number;
  permissionRulesCount: number;
  validationRulesCount: number;
  calculationRulesCount: number;
  screensCount: number;
  dataFieldGroupsCount: number;
  automationsCount: number;
  statusDefinitionsCount: number;
  docsCount: number;
  changelogsCount: number;
  troubleshootingCount: number;
  settingsCount: number;
  lifecyclesCount: number;
  creationFlowsCount: number;
  playbooksCount: number;
  qaCount: number;
}

export interface ProvenanceSummaryVi {
  ledgerVersion: string;
  verifiedAt: string;
  beShortSha: string;
  beCommitDate: string;
  feShortSha: string;
  feCommitDate: string;
  verifiedCalculationRulesCount: number;
  verifiedLifecyclesCount: number;
  verifiedCreationFlowsCount: number;
  verifiedPermissionModulesCount: number;
  verifiedSourceFilesCount: number;
  evidenceDigestSha256: string;
}

export interface VietnameseManifest {
  version: string;
  language: 'vi';
  containsSourceCode: false;
  generatedAt: string;
  lastSyncAt: string;
  be: SyncVersionInfo;
  fe: SyncVersionInfo;
  stats: VietnameseKnowledgeStats;
  authoredDigest?: string;
  provenance?: ProvenanceSummaryVi;
}

export interface ModuleDirectoryItem {
  id: string;
  groupVi: string;
  nameVi: string;
  subFeaturesVi: string[];
  permissionRulesCount: number;
  businessRulesCount: number;
  screensCount: number;
}

export interface PermissionRuleVi {
  id: string;
  moduleId: string;
  moduleNameVi: string;
  entityVi: string;
  actionVi: string;
  titleVi: string;
  descriptionVi: string;
  requiredSystemPermissionsVi: string[];
  mustSatisfyAllVi: string[];
  satisfyAnyOfVi: string[];
  stateConditionsVi: string[];
  blockedWhenVi: string[];
  notesVi: string[];
  relatedRuleIds: string[];
}

export interface PermissionRuleIndexVi {
  id: string;
  moduleId: string;
  moduleNameVi: string;
  entityVi: string;
  actionVi: string;
  titleVi: string;
  searchKeywordsVi: string;
  summaryVi: string;
}

export interface BusinessRuleVi {
  id: string;
  moduleId: string;
  moduleNameVi: string;
  entityVi: string;
  category: 'validation' | 'calculation' | 'condition';
  titleVi: string;
  descriptionVi: string;
  rulesVi: string[];
  formulaVi: string[];
  blockedWhenVi: string[];
  notesVi: string[];
}

export interface BusinessRuleIndexVi {
  id: string;
  moduleId: string;
  moduleNameVi: string;
  entityVi: string;
  category: 'validation' | 'calculation' | 'condition';
  titleVi: string;
  searchKeywordsVi: string;
  summaryVi: string;
}

export interface ScreenInfoVi {
  id: string;
  featureGroupVi: string;
  screenNameVi: string;
  requiredPermissionsVi: string[];
  requiredModulesVi: string[];
}

export interface DataFieldGroupVi {
  id: string;
  moduleNameVi: string;
  titleVi: string;
  descriptionVi: string;
  fieldsVi: string[];
}

export interface AutomationRuleVi {
  id: string;
  moduleNameVi: string;
  triggerEventVi: string;
  descriptionVi: string;
  automaticActionsVi: string[];
}

export interface StatusDefinitionVi {
  groupVi: string;
  labelVi: string;
  value: string;
}

export interface VietnameseDocEntry {
  id: string;
  titleVi: string;
  categoryVi: string;
  contentFile: string;
  headingsVi: string[];
  summaryVi: string;
}

export interface VietnameseChangelogEntry {
  date: string;
  generatedAt: string;
  beFromSha: string;
  beToSha: string;
  feFromSha: string;
  feToSha: string;
  beUpdatesCount: number;
  feUpdatesCount: number;
  affectedModulesVi: string[];
  hasAiSummary: boolean;
  markdownFile: string;
}

export interface TroubleshootingVi {
  id: string;
  moduleNameVi: string;
  errorMessageVi: string;
  causeVi: string;
  howToResolveVi: string;
}
export interface SystemSettingVi {
  id: string;
  moduleNameVi: string;
  settingNameVi: string;
  whereToConfigVi: string;
  effectWhenEnabledVi: string;
  effectWhenDisabledVi: string;
  relatedFeaturesVi: string[];
}
export interface LifecycleVi {
  id: string;
  moduleNameVi: string;
  entityNameVi: string;
  statesVi: string[];
  transitionsVi: string[];
  blockedWhenVi: string[];
}
export interface CreationFlowVi {
  id: string;
  moduleNameVi: string;
  entityNameVi: string;
  sourcesVi: string[];
  createsVi: string[];
}
export interface QuestionAnswerVi {
  id: string;
  moduleNameVi: string;
  questionType: string;
  questionVi: string;
  alternativeQuestionsVi?: string[];
  answerVi: string;
  tags: string[];
}
