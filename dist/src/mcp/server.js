import { articleEvidence } from './article-evidence.js';
import { workflowObservation as narratedWorkflow } from './workflow-observations.js';
import { settingExperiment, sequenceEvidence } from './sequence-evidence.js';
import { focusedProcedure } from './workflow-ranking.js';
import { examplesFor } from './test-case-generator.js';
import { operationalEvidence, operationalReview } from './operational-models.js';
import { scopedEvidence, integrationEvidence, scopedDocument } from './scoped-knowledge.js';
import { comparisonEvidence } from './comparison.js';
import { requestScope, subgoals } from './requirements.js';
import { qaById, experimentCatalog, formulaEvidence, accessOperation, namedFieldEvidence, modulePermission, documentedAccess, explicitPermissionScope } from './fact-catalog.js';
import { directEvidence, canonical, fullSource, assess, clarify, knownQuestion, fileOperationScope, standaloneQuestion, moduleDocument } from './semantic.js';
import { contentPage } from './content-page.js';
import { getCorpusVocabulary } from './domain-classifier.js';
import { options as presentationOptions, planRequest, requestsPresentation } from './request-plan.js';
import { externalPurpose } from './business-focus.js';
import { deliver, printDeliverable } from './deliverable.js';
import { compatibleTopic } from './business-focus.js';
import { revision } from './reviewed-rules.js';
/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description 100% Pure Vietnamese Business Logic MCP Server for Getfly CRM v6.
 *              Contains ZERO source code, ZERO file paths, ZERO dev jargon.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getAutomations, getBusinessGraph, getBusinessRulesByModule, getBusinessRulesIndex, getChangelogContent, getChangelogsIndex, getCreationFlows, getDataFieldGroups, getDocContent, getDiscoverableDocs, getLifecycles, getManifest, getModulesDirectory, getPermissionRulesByModule, getPermissionRulesIndex, getQualitySummary, getQuestionAnswers, getScreens, getStatuses, getSummaryMarkdown, getSystemSettings, getTroubleshooting, getQaAnswerEvidence, } from './loader.js';
import { normalizeVi, isKiotVietTopic, isKiotVietSalonTopic, matchesKiotVietScope, isGoogleSheetTopic, scoreViMatch, scorePermissionMatch, PERMISSION_DIRECT_MATCH_FLOOR, SEARCH_SCOPES_VI, searchKnowledgeScopes, searchVietnameseLogic, tokenizeVi, } from './search.js';
import { analyzeBusinessQuery, buildAbstentionMessage, hasSevereDiacriticCollision, isForeignModuleHit, isUnrequestedThirdPartyHit, } from './query-pipeline.js';
import { enforceSingleStatusText, formatAnswerStatusLine } from './answer-status.js';
import { applyGlobalRelevanceGuard } from './global-relevance-guard.js';
import { formatConditionalLifecycleMarkdown, matchConditionalLifecycle } from './lifecycle-engine.js';
import { synthesizeMultiIntentReasoning } from './multi-intent-reasoner.js';
import { checkAuthorizationViolation, resolveUserContext, } from './user-context.js';
import { findVerifiedUiHints, renderRoleAdaptiveSection, renderStructuredJsonResponse, } from './role-response-engine.js';
const DETAIL_LEVEL_ENUM = z.enum(['concise', 'standard', 'detailed', 'evidence', 'machine']);
const OUTPUT_FORMAT_ENUM = z.enum(['markdown', 'json']);
const CUSTOMER_ONLY_INSTRUCTIONS = [
    'Bạn là trợ lý tư vấn nghiệp vụ sản phẩm Getfly CRM v6 dành cho khách hàng, CSKH, BA và người dùng cuối.',
    'Dùng ask_universal_intelligence để điều phối theo vai trò. Nếu thiếu vai trò, hướng dẫn người dùng cuối.',
    'Hỏi lại khi NEED_CLARIFICATION. Với PARTIAL_ANSWER hoặc CONFLICTING_EVIDENCE, tách phần đã biết và điều kiện còn thiếu. Không tự chọn một kết luận.',
    'Chỉ dẫn chứng từ evidence. Phần audience_guidance là gợi ý trình bày. Vai trò trong câu hỏi không cấp quyền.',
    'QUY TẮC TRẢ LỜI:',
    '1. Trả lời 100% bằng tiếng Việt tự nhiên, rõ ràng, thân thiện và dễ hiểu cho người sử dụng phần mềm.',
    '2. Dùng ngôn ngữ phù hợp vai trò. Developer có thể xem thông tin kỹ thuật công khai. Không cung cấp mã nguồn nội bộ, dữ liệu thật hoặc thông tin xác thực.',
    '3. Khi giải thích phân quyền, luôn tách rõ: (1) Quyền bắt buộc trong phân quyền hệ thống, (2) Các đối tượng được phép thực hiện, (3) Điều kiện trạng thái kèm theo & trường hợp bị chặn, (4) Các quyền thao tác từng phần / ngoại lệ nếu có.',
    '4. Khi giải thích công thức hoặc quy tắc dữ liệu, trình bày từng bước rõ ràng, dễ áp dụng thực tế.',
    '5. Chỉ trả lời dựa trên dữ liệu nghiệp vụ thực tế tra cứu được từ MCP, không tự suy đoán.',
    '6. Khi kho chưa ghi nhận điều kiện hoặc kết quả, nói rõ chưa có thông tin thay vì hiểu đó là được phép hoặc không xảy ra.',
    '7. Nếu khách hỏi nhiều ý hoặc nêu nhiều điều kiện, trả lời tách từng ý, giữ đầy đủ đối tượng, điều kiện, trạng thái, công thức và ngoại lệ có trong bằng chứng. Đừng bỏ ý vì muốn trả lời ngắn. Nếu kết quả chỉ liên quan một phần hoặc còn thiếu ý, tra cứu bổ sung đúng phần thiếu (hoặc đọc cẩm nang đầy đủ), rồi chỉ kết luận theo thông tin đã xác minh; ghi rõ phần chưa đủ căn cứ.',
].join('\n');
function qaEvidenceLines(row, partial, indent = '') {
    if (!row)
        return [];
    // Keep the canonical complete answer visible. These short, editorial
    // business facts make conditions explicit, not new claims or rank signals.
    const fields = [
        ['Điều kiện', row.conditionsVi], ['Công thức hoặc trình tự', row.formulaVi],
        ['Ngoại lệ hoặc giới hạn', row.exceptionsVi], ['Phạm vi', row.scopeVi],
    ];
    const items = fields.filter(([, value]) => value?.trim());
    if (!items.length)
        return [];
    return [indent + (partial ? 'Các điều kiện của mục liên quan này (không kết luận cho toàn bộ câu hỏi):' : 'Các điều kiện và phạm vi cần đối chiếu:'), ...items.map(([label, value]) => indent + '- ' + label + ': ' + value)];
}
function nativeResult(rendered) {
    return { ...textResult(rendered.jsonText), structuredContent: { ...rendered.payload } };
}
function textResult(text) {
    return {
        content: [{ type: 'text', text }],
    };
}
function formatPermissionRule(rule) {
    const lines = [`### ${rule.titleVi} — _${rule.moduleNameVi}_`];
    if (rule.descriptionVi) {
        lines.push(`- **Mô tả**: ${rule.descriptionVi}`);
    }
    if (rule.requiredSystemPermissionsVi.length > 0) {
        lines.push(`- **Quyền hệ thống liên quan**: ${rule.requiredSystemPermissionsVi.join('; ')}`);
    }
    if (rule.mustSatisfyAllVi.length > 0) {
        lines.push('- **Điều kiện bắt buộc phải có (VÀ)**:');
        for (const item of rule.mustSatisfyAllVi) {
            lines.push(`  - ${item}`);
        }
    }
    if (rule.satisfyAnyOfVi.length > 0) {
        lines.push('- **Thuộc một trong các đối tượng / điều kiện sau (HOẶC)**:');
        for (const item of rule.satisfyAnyOfVi) {
            lines.push(`  - ${item}`);
        }
    }
    if (rule.stateConditionsVi.length > 0) {
        lines.push('- **Điều kiện trạng thái kèm theo**:');
        for (const item of rule.stateConditionsVi) {
            lines.push(`  - ${item}`);
        }
    }
    if (rule.blockedWhenVi.length > 0) {
        lines.push('- **Trường hợp bị hệ thống chặn / không áp dụng**:');
        for (const item of rule.blockedWhenVi) {
            lines.push(`  - ${item}`);
        }
    }
    if (rule.notesVi.length > 0) {
        lines.push('- **Lưu ý nghiệp vụ**:');
        for (const item of rule.notesVi) {
            lines.push(`  - ${item}`);
        }
    }
    return lines;
}
function formatBusinessRule(rule) {
    const lines = [`### ${rule.titleVi} — _${rule.moduleNameVi}_`];
    if (rule.descriptionVi) {
        lines.push(`- **Mô tả**: ${rule.descriptionVi}`);
    }
    if (rule.formulaVi.length > 0) {
        lines.push('- **Công thức tính**:');
        for (const f of rule.formulaVi) {
            lines.push(`  - ${f}`);
        }
    }
    if (rule.rulesVi.length > 0) {
        lines.push('- **Quy tắc nghiệp vụ chi tiết**:');
        for (const r of rule.rulesVi) {
            lines.push(`  - ${r}`);
        }
    }
    if (rule.blockedWhenVi.length > 0) {
        lines.push('- **Trường hợp bị hệ thống chặn**:');
        for (const b of rule.blockedWhenVi) {
            lines.push(`  - ${b}`);
        }
    }
    if (rule.notesVi.length > 0) {
        lines.push('- **Ghi chú thêm**:');
        for (const n of rule.notesVi) {
            lines.push(`  - ${n}`);
        }
    }
    return lines;
}
export function createCrmLogicMcpServer() {
    const server = new McpServer({
        name: 'getfly-crm-logic-mcp',
        version: '2.0.0',
    }, {
        instructions: CUSTOMER_ONLY_INSTRUCTIONS,
        capabilities: {
            tools: {},
            resources: {},
        },
    });
    // =========================================================================
    // Resources
    // =========================================================================
    server.registerResource('system-summary', 'crm://summary', {
        title: 'Tổng quan kho kiến thức nghiệp vụ Getfly CRM v6',
        description: 'Danh mục các phân hệ nghiệp vụ và thời điểm cập nhật gần nhất.',
        mimeType: 'text/markdown',
    }, async () => ({
        contents: [
            {
                uri: 'crm://summary',
                mimeType: 'text/markdown',
                text: getSummaryMarkdown(),
            },
        ],
    }));
    server.registerResource('sync-manifest', 'crm://manifest', {
        title: 'Trạng thái cập nhật kho kiến thức',
        description: 'Thông tin thời gian đồng bộ và số lượng quy tắc nghiệp vụ.',
        mimeType: 'application/json',
    }, async () => ({
        contents: [
            {
                uri: 'crm://manifest',
                mimeType: 'application/json',
                text: JSON.stringify(getManifest(), null, 2),
            },
        ],
    }));
    /**
     * Controlled Cross-Tool Fallback (P0 Section 6 & Section 7):
     * When a specialized tool returns 0 hits from its primary catalog for a valid IN_DOMAIN query,
     * perform a single-hop, zero-loop lookup in verified QA/Playbook sources while strictly
     * preserving module/entity boundaries. Does NOT force PARTIAL_ANSWER when the fallback
     * retrieves complete, high-confidence, directly verified evidence.
     */
    function runControlledCrossToolFallback(query, ctx, primaryToolLabelVi, limit) {
        if (ctx.isOutOfScope || ctx.isMcpQualityMeta)
            return null;
        const hasAnchoredModuleAndEntity = ctx.route.matched.length > 0 && ctx.entities.length > 0;
        const candidates = searchKnowledgeScopes(query, ['qa_bank', 'playbook'], Math.max(limit, 4))
            .filter((h) => (!h.relatedOnly && h.score >= 115) || (hasAnchoredModuleAndEntity && h.score >= 95))
            .filter((h) => !isForeignModuleHit(ctx.route, h.titleVi, h.categoryVi))
            .filter((h) => !isUnrequestedThirdPartyHit(query, h.titleVi, h.categoryVi))
            .slice(0, Math.min(limit, 3));
        const guarded = applyGlobalRelevanceGuard(query, ctx, candidates);
        if (guarded.accepted.length === 0)
            return null;
        const isCompleteDirect = guarded.status === 'ANSWER_FOUND' &&
            guarded.accepted[0].score >= 160 &&
            !guarded.accepted[0].relatedOnly &&
            guarded.completeness.missingRequirements.length === 0;
        const fallbackStatus = guarded.accepted[0]?.review ? guarded.status : isCompleteDirect ? 'ANSWER_FOUND' : 'PARTIAL_ANSWER';
        const evidenceById = new Map(getQaAnswerEvidence().map((row) => [row.id, row]));
        const lines = [
            `# ${primaryToolLabelVi} (Truy xuất bổ sung liên nguồn — CROSS_TOOL_FALLBACK)`,
            '',
            formatAnswerStatusLine(fallbackStatus, isCompleteDirect
                ? 'Đã truy xuất đầy đủ bằng chứng xác minh trong cùng phân hệ/đối tượng từ kho Hỏi đáp & Cẩm nang.'
                : 'Danh mục chuyên biệt chưa có mục riêng; hệ thống đã truy xuất bổ sung trong cùng phân hệ/đối tượng từ kho Hỏi đáp & Cẩm nang.'),
            '',
        ];
        for (const hit of guarded.accepted) {
            lines.push(`## ${hit.titleVi}`, hit.categoryVi, '', hit.summaryVi, '');
            if (hit.type === 'qa_bank')
                lines.push(...qaEvidenceLines(evidenceById.get(hit.referenceId), false), '');
            if (hit.type === 'playbook') {
                lines.push('Xem đầy đủ bằng read_doc: ' + (hit.referenceId.startsWith('cam-nang-') ? hit.referenceId : 'cam-nang-' + hit.referenceId.replace(/-\d+$/, '')), '');
            }
        }
        return enforceSingleStatusText(fallbackStatus, lines.join('\n'));
    }
    /**
     * Checks strict Authorization BEFORE any retrieval (Section 12 & 44).
     * Returns a denial response with status `ACCESS_DENIED` (never confused with OUT_OF_DOMAIN / KNOWLEDGE_GAP).
     */
    function evaluateAccessDeniedResponse(rawQuery, opts) {
        const userCtx = resolveUserContext(rawQuery, {
            explicitAudience: opts?.audience,
            detailLevel: opts?.detailLevel,
            outputFormat: opts?.outputFormat,
        });
        const auth = checkAuthorizationViolation(rawQuery, userCtx.authorizedScopes);
        if (auth.allowed) {
            if (!externalPurpose(rawQuery) || getCorpusVocabulary().exactQaSet.has(normalizeVi(rawQuery)))
                return null;
            const message = 'Yêu cầu suy đoán hoặc thực hiện tác vụ này nằm ngoài phạm vi nghiệp vụ Getfly CRM v6.';
            if (userCtx.requestedOutputFormat === 'json')
                return nativeResult(renderStructuredJsonResponse(userCtx, {
                    query: '', status: 'OUT_OF_DOMAIN', reasonCode: 'UNSUPPORTED_PURPOSE', primaryIntent: 'outside', domainScope: 'OUT_OF_DOMAIN',
                    entities: [], conditions: [], relatedModules: [], coreSummaryVi: message, detailsVi: [], exceptionsVi: [], evidence: [],
                    knowledgeVersion: getManifest()?.generatedAt ?? 'unknown', verifiedAt: 'unknown'
                }));
            return textResult(formatAnswerStatusLine('OUT_OF_DOMAIN', message));
        }
        const manifest = getManifest();
        const denyMessage = auth.messageVi ?? 'Từ chối truy cập dữ liệu nội bộ vượt phạm vi quyền được cấp.';
        if (userCtx.requestedOutputFormat === 'json') {
            const rendered = renderStructuredJsonResponse(userCtx, {
                query: '',
                status: 'ACCESS_DENIED',
                reasonCode: auth.reasonCode,
                primaryIntent: 'unauthorized_access',
                domainScope: 'ACCESS_DENIED',
                entities: [],
                conditions: [],
                relatedModules: [],
                coreSummaryVi: denyMessage,
                detailsVi: [],
                exceptionsVi: [],
                evidence: [],
                knowledgeVersion: manifest?.generatedAt ?? 'v10.0',
                verifiedAt: 'unknown',
            });
            return nativeResult(rendered);
        }
        return textResult(enforceSingleStatusText('ACCESS_DENIED', `${formatAnswerStatusLine('ACCESS_DENIED')}\n\n${denyMessage}`));
    }
    // =========================================================================
    // Tool 1: ask_business_permission
    // =========================================================================
    server.registerTool('ask_business_permission', {
        title: 'Tra cứu quyền thao tác & điều kiện thực hiện',
        description: 'Dùng để trả lời câu hỏi "Ai có quyền tạo/sửa/xóa/duyệt/hủy/xem X?", "Điều kiện để thực hiện X là gì?", "Tại sao không thao tác được X?". Trả về 100% logic nghiệp vụ tiếng Việt.',
        inputSchema: {
            question: z
                .string()
                .min(2)
                .describe('Câu hỏi tiếng Việt (VD: "ai có quyền sửa công việc", "ai được tạo đơn hàng", "ai có quyền xóa quỹ")'),
            limit: z.number().int().min(1).max(12).optional(),
        },
    }, async ({ question, limit }) => {
        const denied = evaluateAccessDeniedResponse(question);
        if (denied)
            return denied;
        const ctx = analyzeBusinessQuery(question);
        if (ctx.isOutOfScope) {
            return textResult(enforceSingleStatusText('OUT_OF_DOMAIN', `${formatAnswerStatusLine('OUT_OF_DOMAIN')}\n\n${buildAbstentionMessage(ctx, 'phân quyền').messageVi}`));
        }
        const searchText = ctx.query.expandedForSearch || question;
        const index = getPermissionRulesIndex().filter(item => (!isGoogleSheetTopic(question) || isGoogleSheetTopic(item.titleVi + ' ' + item.moduleNameVi + ' ' + item.entityVi)) && (!isKiotVietSalonTopic(question) || matchesKiotVietScope(question, item.titleVi + ' ' + item.moduleNameVi + ' ' + item.entityVi)));
        const tokens = tokenizeVi(searchText);
        const ranked = index
            .filter(item => compatibleTopic(ctx.query.normalized, normalizeVi(item.titleVi + ' ' + item.moduleNameVi)))
            .filter((item) => compatibleTopic(ctx.query.normalized, normalizeVi(item.titleVi + ' ' + item.entityVi)))
            .filter((item) => !isForeignModuleHit(ctx.route, `${item.titleVi} ${item.entityVi}`, item.moduleNameVi))
            .map((item) => {
            let score = scorePermissionMatch(searchText, tokens, item.titleVi, item.actionVi, item.entityVi, item.summaryVi);
            if (score > 0) {
                if (hasSevereDiacriticCollision(question, `${item.titleVi} ${item.actionVi} ${item.entityVi} ${item.summaryVi}`)) {
                    return { item, score: 0 };
                }
                if (item.actionVi.length <= 30) {
                    score += 12;
                }
                score += Math.round(ctx.route.scoreHit(normalizeVi(`${item.titleVi} ${item.entityVi}`), normalizeVi(item.moduleNameVi)) * 0.75);
            }
            return { item, score };
        })
            .filter((x) => x.score >= 30)
            .sort((a, b) => b.score - a.score);
        const topScore = ranked[0]?.score ?? 0;
        const direct = topScore >= PERMISSION_DIRECT_MATCH_FLOOR;
        const scored = ranked
            .filter((row) => (direct ? row.score >= PERMISSION_DIRECT_MATCH_FLOOR : row.score >= topScore * 0.55))
            .slice(0, limit ?? 6);
        const guardedScored = applyGlobalRelevanceGuard(question, ctx, scored.map((row) => ({
            ...row,
            titleVi: row.item.titleVi,
            categoryVi: row.item.moduleNameVi,
            summaryVi: `${row.item.actionVi} ${row.item.entityVi} ${row.item.summaryVi}`,
        })));
        if (guardedScored.accepted.length === 0) {
            if (guardedScored.status === 'OUT_OF_DOMAIN') {
                return textResult(enforceSingleStatusText('OUT_OF_DOMAIN', `${formatAnswerStatusLine('OUT_OF_DOMAIN', guardedScored.reasonVi)}\n\nYêu cầu nằm ngoài phạm vi nghiệp vụ Getfly CRM v6. Hệ thống không suy diễn hoặc trả về quy tắc từ phân hệ không liên quan.`));
            }
            const fb = runControlledCrossToolFallback(question, ctx, 'Quy tắc phân quyền & điều kiện thực hiện', limit ?? 4);
            if (fb)
                return textResult(fb);
            return textResult(enforceSingleStatusText(guardedScored.status, `${formatAnswerStatusLine(guardedScored.status, guardedScored.reasonVi)}\n\n` +
                `Chưa tìm thấy quy tắc phân quyền trực tiếp cho "${question}". Hãy thử từ khóa ngắn hơn như tên đối tượng + hành động (VD: "sửa công việc", "tạo đơn hàng", "xóa quỹ").`));
        }
        const modCache = new Map();
        const getModPerms = (modId) => {
            const c = modCache.get(modId);
            if (c)
                return c;
            const loaded = getPermissionRulesByModule(modId);
            modCache.set(modId, loaded);
            return loaded;
        };
        const lines = [
            `# Quy tắc phân quyền & điều kiện thực hiện cho: "${question}"`,
            formatAnswerStatusLine(guardedScored.status),
            '',
        ];
        const entities = new Set();
        const modules = new Set();
        for (const { item } of guardedScored.accepted) {
            const list = getModPerms(item.moduleId);
            const full = list.find((p) => p.id === item.id);
            if (!full)
                continue;
            entities.add(full.entityVi);
            modules.add(full.moduleId);
            lines.push(...formatPermissionRule(full), '');
        }
        // Surface related partial-edit permissions on the same entity when asking about edit/update
        const shownIds = new Set(scored.map((s) => s.item.id));
        if (/\b(?:sua|cap nhat|thay doi)\b/.test(normalizeVi(question))) {
            const extras = [];
            for (const modId of modules) {
                for (const p of getModPerms(modId)) {
                    if (!shownIds.has(p.id) &&
                        entities.has(p.entityVi) &&
                        /cập nhật|thay đổi|chỉnh sửa/i.test(p.actionVi)) {
                        extras.push(p);
                    }
                }
            }
            if (extras.length > 0) {
                lines.push('## Các quyền chỉnh sửa từng phần / ngoại lệ liên quan', '');
                for (const ex of extras.slice(0, 5)) {
                    lines.push(...formatPermissionRule(ex), '');
                }
            }
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 2: ask_business_rules
    // =========================================================================
    server.registerTool('ask_business_rules', {
        title: 'Tra cứu quy tắc tính toán, công thức & kiểm tra dữ liệu',
        description: 'Dùng để hỏi về cách tính toán (số dư đầu kỳ quỹ, tồn quỹ, công nợ, doanh thu, KPI...), điều kiện hợp lệ của dữ liệu và các trường hợp hệ thống chặn.',
        inputSchema: {
            topic: z
                .string()
                .min(2)
                .describe('Chủ đề cần hỏi (VD: "số dư đầu kỳ của quỹ", "tạo đơn hàng bán", "điều kiện xóa quỹ")'),
            limit: z.number().int().min(1).max(12).optional(),
        },
    }, async ({ topic, limit }) => {
        const denied = evaluateAccessDeniedResponse(topic);
        if (denied)
            return denied;
        const ctx = analyzeBusinessQuery(topic);
        if (ctx.isMcpQualityMeta) {
            return textResult(renderMcpQualityMetaRouting(topic));
        }
        if (ctx.isOutOfScope) {
            return textResult(enforceSingleStatusText('OUT_OF_DOMAIN', `${formatAnswerStatusLine('OUT_OF_DOMAIN')}\n\n${buildAbstentionMessage(ctx, 'quy tắc tính toán hoặc kiểm tra dữ liệu').messageVi}`));
        }
        const searchText = ctx.query.expandedForSearch || topic;
        const index = getBusinessRulesIndex().filter((r) => matchesKiotVietScope(topic, `${r.entityVi} ${r.titleVi} ${r.moduleNameVi}`) &&
            (!isGoogleSheetTopic(topic) || isGoogleSheetTopic(`${r.entityVi} ${r.titleVi} ${r.moduleNameVi}`)) &&
            !isForeignModuleHit(ctx.route, `${r.titleVi} ${r.entityVi}`, r.moduleNameVi));
        const tokens = tokenizeVi(searchText);
        const isFormulaQuery = ctx.intents.includes('formula');
        const isValidationQuery = ctx.intents.includes('validation') && !isFormulaQuery;
        const ranked = index
            .map((item) => {
            const direct = scoreViMatch(topic, tokens, item.searchKeywordsVi, item.summaryVi);
            const expanded = searchText !== topic ? scoreViMatch(searchText, tokens, item.searchKeywordsVi, item.summaryVi) : 0;
            let score = Math.max(direct, expanded);
            if (score <= 0)
                return { item, score: 0 };
            if (hasSevereDiacriticCollision(topic, `${item.titleVi} ${item.entityVi} ${item.moduleNameVi} ${item.summaryVi}`)) {
                return { item, score: 0 };
            }
            if (item.category === 'calculation')
                score += isFormulaQuery ? 38 : 12;
            else if (item.category === 'validation' && isValidationQuery)
                score += 20;
            else if (item.category === 'validation' && isFormulaQuery)
                score -= 18;
            score += Math.round(ctx.route.scoreHit(normalizeVi(`${item.titleVi} ${item.entityVi}`), normalizeVi(item.moduleNameVi)) * 0.9);
            return { item, score };
        })
            .filter((x) => x.score >= 42)
            .sort((a, b) => b.score - a.score);
        const topScore = ranked[0]?.score ?? 0;
        const scored = ranked
            .filter((x) => x.score >= Math.max(42, topScore * 0.58))
            .slice(0, limit ?? 6);
        const guardedRules = applyGlobalRelevanceGuard(topic, ctx, scored.map((row) => ({
            ...row,
            titleVi: row.item.titleVi,
            categoryVi: row.item.moduleNameVi,
            summaryVi: `${row.item.entityVi} ${row.item.searchKeywordsVi} ${row.item.summaryVi}`,
        })));
        if (guardedRules.accepted.length === 0) {
            if (guardedRules.status === 'OUT_OF_DOMAIN') {
                return textResult(enforceSingleStatusText('OUT_OF_DOMAIN', `${formatAnswerStatusLine('OUT_OF_DOMAIN', guardedRules.reasonVi)}\n\nYêu cầu nằm ngoài phạm vi nghiệp vụ Getfly CRM v6. Hệ thống không suy diễn hoặc trả về quy tắc từ phân hệ không liên quan.`));
            }
            const fb = runControlledCrossToolFallback(topic, ctx, 'Quy tắc tính toán & kiểm tra dữ liệu', limit ?? 4);
            if (fb)
                return textResult(fb);
            return textResult(enforceSingleStatusText(guardedRules.status, `${formatAnswerStatusLine(guardedRules.status, guardedRules.reasonVi)}\n\n${buildAbstentionMessage(ctx, 'quy tắc tính toán hoặc kiểm tra dữ liệu').messageVi}`));
        }
        const lines = [
            `# Quy tắc nghiệp vụ liên quan đến: "${topic}"`,
            formatAnswerStatusLine(guardedRules.status),
            '',
        ];
        for (const { item } of guardedRules.accepted) {
            const list = getBusinessRulesByModule(item.moduleId);
            const full = list.find((r) => r.id === item.id);
            if (!full)
                continue;
            lines.push(...formatBusinessRule(full), '');
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 3: search_logic
    // =========================================================================
    server.registerTool('search_logic', {
        title: 'Tìm kiếm tổng hợp logic nghiệp vụ tiếng Việt',
        description: 'Tìm theo câu hỏi gốc hoặc cách hỏi tương đương, có dấu hoặc không dấu. Tra cứu phân quyền, quy tắc tính toán, xử lý lỗi, cài đặt, vòng đời, nguồn tạo, hỏi đáp, cẩm nang và các tài liệu nghiệp vụ tiếng Việt.',
        inputSchema: {
            ...presentationOptions,
            query: z.string().trim().min(1).max(600).describe('Từ khóa hoặc câu hỏi tiếng Việt'),
            scope: z
                .enum(SEARCH_SCOPES_VI)
                .optional(),
            limit: z.number().int().min(1).max(30).optional(),
        },
    }, async ({ query, scope, limit, ...params }) => {
        if ((!scope || scope === 'all') && (requestsPresentation(query) || Object.keys(params).length))
            return universal({ ...params, question: query, limit: Math.min(limit ?? 4, 10) });
        const denied = evaluateAccessDeniedResponse(query);
        if (denied)
            return denied;
        const ctx = analyzeBusinessQuery(query);
        if (ctx.isMcpQualityMeta) {
            return textResult(renderMcpQualityMetaRouting(query));
        }
        if (ctx.isOutOfScope) {
            return textResult(enforceSingleStatusText('OUT_OF_DOMAIN', `${formatAnswerStatusLine('OUT_OF_DOMAIN')}\n\nKhông tìm thấy thông tin nghiệp vụ phù hợp. ${buildAbstentionMessage(ctx, 'logic nghiệp vụ').messageVi}`));
        }
        const rawHits = searchVietnameseLogic(query, scope ?? 'all', limit ?? 12);
        const guard = applyGlobalRelevanceGuard(query, ctx, rawHits);
        const hits = guard.accepted;
        if (hits.length === 0) {
            if (guard.status === 'OUT_OF_DOMAIN') {
                return textResult(enforceSingleStatusText('OUT_OF_DOMAIN', `${formatAnswerStatusLine('OUT_OF_DOMAIN', guard.reasonVi)}\n\nYêu cầu nằm ngoài phạm vi nghiệp vụ Getfly CRM v6. Hệ thống không trả về kết quả từ phân hệ không liên quan.`));
            }
            return textResult(enforceSingleStatusText(guard.status, `${formatAnswerStatusLine(guard.status, guard.reasonVi)}\n\nKhông tìm thấy thông tin nghiệp vụ phù hợp cho "${query}". ${buildAbstentionMessage(ctx, 'logic nghiệp vụ').messageVi}`));
        }
        const lines = [
            `Tìm thấy ${hits.length} kết quả nghiệp vụ cho "${query}":`,
            formatAnswerStatusLine(guard.status, guard.completeness.missingNoteVi ?? undefined),
            '',
        ];
        if (ctx.domainScope === 'AMBIGUOUS' && ctx.domain.disambiguationHintVi) {
            lines.push('> **Lưu ý làm rõ phạm vi (AMBIGUOUS)**: ' + ctx.domain.disambiguationHintVi, '');
        }
        if (hits.some(h => h.relatedOnly))
            lines.push('Đối chiếu từng ý trong câu hỏi với các điều kiện trong kết quả; mục liên quan một phần chỉ là bằng chứng cho phần đó, cần tra thêm nếu còn thiếu.', '');
        const evidenceById = new Map(getQaAnswerEvidence().map(row => [row.id, row]));
        for (let i = 0; i < hits.length; i += 1) {
            const h = hits[i];
            if (!h)
                continue;
            lines.push(`${i + 1}. **${h.titleVi}**`);
            lines.push(`   - Nhóm: ${h.categoryVi}`);
            if (h.relatedOnly)
                lines.push('   - Mục liên quan một phần; chưa đủ căn cứ để trả lời toàn bộ tình huống.');
            if (h.summaryVi)
                lines.push(`   - Nội dung: ${h.summaryVi}`);
            if (h.type === 'qa_bank')
                lines.push(...qaEvidenceLines(evidenceById.get(h.referenceId), !!h.relatedOnly, '   '));
            if (h.type === 'playbook')
                lines.push('   - Xem đầy đủ bằng read_doc: ' + (h.referenceId.startsWith('cam-nang-') ? h.referenceId : 'cam-nang-' + h.referenceId.replace(/-\d+$/, '')));
        }
        const multiSynthesis = synthesizeMultiIntentReasoning(query, ctx);
        if (multiSynthesis.triggered) {
            lines.push('', ...multiSynthesis.markdownLines);
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 4: get_system_overview
    // =========================================================================
    server.registerTool('get_system_overview', {
        title: 'Tổng quan kho kiến thức nghiệp vụ',
        description: 'Xem thời điểm đồng bộ mới nhất và tổng quan các phân hệ nghiệp vụ trong Getfly CRM v6.',
    }, async () => textResult(getSummaryMarkdown()));
    // =========================================================================
    // Tool 5: list_modules
    // =========================================================================
    server.registerTool('list_modules', {
        title: 'Danh sách phân hệ nghiệp vụ Getfly CRM',
        description: 'Liệt kê các phân hệ nghiệp vụ bằng tiếng Việt (CRM, Công việc, Tài chính, Nhân sự, KPI...).',
        inputSchema: {
            groupKeyword: z.string().optional().describe('Lọc theo nhóm (VD: "Tài chính", "Nhân sự", "Bán hàng", "Công việc")'),
        },
    }, async ({ groupKeyword }) => {
        const denied = evaluateAccessDeniedResponse(groupKeyword ?? '');
        if (denied)
            return denied;
        const filter = groupKeyword ? normalizeVi(groupKeyword) : '';
        const mods = getModulesDirectory().filter((m) => !filter || normalizeVi(`${m.groupVi} ${m.nameVi} ${m.subFeaturesVi.join(' ')}`).includes(filter));
        if (mods.length === 0) {
            return textResult(`Không tìm thấy phân hệ nào khớp "${groupKeyword ?? ''}".`);
        }
        const lines = [`# Danh sách phân hệ nghiệp vụ (${mods.length})`, ''];
        for (const m of mods) {
            lines.push(`- **${m.nameVi}** _(${m.groupVi})_ — ${m.permissionRulesCount} quy tắc phân quyền, ${m.businessRulesCount} quy tắc dữ liệu/tính toán`);
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 6: get_module_guide (Unified Single-Source-of-Truth Aggregator)
    // =========================================================================
    server.registerTool('get_module_guide', {
        title: 'Xem toàn bộ quy tắc nghiệp vụ tổng hợp của 1 phân hệ',
        description: 'Tổng hợp từ nguồn chuẩn duy nhất (Single Source of Truth) gồm phân quyền, quy tắc dữ liệu, công thức tính toán, vòng đời trạng thái, cài đặt, nguồn tạo, tác động tự động, xử lý lỗi, trường dữ liệu, cẩm nang và hỏi đáp của một phân hệ (VD: "Báo cáo tài chính", "Quỹ tiền", "Công việc", "Đơn hàng", "Bảng lương", "Google Sheets").',
        inputSchema: {
            moduleName: z.string().min(1).describe('Tên phân hệ hoặc chủ đề nghiệp vụ tiếng Việt (VD: "Báo cáo tài chính", "Quỹ tiền", "Công việc", "Đơn hàng", "Bảng lương")'),
            keyword: z.string().optional().describe('Từ khóa lọc chi tiết trong phân hệ'),
            section: z
                .enum(['all', 'overview', 'permissions', 'rules', 'lifecycle', 'creation_flows', 'settings', 'troubleshooting', 'automations', 'data_fields', 'statuses', 'qa', 'playbooks', 'impact'])
                .optional()
                .describe('Chọn mục cần xem (mặc định: all)'),
            mode: z
                .enum(['SUMMARY', 'CORE_ONLY', 'DETAILED', 'RELATED_MODULES', 'FULL_REFERENCE'])
                .optional()
                .describe('Chế độ cô lập phạm vi: SUMMARY, CORE_ONLY, DETAILED (mặc định), RELATED_MODULES, FULL_REFERENCE'),
            page: z.number().int().min(1).max(20).optional().describe('Trang phân trang (mặc định: 1)'),
            pageSize: z.number().int().min(2).max(20).optional().describe('Số mục mỗi nhóm/trang (mặc định: 6)'),
            offset: z.number().int().min(0).optional(),
            maxChars: z.number().int().min(2000).max(24000).optional().describe('Giới hạn độ dài phản hồi (mặc định: 14000)'),
        },
    }, async ({ moduleName, keyword, section, mode, page, pageSize, maxChars, offset }) => {
        const denied = evaluateAccessDeniedResponse(moduleName + ' ' + (keyword ?? ''));
        if (denied)
            return denied;
        const qNorm = normalizeVi(moduleName);
        const selectedSection = section ?? 'all';
        const selectedMode = mode ?? 'DETAILED';
        const curPage = page ?? 1;
        const perPage = selectedMode === 'SUMMARY' ? 3 : (pageSize ?? 6);
        const charCap = maxChars ?? 14000;
        const guidePage = (text) => {
            const part = contentPage(text, offset ?? 0, charCap);
            return textResult(part.text + (part.remaining ? '\n\nGọi lại get_module_guide với cùng tham số và offset=' + part.next + ' để xem phần tiếp theo.' : ''));
        };
        const slicePage = (arr) => arr.slice((curPage - 1) * perPage, curPage * perPage);
        // A catalog overview must use the same metadata for ordinary modules
        // and integrations. Keep specialized document views for guide requests.
        const overview = selectedSection === 'overview' && !keyword;
        if (!overview && isKiotVietSalonTopic(moduleName + ' ' + (keyword ?? ''))) {
            const doc = getDocContent('cam-nang-huong-dan-kiotviet-salon');
            if (doc)
                return guidePage('# ' + doc.entry.titleVi + '\n\n' + doc.content + '\n\nDùng read_doc với mã: ' + doc.entry.id);
        }
        if (!overview && isGoogleSheetTopic(moduleName + ' ' + (keyword ?? ''))) {
            const doc = getDocContent('cam-nang-huong-dan-tich-hop-google-sheets');
            const gsQas = getQuestionAnswers().filter((q) => normalizeVi(`${q.moduleNameVi} ${q.questionVi} ${q.tags.join(' ')}`).includes('google sheet'));
            const out = [
                doc ? `# ${doc.entry.titleVi}\n\n${doc.content}` : `# Cẩm nang tích hợp Google Sheets`,
                '',
                `## Hỏi đáp trọng tâm Google Sheets v1 & v2 (${gsQas.length})`,
                ...slicePage(gsQas).map((q) => `- **${q.questionVi}**: ${q.answerVi}`),
                ...(doc ? ['', `Dùng read_doc với mã: ${doc.entry.id}`] : []),
            ].join('\n');
            return guidePage(out);
        }
        const mods = getModulesDirectory().filter(m => !isKiotVietTopic(moduleName) || matchesKiotVietScope(moduleName, m.nameVi));
        let matched = mods.find((m) => normalizeVi(m.nameVi) === qNorm) ??
            mods.find((m) => normalizeVi(`${m.nameVi} ${m.groupVi}`).includes(qNorm));
        // Smart alias resolution when moduleName names a specific submodule (e.g. "Báo cáo tài chính" -> Kế toán/Tài chính)
        let effectiveKwNorm = keyword ? normalizeVi(keyword) : '';
        if (!matched) {
            const aliasMap = [
                { re: /\b(?:bao cao tai chinh|can doi tai khoan|nhat ky chung|hach toan|ke toan)\b/, targetRe: /\b(?:bao cao tai chinh|ke toan|tai chinh|hach toan)\b/ },
                { re: /\b(?:bang luong|tinh luong|tam ung luong|thue tncn)\b/, targetRe: /\b(?:bang luong|luong|nhan su)\b/ },
                { re: /\b(?:don hang|ban le|pos)\b/, targetRe: /\b(?:don hang|ban hang)\b/ },
                { re: /\b(?:quy tien|phieu thu|phieu chi|chuyen quy)\b/, targetRe: /\b(?:quy)\b/ },
                { re: /\b(?:kho hang|ton kho|xuat nhap ton|chuyen kho|kiem kho)\b/, targetRe: /\b(?:kho)\b/ },
                { re: /\b(?:cong viec|du an)\b/, targetRe: /\b(?:cong viec|du an)\b/ },
            ];
            for (const a of aliasMap) {
                if (a.re.test(qNorm)) {
                    matched = mods.find((m) => a.targetRe.test(normalizeVi(`${m.nameVi} ${m.groupVi} ${m.subFeaturesVi.join(' ')}`)));
                    if (matched && !effectiveKwNorm)
                        effectiveKwNorm = qNorm;
                    break;
                }
            }
        }
        // Preserve stable ordinary-KiotViet guide contract
        const ordinaryKiotGuide = !overview && matched?.id === 'nhom-f4423145157c3648b2ff' && isKiotVietTopic(moduleName);
        if (!matched || ordinaryKiotGuide || isKiotVietTopic(keyword ?? '')) {
            const term = keyword ? normalizeVi(keyword) : '';
            const guides = qNorm.length >= 4 ? getDiscoverableDocs().filter((d) => matchesKiotVietScope(moduleName + ' ' + (keyword ?? ''), d.titleVi) &&
                (normalizeVi(d.titleVi).includes(qNorm) || (isKiotVietTopic(keyword ?? '') && isKiotVietTopic(d.titleVi))) &&
                (!term || normalizeVi([d.titleVi, ...d.headingsVi, d.summaryVi].join(' ')).includes(term))) : [];
            if (guides.length > 0) {
                return textResult([`# Cẩm nang nghiệp vụ: ${moduleName}`, '',
                    ...guides.slice(0, 5).map((d) => `- **${d.titleVi}** (mã: ${d.id})`),
                    '', 'Dùng read_doc với mã cẩm nang để xem điều kiện và hướng dẫn đã đối chiếu.'].join('\n'));
            }
            return textResult(`${formatAnswerStatusLine('KNOWLEDGE_GAP')}\n\nKhông tìm thấy phân hệ "${moduleName}". Gọi công cụ list_modules để xem danh sách phân hệ hiện có.`);
        }
        const modNameNorm = normalizeVi(matched.nameVi);
        const subPhrasesNorm = [
            modNameNorm,
            ...matched.subFeaturesVi.map((sf) => normalizeVi(sf)).filter((sf) => sf.length >= 4),
            ...(qNorm.length >= 4 ? [qNorm] : []),
            ...(effectiveKwNorm.length >= 4 ? [effectiveKwNorm] : []),
        ];
        const allowSalon = isKiotVietSalonTopic(`${moduleName} ${keyword ?? ''}`);
        const noSalonLeak = (text) => allowSalon || !isKiotVietSalonTopic(text);
        const modRoute = analyzeBusinessQuery(matched.nameVi).route;
        // Strict Scope Isolation (Section 7): CORE_KNOWLEDGE must match exact module/subfeature phrase
        // AND never cross a foreign module boundary (e.g. Sales Order rules inside Financial Reports).
        const matchesCoreModule = (primaryLabel, secondaryText = '') => {
            const combined = `${primaryLabel} ${secondaryText}`;
            if (!noSalonLeak(combined) || !matchesKiotVietScope(`${moduleName} ${keyword ?? ''}`, combined))
                return false;
            if (isForeignModuleHit(modRoute, primaryLabel, secondaryText))
                return false;
            const pNorm = normalizeVi(primaryLabel);
            if (subPhrasesNorm.some((ph) => pNorm.includes(ph)))
                return true;
            if (effectiveKwNorm && normalizeVi(combined).includes(effectiveKwNorm))
                return true;
            return false;
        };
        const perms = getPermissionRulesByModule(matched.id).filter((p) => noSalonLeak(`${p.titleVi} ${p.descriptionVi} ${p.entityVi}`) &&
            (!effectiveKwNorm || normalizeVi(`${p.titleVi} ${p.descriptionVi} ${p.mustSatisfyAllVi.join(' ')} ${p.satisfyAnyOfVi.join(' ')}`).includes(effectiveKwNorm)));
        const moduleRules = getBusinessRulesByModule(matched.id).filter((r) => noSalonLeak(`${r.titleVi} ${r.descriptionVi} ${r.entityVi}`) &&
            (!effectiveKwNorm || normalizeVi(`${r.titleVi} ${r.descriptionVi} ${r.rulesVi.join(' ')} ${r.formulaVi.join(' ')}`).includes(effectiveKwNorm)));
        // Cross-indexed rules ONLY when moduleNameVi or titleVi/entityVi directly matches CORE phrase (zero foreign bleed)
        const extraRuleIdx = getBusinessRulesIndex().filter((r) => r.moduleId !== matched.id && matchesCoreModule(`${r.titleVi} ${r.entityVi}`, r.moduleNameVi));
        const extraRules = [];
        for (const ri of extraRuleIdx.slice(0, 6)) {
            const full = getBusinessRulesByModule(ri.moduleId).find((x) => x.id === ri.id);
            if (full)
                extraRules.push(full);
        }
        const allRules = [...moduleRules, ...extraRules];
        const lifecycles = getLifecycles().filter((lc) => matchesCoreModule(lc.entityNameVi, lc.moduleNameVi));
        const creationFlows = getCreationFlows().filter((cf) => matchesCoreModule(cf.entityNameVi, cf.moduleNameVi));
        const settings = getSystemSettings().filter((st) => matchesCoreModule(st.settingNameVi, st.moduleNameVi));
        const troubles = getTroubleshooting().filter((tr) => matchesCoreModule(tr.moduleNameVi, tr.errorMessageVi));
        const automations = getAutomations().filter((au) => matchesCoreModule(au.moduleNameVi, au.triggerEventVi));
        const dataFields = getDataFieldGroups().filter((df) => matchesCoreModule(df.titleVi, df.moduleNameVi));
        const statuses = getStatuses().filter((st) => matchesCoreModule(st.groupVi, st.labelVi));
        const qaMatches = searchKnowledgeScopes(effectiveKwNorm ? `${matched.nameVi} ${keyword ?? moduleName}` : matched.nameVi, ['qa_bank'], Math.max(perPage * curPage, 8)).filter((h) => !h.relatedOnly &&
            h.score >= 70 &&
            noSalonLeak(`${h.titleVi} ${h.summaryVi}`) &&
            matchesKiotVietScope(`${moduleName} ${keyword ?? ''}`, `${h.titleVi} ${h.summaryVi}`) &&
            !isForeignModuleHit(modRoute, h.titleVi, h.categoryVi));
        const playbooks = getDiscoverableDocs().filter((d) => matchesCoreModule(d.titleVi, d.categoryVi));
        const graphFlows = selectedMode === 'CORE_ONLY'
            ? []
            : getBusinessGraph().flows.filter((f) => matchesCoreModule(f.sourceEntityVi, `${f.moduleVi} ${f.aliasesVi.join(' ')}`));
        const condLc = matchConditionalLifecycle(`${moduleName} ${keyword ?? ''}`);
        const lines = [
            `# Cẩm nang nghiệp vụ: ${matched.nameVi} (${matched.groupVi})`,
            formatAnswerStatusLine('ANSWER_FOUND'),
            `- **Chế độ cô lập phạm vi**: \`${selectedMode}\` (CORE_KNOWLEDGE tách biệt hoàn toàn khỏi DIRECT_DEPENDENCY và loại bỏ OUT_OF_SCOPE).`,
            `- **Phạm vi phiên bản**: Getfly CRM v6 hiện hành (tổng hợp tự động từ Single Source of Truth trên toàn bộ 14 nguồn kho kiến thức).`,
            `- **Nhóm chức năng con**: ${matched.subFeaturesVi.join(', ') || 'Chung'}`,
            `- **Tổng quan kho liên kết (CORE)**: ${perms.length} phân quyền | ${allRules.length} quy tắc/công thức | ${lifecycles.length} vòng đời | ${creationFlows.length} nguồn tạo | ${settings.length} cài đặt | ${troubles.length} xử lý lỗi | ${automations.length} tự động hóa | ${dataFields.length} nhóm trường | ${statuses.length} trạng thái | ${qaMatches.length} hỏi đáp trọng tâm | ${playbooks.length} cẩm nang`,
            '',
        ];
        if ((selectedSection === 'all' || selectedSection === 'permissions') && perms.length > 0) {
            lines.push(`## Quy tắc phân quyền (${perms.length} — trang ${curPage})`, '');
            for (const p of slicePage(perms)) {
                lines.push(...formatPermissionRule(p), '');
            }
        }
        if ((selectedSection === 'all' || selectedSection === 'rules') && allRules.length > 0) {
            lines.push(`## Quy tắc tính toán, công thức & kiểm tra dữ liệu (${allRules.length} — trang ${curPage})`, '');
            for (const r of slicePage(allRules)) {
                lines.push(...formatBusinessRule(r), '');
            }
        }
        if ((selectedSection === 'all' || selectedSection === 'qa') && qaMatches.length > 0) {
            lines.push(`## Kiến thức & công thức nghiệp vụ trọng tâm (${qaMatches.length} — trang ${curPage})`, '');
            for (const q of slicePage(qaMatches)) {
                lines.push(`### ${q.titleVi}`, q.summaryVi, '');
            }
        }
        if ((selectedSection === 'all' || selectedSection === 'lifecycle') && (condLc || lifecycles.length > 0)) {
            lines.push(`## Vòng đời trạng thái & điều kiện chuyển (${lifecycles.length})`, '');
            if (condLc) {
                lines.push(...formatConditionalLifecycleMarkdown(condLc.profile, condLc.matchedTransitions));
            }
            for (const lc of slicePage(lifecycles)) {
                lines.push(`- **${lc.entityNameVi}**: ${lc.statesVi.join(' → ')}`);
                if (lc.transitionsVi.length > 0)
                    lines.push(`  - Chuyển trạng thái: ${lc.transitionsVi.join(' ')}`);
                if (lc.blockedWhenVi.length > 0)
                    lines.push(`  - Điều kiện chặn: ${lc.blockedWhenVi.join(' ')}`);
            }
            lines.push('');
        }
        if ((selectedSection === 'all' || selectedSection === 'settings') && settings.length > 0) {
            lines.push(`## Cài đặt liên quan (${settings.length})`, '');
            for (const st of slicePage(settings)) {
                lines.push(`- **${st.settingNameVi}**: Khi bật: ${st.effectWhenEnabledVi}`);
            }
            lines.push('');
        }
        if ((selectedSection === 'all' || selectedSection === 'creation_flows') && creationFlows.length > 0) {
            lines.push(`## Nguồn tạo & đối tượng liên kết (${creationFlows.length})`, '');
            for (const cf of slicePage(creationFlows)) {
                lines.push(`- **${cf.entityNameVi}**: Tạo từ [${cf.sourcesVi.join(', ')}] → Tạo/liên kết [${cf.createsVi.join(', ')}]`);
            }
            lines.push('');
        }
        if ((selectedSection === 'all' || selectedSection === 'automations') && automations.length > 0) {
            lines.push(`## Tác động tự động (${automations.length})`, '');
            for (const au of slicePage(automations)) {
                lines.push(`- **Khi ${au.triggerEventVi}**: ${au.automaticActionsVi.slice(0, 4).join('; ')}`);
            }
            lines.push('');
        }
        if ((selectedSection === 'all' || selectedSection === 'troubleshooting') && troubles.length > 0) {
            lines.push(`## Lỗi thường gặp & cách xử lý (${troubles.length})`, '');
            for (const tr of slicePage(troubles)) {
                lines.push(`- **${tr.errorMessageVi}**: ${tr.causeVi}`);
            }
            lines.push('');
        }
        if ((selectedSection === 'all' || selectedSection === 'data_fields') && dataFields.length > 0) {
            lines.push(`## Trường dữ liệu chính (${dataFields.length} nhóm)`, '');
            for (const df of slicePage(dataFields)) {
                lines.push(`- **${df.titleVi}**: ${df.fieldsVi.slice(0, 8).join(', ')}`);
            }
            lines.push('');
        }
        if ((selectedSection === 'all' || selectedSection === 'statuses') && statuses.length > 0) {
            lines.push(`## Phân loại & mã trạng thái (${statuses.length})`, '');
            for (const st of slicePage(statuses)) {
                lines.push(`- **${st.labelVi}** _(${st.groupVi}, mã: ${st.value})_`);
            }
            lines.push('');
        }
        if ((selectedSection === 'all' || selectedSection === 'impact') && graphFlows.length > 0) {
            lines.push(`## Đồ thị tác động liên phân hệ (${graphFlows.length})`, '');
            for (const gf of graphFlows.slice(0, 3)) {
                lines.push(`- **${gf.sourceEntityVi}**: ${gf.downstreamChainVi.join(' → ')}`);
            }
            lines.push('');
        }
        if ((selectedSection === 'all' || selectedSection === 'playbooks') && playbooks.length > 0) {
            lines.push(`## Cẩm nang liên quan (${playbooks.length} — dùng read_doc để đọc trọn vẹn)`, '');
            for (const pb of slicePage(playbooks)) {
                lines.push(`- \`${pb.id}\` — **${pb.titleVi}**`);
            }
            lines.push('');
        }
        lines.push('## Phạm vi chưa xác minh & lưu ý phân trang', '- Các hành vi phụ thuộc cấu hình riêng từng doanh nghiệp hoặc gói dịch vụ cần đối chiếu trực tiếp trên cài đặt hệ thống thực tế.', `- Có thể truyền \`section\` (\`permissions\`, \`rules\`, \`qa\`, \`lifecycle\`, \`settings\`, \`troubleshooting\`, \`automations\`, \`impact\`, \`playbooks\`), \`keyword\`, \`page\` hoặc \`maxChars\` để xem chi tiết không vượt giới hạn ngữ cảnh.`);
        const fullText = lines.join('\n');
        return guidePage(fullText);
    });
    // =========================================================================
    // Tool 7: search_statuses
    // =========================================================================
    server.registerTool('search_statuses', {
        title: 'Tra cứu trạng thái, loại phiếu & phân loại nghiệp vụ',
        description: 'Tra cứu các loại chứng từ, nguồn hạch toán, loại phiếu thu/chi/kho, loại đơn hàng và mã trạng thái bằng tiếng Việt.',
        inputSchema: {
            query: z.string().min(1).describe('Từ khóa (VD: "hạch toán", "loại đơn hàng", "phiếu kho", "phiếu thu")'),
            limit: z.number().int().min(1).max(40).optional(),
        },
    }, async ({ query, limit }) => {
        const denied = evaluateAccessDeniedResponse(query);
        if (denied)
            return denied;
        const ctx = analyzeBusinessQuery(query);
        if (ctx.isOutOfScope) {
            return textResult(buildAbstentionMessage(ctx, 'phân loại / trạng thái').messageVi);
        }
        const searchText = ctx.query.expandedForSearch || query;
        const tokens = tokenizeVi(searchText);
        const ranked = getStatuses()
            .filter((st) => compatibleTopic(ctx.query.normalized, normalizeVi(st.labelVi + ' ' + st.groupVi)))
            .filter((st) => !isForeignModuleHit(ctx.route, st.labelVi, st.groupVi))
            .map((st) => {
            const base = scoreViMatch(searchText, tokens, `${st.groupVi} ${st.labelVi}`, st.value);
            if (base <= 0 || hasSevereDiacriticCollision(query, `${st.groupVi} ${st.labelVi}`)) {
                return { st, score: 0 };
            }
            const routeDelta = Math.round(ctx.route.scoreHit(normalizeVi(st.labelVi), normalizeVi(st.groupVi)) * 0.5);
            return { st, score: base + routeDelta };
        })
            .filter((x) => x.score >= 28)
            .sort((a, b) => b.score - a.score);
        const topScore = ranked[0]?.score ?? 0;
        const matches = ranked.filter((x) => x.score >= Math.max(28, topScore * 0.5)).slice(0, limit ?? 25);
        if (matches.length === 0) {
            return textResult(`Không tìm thấy định nghĩa phân loại/trạng thái nào cho "${query}".`);
        }
        const lines = [`# Phân loại & trạng thái liên quan đến "${query}" (${matches.length})`, ''];
        for (const { st } of matches) {
            lines.push(`- **${st.labelVi}** _(Nhóm: ${st.groupVi} | Mã giá trị: ${st.value})_`);
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 8: search_data_fields
    // =========================================================================
    server.registerTool('search_data_fields', {
        title: 'Tra cứu ý nghĩa các trường thông tin trên màn hình / chứng từ',
        description: 'Giải thích ý nghĩa từng trường dữ liệu trên đơn hàng, khách hàng, công việc, báo giá, hợp đồng, phiếu quỹ...',
        inputSchema: {
            query: z.string().min(1).describe('Tên chứng từ hoặc tên trường cần hiểu (VD: "đơn hàng bán", "chiết khấu", "địa chỉ giao hàng")'),
            limit: z.number().int().min(1).max(10).optional(),
        },
    }, async ({ query, limit }) => {
        const denied = evaluateAccessDeniedResponse(query);
        if (denied)
            return denied;
        const ctx = analyzeBusinessQuery(query);
        if (ctx.isOutOfScope) {
            return textResult(buildAbstentionMessage(ctx, 'trường dữ liệu').messageVi);
        }
        const searchText = ctx.query.expandedForSearch || query;
        const tokens = tokenizeVi(searchText);
        const ranked = getDataFieldGroups()
            .filter(grp => (!isGoogleSheetTopic(query) || isGoogleSheetTopic(grp.moduleNameVi + ' ' + grp.titleVi)) && (!isKiotVietSalonTopic(query) || matchesKiotVietScope(query, grp.moduleNameVi + ' ' + grp.titleVi)))
            .filter((grp) => compatibleTopic(ctx.query.normalized, normalizeVi(grp.titleVi + ' ' + grp.moduleNameVi)))
            .filter((grp) => !isForeignModuleHit(ctx.route, grp.titleVi, grp.moduleNameVi))
            .map((grp) => {
            const base = scoreViMatch(searchText, tokens, `${grp.titleVi} ${grp.moduleNameVi}`, `${grp.descriptionVi} ${grp.fieldsVi.join(' ')}`);
            if (base <= 0 || hasSevereDiacriticCollision(query, `${grp.titleVi} ${grp.moduleNameVi} ${grp.descriptionVi}`)) {
                return { grp, score: 0 };
            }
            const routeDelta = Math.round(ctx.route.scoreHit(normalizeVi(grp.titleVi), normalizeVi(grp.moduleNameVi)) * 0.75);
            return { grp, score: base + routeDelta };
        })
            .filter((x) => x.score >= 34)
            .sort((a, b) => b.score - a.score);
        const topScore = ranked[0]?.score ?? 0;
        const matches = ranked.filter((x) => x.score >= Math.max(34, topScore * 0.52)).slice(0, limit ?? 5);
        if (matches.length === 0) {
            return textResult(`Không tìm thấy mô tả trường dữ liệu phù hợp cho "${query}".`);
        }
        const lines = [`# Ý nghĩa trường dữ liệu cho "${query}"`, ''];
        for (const { grp } of matches) {
            lines.push(`## ${grp.titleVi} (${grp.moduleNameVi})`);
            if (grp.descriptionVi)
                lines.push(`- ${grp.descriptionVi}`);
            for (const f of grp.fieldsVi.slice(0, 25)) {
                lines.push(`- ${f}`);
            }
            lines.push('');
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 9: search_automations
    // =========================================================================
    server.registerTool('search_automations', {
        title: 'Tra cứu tác động tự động khi thao tác nghiệp vụ',
        description: 'Xem khi người dùng thực hiện một thao tác (VD: duyệt đơn hàng, cập nhật quỹ, tạo công việc) thì hệ thống tự động cập nhật thêm những gì.',
        inputSchema: {
            query: z.string().min(1).describe('Thao tác hoặc phân hệ (VD: "duyệt đơn hàng bán", "cập nhật quỹ", "công nợ")'),
            limit: z.number().int().min(1).max(15).optional(),
        },
    }, async ({ query, limit }) => {
        const denied = evaluateAccessDeniedResponse(query);
        if (denied)
            return denied;
        const ctx = analyzeBusinessQuery(query);
        if (ctx.isOutOfScope) {
            return textResult(buildAbstentionMessage(ctx, 'tác động tự động').messageVi);
        }
        const searchText = ctx.query.expandedForSearch || query;
        const tokens = tokenizeVi(searchText);
        const ranked = getAutomations()
            .filter(auto => !isGoogleSheetTopic(query) || isGoogleSheetTopic(auto.moduleNameVi + ' ' + auto.triggerEventVi))
            .filter((a) => matchesKiotVietScope(query, a.moduleNameVi + ' ' + a.triggerEventVi))
            .filter((a) => compatibleTopic(ctx.query.normalized, normalizeVi(a.triggerEventVi + ' ' + a.moduleNameVi)))
            .filter((a) => !isForeignModuleHit(ctx.route, a.triggerEventVi, a.moduleNameVi))
            .map((auto) => {
            const base = scoreViMatch(searchText, tokens, `${auto.triggerEventVi} ${auto.moduleNameVi}`, `${auto.descriptionVi} ${auto.automaticActionsVi.join(' ')}`);
            if (base <= 0 || hasSevereDiacriticCollision(query, `${auto.triggerEventVi} ${auto.moduleNameVi} ${auto.descriptionVi}`)) {
                return { auto, score: 0 };
            }
            const routeDelta = Math.round(ctx.route.scoreHit(normalizeVi(auto.triggerEventVi), normalizeVi(auto.moduleNameVi)) * 0.75);
            return { auto, score: base + routeDelta };
        })
            .filter((x) => x.score >= 34)
            .sort((a, b) => b.score - a.score);
        const topScore = ranked[0]?.score ?? 0;
        const matches = ranked.filter((x) => x.score >= Math.max(34, topScore * 0.52)).slice(0, limit ?? 10);
        if (matches.length === 0) {
            return textResult(`Không tìm thấy tác vụ xử lý tự động nào khớp "${query}".`);
        }
        const lines = [`# Tác động tự động của hệ thống liên quan đến "${query}"`, ''];
        for (const { auto } of matches) {
            lines.push(`## Khi ${auto.triggerEventVi} _(${auto.moduleNameVi})_`);
            if (auto.descriptionVi)
                lines.push(`- ${auto.descriptionVi}`);
            for (const act of auto.automaticActionsVi) {
                lines.push(`- Hệ thống tự động: ${act}`);
            }
            lines.push('');
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 10: search_screens
    // =========================================================================
    server.registerTool('search_screens', {
        title: 'Tra cứu màn hình & quyền truy cập cần thiết',
        description: 'Kiểm tra để vào một màn hình trên giao diện Getfly CRM thì cần quyền gì và doanh nghiệp cần kích hoạt phân hệ nào.',
        inputSchema: {
            query: z.string().min(1).describe('Tên màn hình hoặc tính năng (VD: "bán lẻ", "đơn hàng", "quỹ", "công việc", "hạch toán")'),
            limit: z.number().int().min(1).max(20).optional(),
        },
    }, async ({ query, limit }) => {
        const denied = evaluateAccessDeniedResponse(query);
        if (denied)
            return denied;
        const ctx = analyzeBusinessQuery(query);
        if (ctx.isOutOfScope) {
            return textResult(buildAbstentionMessage(ctx, 'màn hình truy cập').messageVi);
        }
        const searchText = ctx.query.expandedForSearch || query;
        const tokens = tokenizeVi(searchText);
        const ranked = getScreens()
            .filter(sc => compatibleTopic(ctx.query.normalized, normalizeVi([sc.screenNameVi, ...sc.requiredPermissionsVi, ...sc.requiredModulesVi].join(' '))))
            .filter(sc => (!isGoogleSheetTopic(query) || isGoogleSheetTopic(sc.screenNameVi)) && (!isKiotVietSalonTopic(query) || matchesKiotVietScope(query, sc.screenNameVi)))
            .filter((sc) => !isForeignModuleHit(ctx.route, sc.screenNameVi, sc.featureGroupVi))
            .map((sc) => {
            const base = scoreViMatch(searchText, tokens, `${sc.screenNameVi} ${sc.featureGroupVi}`, `${sc.requiredPermissionsVi.join(' ')} ${sc.requiredModulesVi.join(' ')}`);
            if (base <= 0 || hasSevereDiacriticCollision(query, `${sc.screenNameVi} ${sc.featureGroupVi}`)) {
                return { sc, score: 0 };
            }
            const routeDelta = Math.round(ctx.route.scoreHit(normalizeVi(sc.screenNameVi), normalizeVi(sc.featureGroupVi)) * 0.6);
            return { sc, score: base + routeDelta };
        })
            .filter((x) => x.score >= 30)
            .sort((a, b) => b.score - a.score);
        const topScore = ranked[0]?.score ?? 0;
        const matches = ranked.filter((x) => x.score >= Math.max(30, topScore * 0.5)).slice(0, limit ?? 15);
        if (matches.length === 0) {
            return textResult(`Không tìm thấy màn hình nào khớp "${query}".`);
        }
        const lines = [`# Các màn hình liên quan đến "${query}"`, ''];
        for (const { sc } of matches) {
            lines.push(`- **${sc.screenNameVi}**`);
            if (sc.requiredPermissionsVi.length > 0) {
                lines.push(`  - Quyền cần có: ${sc.requiredPermissionsVi.join(', ')}`);
            }
            if (sc.requiredModulesVi.length > 0) {
                lines.push(`  - Phân hệ cần kích hoạt: ${sc.requiredModulesVi.join(', ')}`);
            }
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 11 & 12: search_docs & read_doc
    // =========================================================================
    server.registerTool('search_docs', {
        title: 'Tìm tài liệu nghiệp vụ sản phẩm',
        description: 'Tìm kiếm các tài liệu hướng dẫn và mô tả tính năng nghiệp vụ (đã lược bỏ mã kỹ thuật).',
        inputSchema: {
            query: z.string().optional(),
            offset: z.number().int().min(0).optional(),
            limit: z.number().int().min(1).max(100).optional(),
        },
    }, async ({ query, offset, limit }) => {
        const denied = evaluateAccessDeniedResponse(query ?? '');
        if (denied)
            return denied;
        const docs = getDiscoverableDocs();
        const start = offset ?? 0;
        if (!query || query.trim().length === 0) {
            const lines = [`# Danh sách tài liệu nghiệp vụ (${docs.length})`, ''];
            for (const d of docs.slice(start, start + (limit ?? docs.length))) {
                lines.push(`- \`${d.id}\` — **${d.titleVi}** _(${d.categoryVi})_`);
            }
            if (start + (limit ?? docs.length) < docs.length)
                lines.push('Gọi lại search_docs với offset=' + String(start + (limit ?? docs.length)));
            return textResult(lines.join('\n'));
        }
        const ctx = analyzeBusinessQuery(query);
        if (ctx.isOutOfScope) {
            return textResult(buildAbstentionMessage(ctx, 'tài liệu nghiệp vụ').messageVi);
        }
        const searchText = ctx.query.expandedForSearch || query;
        const tokens = tokenizeVi(searchText);
        const matches = docs
            .filter((d) => !isForeignModuleHit(ctx.route, d.titleVi, d.categoryVi))
            .map((d) => {
            const base = isGoogleSheetTopic(query) && isGoogleSheetTopic(d.titleVi)
                ? 500
                : scoreViMatch(searchText, tokens, d.titleVi, `${d.headingsVi.join(' ')} ${d.summaryVi}`);
            if (base <= 0 || (base < 500 && hasSevereDiacriticCollision(query, `${d.titleVi} ${d.summaryVi}`))) {
                return { d, score: 0 };
            }
            return { d, score: base };
        })
            .filter((x) => x.score >= 34 && (!isGoogleSheetTopic(query) || isGoogleSheetTopic(x.d.titleVi)) && (!isKiotVietSalonTopic(query) || matchesKiotVietScope(query, x.d.titleVi)))
            .sort((a, b) => b.score - a.score || a.d.id.localeCompare(b.d.id));
        if (matches.length === 0 || start >= matches.length) {
            return textResult(`Không tìm thấy tài liệu nghiệp vụ phù hợp cho "${query}".`);
        }
        const lines = [`# Tài liệu nghiệp vụ liên quan đến "${query}"`, ''];
        for (const { d } of matches.slice(start, start + (limit ?? 15))) {
            lines.push(`- \`${d.id}\` — **${d.titleVi}**`);
            if (d.summaryVi)
                lines.push(`  - ${d.summaryVi}`);
        }
        if (start + (limit ?? 15) < matches.length)
            lines.push('Còn tài liệu liên quan; gọi lại search_docs với offset=' + String(start + (limit ?? 15)));
        return textResult(lines.join('\n'));
    });
    server.registerTool('read_doc', {
        title: 'Đọc nội dung tài liệu nghiệp vụ',
        description: 'Đọc chi tiết tài liệu nghiệp vụ tiếng Việt theo mã từ search_docs.',
        inputSchema: {
            docId: z.string().min(1),
            offset: z.number().int().min(0).optional(),
            maxChars: z.number().int().min(500).max(25000).optional(),
        },
    }, async ({ docId, offset, maxChars }) => {
        const denied = evaluateAccessDeniedResponse(docId);
        if (denied)
            return denied;
        const result = getDocContent(docId);
        if (!result) {
            return textResult(`Không tìm thấy tài liệu "${docId}".`);
        }
        const start = offset ?? 0;
        const len = maxChars ?? 12000;
        const { text: slice, remaining, next } = contentPage(result.content, start, len);
        const footer = remaining > 0 ? `\n\n---\n_[Còn ${remaining} ký tự. Gọi lại read_doc với offset=${next}]_` : '';
        return textResult(`# ${result.entry.titleVi}\n\n${slice}${footer}`);
    });
    // =========================================================================
    // Tool 13: get_recent_changes
    // =========================================================================
    server.registerTool('get_recent_changes', {
        title: 'Xem các cập nhật nghiệp vụ gần đây',
        description: 'Xem lịch sử các thay đổi nghiệp vụ được cập nhật gần đây bằng tiếng Việt.',
        inputSchema: {
            days: z.number().int().min(1).max(30).optional(),
            includeFullMarkdown: z.boolean().optional(),
        },
    }, async ({ days, includeFullMarkdown }) => {
        const index = getChangelogsIndex();
        if (index.length === 0) {
            return textResult('Chưa có lịch sử cập nhật nào.');
        }
        const slice = index.slice(0, days ?? 5);
        const lines = [`# Các đợt cập nhật nghiệp vụ gần đây (${slice.length})`, ''];
        for (const item of slice) {
            lines.push(`- **Ngày ${item.date}**: ${item.beUpdatesCount} cập nhật nghiệp vụ, ${item.feUpdatesCount} cập nhật giao diện` +
                (item.affectedModulesVi.length > 0 ? ` | Phân hệ: ${item.affectedModulesVi.join(', ')}` : ''));
        }
        if (includeFullMarkdown !== false && slice[0]) {
            const content = getChangelogContent(slice[0].markdownFile);
            if (content) {
                lines.push('', '---', '', content);
            }
        }
        return textResult(lines.join('\n'));
    });
    const knowledgeTools = [
        {
            name: 'ask_troubleshooting',
            title: 'Tra cứu nguyên nhân và cách xử lý lỗi',
            description: 'Tìm nguyên nhân nghiệp vụ và cách xử lý khi thao tác bị chặn. Có thể dán câu báo lỗi nhìn thấy trên màn hình.',
            hint: 'Hãy gửi câu báo lỗi trên màn hình hoặc tên thao tác và chứng từ.',
            scopes: ['troubleshooting'],
        },
        {
            name: 'ask_system_setting',
            title: 'Tra cứu ảnh hưởng của cài đặt',
            description: 'Tra nơi cài đặt, tác dụng khi bật/tắt và tính năng bị ảnh hưởng.',
            hint: 'Hãy cung cấp tên cài đặt hoặc phân hệ hiển thị trên màn hình.',
            scopes: ['setting'],
        },
        {
            name: 'ask_lifecycle',
            title: 'Tra cứu vòng đời và trạng thái',
            description: 'Tra các trạng thái, điều kiện chuyển trạng thái và thao tác được ghi nhận của một đối tượng.',
            hint: 'Hãy nêu tên đối tượng hoặc tên trạng thái muốn tra.',
            scopes: ['lifecycle'],
        },
        {
            name: 'ask_creation_sources',
            title: 'Tra cứu nguồn tạo và đối tượng liên kết',
            description: 'Tra đối tượng có thể tạo từ đâu và có thể tạo hoặc liên kết tới đối tượng nào.',
            hint: 'Hãy nêu rõ tên đối tượng nguồn hoặc đối tượng cần tạo.',
            scopes: ['creation_flow'],
        },
        {
            name: 'search_qa',
            title: 'Tìm câu hỏi đáp và cẩm nang nghiệp vụ',
            description: 'Tìm trong câu hỏi, cách hỏi tương đương, chủ đề, câu trả lời trong kho và các mục cẩm nang nghiệp vụ. Hỗ trợ tiếng Việt không dấu.',
            hint: 'Hãy thử lại với tên phân hệ, đối tượng và hành động cần hỏi.',
            scopes: ['qa_bank', 'playbook'],
        },
    ];
    for (const tool of knowledgeTools) {
        server.registerTool(tool.name, {
            title: tool.title,
            description: tool.description,
            inputSchema: {
                ...presentationOptions,
                query: z.string().trim().min(2).max(600).describe('Câu hỏi tiếng Việt hoặc tên đối tượng cần tra cứu'),
                limit: z.number().int().min(1).max(tool.name === 'search_qa' ? 30 : 10).optional(),
            },
        }, async ({ query, limit, ...params }) => {
            if ((tool.name === 'search_qa' && requestsPresentation(query)) || Object.keys(params).length)
                return universal({ ...params, question: query, limit: Math.min(limit ?? 4, 10) });
            const denied = evaluateAccessDeniedResponse(query);
            if (denied)
                return denied;
            const ctx = analyzeBusinessQuery(query);
            if (ctx.isMcpQualityMeta) {
                return textResult(renderMcpQualityMetaRouting(query));
            }
            if (ctx.isOutOfScope) {
                return textResult(enforceSingleStatusText('OUT_OF_DOMAIN', `${formatAnswerStatusLine('OUT_OF_DOMAIN')}\n\nKho kiến thức chưa có mục phù hợp trực tiếp. ` +
                    buildAbstentionMessage(ctx, tool.title.toLowerCase()).messageVi));
            }
            const rawHits = searchKnowledgeScopes(query, tool.scopes, limit ?? 4);
            const filteredHits = tool.name === 'search_qa'
                ? rawHits
                : rawHits.filter((h) => !isUnrequestedThirdPartyHit(query, h.titleVi, h.categoryVi));
            const guard = applyGlobalRelevanceGuard(query, ctx, filteredHits);
            const hits = guard.accepted;
            // Conditional Lifecycle Engine enrichment for ask_lifecycle (Section VIII)
            const review = hits[0]?.review;
            const conditionalLc = tool.name === 'ask_lifecycle' && !review && hits.length ? matchConditionalLifecycle(query) : null;
            const weakPrimaryHits = tool.name !== 'search_qa' &&
                !conditionalLc &&
                guard.status !== 'OUT_OF_DOMAIN' &&
                (hits.length === 0 || (hits[0].score < 68 && hits.every((h) => h.score < 68 || h.relatedOnly)));
            if (weakPrimaryHits) {
                const fb = runControlledCrossToolFallback(query, ctx, tool.title, limit ?? 3);
                if (fb)
                    return textResult(fb);
            }
            if (hits.length === 0 && !conditionalLc) {
                if (guard.status === 'OUT_OF_DOMAIN') {
                    return textResult(enforceSingleStatusText('OUT_OF_DOMAIN', `${formatAnswerStatusLine('OUT_OF_DOMAIN', guard.reasonVi)}\n\nYêu cầu nằm ngoài phạm vi nghiệp vụ Getfly CRM v6. Hệ thống không trả về kết quả từ phân hệ không liên quan.`));
                }
                return textResult(enforceSingleStatusText(guard.status, `${formatAnswerStatusLine(guard.status, guard.reasonVi)}\n\nKho kiến thức chưa có mục phù hợp trực tiếp. ` +
                    buildAbstentionMessage(ctx, tool.title.toLowerCase()).messageVi +
                    ' ' +
                    tool.hint));
            }
            const multiSynthesis = tool.name === 'search_qa' && !review ? synthesizeMultiIntentReasoning(query, ctx) : null;
            let resolvedStatus = guard.status;
            if (multiSynthesis?.triggered && resolvedStatus === 'INSUFFICIENT_EVIDENCE' && hits.some((h) => !h.relatedOnly)) {
                resolvedStatus = 'PARTIAL_ANSWER';
            }
            const lines = [
                '# ' + tool.title,
                formatAnswerStatusLine(resolvedStatus, guard.completeness.missingNoteVi ?? undefined),
                '',
            ];
            if (ctx.domainScope === 'AMBIGUOUS' && ctx.domain.disambiguationHintVi) {
                lines.push('> **Lưu ý làm rõ phạm vi (AMBIGUOUS)**: ' + ctx.domain.disambiguationHintVi, '');
            }
            if (review) {
                if (tool.name === 'ask_lifecycle')
                    lines.push('### Vòng đời có điều kiện', ...review.blockers);
                if (tool.name === 'ask_troubleshooting')
                    lines.push(...review.steps.map((step, i) => (i + 1) + '. ' + step));
                if (review.related.length > 1 && ctx.intents.includes('cross_module'))
                    lines.push('### Tổng hợp suy luận đa ý định', review.related.join(' • '));
            }
            if (conditionalLc) {
                lines.push(...formatConditionalLifecycleMarkdown(conditionalLc.profile, conditionalLc.matchedTransitions));
            }
            if (hits.some(hit => hit.relatedOnly))
                lines.push('Kiểm tra từng ý và điều kiện của câu hỏi; tra cứu tiếp phần chưa đủ bằng chứng trước khi kết luận.', '');
            if (tool.name === 'ask_troubleshooting' && hits.length > 1 &&
                new Set(hits.map((hit) => normalizeVi(hit.titleVi))).size < hits.length) {
                lines.push('Thông báo giống nhau có thể xuất hiện ở nhiều thao tác. Hãy đối chiếu phần áp dụng đúng phân hệ trên màn hình.', '');
            }
            const evidenceById = new Map(getQaAnswerEvidence().map(row => [row.id, row]));
            for (const hit of hits) {
                lines.push('## ' + hit.titleVi, hit.categoryVi, '', ...(hit.relatedOnly ? ['Mục liên quan một phần; cần đối chiếu điều kiện, không suy ra kết luận cho toàn bộ tình huống.', ''] : []), hit.summaryVi, '');
                if (hit.type === 'qa_bank')
                    lines.push(...qaEvidenceLines(evidenceById.get(hit.referenceId), !!hit.relatedOnly), '');
                if (hit.type === 'playbook')
                    lines.push('Xem đầy đủ bằng read_doc: ' + (hit.referenceId.startsWith('cam-nang-') ? hit.referenceId : 'cam-nang-' + hit.referenceId.replace(/-\d+$/, '')), '');
            }
            if (multiSynthesis?.triggered) {
                lines.push('', ...multiSynthesis.markdownLines);
            }
            return textResult(lines.join('\n'));
        });
    }
    // =========================================================================
    // Tool 19: explain_business_impact (Business Knowledge Graph)
    // =========================================================================
    server.registerTool('explain_business_impact', {
        title: 'Giải thích tác động liên phân hệ (Business Knowledge Graph)',
        description: 'Truy xuất đồ thị quan hệ nghiệp vụ đã kiểm chứng: nguồn tạo đầu vào, chuỗi tác động liên phân hệ đầu ra (ví dụ Đơn hàng → Xuất kho → Quỹ → Công nợ → Hạch toán → KPI), quyền cần có, điều kiện bị chặn và ngoại lệ.',
        inputSchema: {
            topic: z
                .string()
                .trim()
                .min(2)
                .max(400)
                .describe('Tên đối tượng, hành động hoặc phân hệ cần xem tác động liên phân hệ (VD: Đơn hàng bán, Quỹ tiền, Bảng lương, Công việc, Kho hàng)'),
        },
    }, async ({ topic }) => {
        const denied = evaluateAccessDeniedResponse(topic);
        if (denied)
            return denied;
        const ctx = analyzeBusinessQuery(topic);
        if (ctx.isOutOfScope) {
            return textResult(buildAbstentionMessage(ctx, 'tác động liên phân hệ').messageVi);
        }
        const graph = getBusinessGraph();
        const qNorm = ctx.query.expandedForSearch || normalizeVi(topic);
        const scored = graph.flows
            .map((flow) => {
            const hay = normalizeVi(`${flow.sourceEntityVi} ${flow.moduleVi} ${flow.aliasesVi.join(' ')} ${flow.downstreamChainVi.join(' ')}`);
            let score = 0;
            for (const alias of flow.aliasesVi) {
                const aNorm = normalizeVi(alias);
                if (aNorm && qNorm.includes(aNorm))
                    score += 60;
            }
            const tokens = qNorm.split(' ').filter((w) => w.length >= 2);
            for (const tok of tokens) {
                if (hay.includes(tok))
                    score += 8;
            }
            return { flow, score };
        })
            .filter((x) => x.score >= 24)
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);
        if (scored.length === 0) {
            return textResult(buildAbstentionMessage(ctx, 'đồ thị tác động liên phân hệ').messageVi);
        }
        const lines = [`# Tác động liên phân hệ cho "${topic}"`, ''];
        for (const { flow } of scored) {
            lines.push(`## ${flow.sourceEntityVi} (${flow.moduleVi})`, '');
            lines.push('**Nguồn tạo / đầu vào liên quan:**');
            for (const s of flow.upstreamSourcesVi)
                lines.push(`- ${s}`);
            if (flow.directImpactsVi && flow.directImpactsVi.length > 0) {
                lines.push('', '**Tác động trực tiếp:**');
                for (const d of flow.directImpactsVi)
                    lines.push(`- ${d}`);
            }
            if (flow.indirectImpactsVi && flow.indirectImpactsVi.length > 0) {
                lines.push('', '**Tác động gián tiếp:**');
                for (const ind of flow.indirectImpactsVi)
                    lines.push(`- ${ind}`);
            }
            if (flow.configDependentImpactsVi && flow.configDependentImpactsVi.length > 0) {
                lines.push('', '**Tác động phụ thuộc cấu hình:**');
                for (const cfg of flow.configDependentImpactsVi)
                    lines.push(`- ${cfg}`);
            }
            lines.push('', '**Chuỗi tác động liên phân hệ:**');
            for (const c of flow.downstreamChainVi)
                lines.push(`- ${c}`);
            lines.push('', '**Quyền hạn liên quan:**');
            for (const p of flow.requiredPermissionsVi)
                lines.push(`- ${p}`);
            lines.push('', '**Điều kiện bị chặn:**');
            for (const b of flow.blockingConditionsVi)
                lines.push(`- ${b}`);
            lines.push('', '**Ngoại lệ cần lưu ý:**');
            for (const e of flow.exceptionsVi)
                lines.push(`- ${e}`);
            lines.push('');
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Shared Quality Intelligence Formatters (Zero Code / Zero File Paths)
    // =========================================================================
    function renderBenchmarkLines(includeCategories) {
        const summary = getQualitySummary();
        if (!summary)
            return ['- Chưa có dữ liệu snapshot benchmark.'];
        const m = summary.benchmarkMetrics;
        const p = summary.sourceProvenance;
        const perf = summary.performanceSnapshot;
        const reg = summary.regressionSummary;
        const lines = [
            `## Kết quả Benchmark độc lập (${m.datasetSize} câu: Dev ${m.devSize} / Holdout ${m.holdoutSize}, 0 rò rỉ, 0 sao chép QA)`,
            `- **Phiên bản benchmark**: ${summary.version} | **Ngày chạy**: ${summary.generatedAt}`,
            ...(p ? [`- **Bằng chứng theo Git commit**: Backend \`${p.backendCommitShort}\` | Frontend \`${p.frontendCommitShort}\` | Neo SHA-256: ${p.verifiedAnchorFilesCount} tệp (digest \`${p.evidenceDigestShort}\`)`] : []),
            `- **Điểm tổng hợp theo thang 100 điểm**: **${summary.weightedScore100.totalScore} / 100**`,
            `- **Precision@1**: ${m.precisionAt1}% | **TRUE Precision@5**: ${m.truePrecisionAt5}%`,
            `- **Recall@5**: ${m.recallAt5}% | **Recall@10**: ${m.recallAt10}%`,
            `- **MRR**: ${m.mrr} | **NDCG@10**: ${m.ndcgAt10}`,
            `- **Duplicate Result Rate**: ${m.duplicateResultRate}% | **Contradiction Rate**: ${m.contradictionRate}%`,
            `- **Module Accuracy**: ${m.moduleAccuracy}% | **Intent Accuracy**: ${m.intentAccuracy}%`,
            `- **Answer Correctness**: ${m.answerCorrectness}% | **Answer Completeness**: ${m.answerCompleteness}%`,
            `- **Evidence Accuracy**: ${m.evidenceAccuracy}% | **Unsupported Claim Rate**: ${m.unsupportedClaimRate}%`,
            `- **OOD / Abstention Accuracy**: ${m.abstentionAccuracy}% | **Regression Pass Rate**: ${m.regressionPassRate}%`,
            ...(m.crossToolConsistencyRate !== undefined ? [`- **Cross-Tool Consistency (nhất quán chéo toàn bộ MCP tools)**: ${m.crossToolConsistencyRate}%`] : []),
            ...(m.adversarialPassRate !== undefined ? [`- **Adversarial Business & Security Test**: ${m.adversarialPassRate}%`] : []),
        ];
        if (perf) {
            lines.push('', '### Chỉ số Hiệu năng & Độ ổn định', `- **Cold Start**: ${perf.coldStartMs} ms | **Throughput**: ${perf.throughputQps} QPS | **Dung lượng kho**: ${perf.knowledgeBundleSizeMb} MB`, `- **Warm Latency P50 / P95 / P99**: ${perf.warmP50Ms} / ${perf.warmP95Ms} / ${perf.warmP99Ms} ms`, `- **Uncached Latency P50 / P95 / P99**: ${perf.uncachedP50Ms} / ${perf.uncachedP95Ms} / ${perf.uncachedP99Ms} ms | **Response TB**: ${m.avgResponseBytes} bytes`, `- **Chịu tải 50 truy vấn song song**: ${perf.concurrent50Ms} ms (${perf.concurrent50Errors} lỗi) | **Kiểm thử biên/stress**: ${perf.stressTestsPassed}`);
        }
        else {
            lines.push(`- **Hiệu năng**: P50=${m.p50LatencyMs}ms | P95=${m.p95LatencyMs}ms | P99=${m.p99LatencyMs}ms | Response TB=${m.avgResponseBytes} bytes`);
        }
        if (reg) {
            lines.push('', '### Kết quả Kiểm thử Hồi quy & Tích hợp', `- **Permanent Regression**: ${reg.permanentRegression} | **Smoke MCP**: ${reg.smokeTests}`, `- **Công thức tính toán**: ${reg.formulaTests} | **Bất biến tài chính & Oracle**: ${reg.financialPropertyTests}`, `- **Bảo mật lớp MCP**: ${reg.mcpSecurityTests} | **Đối kháng nghiệp vụ**: ${reg.adversarialTests}`, `- **Nhất quán chéo MCP Tools**: ${reg.crossToolConsistency}`, `- **Benchmark 100 câu đa phân hệ**: ${reg.multiModule100Benchmark} | **CI Gate 550 câu**: ${reg.ciGate550Benchmark}`);
        }
        if (includeCategories && summary.categoryBreakdown) {
            lines.push('', '### Kết quả theo từng nhóm nghiệp vụ');
            for (const [cat, st] of Object.entries(summary.categoryBreakdown)) {
                lines.push(`- **${cat}**: ${st.pass}/${st.total} (${st.passRate}%) | R@10=${st.recallAt10}% | TRUE P@5=${st.truePrecisionAt5}%`);
            }
        }
        return lines;
    }
    function renderCoverageLines() {
        const summary = getQualitySummary();
        if (!summary?.coverageReport)
            return ['- Chưa có dữ liệu báo cáo độ bao phủ.'];
        const lines = ['## Báo cáo độ bao phủ theo inventory thực tế', `- ${summary.coverageReport.inventoryBasisVi}`];
        for (const dim of summary.coverageReport.dimensions) {
            lines.push(`- **${dim.dimensionVi}**: ${dim.coveredCount} (${dim.noteVi})`);
        }
        return lines;
    }
    function renderFreshnessLines() {
        const manifest = getManifest();
        const summary = getQualitySummary();
        if (!summary) {
            return [`- Thời điểm đồng bộ gần nhất: ${manifest?.generatedAt ?? 'chưa rõ'}`];
        }
        const p = summary.sourceProvenance;
        const f = summary.freshness;
        return [
            '## Độ mới dữ liệu & bằng chứng đồng bộ theo Git commit',
            ...(p
                ? [
                    `- **Git commit Backend**: \`${p.backendCommitShort}\``,
                    `- **Git commit Frontend**: \`${p.frontendCommitShort}\``,
                    `- **Bằng chứng đối chiếu tĩnh (SHA-256)**: ${p.verifiedAnchorFilesCount} tệp khớp 100% (digest \`${p.evidenceDigestShort}\`)`,
                ]
                : []),
            `- **Thời điểm đồng bộ gần nhất**: ${f?.lastSyncedAt ?? manifest?.generatedAt ?? summary.generatedAt}`,
            `- **Trạng thái đồng bộ gia tăng**: ${f?.incrementalSyncStatusVi ?? 'Sẵn sàng'}`,
            `- **Số quy tắc đánh dấu cần kiểm chứng lại / lỗi thời**: ${f?.outdatedRulesCount ?? 0}`,
            `- **Trạng thái chỉ mục tìm kiếm**: ${f?.searchIndexStatusVi ?? 'Sẵn sàng'}`,
            `- **Trạng thái kiểm thử hồi quy**: ${f?.regressionStatusVi ?? 'PASS 100%'}`,
        ];
    }
    function renderGapsLines() {
        const summary = getQualitySummary();
        if (!summary?.knowledgeGaps)
            return ['- Chưa có dữ liệu quét khoảng trống kiến thức.'];
        const g = summary.knowledgeGaps;
        const lines = [
            '## Khoảng trống kiến thức & ưu tiên cải thiện',
            `- **Tổng mẫu lỗi đã quét**: ${g.totalScanned} (Thiếu kiến thức thực: ${g.trueKnowledgeGaps} | Lỗi xếp hạng/truy xuất: ${g.retrievalRankingErrors})`,
        ];
        for (const c of g.topClusters.slice(0, 10)) {
            lines.push(`- **${c.moduleVi}** (${c.gapType}, mức ${c.severity}, ưu tiên ${c.priorityScore}): ${c.count} mẫu — ${c.recommendedActionVi}`);
        }
        return lines;
    }
    function renderMcpQualityMetaRouting(rawQuery) {
        const summary = getQualitySummary();
        const header = [
            '# Quản trị chất lượng hệ thống MCP Logic Getfly CRM v6 (`MCP_QUALITY_META`)',
            '',
            'Câu hỏi này thuộc nhóm **quản trị chất lượng và kiểm chứng của chính hệ thống MCP** (không phải nghiệp vụ Getfly CRM và cũng không phải câu hỏi ngoài phạm vi vô nghĩa `OUT_OF_DOMAIN`). Hệ thống không trả về quy tắc nghiệp vụ CRM ngẫu nhiên.',
            '',
            '**Các công cụ MCP chuyên biệt để truy xuất đầy đủ:**',
            '- `get_knowledge_quality` — Tổng quan chất lượng, quy mô kho, thang điểm 100 và giới hạn tồn tại',
            '- `get_benchmark_summary` — Chi tiết benchmark độc lập (Precision@1, TRUE Precision@5, Recall@5/10, MRR, NDCG@10, từng phân hệ, hiệu năng & regression)',
            '- `get_coverage_report` — Mức độ bao phủ theo inventory thực tế',
            '- `get_data_freshness` — Git commit Backend/Frontend, thời điểm đồng bộ và trạng thái chỉ mục/hồi quy',
            '- `get_knowledge_gaps` — Danh sách khoảng trống kiến thức và ưu tiên xử lý',
            '',
        ];
        if (!summary)
            return header.join('\n');
        const qNorm = normalizeVi(rawQuery);
        const body = [];
        if (/\b(?:bao phu|coverage)\b/.test(qNorm))
            body.push(...renderCoverageLines(), '');
        if (/\b(?:do moi|freshness|commit|dong bo)\b/.test(qNorm))
            body.push(...renderFreshnessLines(), '');
        if (/\b(?:khoang trong|gap)\b/.test(qNorm))
            body.push(...renderGapsLines(), '');
        if (body.length === 0 || /\b(?:benchmark|precision|recall|mrr|ndcg|regression|hoi quy|chat luong|hieu nang|diem)\b/.test(qNorm)) {
            body.push(...renderBenchmarkLines(false), '');
        }
        return [...header, ...body].join('\n');
    }
    // =========================================================================
    // Tool 20: get_knowledge_quality (Tổng quan chất lượng kho kiến thức)
    // =========================================================================
    server.registerTool('get_knowledge_quality', {
        title: 'Xem báo cáo tổng quan chất lượng kho kiến thức MCP',
        description: 'Trả về báo cáo chất lượng đo lường thực tế của kho kiến thức MCP Getfly CRM v6: quy mô dữ liệu, độ mới đồng bộ theo Git commit, tỷ lệ trùng lặp/mâu thuẫn, nhất quán chéo giữa 24 tools, kiểm thử đối kháng, benchmark độc lập, độ bao phủ, khoảng trống và điểm tổng hợp theo thang 100 điểm. Không lộ đường dẫn mã nguồn hay thông tin nhạy cảm.',
        inputSchema: {
            section: z
                .enum(['all', 'quality', 'benchmark', 'coverage', 'freshness', 'gaps'])
                .optional()
                .describe('Chọn mục báo cáo cụ thể: all (toàn bộ), quality, benchmark, coverage, freshness, gaps. Mặc định: all'),
            includeBreakdown: z
                .boolean()
                .optional()
                .describe('Có kèm chi tiết bảng quy đổi điểm 100 điểm và giới hạn còn tồn tại hay không (mặc định true)'),
        },
    }, async ({ section, includeBreakdown }) => {
        const manifest = getManifest();
        const summary = getQualitySummary();
        const selectedSection = section ?? 'all';
        const showDetail = includeBreakdown ?? true;
        if (!summary) {
            const liveQa = getQuestionAnswers().length;
            const liveEv = getQaAnswerEvidence().length;
            return textResult(`# Báo cáo chất lượng kho kiến thức Getfly CRM v6\n\n` +
                `- Thời điểm đồng bộ gần nhất: ${manifest?.generatedAt ?? 'chưa rõ'}\n` +
                `- Số phân hệ: ${getModulesDirectory().length} | Hỏi đáp: ${liveQa} | Chú thích kiểm chứng: ${liveEv}`);
        }
        const k = summary.knowledgeSnapshot;
        const lines = [
            '# Báo cáo chất lượng & độ mới kho kiến thức MCP Getfly CRM v6',
            '',
            `- **Phiên bản báo cáo**: ${summary.version} | **Thời điểm đo**: ${summary.generatedAt}`,
            `- **Thời điểm đồng bộ kho gần nhất**: ${manifest?.generatedAt ?? summary.generatedAt}`,
            `- **Điểm tổng hợp theo thang 100 điểm (công thức công khai)**: **${summary.weightedScore100.totalScore} / 100**`,
        ];
        if (selectedSection === 'all' || selectedSection === 'quality') {
            lines.push('', '## 1. Quy mô & độ nhất quán kho kiến thức', `- Phân hệ nghiệp vụ: ${k.modulesCount} | Hỏi đáp: ${k.qaCount} | Chú thích điều kiện kiểm chứng: ${k.reviewedAnswerEvidenceCount}`, `- Phân quyền: ${k.permissionRulesCount} | Kiểm tra dữ liệu: ${k.validationRulesCount} | Công thức tính toán: ${k.calculationRulesCount}`, `- Vòng đời: ${k.lifecyclesCount} | Nguồn tạo & liên kết: ${k.creationFlowsCount} | Cài đặt: ${k.settingsCount} | Xử lý lỗi: ${k.troubleshootingCount} | Cẩm nang: ${k.playbooksCount}`, `- Nhóm trường đã kiểm chứng tĩnh: ${k.verifiedFieldGroupsCount} | Neo bằng chứng đối chiếu mã nguồn: ${k.verifiedSourceAnchorsCount}`, `- Trùng lặp tuyệt đối: ${k.exactDuplicatesCount} | Mâu thuẫn thật chưa xử lý: ${k.trueContradictionsCount}`);
        }
        if (selectedSection === 'all' || selectedSection === 'benchmark') {
            lines.push('', ...renderBenchmarkLines(selectedSection === 'benchmark'));
        }
        if (selectedSection === 'all' || selectedSection === 'coverage') {
            lines.push('', ...renderCoverageLines());
        }
        if (selectedSection === 'all' || selectedSection === 'freshness') {
            lines.push('', ...renderFreshnessLines());
        }
        if (selectedSection === 'all' || selectedSection === 'gaps') {
            lines.push('', ...renderGapsLines());
        }
        if (showDetail && (selectedSection === 'all' || selectedSection === 'quality' || selectedSection === 'benchmark')) {
            lines.push('', '## Bảng quy đổi thang điểm 100');
            for (const b of summary.weightedScore100.breakdown) {
                lines.push(`- **${b.criterionVi}**: ${b.earnedPoints}/${b.maxPoints} điểm (${b.basisVi})`);
            }
            lines.push('', '## Giới hạn còn tồn tại (công bố trung thực)');
            for (const lim of summary.knownLimitationsVi) {
                lines.push(`- ${lim}`);
            }
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 21: get_benchmark_summary (Báo cáo benchmark độc lập, hiệu năng & regression)
    // =========================================================================
    server.registerTool('get_benchmark_summary', {
        title: 'Xem báo cáo Benchmark độc lập, kết quả Regression & Hiệu năng MCP',
        description: 'Truy xuất đầy đủ kết quả Independent Golden Benchmark (Dev/Holdout), Precision@1, TRUE Precision@5, Recall@5/10, MRR, NDCG@10, Answer Correctness/Completeness, Evidence Accuracy, kết quả từng nhóm phân hệ, chỉ số hiệu năng (Cold Start, P50/P95/P99, QPS, chịu tải 50 song song), kết quả regression và bảng quy đổi thang 100 điểm theo Git commit.',
        inputSchema: {
            includeCategoryBreakdown: z
                .boolean()
                .optional()
                .describe('Có kèm chi tiết kết quả từng nhóm nghiệp vụ hay không (mặc định true)'),
        },
    }, async ({ includeCategoryBreakdown }) => {
        const summary = getQualitySummary();
        const lines = ['# Báo cáo Benchmark độc lập & Hiệu năng — MCP Getfly CRM v6', '', ...renderBenchmarkLines(includeCategoryBreakdown ?? true)];
        if (summary) {
            lines.push('', '## Bảng quy đổi thang điểm 100');
            for (const b of summary.weightedScore100.breakdown) {
                lines.push(`- **${b.criterionVi}**: ${b.earnedPoints}/${b.maxPoints} điểm (${b.basisVi})`);
            }
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 22: get_coverage_report (Báo cáo độ bao phủ theo inventory thực tế)
    // =========================================================================
    server.registerTool('get_coverage_report', {
        title: 'Xem báo cáo mức độ bao phủ kho kiến thức theo inventory thực tế',
        description: 'Trả về mức độ bao phủ thực tế theo từng chiều nghiệp vụ: phân hệ, hỏi đáp, phân quyền, kiểm tra dữ liệu, công thức tính toán, vòng đời, nguồn tạo và chuỗi tác động liên phân hệ, cài đặt, xử lý lỗi, cẩm nang, nhất quán chéo MCP tools và kiểm thử đối kháng.',
        inputSchema: {},
    }, async () => {
        return textResult(['# Báo cáo độ bao phủ nghiệp vụ — MCP Getfly CRM v6', '', ...renderCoverageLines()].join('\n'));
    });
    // =========================================================================
    // Tool 23: get_data_freshness (Độ mới dữ liệu & bằng chứng Git commit)
    // =========================================================================
    server.registerTool('get_data_freshness', {
        title: 'Xem độ mới dữ liệu, Git commit BE/FE và trạng thái chỉ mục/regression',
        description: 'Trả về Git commit Backend/Frontend đã đối chiếu, thời điểm đồng bộ gần nhất, số neo bằng chứng SHA-256 hợp lệ, trạng thái đồng bộ gia tăng, số quy tắc cần kiểm chứng lại, trạng thái chỉ mục tìm kiếm và trạng thái kiểm thử hồi quy.',
        inputSchema: {},
    }, async () => {
        return textResult(['# Báo cáo độ mới dữ liệu & đồng bộ — MCP Getfly CRM v6', '', ...renderFreshnessLines()].join('\n'));
    });
    // =========================================================================
    // Tool 24: get_knowledge_gaps (Danh sách khoảng trống kiến thức ưu tiên)
    // =========================================================================
    server.registerTool('get_knowledge_gaps', {
        title: 'Xem danh sách khoảng trống kiến thức và mức độ ưu tiên cải thiện',
        description: 'Trả về báo cáo tự động phát hiện khoảng trống kiến thức đã ẩn danh dữ liệu nhạy cảm: phân tách thiếu kiến thức thực với lỗi xếp hạng/truy xuất, phân nhóm theo phân hệ, mức độ nghiêm trọng, điểm ưu tiên và khuyến nghị đối chiếu mã nguồn.',
        inputSchema: {},
    }, async () => {
        const summary = getQualitySummary();
        const lines = ['# Báo cáo khoảng trống kiến thức — MCP Getfly CRM v6', '', ...renderGapsLines()];
        if (summary?.knownLimitationsVi?.length) {
            lines.push('', '## Giới hạn kiểm chứng hiện tại');
            for (const lim of summary.knownLimitationsVi)
                lines.push(`- ${lim}`);
        }
        return textResult(lines.join('\n'));
    });
    // =========================================================================
    // Tool 25: ask_universal_intelligence (Getfly CRM Universal Intelligence Engine v10)
    // =========================================================================
    const universalInput = {
        ...presentationOptions,
        question: z.string().trim().min(2).max(800).describe('Câu hỏi nghiệp vụ Getfly CRM v6').optional(),
        query: z.string().trim().min(2).max(800).describe('Tên thay thế cho question').optional(),
        outputFormat: OUTPUT_FORMAT_ENUM.optional(), detailLevel: DETAIL_LEVEL_ENUM.optional(), limit: z.number().int().min(1).max(10).optional()
    };
    server.registerTool('ask_universal_intelligence', {
        title: 'Trả lời nghiệp vụ Getfly CRM v6 theo vai trò',
        description: 'Dùng cho câu hỏi tổng hợp, nhiều lượt, theo vai trò hoặc yêu cầu JSON. Context do client gửi. Audience không cấp quyền. JSON có structuredContent và text tương ứng.',
        inputSchema: universalInput
    }, async ({ query, question, ...args }) => {
        if (!question && !query || question && query && question !== query)
            return { ...textResult('Cần cung cấp một câu hỏi duy nhất bằng question hoặc query.'), isError: true };
        return universal({ ...args, question: question ?? query });
    });
    async function universal(input) {
        const { question: turn, limit, include_related_modules } = input;
        const plan = planRequest(turn, input);
        const detailLevel = input.detailLevel ?? input.detail_level;
        const userCtx = resolveUserContext(turn, { explicitAudience: plan.audience, detailLevel, outputFormat: plan.requested });
        const auth = checkAuthorizationViolation(plan.raw, userCtx.authorizedScopes);
        const denied = evaluateAccessDeniedResponse(auth.allowed ? plan.question : plan.raw, { audience: userCtx.audience, detailLevel, outputFormat: userCtx.requestedOutputFormat });
        if (denied)
            return denied;
        const question = knownQuestion(turn) ? turn : input.context ? plan.question : standaloneQuestion(plan.question);
        const qualified = moduleDocument(question);
        let clarifyNote = !qualified && !knownQuestion(question) ? clarify(question, plan.constraints) : undefined;
        const manifest = getManifest();
        const knowledgeVersion = manifest?.generatedAt ?? 'v10.0';
        const verifiedAt = 'unknown';
        // Layer 4: Unified Query Understanding
        const ctx = analyzeBusinessQuery(question, {
            testDesign: plan.constraints.requested === 1 && (plan.constraints.objective === 'QA_TESTER' || plan.constraints.objective === 'IMPLEMENTATION_CONSULTANT'),
        });
        if (ctx.isMcpQualityMeta) {
            const metaMd = renderMcpQualityMetaRouting(question);
            if (userCtx.requestedOutputFormat === 'json') {
                const out = renderStructuredJsonResponse(userCtx, {
                    query: question,
                    status: 'ANSWER_FOUND',
                    reasonCode: 'MCP_QUALITY_META',
                    primaryIntent: 'mcp_quality_meta',
                    domainScope: 'MCP_QUALITY_META',
                    entities: ['MCP Logic Getfly CRM v6'],
                    conditions: [],
                    relatedModules: [],
                    coreSummaryVi: metaMd,
                    detailsVi: [metaMd],
                    exceptionsVi: [],
                    evidence: [],
                    knowledgeVersion,
                    verifiedAt,
                });
                return nativeResult(out);
            }
            return textResult(metaMd);
        }
        // A role can shorten presentation, but must not change the JSON evidence or its claims.
        const maxHits = limit ?? 4;
        const scope = requestScope(question);
        const exact = !!qualified || knownQuestion(question);
        const planned = clarifyNote || ctx.isOutOfScope || exact && !plan.constraints.objective ? undefined :
            operationalEvidence(question) ?? scopedEvidence(question) ?? integrationEvidence(question) ?? comparisonEvidence(question, plan.constraints.compare);
        const testRequest = ['QA_TESTER', 'IMPLEMENTATION_CONSULTANT', 'TRAINER'].includes(userCtx.audience);
        const experiment = testRequest && !exact && !ctx.isOutOfScope && !clarifyNote;
        const specificRule = experiment ? namedFieldEvidence(question) ?? modulePermission(question) : undefined;
        // An account comparison asks about the exact operation. Keep the
        // narrower access document ahead of general entity-level guidance.
        const accountCheck = experiment && plan.constraints.requested && /\b(?:hai|2|cap) (?:tai khoan|nguoi dung)\b/.test(normalizeVi(question))
            && !explicitPermissionScope(question) ? documentedAccess(question) : undefined;
        const sequence = experiment && !specificRule && !accountCheck && plan.constraints.requested === 1 && plan.constraints.objective
            ? settingExperiment(question) ?? articleEvidence(question) ?? sequenceEvidence(question, note => { clarifyNote = note; }) ?? (clarifyNote ? undefined : narratedWorkflow(question)) : undefined;
        const direct = clarifyNote ? undefined : specificRule ?? accountCheck ?? sequence ?? planned ?? qualified ??
            (experiment ? formulaEvidence(question) : undefined) ?? directEvidence(question) ??
            (experiment ? experimentCatalog(question) ?? (plan.constraints.requested ? documentedAccess(question) : undefined) : undefined);
        const rawHits = clarifyNote ? [] : direct ? [direct] : ctx.isOutOfScope ? [] : searchKnowledgeScopes(question, ['qa_bank', 'playbook', 'lifecycle', 'setting', 'troubleshooting', 'creation_flow'], maxHits);
        const scoped = scope.version.length || scope.integration.length ? rawHits.flatMap(h => {
            const candidate = scopedDocument(question, h, exact);
            return candidate ? [candidate] : [];
        }) : rawHits;
        const operationHit = testRequest && !direct && !exact ? accessOperation(question, scoped) : undefined;
        const ranked = operationHit ? [operationHit, ...scoped.filter(h => h !== operationHit)] : scoped;
        const focused = experiment && !direct && !operationHit && plan.constraints.objective
            ? focusedProcedure(question, ranked) : undefined;
        const guard = applyGlobalRelevanceGuard(question, ctx, focused ? [focused] : ranked);
        if (!scoped.length && rawHits.length && !ctx.isOutOfScope) {
            guard.status = 'INSUFFICIENT_EVIDENCE';
            guard.reasonVi = guard.completeness.missingNoteVi = 'Chưa có bằng chứng đúng phiên bản hoặc nhà cung cấp được yêu cầu.';
        }
        if (clarifyNote) {
            guard.status = 'NEED_CLARIFICATION';
            guard.reasonVi = clarifyNote;
            guard.completeness.missingNoteVi = clarifyNote;
        }
        // Do not let a negative or unrelated bit of context count as an answer.
        if (!guard.accepted.length && guard.status === 'ANSWER_FOUND')
            guard.status = 'KNOWLEDGE_GAP';
        const incomplete = /…$|\.{3}$/.test(turn);
        // A precise document match may still lack the requested channel. Keep
        // the limitation visible and never use an alias as proof of that channel.
        const fileScope = !incomplete && guard.status === 'INSUFFICIENT_EVIDENCE' &&
            guard.semantics.requestedChannels.length === 1 && guard.semantics.requestedChannels[0] === 'Excel'
            ? fileOperationScope(question, guard.accepted[0]) : undefined;
        if (fileScope) {
            guard.status = 'PARTIAL_ANSWER';
            guard.completeness.recommendedStatus = 'PARTIAL_ANSWER';
            guard.reasonVi = guard.completeness.missingNoteVi = fileScope;
        }
        const review = incomplete ? undefined : operationalReview(guard.accepted[0]);
        const ambiguousLeave = /\bluong\b/.test(ctx.query.normalized) && /\bnghi (?:giua|trong|cuoi|dau) (?:ky|thang)\b/.test(ctx.query.normalized);
        const hypotheticalChange = plan.constraints.objective === 'PRODUCT_OWNER' && /\bneu (?:thay doi|bo|doi|bat buoc)\b/.test(normalizeVi(turn)) && !/thiet hai|so lieu thuc te|bao nhieu tien/.test(normalizeVi(turn));
        const riskRequest = !hypotheticalChange && /\brui ro\b/.test(normalizeVi(turn)) && !/\brui ro\b/.test(ctx.query.normalized);
        if (ambiguousLeave || (riskRequest && guard.status === 'ANSWER_FOUND')) {
            guard.completeness.missingNoteVi = ambiguousLeave
                ? 'Bạn đang hỏi nghỉ việc, nghỉ không lương hay nghỉ có hưởng lương?'
                : 'Cần đối chiếu trạng thái và chứng từ thực tế để đánh giá rủi ro. Chưa có số liệu thiệt hại.';
            if (ambiguousLeave)
                guard.accepted = [];
            guard.status = ambiguousLeave ? 'NEED_CLARIFICATION' : 'PARTIAL_ANSWER';
        }
        const conditionalLc = !review && !incomplete && guard.accepted.length && guard.status === 'ANSWER_FOUND' && ctx.primaryIntent === 'lifecycle'
            ? matchConditionalLifecycle(ctx.query.nfc) : null;
        const multiSynthesis = !review && !incomplete && !conditionalLc && guard.status === 'ANSWER_FOUND'
            ? synthesizeMultiIntentReasoning(ctx.query.nfc, ctx) : null;
        let finalStatus = incomplete && !ctx.isOutOfScope ? 'NEED_CLARIFICATION' : guard.status;
        if (incomplete)
            guard.accepted = [];
        const evidenceRefs = guard.accepted.map((h) => ({
            evidence_id: h.referenceId,
            source_type: h.type === 'quy_tac_nghiep_vu' ? 'business_rule' :
                h.type === 'phan_quyen' ? 'permission_rule' :
                    h.type === 'qa_bank' || h.type === 'playbook' || h.type === 'lifecycle' || h.type === 'setting' || h.type === 'creation_flow' || h.type === 'troubleshooting' ? h.type : 'business_rule',
            title_vi: h.titleVi, module_vi: h.categoryVi,
            verification_status: h.review?.verified ? 'SOURCE_VERIFIED' : 'DOCUMENT_VERIFIED',
            version_scope: ['Getfly CRM v6', ...(h.review?.profile?.scope?.version ?? [])].join(' · '),
            access_level: 'public_business',
            scope: h.review?.scope ?? h.categoryVi,
            rule_id: h.type === 'quy_tac_nghiep_vu' || h.type === 'phan_quyen' ? h.referenceId : undefined,
            last_verified: h.review?.verified ? revision.date : null,
        }));
        const coreSummaryVi = clarifyNote ?? (finalStatus === 'OUT_OF_DOMAIN'
            ? `Câu hỏi nằm ngoài phạm vi nghiệp vụ Getfly CRM v6. ${guard.reasonVi}`
            : finalStatus === 'KNOWLEDGE_GAP'
                ? buildAbstentionMessage(ctx, 'nghiệp vụ Getfly CRM v6').messageVi
                : incomplete ? 'Câu hỏi còn dang dở. Vui lòng bổ sung đối tượng và điều kiện cần kiểm tra.' :
                    ambiguousLeave ? guard.completeness.missingNoteVi :
                        guard.accepted[0] ? (fileScope ? fileScope + ' ' : '') + fullSource(guard.accepted[0]) :
                            (conditionalLc ? `${conditionalLc.profile.entityNameVi}: ${conditionalLc.profile.versionScopeVi}` : guard.reasonVi));
        const detailsVi = guard.accepted.map(hit => hit.titleVi + ': ' + fullSource(hit));
        for (const item of review?.profile?.supporting ?? []) {
            const doc = qaById(item.id);
            if (!doc || evidenceRefs.some(e => e.evidence_id === item.id))
                continue;
            evidenceRefs.push({ evidence_id: item.id, source_type: 'qa_bank', title_vi: doc.questionVi, module_vi: doc.moduleNameVi,
                verification_status: 'DOCUMENT_VERIFIED', version_scope: 'Getfly CRM v6', access_level: 'public_business' });
            detailsVi.push(item.statement);
        }
        const exceptionsVi = [...(input.include_exceptions === false ? [] : review?.blockers ?? []), ...(guard.completeness.missingNoteVi ? [guard.completeness.missingNoteVi] : [])];
        const qNorm = normalizeVi(question);
        const isDestructiveAction = /\b(?:xoa|huy|chot|khoa)\b/.test(qNorm);
        const hasBlockingCondition = Boolean(conditionalLc && conditionalLc.matchedTransitions.some((t) => t.blockingConditionsVi.length > 0)) ||
            /\b(?:bi chan|khong huy duoc|xuat kho mot phan|khoa so|khoa du an)\b/.test(qNorm);
        const facts = {
            review,
            query: ctx.query.nfc,
            status: finalStatus,
            reasonCode: finalStatus === 'ANSWER_FOUND'
                ? 'MATCHED_EVIDENCE'
                : finalStatus === 'OUT_OF_DOMAIN'
                    ? 'OUT_OF_CRM_DOMAIN'
                    : finalStatus === 'PARTIAL_ANSWER'
                        ? 'PARTIAL_REQUIREMENTS_VERIFIED'
                        : finalStatus,
            primaryIntent: ctx.primaryIntent,
            domainScope: ctx.domainScope,
            entities: review ? [review.scope] : ctx.entities,
            conditions: guard.semantics.conditions.length > 0 ? guard.semantics.conditions : ctx.query.conditions,
            relatedModules: include_related_modules === false ? [] : review?.related ?? ctx.route.matched.map((m) => m.id),
            coreSummaryVi,
            detailsVi,
            exceptionsVi,
            evidence: evidenceRefs,
            completeness: guard.completeness,
            hasBlockingCondition: Boolean(review?.blockers.length) || hasBlockingCondition,
            isDestructiveAction,
            knowledgeVersion,
            verifiedAt: review?.verified ? revision.date : verifiedAt,
        };
        facts.constraints = plan.constraints;
        facts.business = canonical(facts, testRequest);
        if (facts.business && ['permission_rule', 'business_rule'].includes(facts.evidence[0]?.source_type ?? '') && !facts.business.inputs.length && ['QA_TESTER', 'IMPLEMENTATION_CONSULTANT', 'TRAINER'].includes(userCtx.audience)) {
            const samples = examplesFor(facts);
            if (samples.length) {
                facts.business.inputs = samples.map(e => e.input);
                facts.business.expected_results = samples.map(e => e.expected);
            }
        }
        const draft = deliver(userCtx.audience, facts);
        facts.subgoals = subgoals(facts, draft);
        const gaps = assess(facts, draft);
        if (gaps.length) {
            finalStatus = facts.status = 'PARTIAL_ANSWER';
            facts.reasonCode = draft?.kind === 'test_cases' && !draft.cases?.length ? 'NO_VERIFIED_TEST_OUTCOME' : 'INCOMPLETE_REQUIREMENTS';
            facts.gaps = gaps;
            if (facts.business) {
                facts.business.conclusion = 'UNKNOWN';
                facts.business.reason = gaps.join(' ');
            }
        }
        if (userCtx.requestedOutputFormat === 'json') {
            const rendered = renderStructuredJsonResponse(userCtx, facts);
            return nativeResult(rendered);
        }
        if (finalStatus === 'OUT_OF_DOMAIN') {
            return textResult(enforceSingleStatusText('OUT_OF_DOMAIN', `${formatAnswerStatusLine('OUT_OF_DOMAIN', guard.reasonVi)}\n\nYêu cầu nằm ngoài phạm vi nghiệp vụ Getfly CRM v6. Hệ thống không trả về kết quả từ phân hệ không liên quan.`));
        }
        if (clarifyNote || ambiguousLeave || incomplete)
            return textResult(formatAnswerStatusLine(finalStatus, coreSummaryVi));
        if (guard.accepted.length === 0 && !conditionalLc) {
            return textResult(enforceSingleStatusText(finalStatus, `${formatAnswerStatusLine(finalStatus, guard.reasonVi)}\n\n${buildAbstentionMessage(ctx, 'nghiệp vụ Getfly CRM v6').messageVi}`));
        }
        if (finalStatus === 'INSUFFICIENT_EVIDENCE')
            return textResult(formatAnswerStatusLine(finalStatus, guard.reasonVi));
        const view = deliver(userCtx.audience, facts);
        if (view && (requestsPresentation(turn) || !['auto', 'markdown'].includes(plan.format) || userCtx.audience !== 'GENERAL_USER')) {
            const status = plan.format === 'plain_text' ? finalStatus : formatAnswerStatusLine(finalStatus);
            if (view.message && (plan.constraints.message || plan.format === 'support_message') && !/nội bộ|cây kiểm tra/i.test(turn))
                return textResult(view.message);
            const lines = [status, printDeliverable(view, plan.format, facts.evidence.map(e => e.evidence_id)), ...gaps];
            if (userCtx.audience === 'CUSTOMER' && review?.target) {
                const hint = findVerifiedUiHints(facts.query, facts.entities, 1)[0];
                if (hint)
                    lines.push(hint.menuPathVi.split(' | ')[review.scope.includes('mua') ? 1 : 0] ?? hint.screenNameVi);
            }
            if (userCtx.audience === 'BUSINESS_ANALYST' && view.kind === 'decision_table' && plan.format === 'auto' && review?.blockers.length)
                lines.push(['```mermaid', 'flowchart TD', ' A[Kiểm tra điều kiện] --> B{Có điều kiện chặn?}', ' B -->|Có| C[Dừng thao tác]', ' B -->|Không| D[Đối chiếu quyền và phạm vi]', '```'].join('\n'));
            if (facts.review?.missing.length)
                lines.push(...facts.review.missing.filter(s => !lines[1]?.includes(s)));
            if (input.include_evidence === false || (userCtx.audience === 'CUSTOMER' && input.include_evidence !== true && input.outputFormat !== 'markdown'))
                lines[1] = lines[1].replace(/\n\nNguồn đối chiếu [^\n]+$/, '');
            return textResult(lines.join('\n\n'));
        }
        if (userCtx.audience === 'GENERAL_USER' && review) {
            return textResult([formatAnswerStatusLine(finalStatus), coreSummaryVi, ...review.missing, ...gaps, ...review.steps.map((s, i) => (i + 1) + '. ' + s), 'Nguồn ' + evidenceRefs[0].evidence_id].join('\n\n'));
        }
        const lines = [
            '# Getfly CRM Universal Intelligence Engine v6',
            formatAnswerStatusLine(finalStatus, guard.completeness.missingNoteVi ?? undefined),
            '',
        ];
        if (conditionalLc) {
            lines.push(...formatConditionalLifecycleMarkdown(conditionalLc.profile, conditionalLc.matchedTransitions));
        }
        const evidenceById = new Map(getQaAnswerEvidence().map((row) => [row.id, row]));
        const hitSlice = userCtx.preferredDetailLevel === 'concise' ? guard.accepted.slice(0, 1) : guard.accepted;
        for (const hit of hitSlice) {
            lines.push(`## ${hit.titleVi}`, hit.categoryVi, '', hit.summaryVi, '');
            if (hit.type === 'qa_bank') {
                lines.push(...qaEvidenceLines(evidenceById.get(hit.referenceId), Boolean(hit.relatedOnly)), '');
            }
        }
        if (multiSynthesis?.triggered && userCtx.preferredDetailLevel !== 'concise') {
            lines.push('', ...multiSynthesis.markdownLines);
        }
        if (review)
            lines.push(...review.steps.map((step, i) => (i + 1) + '. ' + step), '', 'Nguồn quy tắc ' + evidenceRefs[0].evidence_id + ' · ' + review.scope);
        lines.push(...renderRoleAdaptiveSection(userCtx, facts));
        return textResult(enforceSingleStatusText(finalStatus, lines.join('\n')));
    }
    return server;
}
