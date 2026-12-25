/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Vercel Serverless Function exposing Getfly CRM v6 Logic MCP Server
 *              over Streamable HTTP (stateless mode) with Bearer Token / API Key auth.
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { verifyMcpAuth } from '../src/mcp/auth.js';
import { getManifest } from '../src/mcp/loader.js';
import { createCrmLogicMcpServer } from '../src/mcp/server.js';

function applyCorsHeaders(req: VercelRequest, res: VercelResponse): boolean {
  const origins=(process.env.MCP_ALLOWED_ORIGINS??'').split(',').map(x=>x.trim()).filter(Boolean);
  const origin=req.headers.origin;
  if(origins.length && !origins.includes('*')){
    res.setHeader('Vary','Origin');
    if(origin && !origins.includes(origin)){res.status(403).json({error:'Origin not allowed.'});return false;}
    if(origin)res.setHeader('Access-Control-Allow-Origin',origin);
  }else res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, x-api-key, mcp-session-id, mcp-protocol-version',
  );
  res.setHeader('Access-Control-Expose-Headers', 'mcp-session-id');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  return true;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if(!applyCorsHeaders(req,res))return;

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const auth = verifyMcpAuth(req);
  if (!auth.authorized) {
    res.status(auth.statusCode).json({
      jsonrpc: '2.0',
      error: {
        code: -32001,
        message: auth.message,
      },
      id: null,
    });
    return;
  }

  if (req.method === 'GET') {
    const accept = typeof req.headers.accept === 'string' ? req.headers.accept : '';
    if (!accept.includes('text/event-stream')) {
      const manifest = getManifest();
      res.status(200).json({
        name: 'getfly-crm-logic-mcp',
        transport: 'streamable-http (stateless)',
        status: 'ready',
        lastSyncAt: manifest?.lastSyncAt ?? null,
        beCommit: manifest?.be.shortSha ?? null,
        feCommit: manifest?.fe.shortSha ?? null,
        hint: 'Connect via an MCP client using Streamable HTTP POST to /mcp with Authorization: Bearer <MCP_API_KEY>.',
      });
      return;
    }
  }

  if (req.method !== 'POST' && req.method !== 'GET' && req.method !== 'DELETE') {
    res.status(405).json({
      jsonrpc: '2.0',
      error: {
        code: -32000,
        message: `Method ${req.method ?? 'UNKNOWN'} not allowed.`,
      },
      id: null,
    });
    return;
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
    await transport.handleRequest(req, res, req.body);
  } catch (err: unknown) {
    const message = 'Internal MCP server error';
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: {
          code: -32603,
          message,
        },
        id: null,
      });
    }
  }
}
