/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Local Node.js HTTP server for testing the MCP endpoint before deploying to Vercel.
 */
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { verifyMcpAuth } from './auth.js';
import { getManifest } from './loader.js';
import { createCrmLogicMcpServer } from './server.js';
import { loadDotEnv } from './helpers.js';
const currentDir = path.dirname(fileURLToPath(import.meta.url));
loadDotEnv(path.resolve(currentDir, '../../.env'));
const PORT = Number(process.env.PORT ?? 3777);
function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        req.on('data', (chunk) => chunks.push(chunk));
        req.on('end', () => {
            const raw = Buffer.concat(chunks).toString('utf-8').trim();
            if (!raw) {
                resolve(undefined);
                return;
            }
            try {
                resolve(JSON.parse(raw));
            }
            catch (err) {
                reject(err);
            }
        });
        req.on('error', reject);
    });
}
const httpServer = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key, mcp-session-id, mcp-protocol-version');
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }
    const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
    if (url.pathname === '/health' || url.pathname === '/api/health') {
        const manifest = getManifest();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: manifest !== null, manifest }, null, 2));
        return;
    }
    if (url.pathname === '/mcp' || url.pathname === '/api/mcp') {
        const auth = verifyMcpAuth(req);
        if (!auth.authorized) {
            res.writeHead(auth.statusCode, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: auth.message }));
            return;
        }
        const body = req.method === 'POST' ? await readJsonBody(req) : undefined;
        const server = createCrmLogicMcpServer();
        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined,
            enableJsonResponse: true,
        });
        res.on('close', () => {
            void transport.close();
            void server.close();
        });
        try {
            await server.connect(transport);
            await transport.handleRequest(req, res, body);
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : 'Internal error';
            if (!res.headersSent) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: msg }));
            }
        }
        return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found. Use /mcp or /health.' }));
});
httpServer.listen(PORT, () => {
    console.log(`[dev:mcp] Getfly CRM Logic MCP listening on http://localhost:${PORT}/mcp`);
    console.log(`[dev:mcp] Health check: http://localhost:${PORT}/health`);
});
