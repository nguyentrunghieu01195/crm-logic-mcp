/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Root entrypoint for Pterodactyl / Node.js VPS hosting (`node index.js`).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const compiledEntry = path.join(rootDir, 'dist/src/mcp/http-server.js');

if (!fs.existsSync(compiledEntry)) {
  console.error('[startup] Missing dist/src/mcp/http-server.js. Run `npm run build` first (or use `npm run start:tsx`).');
  process.exit(1);
}

await import(compiledEntry);
