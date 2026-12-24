/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Timing-safe Bearer Token / API Key authentication for Vercel MCP endpoints.
 */

import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';

export interface AuthCheckResult {
  authorized: boolean;
  statusCode: number;
  message: string;
}

function timingSafeEquals(a: string, b: string): boolean {
  // Constant-time comparison using fixed-length SHA-256 digests avoids length side-channels.
  const digestA = crypto.createHash('sha256').update(a, 'utf-8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf-8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function extractToken(req: IncomingMessage): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string') {
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (match?.[1]) {
      return match[1].trim();
    }
  }

  const apiKeyHeader = req.headers['x-api-key'];
  if (typeof apiKeyHeader === 'string' && apiKeyHeader.trim().length > 0) {
    return apiKeyHeader.trim();
  }

  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const queryToken = parsed.searchParams.get('token') ?? parsed.searchParams.get('api_key');
      if (queryToken && queryToken.trim().length > 0) {
        return queryToken.trim();
      }
    } catch {
      // Ignore malformed URL
    }
  }

  return null;
}

export function verifyMcpAuth(req: IncomingMessage): AuthCheckResult {
  const expectedKey = process.env.MCP_API_KEY?.trim() ?? '';
  const allowUnauthenticated = (process.env.ALLOW_UNAUTHENTICATED ?? '').toLowerCase() === 'true';
  const isProduction = Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production';

  if (!expectedKey) {
    if (allowUnauthenticated || !isProduction) {
      return { authorized: true, statusCode: 200, message: 'OK (local dev mode)' };
    }
    return {
      authorized: false,
      statusCode: 500,
      message: 'Server misconfigured: MCP_API_KEY environment variable is required in production.',
    };
  }

  const provided = extractToken(req);
  if (!provided) {
    return {
      authorized: false,
      statusCode: 401,
      message: 'Unauthorized: provide Authorization: Bearer <MCP_API_KEY>, x-api-key header, or ?token= query param.',
    };
  }

  if (!timingSafeEquals(provided, expectedKey)) {
    return {
      authorized: false,
      statusCode: 403,
      message: 'Forbidden: invalid MCP API key.',
    };
  }

  return { authorized: true, statusCode: 200, message: 'OK' };
}
