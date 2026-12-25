import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const svg = fs.readFileSync(root + 'favicon.svg', 'utf8');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const p = await b.newPage();
for (const [name, size, pad] of [['icon-180', 180, 0], ['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-maskable-512', 512, 64]]) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent('<body style="margin:0;background:#f3eee6"><div style="padding:' + pad + 'px">' + svg.replace('rx="7"', 'rx="0"').replace('<svg ', '<svg style="display:block" width="' + (size - 2 * pad) + '" height="' + (size - 2 * pad) + '" ') + '</div>');
  await p.screenshot({ path: root + 'icons/' + name + '.png' });
}
await b.close();
