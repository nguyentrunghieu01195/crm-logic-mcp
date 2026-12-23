/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Health and sync metadata endpoint for monitoring Vercel deployments.
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getManifest } from '../src/mcp/loader.js';

export default function handler(_req: VercelRequest, res: VercelResponse): void {
  const manifest = getManifest();
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: manifest !== null,
    service: 'getfly-crm-logic-mcp',
    authConfigured: Boolean(process.env.MCP_API_KEY),
    manifest: manifest
      ? {
          version: manifest.version,
          lastSyncAt: manifest.lastSyncAt,
          be: {
            branch: manifest.be.branch,
            shortSha: manifest.be.shortSha,
            commitDate: manifest.be.commitDate,
          },
          fe: {
            branch: manifest.fe.branch,
            shortSha: manifest.fe.shortSha,
            commitDate: manifest.fe.commitDate,
          },
          stats: manifest.stats,
        }
      : null,
  });
}
