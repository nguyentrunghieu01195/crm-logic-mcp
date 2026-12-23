/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Small standalone runtime helpers for the MCP server (no parser dependencies).
 */
import fs from 'node:fs';
export function sanitizeSlug(input) {
    return input.replace(/[^a-zA-Z0-9_-]+/g, '__').replace(/^_+|_+$/g, '');
}
export function loadDotEnv(envFilePath) {
    if (!fs.existsSync(envFilePath)) {
        return;
    }
    const content = fs.readFileSync(envFilePath, 'utf-8');
    for (const rawLine of content.split('\n')) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#'))
            continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx <= 0)
            continue;
        const key = line.slice(0, eqIdx).trim();
        let value = line.slice(eqIdx + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        if (process.env[key] === undefined) {
            process.env[key] = value;
        }
    }
}
