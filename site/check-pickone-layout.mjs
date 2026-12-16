#!/usr/bin/env node
/**
 * Every pick-one / spot-the-fake question must fit without option wrapping.
 * Run from repo root: node site/check-pickone-layout.mjs
 * Requires: static host on :8777, Playwright chromium.
 */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.TRIVIA_TEST_BASE || 'http://localhost:8777/index.html';
const KEY = 'autex-trivia-host-v1';

const sandbox = { globalThis: {} };
sandbox.globalThis.window = sandbox.globalThis;
vm.runInNewContext(readFileSync(path.join(REPO, 'site/compile-data.js'), 'utf8'), sandbox);
const { compileCategories } = sandbox.globalThis.TriviaCompile;

const manifest = JSON.parse(readFileSync(path.join(REPO, 'data/categories.json'), 'utf8'));
const categories = manifest.files.map((f) =>
  JSON.parse(readFileSync(path.join(REPO, 'data/categories', f), 'utf8')),
);
const DATA = compileCategories(categories);

function isMultiImageQuestion(q) {
  return (
    q?.spotImages?.length >= 2 &&
    q.spotOptions?.length >= 2 &&
    q.spotImages.every((src) => src && src.length > 0)
  );
}

function isChoiceQuestion(q) {
  if (q.kind !== 'pick-one' && q.kind !== 'spot-the-fake') return false;
  return (q.spotOptions?.length || 0) >= 2;
}

function collectCases() {
  const cases = [];
  Object.entries(DATA.stages).forEach(([stageKey, st]) => {
    st.questions.forEach((q, qi) => {
      if (!isChoiceQuestion(q)) return;
      cases.push({
        stageKey,
        qi,
        textGrid: !isMultiImageQuestion(q),
        label: `${stageKey} q${qi + 1}`,
      });
    });
  });
  return cases;
}

function progressPayload(stageKey, qIndex) {
  const slots = Array(9).fill(null);
  slots[0] = stageKey;
  return {
    slots,
    pool: [],
    playedStages: {},
    teams: [{ id: 't1', name: 'Autex' }],
    teamsReady: true,
    revealed: Array(9).fill(true),
    openingRevealDone: true,
    openingNext: 9,
    pendingRevealSlot: null,
    splashSlot: null,
    splashTitle: null,
    rounds: [],
    archives: [],
    questionReveals: {},
    shuffleRoulette: null,
    optionSessionSeed: 0x12345678,
    nightStartedAt: Date.now(),
    session: {
      slotIndex: 0,
      stageKey,
      phase: 'question',
      qIndex,
      answerIndex: qIndex,
      answerReveal: 0,
    },
  };
}

const cases = collectCases();
const viewports = [
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1920x1080', width: 1920, height: 1080 },
];

const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL,
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || '/usr/local/bin/google-chrome',
  args: ['--no-sandbox'],
});
const errors = [];

for (const vp of viewports) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });

  for (const c of cases) {
    await page.evaluate(
      ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
      { key: KEY, payload: progressPayload(c.stageKey, c.qi) },
    );
    await page.goto(`${BASE}?check=${encodeURIComponent(c.label)}&vp=${vp.name}&t=${Date.now()}`, {
      waitUntil: 'networkidle',
    });
    await page.waitForFunction(() => window.TRIVIA_DATA);

    if (c.textGrid) {
      await page.waitForSelector('.pick-grid', { timeout: 15000 });
      await page.waitForFunction(
        () => document.querySelector('.pick-grid')?.dataset?.pickOptionFontPx,
        null,
        { timeout: 15000 },
      );
    } else {
      await page.waitForSelector('.team-grid', { timeout: 15000 });
    }
    await page.waitForTimeout(120);

    const fail = await page.evaluate(({ textGrid }) => {
      const problems = [];
      const app = document.getElementById('app');
      if (app.getBoundingClientRect().height > window.innerHeight + 1) {
        problems.push('app taller than viewport');
      }
      if (document.documentElement.scrollWidth > window.innerWidth + 1) {
        problems.push('horizontal scroll');
      }
      const textWraps = (el) => el.getClientRects().length > 1;
      if (textGrid) {
        const region = document.querySelector('.question-options-region');
        const grid = document.querySelector('.pick-grid');
        if (grid.getBoundingClientRect().width > region.clientWidth + 1) {
          problems.push('grid wider than region');
        }
        document.querySelectorAll('.pick-option').forEach((el) => {
          const t = el.textContent?.slice(0, 48) || '?';
          if (getComputedStyle(el).whiteSpace !== 'nowrap') problems.push(`not nowrap: ${t}`);
          if (textWraps(el)) problems.push(`wrap: ${t}`);
        });
      }
      return problems;
    }, { textGrid: c.textGrid });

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
console.log(`check-pickone-layout: OK (${cases.length} questions × ${viewports.length} viewports)`);