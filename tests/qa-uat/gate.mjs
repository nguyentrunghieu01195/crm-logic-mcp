import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sizes } from './comparison.mjs';
import { gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { checkPanel, checkControls } from './check-panel.mjs';
const baseline = JSON.parse(gunzipSync(readFileSync('reports/qa-uat-round-nine.json.gz')));
const temp = mkdtempSync(join(tmpdir(), 'crm-qa-uat-'));
try {
  for (const [panel, total] of Object.entries(sizes)) {
    const file = join(temp, panel + '.json');
    execFileSync(process.execPath, ['tests/qa-uat/measure.mjs', file, panel], { stdio: 'inherit' });
    const { panelHash, rows } = JSON.parse(readFileSync(file));
    const reference = baseline[panel].after;
    checkPanel(panel, { panelHash, rows }, reference, total);
    if (baseline[panel].controls) {
      const controls = join(temp, panel + '-controls.json');
      execFileSync(process.execPath, ['tests/qa-uat/group-controls.mjs', controls, panel], {
        stdio: 'inherit',
      });
      checkControls(JSON.parse(readFileSync(controls)), baseline[panel].controls.after);
    }
    console.log('Verified ' + rows.length + ' requests against the saved criteria.');
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
