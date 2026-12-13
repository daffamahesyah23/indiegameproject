import { createRequire } from 'node:module'; const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
import fs from 'node:fs';
const jobs = JSON.parse(process.argv[2]);   // [{ out, look }]
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const page = await browser.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto('http://localhost:8765/wardrobe/?v=' + Date.now()); await page.waitForFunction(() => window.__bakeAtlas, null, { timeout: 30000 }); await page.waitForTimeout(1500);
for (const j of jobs) {
  const url = await page.evaluate((L) => window.__bakeAtlas(L), j.look);
  fs.writeFileSync(j.out, Buffer.from(url.split(',')[1], 'base64')); console.log('baked', j.out);
}
console.log(errs.length ? errs : 'no errors'); await browser.close();
