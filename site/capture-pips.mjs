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
    version: 3,
    slots: legit.slots,
    pool: legit.pool,
    playedStages: legit.playedStages,
    teams,
    teamsReady: true,
    teamSetupMode: false,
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
    session: null,
    ...overrides,
  };
}

async function seedAndShot(page, name, payload, waitSel) {
  await page.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload },
  );
  await page.goto(`${BASE}?shot=${name}&t=${Date.now()}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.TRIVIA_DATA);
  if (waitSel) await page.waitForSelector(waitSel, { timeout: 15000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${STORE}/pips_${name}_1280x720.png`, scale: 'css' });
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
await page.goto(BASE, { waitUntil: 'networkidle' });

await seedAndShot(page, 'grid', baseProgress(), '.tile--filled .difficulty-pip');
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
await seedAndShot(
  page,
  'question',
  baseProgress({
    session: {
      slotIndex: 7,
      stageKey: 'carolinaese:s3',
      phase: 'question',
      qIndex: 0,
      answerIndex: 0,
    },
  }),
  '.stage-header .difficulty-pip',
);
await browser.close();
console.log('wrote pips_* to', STORE);