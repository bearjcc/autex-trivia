import { chromium } from 'playwright';
import { launchOptions, loadCompiledBank, makeProgress, makeSession, seedPage } from './test-helpers.mjs';

const { DATA } = loadCompiledBank();
const browser = await chromium.launch(launchOptions());
const viewports = [{ width: 1440, height: 900 }];
const shot = new Set([1, 2, 5]);
const out = [];
for (const viewport of viewports) {
  const page = await browser.newPage({ viewport });
  for (let qIndex = 0; qIndex < 6; qIndex++) {
    const session = makeSession('music:lyrics', { phase: 'question', qIndex });
    await seedPage(page, makeProgress(DATA, { session }));
    await page.waitForSelector('.question-text');
    const metrics = await page.evaluate(() => {
      const el = document.querySelector('.question-text');
      const body = document.querySelector('.question-body');
      const app = document.getElementById('app');
      const er = el.getBoundingClientRect();
      const br = body.getBoundingClientRect();
      const ar = app.getBoundingClientRect();
      return {
        text: el.textContent,
        font: getComputedStyle(el).fontSize,
        textBottom: Math.round(er.bottom),
        bodyBottom: Math.round(br.bottom),
        appBottom: Math.round(ar.bottom),
        clipped: er.bottom > br.bottom + 1 || er.right > ar.right + 1,
      };
    });
    if (shot.has(qIndex)) {
      await page.screenshot({ path: `site/_lyric-${qIndex}.png` });
    }
    out.push({ viewport: `${viewport.width}x${viewport.height}`, qIndex, ...metrics });
  }
  await page.close();
}
console.log(JSON.stringify(out, null, 2));
await browser.close();
