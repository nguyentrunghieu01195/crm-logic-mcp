
/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Nghiệm thu kho tiếng Việt qua giao thức MCP và toàn bộ dữ liệu đóng gói.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import ts from 'typescript';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { verifyMcpAuth } from './auth.js';
import {
  getCreationFlows, getLifecycles, getPlaybookSections, getQuestionAnswers,
  getSystemSettings, getTroubleshooting, resolveViKnowledgeRoot,
} from './loader.js';
import { normalizeVi } from './search.js';
import { createCrmLogicMcpServer } from './server.js';

interface JsonRpcResponse {
  result?: {
    tools?: Array<{ name: string }>;
    content?: Array<{ type: string; text?: string }>;
    serverInfo?: { name: string };
    isError?: boolean;
  };
  error?: { code: number; message: string };
}

async function postMcp(
  port: number,
  payload: Record<string, unknown>,
  authorized = true,
): Promise<{ status: number; body: JsonRpcResponse }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
  };
  if (authorized) headers.Authorization = 'Bearer smoke-test-secret-token';
  const res = await fetch('http://127.0.0.1:' + port + '/mcp', {
    method: 'POST', headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(15000),
  });
  return { status: res.status, body: (await res.json()) as JsonRpcResponse };
}

const FORBIDDEN = [
  /\$[a-zA-Z_][a-zA-Z0-9_]*->/,
  /\bAclA(?:co|xo)::/,
  /\bpublic\s+function\b/,
  /\bnamespace\s+Getfly\b/i,
  /\b(?:core\/Modules|app\/Http\/Controllers|src\/(?:components|services|routers))\//i,
  new RegExp(String.fromCharCode(96).repeat(3) + '(?:php|ts|js|sql)\\b', 'i'),
  /\bSELECT\s+[^.\n]{1,120}\s+FROM\s+[a-z_][a-z0-9_]*\b/i,
  /\b(?:INSERT\s+INTO|UPDATE\s+[a-z_][a-z0-9_]*\s+SET|DELETE\s+FROM)\b/i,
];

function assertNoCodeLeak(label: string, text: string): void {
  for (const forbidden of FORBIDDEN) {
    assert.ok(!forbidden.test(text), 'Phát hiện nội dung kỹ thuật trong ' + label + ': ' + forbidden.source);
  }
}

function readAllFiles(root: string): string[] {
  return fs.readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(root, entry.name);
    assert.ok(!entry.isSymbolicLink(), 'Không đóng gói liên kết ngoài kho: ' + full);
    return entry.isDirectory() ? readAllFiles(full) : entry.isFile() ? [full] : [];
  });
}

function assertTypesAndPackaging(): void {
  const cwd = process.cwd();
  const sources = ['src', 'api'].flatMap((child) => readAllFiles(path.join(cwd, child)))
    .filter((file) => file.endsWith('.ts'));
  for (const file of sources) {
    const graph = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    const visit = (node: ts.Node): void => {
      assert.notEqual(node.kind, ts.SyntaxKind.AnyKeyword, 'Kiểu TypeScript không được phép trong ' + file);
      ts.forEachChild(node, visit);
    };
    visit(graph);
  }
  const config = JSON.parse(fs.readFileSync(path.join(cwd, 'vercel.json'), 'utf8')) as {
    functions?: Record<string, { includeFiles?: string }>;
  };
  assert.equal(config.functions?.['api/mcp.ts']?.includeFiles, 'knowledge/vi/**');
  for (const fn of Object.values(config.functions ?? {})) {
    if (fn.includeFiles !== undefined) {
      assert.ok(['knowledge/vi/**', 'knowledge/vi/manifest.json'].includes(fn.includeFiles),
        'Vercel không được đóng gói dữ liệu ngoài kho tiếng Việt.');
    }
  }
  const root = resolveViKnowledgeRoot();
  let bytes = 0;
  const files = readAllFiles(root);
  for (const file of files) {
    assert.match(file, /\.(?:json|md)$/i, 'Kho chỉ chứa tệp dữ liệu và hướng dẫn.');
    const data = fs.readFileSync(file);
    bytes += data.length;
    const relative = path.relative(root, file);
    const value = data.toString('utf8');
    assertNoCodeLeak(relative, value);
    if (relative.startsWith('permissions' + path.sep)) {
      assert.ok(!/\b(?:Original\s+Sms|Resend|Related|Store|Sheet)\b/i.test(value),
        'Còn sót nhãn phân quyền chưa Việt hóa trong ' + relative);
    }
    if (file.endsWith('.json')) {
      // JSON escapes must not hide forbidden text.
      const decoded: unknown = JSON.parse(value);
      const validate = (node: unknown): void => {
        if (typeof node === 'string') assertNoCodeLeak(relative, node);
        else if (Array.isArray(node)) node.forEach(validate);
        else if (node && typeof node === 'object') Object.entries(node).forEach(([key, item]) => {
          assertNoCodeLeak(relative, key);
          validate(item);
        });
      };
      validate(decoded);
    }
  }
  assert.ok(bytes < 15_000_000, 'Kho vượt 15 MB (' + bytes + ' byte).');
  console.log('[PASS] TypeScript, phạm vi Vercel và toàn bộ kho (' + files.length + ' tệp, ' + bytes + ' byte)');
}

function assertKnowledgeCoverage(): void {
  const searchCollections = [getTroubleshooting(), getSystemSettings(), getLifecycles(), getCreationFlows()];
  searchCollections.forEach((collection) => {
    assert.ok(collection.length > 0, 'Kho tra cứu nghiệp vụ chưa có dữ liệu.');
    assert.equal(new Set(collection.map((item) => item.id)).size, collection.length, 'Mã mục trùng lặp.');
  });

  const playbooks = new Set(getPlaybookSections().map((p) => p.playbookTitleVi));
  assert.ok(playbooks.size >= 10, 'Cần ít nhất 10 cẩm nang có nội dung.');
  const qa = getQuestionAnswers();
  assert.ok(qa.length >= 120, 'Cần ít nhất 120 cặp hỏi đáp.');
  assert.equal(new Set(qa.map((p) => p.id)).size, qa.length, 'Có mã câu hỏi trùng lặp.');
  assert.equal(new Set(qa.map((p) => normalizeVi(p.questionVi))).size, qa.length, 'Có câu hỏi trùng lặp.');
  assert.ok(new Set(qa.map((p) => normalizeVi(p.moduleNameVi))).size >= 10, 'Cần đủ 10 nhóm phân hệ.');
  const questionTypes = new Set(qa.map((p) => normalizeVi(p.questionType)));
  for (const category of ['Phân quyền', 'Xử lý lỗi', 'Nguồn tạo', 'Công thức tính', 'Cài đặt', 'Trạng thái', 'Tự động hóa', 'Phân biệt khái niệm']) {
    assert.ok(questionTypes.has(normalizeVi(category)), 'Thiếu thể loại câu hỏi: ' + category);
  }
  assert.ok(qa.every((p) => p.tags.length > 0 && p.questionVi.trim() && p.answerVi.trim()), 'Câu hỏi thiếu nội dung hoặc chủ đề.');
  console.log('[PASS] Đủ kho chuyên biệt, ' + playbooks.size + ' cẩm nang, ' + qa.length + ' cặp hỏi đáp');
}

interface QuestionProbe {
  tool: string;
  args: Record<string, unknown>;
  // Each row requires evidence from every group; within a group labels can vary
  // naturally between versions of the Vietnamese UI.
  required: string[][];
  firstTitleIncludes?: string;
  forbiddenPhrases?: string[];
}

const probes: QuestionProbe[] = [
  { tool: 'ask_business_permission', args: { question: 'ai có quyền sửa công việc của người khác', limit: 5 },
    required: [['Chỉnh sửa (Quản lý công việc)'], ['cấp trên'], ['điều kiện bắt buộc']] },
  { tool: 'ask_business_permission', args: { question: 'ai có quyền tạo đơn hàng', limit: 6 },
    required: [['Thêm mới (Đơn hàng bán)'], ['Thêm mới (Đơn hàng mua)']] },
  { tool: 'ask_business_permission', args: { question: 'ai có quyền duyệt đơn hàng bán', limit: 4 },
    required: [['Duyệt (Đơn hàng bán)'], ['quyền hệ thống']] },
  { tool: 'ask_troubleshooting', args: { query: 'Tại sao không xóa được quỹ?', limit: 5 },
    required: [['nguyên nhân'], ['số dư quỹ đang lớn hơn 0', 'số dư dương', 'số dư lớn hơn 0'], ['cách xử lý']] },
  { tool: 'ask_troubleshooting', args: { query: 'Số lượng sản phẩm tồn kho không đủ để xuất kho', limit: 1 },
    required: [['nguyên nhân'], ['kho xuất'], ['cách xử lý']],
    forbiddenPhrases: ['điều kiện mà hệ thống kiểm tra không đạt'] },
  { tool: 'ask_troubleshooting',
    args: { query: '“Đơn hàng có sản phẩm có số lượng vượt quá số lượng quy định trong hợp đồng” khi duyệt đơn hàng bán', limit: 5 },
    required: [['đơn hàng bán'], ['lượng đặt cộng dồn']],
    forbiddenPhrases: ['hợp đồng mua', 'phiếu xuất kho'] },
  { tool: 'ask_troubleshooting', args: { query: 'Bạn không có quyền truy cập', limit: 5 },
    required: [['thông báo giống nhau'], ['khách hàng'], ['đơn hàng'], ['quỹ']],
    forbiddenPhrases: ['người dùng đã chọn không có quyền truy cập quỹ'] },
  { tool: 'ask_system_setting', args: { query: 'Khóa hạch toán', limit: 5 },
    required: [['tháng, quý hoặc năm', 'tháng, quý, năm'], ['ngày cuối kỳ']] },
  { tool: 'ask_system_setting', args: { query: 'Cài đặt đơn hàng tạo từ hợp đồng', limit: 5 },
    required: [['số lượng'], ['không vượt số lượng trong hợp đồng', 'không vượt quá số lượng', 'không thay đổi số lượng']] },
  { tool: 'ask_lifecycle', args: { query: 'công việc', limit: 1 },
    required: [['chờ xác nhận hoàn thành'], ['đang tiến hành']] },
  { tool: 'ask_lifecycle', args: { query: 'don hang ban', limit: 1 },
    required: [['chờ duyệt'], ['đã duyệt']] },
  { tool: 'ask_creation_sources', args: { query: 'hạch toán', limit: 1 },
    required: [['phiếu thu'], ['phiếu chi'], ['phiếu xuất kho']] },
  { tool: 'ask_creation_sources', args: { query: 'phiếu nhập kho', limit: 1 },
    required: [['đơn hàng mua'], ['phiếu kiểm kho']] },
  { tool: 'ask_business_rules', args: { topic: 'số dư đầu kỳ của quỹ', limit: 6 },
    required: [['số dư đầu kỳ'], ['ngày chốt'], ['bằng 0', 'bằng không', 'không có hiệu lực', 'không nhập số dư']] },
  { tool: 'search_qa', args: { query: 'Tháng đầu làm việc được cộng phép năm khi nào?', limit: 2 },
    required: [['ngày công'], ['hưởng lương'], ['tháng kết thúc', 'kết thúc tháng', 'tháng đã kết thúc']] },
  { tool: 'search_qa', args: { query: 'Có những nguồn tạo hạch toán nào?', limit: 2 },
    required: [['phiếu quỹ', 'phiếu thu'], ['đơn hàng'], ['kết chuyển']] },
  { tool: 'search_qa', args: { query: 'Chiết khấu trước thuế giá trị gia tăng khác sau thuế thế nào?', limit: 1 },
    required: [['cơ sở đã cộng thuế'], ['chiết khấu']] },
  { tool: 'search_qa', args: { query: 'Có quyền xem tất cả khách hàng nhưng không có quyền sửa thì sao?', limit: 1 },
    required: [['quyền xem tất cả không thay thế quyền sửa hồ sơ']] },
  { tool: 'search_qa', args: { query: 'Điểm KPI đóng góp sau trọng số tính như thế nào?', limit: 1 },
    required: [['nhân với trọng số rồi chia 100']] },
  { tool: 'search_logic', args: { query: 'Tại sao không xóa được quỹ còn tiền?', limit: 3 },
    firstTitleIncludes: 'Tại sao không xóa được quỹ còn tiền',
    required: [['hỏi đáp'], ['số dư dương', 'số dư lớn hơn 0', 'số dư quỹ đang lớn hơn 0', 'tổng số dư của quỹ và các quỹ con còn hiệu lực lớn hơn không'], ['quỹ con']] },
  { tool: 'search_automations', args: { query: 'duyệt đơn hàng bán', limit: 8 },
    required: [['duyệt đơn hàng bán'], ['gửi thông báo', 'thông báo'], ['tự động']] },
  { tool: 'get_recent_changes', args: { days: 1, includeFullMarkdown: true },
    required: [['đợt cập nhật nghiệp vụ'], ['thay đổi logic nghiệp vụ chi tiết', 'thay đổi nghiệp vụ chi tiết', 'khởi tạo kho kiến thức']] },
  { tool: 'ask_lifecycle', args: { query: 'quang phổ sao nơtron ngoài dải Ngân Hà' },
    required: [['chưa có mục phù hợp trực tiếp']] },
];

async function run(): Promise<void> {
  assertTypesAndPackaging();
  assertKnowledgeCoverage();
  process.env.MCP_API_KEY = 'smoke-test-secret-token';

  const srv = http.createServer(async (req, res) => {
    const auth = verifyMcpAuth(req);
    if (!auth.authorized) {
      res.writeHead(auth.statusCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ jsonrpc: '2.0', error: { code: -32001, message: auth.message }, id: null }));
      return;
    }

    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    await new Promise<void>((resolve) => req.on('end', resolve));
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as unknown;
    const mcp = createCrmLogicMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined, enableJsonResponse: true,
    });
    res.on('close', () => {
      void transport.close();
      void mcp.close();
    });
    await mcp.connect(transport);
    await transport.handleRequest(req, res, parsed);
  });

  await new Promise<void>((resolve, reject) => {
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', resolve);
  });
  const addr = srv.address();
  assert.ok(addr && typeof addr !== 'string', 'Không thể mở cổng thử nghiệm.');
  const port = addr.port;

  try {
    const unauth = await postMcp(port, { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }, false);
    assert.equal(unauth.status, 401);

    const init = await postMcp(port, {
      jsonrpc: '2.0', id: 2, method: 'initialize',
      params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'smoke-test', version: '3.0.0' } },
    });
    assert.equal(init.status, 200);
    assert.equal(init.body.result?.serverInfo?.name, 'getfly-crm-logic-mcp');

    const listed = await postMcp(port, { jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} });
    const tools = new Set(listed.body.result?.tools?.map((tool) => tool.name));
    for (const name of ['ask_troubleshooting', 'ask_system_setting', 'ask_lifecycle', 'ask_creation_sources', 'search_qa']) {
      assert.ok(tools.has(name), 'Thiếu công cụ: ' + name);
    }
    console.log('[PASS] Xác thực, bắt tay MCP và ' + tools.size + ' công cụ');

    const failed: string[] = [];
    for (const [index, probe] of probes.entries()) {
      const label = probe.tool + ' ' + JSON.stringify(probe.args);
      try {
        const response = await postMcp(port, {
          jsonrpc: '2.0', id: 4 + index, method: 'tools/call', params: { name: probe.tool, arguments: probe.args },
        });
        assert.equal(response.status, 200, label);
        assert.equal(response.body.error, undefined, label);
        assert.ok(response.body.result && response.body.result.isError !== true, label + ': ' + JSON.stringify(response.body));
        const answer = (response.body.result.content ?? []).map((part) => part.text ?? '').join('\n');
        assertNoCodeLeak(label, answer);
        if (probe.firstTitleIncludes) {
          const firstTitle = answer.split('\n').find((line) => /^1\. \*\*/.test(line)) ?? '';
          assert.ok(normalizeVi(firstTitle).includes(normalizeVi(probe.firstTitleIncludes)),
            'Kết quả phù hợp chính xác chưa đứng đầu: ' + firstTitle);
        }
        const normalized = normalizeVi(answer);
        for (const phrase of probe.forbiddenPhrases ?? []) {
          assert.ok(!normalized.includes(normalizeVi(phrase)), 'Lẫn với tình huống khác: ' + phrase);
        }
        for (const group of probe.required) {
          assert.ok(group.some((phrase) => normalized.includes(normalizeVi(phrase))),
            'Thiếu ý nghiệp vụ ' + group.join(' / ') + '\n' + answer.slice(0, 650));
        }
        console.log('[PASS] ' + label);
      } catch (error: unknown) {
        failed.push(label);
        console.error('[FAIL] ' + label, error);
      }
    }
    assert.equal(failed.length, 0, 'Có ' + failed.length + ' câu hỏi không đạt.');
    console.log('\nĐẠT: ' + probes.length + ' câu hỏi và kiểm tra toàn kho, không rò rỉ nội dung kỹ thuật.');
  } finally {
    srv.close();
  }
}

run().catch((error: unknown) => {
  console.error('[FAIL] Nghiệm thu chưa đạt:', error);
  process.exitCode = 1;
});
