import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const KEY = 'autex-trivia-host-v1';
const BASE = 'http://127.0.0.1:8777/index.html';
const STORE = '/cursor/stores/self';

const legit = JSON.parse(
  readFileSync(new URL('../tools/pips-screenshot-seed.json', import.meta.url), 'utf8'),
);

const teams = [
  { id: 't1', name: 'Autex' },
  { id: 't2', name: 'Wolves' },
];

function baseProgress(overrides = {}) {
  return {
    slots: legit.slots,
    pool: legit.pool,
    playedStages: legit.playedStages,
    teams,
    teamsReady: true,
    rounds: [],
    archives: [],
    questionReveals: {},
    revealed: Array(9).fill(true),
    openingRevealDone: true,
    openingNext: 9,
    pendingRevealSlot: null,
    splashSlot: null,
    splashTitle: null,
    shuffleRoulette: null,
    optionSessionSeed: 0xcafebabe,
    nightStartedAt: Date.now() - 5 * 60000,
    session: null,
    ...overrides,
  };
}

async function assertBoardLayout(page) {
  const fail = await page.evaluate(() => {
    const problems = [];
    if (document.documentElement.scrollWidth > window.innerWidth + 1) {
      problems.push(
        `horizontal overflow: scrollWidth=${document.documentElement.scrollWidth} innerWidth=${window.innerWidth}`,
      );
    }
    document.querySelectorAll('.tile-label').forEach((label) => {
      const slot = label.parentElement;
      const name = label.textContent?.slice(0, 40) || '?';
      if (label.scrollWidth > slot.clientWidth + 1) {
        problems.push(`${name}: scrollWidth ${label.scrollWidth} > slot ${slot.clientWidth}`);
      }
      if (label.scrollHeight > slot.clientHeight + 1) {
        problems.push(`${name}: scrollHeight ${label.scrollHeight} > slot ${slot.clientHeight}`);
      }
    });
    return problems;
  });
  if (fail.length) {
    throw new Error(`layout check failed:\n${fail.join('\n')}`);
  }
}

async function seedAndShot(page, name, payload, waitSel) {
  await page.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload },
  );
  await page.goto(`${BASE}?shot=${name}&t=${Date.now()}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.TRIVIA_DATA);
  if (waitSel) await page.waitForSelector(waitSel, { timeout: 15000 });
  await page.waitForFunction(
    () => Boolean(document.querySelector('.grid--9')?.dataset?.tileLabelFontPx),
    undefined,
    { timeout: 15000 },
  );
  await page.waitForTimeout(150);
  await assertBoardLayout(page);
  await page.screenshot({ path: `${STORE}/pips_${name}_1280x720.png`, scale: 'css' });
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
await page.goto(BASE, { waitUntil: 'networkidle' });

await seedAndShot(page, 'grid', baseProgress(), '.tile-label-slot');
const schedule = [0, 1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4, 5, 7];
await seedAndShot(
  page,
  'roulette',
  baseProgress({
    shuffleRoulette: {
      phase: 'roulette',
      targetSlot: 7,
      targetStageKey: 'carolinaese:s3',
      schedule,
      step: 12,
      highlight: schedule[11],
    },
  }),
  '.tile--roulette',
);

const fontPx = await page.evaluate(
  () => document.querySelector('.grid--9')?.dataset?.tileLabelFontPx,
);
console.log('tile label font px:', fontPx);
await browser.close();
console.log('wrote pips_* to', STORE);