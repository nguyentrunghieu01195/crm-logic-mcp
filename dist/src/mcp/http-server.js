/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Production standalone Node.js HTTP server for VPS / Pterodactyl Node.js containers.
 *              Supports MCP Streamable HTTP (/mcp), health check (/health), landing page (/),
 *              zero-downtime knowledge reload (/admin/reload & /admin/sync), and optional periodic git pull.
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { verifyMcpAuth } from './auth.js';
import { loadDotEnv } from './helpers.js';
import { clearKnowledgeCache, getManifest } from './loader.js';
import { createCrmLogicMcpServer } from './server.js';
const execFileAsync = promisify(execFile);
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = fs.existsSync(path.resolve(process.cwd(), 'package.json'))
    ? process.cwd()
    : path.resolve(currentDir, '../..');
loadDotEnv(path.join(projectRoot, '.env'));
const HOST = process.env.HOST ?? '0.0.0.0';
const PORT = Number(process.env.SERVER_PORT ?? process.env.PORT ?? 25700);
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB
const AUTO_GIT_PULL_MINUTES = Number(process.env.AUTO_GIT_PULL_MINUTES ?? 0);
const GIT_BRANCH = process.env.GIT_BRANCH ?? 'main';
let syncInProgress = false;
class PayloadTooLargeError extends Error {
    constructor() {
        super('Request payload exceeds 1 MB limit.');
        this.name = 'PayloadTooLargeError';
    }
}
function getAllowedOrigins() {
    const raw = (process.env.MCP_ALLOWED_ORIGINS ?? '').trim();
    if (!raw || raw === '*')
        return [];
    return raw
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
}
function setSecurityAndCorsHeaders(req, res) {
    const allowlist = getAllowedOrigins();
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
    let corsAllowed = true;
    if (allowlist.length === 0) {
        res.setHeader('Access-Control-Allow-Origin', '*');
    }
    else if (!origin) {
        res.setHeader('Vary', 'Origin');
    }
    else if (allowlist.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
    }
    else {
        res.setHeader('Vary', 'Origin');
        corsAllowed = false;
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key, mcp-session-id, mcp-protocol-version');
    res.setHeader('Access-Control-Expose-Headers', 'mcp-session-id');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    return { corsAllowed };
}
function extractClientIp(req) {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.trim()) {
        return forwarded.split(',')[0].trim();
    }
    return req.socket.remoteAddress ?? 'unknown';
}
function sanitizePublicError(err, fallback) {
    if (!(err instanceof Error))
        return fallback;
    const msg = err.message;
    // Never echo local filesystem paths, credentials, or URLs with embedded tokens.
    if (/(?:\/home\/|\/var\/|\/etc\/|\/app\/|ghp_|github_pat_|https?:\/\/[^@\s]+@)/i.test(msg)) {
        return fallback;
    }
    return msg.slice(0, 240);
}
function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(payload, null, 2));
}
function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let totalBytes = 0;
        req.on('data', (chunk) => {
            totalBytes += chunk.length;
            if (totalBytes > MAX_BODY_BYTES) {
                reject(new PayloadTooLargeError());
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            const raw = Buffer.concat(chunks).toString('utf-8').trim();
            if (!raw) {
                resolve(undefined);
                return;
            }
            try {
                resolve(JSON.parse(raw));
            }
            catch {
                reject(new Error('Invalid JSON request body.'));
            }
        });
        req.on('error', reject);
    });
}
async function runGitPullAndReload() {
    if (syncInProgress) {
        return {
            pulled: false,
            output: 'Another sync is already in progress.',
            lastSyncAt: getManifest()?.lastSyncAt ?? null,
        };
    }
    syncInProgress = true;
    try {
        if (!fs.existsSync(path.join(projectRoot, '.git'))) {
            clearKnowledgeCache();
            return {
                pulled: false,
                output: 'No .git directory found; reloaded knowledge cache from disk.',
                lastSyncAt: getManifest()?.lastSyncAt ?? null,
            };
        }
        const { stdout, stderr } = await execFileAsync('git', ['-C', projectRoot, 'pull', '--ff-only', 'origin', GIT_BRANCH], { timeout: 60_000 });
        clearKnowledgeCache();
        const combined = `${stdout}\n${stderr}`.trim();
        return {
            pulled: true,
            output: combined.includes('Already up to date') ? 'Already up to date.' : 'Knowledge updated.',
            lastSyncAt: getManifest()?.lastSyncAt ?? null,
        };
    }
    finally {
        syncInProgress = false;
    }
}
function serveLandingPage(res) {
    const indexHtmlPath = path.join(projectRoot, 'public/index.html');
    if (fs.existsSync(indexHtmlPath)) {
        const html = fs.readFileSync(indexHtmlPath, 'utf-8');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
        return;
    }
    sendJson(res, 200, {
        service: 'getfly-crm-logic-mcp',
        endpoints: { mcp: '/mcp', health: '/health' },
    });
}
export function createCrmLogicHttpServer() {
    const rateBuckets = new Map();
    const checkRateLimit = (req) => {
        const maxReq = Number(process.env.MCP_RATE_LIMIT_MAX ?? 120);
        if (!Number.isFinite(maxReq) || maxReq <= 0)
            return { allowed: true, retryAfterSec: 0 };
        const windowMs = Math.max(1_000, Number(process.env.MCP_RATE_LIMIT_WINDOW_MS ?? 60_000));
        const now = Date.now();
        const ip = extractClientIp(req);
        const current = rateBuckets.get(ip);
        if (!current || now >= current.resetAt) {
            if (rateBuckets.size >= 4096) {
                for (const [key, bucket] of rateBuckets) {
                    if (now >= bucket.resetAt)
                        rateBuckets.delete(key);
                }
                if (rateBuckets.size >= 4096) {
                    const oldest = rateBuckets.keys().next().value;
                    if (oldest !== undefined)
                        rateBuckets.delete(oldest);
                }
            }
            rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
            return { allowed: true, retryAfterSec: 0 };
        }
        current.count += 1;
        if (current.count > maxReq) {
            return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
        }
        return { allowed: true, retryAfterSec: 0 };
    };
    return http.createServer(async (req, res) => {
        const { corsAllowed } = setSecurityAndCorsHeaders(req, res);
        if (!corsAllowed) {
            sendJson(res, 403, { error: 'Origin not allowed.' });
            return;
        }
        if (req.method === 'OPTIONS') {
            res.writeHead(204);
            res.end();
            return;
        }
        const url = new URL(req.url ?? '/', `http://${req.headers.host ?? `localhost:${PORT}`}`);
        if (url.pathname === '/' && req.method === 'GET') {
            serveLandingPage(res);
            return;
        }
        if (url.pathname === '/health' || url.pathname === '/api/health') {
            const manifest = getManifest();
            const allowlist = getAllowedOrigins();
            const rateMax = Number(process.env.MCP_RATE_LIMIT_MAX ?? 120);
            sendJson(res, 200, {
                ok: manifest !== null,
                service: 'getfly-crm-logic-mcp',
                authConfigured: Boolean(process.env.MCP_API_KEY),
                securityControls: {
                    authConfigured: Boolean(process.env.MCP_API_KEY),
                    corsAllowlistEnabled: allowlist.length > 0,
                    rateLimitPerWindow: Number.isFinite(rateMax) && rateMax > 0 ? rateMax : 0,
                },
                manifest: manifest
                    ? {
                        version: manifest.version,
                        lastSyncAt: manifest.lastSyncAt,
                        provenance: manifest.provenance ?? null,
                        stats: manifest.stats,
                    }
                    : null,
            });
            return;
        }
        const rate = checkRateLimit(req);
        if (!rate.allowed) {
            res.setHeader('Retry-After', String(rate.retryAfterSec));
            sendJson(res, 429, {
                jsonrpc: '2.0',
                error: { code: -32029, message: 'Too many requests. Please retry later.' },
                id: null,
            });
            return;
        }
        if (url.pathname === '/admin/reload' && req.method === 'POST') {
            const auth = verifyMcpAuth(req);
            if (!auth.authorized) {
                sendJson(res, auth.statusCode, { error: auth.message });
                return;
            }
            try {
                clearKnowledgeCache();
            }
            catch {
                sendJson(res, 409, { ok: false, reloaded: false, error: 'Invalid knowledge snapshot' });
                return;
            }
            const manifest = getManifest();
            sendJson(res, 200, {
                ok: true,
                reloaded: true,
                lastSyncAt: manifest?.lastSyncAt ?? null,
                stats: manifest?.stats ?? null,
            });
            return;
        }
        if (url.pathname === '/admin/sync' && req.method === 'POST') {
            const auth = verifyMcpAuth(req);
            if (!auth.authorized) {
                sendJson(res, auth.statusCode, { error: auth.message });
                return;
            }
            try {
                const result = await runGitPullAndReload();
                sendJson(res, 200, { ok: true, ...result });
            }
            catch (err) {
                sendJson(res, 500, { ok: false, error: sanitizePublicError(err, 'Git sync failed.') });
            }
            return;
        }
        if (url.pathname === '/mcp' || url.pathname === '/api/mcp') {
            const auth = verifyMcpAuth(req);
            if (!auth.authorized) {
                sendJson(res, auth.statusCode, {
                    jsonrpc: '2.0',
                    error: { code: -32001, message: auth.message },
                    id: null,
                });
                return;
            }
            if (req.method === 'GET') {
                const accept = typeof req.headers.accept === 'string' ? req.headers.accept : '';
                if (!accept.includes('text/event-stream')) {
                    const manifest = getManifest();
                    sendJson(res, 200, {
                        name: 'getfly-crm-logic-mcp',
                        transport: 'streamable-http (stateless)',
                        status: 'ready',
                        lastSyncAt: manifest?.lastSyncAt ?? null,
                        hint: 'Connect via MCP client using Streamable HTTP POST to /mcp with Authorization: Bearer <MCP_API_KEY>.',
                    });
                    return;
                }
            }
            if (req.method !== 'POST' && req.method !== 'GET' && req.method !== 'DELETE') {
                sendJson(res, 405, {
                    jsonrpc: '2.0',
                    error: { code: -32000, message: `Method ${req.method ?? 'UNKNOWN'} not allowed.` },
                    id: null,
                });
                return;
            }
            let body = undefined;
            if (req.method === 'POST') {
                try {
                    body = await readJsonBody(req);
                }
                catch (err) {
                    if (err instanceof PayloadTooLargeError) {
                        sendJson(res, 413, { jsonrpc: '2.0', error: { code: -32002, message: err.message }, id: null });
                        return;
                    }
                    const msg = 'Bad request body';
                    sendJson(res, 400, { jsonrpc: '2.0', error: { code: -32700, message: msg }, id: null });
                    return;
                }
            }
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
                console.error('[http-server] Internal MCP request failed.');
                if (!res.headersSent) {
                    sendJson(res, 500, {
                        jsonrpc: '2.0',
                        error: { code: -32603, message: 'Internal MCP server error' },
                        id: null,
                    });
                }
            }
            return;
        }
        sendJson(res, 404, { error: 'Not found. Use /mcp or /health.' });
    });
}
if (process.env.MCP_HTTP_NO_AUTOSTART !== 'true') {
    const httpServer = createCrmLogicHttpServer();
    let pullTimer = null;
    if (Number.isFinite(AUTO_GIT_PULL_MINUTES) && AUTO_GIT_PULL_MINUTES >= 5) {
        const intervalMs = AUTO_GIT_PULL_MINUTES * 60 * 1000;
        pullTimer = setInterval(() => {
            void runGitPullAndReload()
                .then((r) => console.log(`[auto-pull] ${r.output}`))
                .catch((err) => console.warn('[auto-pull] Failed:', err));
        }, intervalMs);
        console.log(`[server] Auto git pull enabled every ${AUTO_GIT_PULL_MINUTES} minutes (branch: ${GIT_BRANCH}).`);
    }
    httpServer.listen(PORT, HOST, () => {
        console.log(`[server] Getfly CRM Logic MCP listening on http://${HOST}:${PORT}/mcp`);
        console.log(`[server] Health check: http://${HOST}:${PORT}/health`);
    });
    const shutdown = (signal) => {
        console.log(`[server] Received ${signal}, shutting down cleanly...`);
        if (pullTimer)
            clearInterval(pullTimer);
        httpServer.close(() => {
            process.exit(0);
        });
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
}
