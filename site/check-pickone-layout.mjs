#!/usr/bin/env node
/**
 * Every multiple-choice question must fit without option wrapping.
 * Run from repo root: node site/check-pickone-layout.mjs
 * Requires: static host on :8777, Playwright chromium.
 */
import { chromium } from 'playwright';
import {
  launchOptions,
  loadCompiledBank,
  makeProgress,
  makeSession,
  seedPage,
} from './test-helpers.mjs';

const { DATA } = loadCompiledBank();

const cases = [];
for (const { key, questions } of Object.values(DATA.stages)) {
  questions.forEach(({ options }, qIndex) => {
    if (!options?.length) return;
    cases.push({
      payload: makeProgress(DATA, { session: makeSession(key, { qIndex }) }),
      textGrid: !options.every((option) => option.image),
      count: options.length,
      label: `${key} q${qIndex + 1}`,
    });
  });
}
if (!cases.some((c) => c.textGrid) || !cases.some((c) => !c.textGrid)) {
  throw new Error('Expected both text and image choices in the bank');
}

const viewports = [
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1920x1080', width: 1920, height: 1080 },
];

const browser = await chromium.launch(launchOptions());
const errors = [];

for (const vp of viewports) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await context.newPage();

  for (const c of cases) {
    await seedPage(page, c.payload);
    await page.waitForSelector(c.textGrid ? '.pick-grid[data-pick-option-font-px]' : '.team-grid', {
      timeout: 15000,
    });
    await page.evaluate(() => document.fonts.ready);

    const fail = await page.evaluate(({ textGrid, count }) => {
      const problems = [];
      const app = document.getElementById('app');
      if (app.getBoundingClientRect().height > window.innerHeight + 1) {
        problems.push('app taller than viewport');
      }
      if (document.documentElement.scrollWidth > window.innerWidth + 1) {
        problems.push('horizontal scroll');
      }
      const labels = document.querySelectorAll(textGrid ? '.pick-option' : '.pick-label');
      if (labels.length !== count) problems.push(`expected ${count} options, saw ${labels.length}`);
      if (textGrid) {
        const region = document.querySelector('.question-options-region');
        const grid = document.querySelector('.pick-grid');
        if (grid.getBoundingClientRect().width > region.clientWidth + 1) {
          problems.push('grid wider than region');
        }
        labels.forEach((el) => {
          const t = el.textContent?.slice(0, 48) || '?';
          if (getComputedStyle(el).whiteSpace !== 'nowrap') problems.push(`not nowrap: ${t}`);
          if (el.getClientRects().length > 1) problems.push(`wrap: ${t}`);
        });
      }
      return problems;
    }, { textGrid: c.textGrid, count: c.count });

    if (fail.length) {
      errors.push(`${vp.name} ${c.label}:\n  ${fail.join('\n  ')}`);
    }
  }
  await context.close();
}

await browser.close();

if (errors.length) {
  console.error('check-pickone-layout FAILED:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`check-pickone-layout: OK (${cases.length} questions x ${viewports.length} viewports)`);
