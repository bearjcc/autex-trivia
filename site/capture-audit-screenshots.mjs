#!/usr/bin/env node
/**
 * Projector and presenter screenshots at 1920x1080 and 1280x720.
 * Run from repo root with a static server on :8777:
 *   node site/capture-audit-screenshots.mjs [outDir]
 */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2] || '/opt/cursor/artifacts';
mkdirSync(OUT, { recursive: true });
const BASE = process.env.TRIVIA_TEST_BASE || 'http://localhost:8777/index.html';
const PRESENTER = BASE.replace(/index\.html.*$/, 'presenter.html');
const KEY = 'autex-trivia-host-v1';
const SEED = 0xcafebabe;

const legit = JSON.parse(
  readFileSync(new URL('../tools/pips-screenshot-seed.json', import.meta.url), 'utf8'),
);

const teams = [
  { id: 't1', name: 'Kowhai' },
  { id: 't2', name: 'Pohutukawa' },
  { id: 't3', name: 'The Weavers' },
  { id: 't4', name: 'Factory Floor' },
  { id: 't5', name: 'Pixel Pushers' },
];

const rounds = [
  { id: 'r1', stageKey: 'carolinaese:s1', tileLabel: 'Got to Be NC', scores: { t1: 5, t2: 4, t3: 6, t4: 3, t5: 4 } },
  { id: 'r2', stageKey: 'music:s1', tileLabel: 'Music', scores: { t1: 4, t2: 6, t3: 3, t4: 5, t5: 2 } },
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
    rounds,
    archives: [],
    questionReveals: {},
    revealed: Array(9).fill(true),
    openingRevealDone: true,
    openingNext: 9,
    pendingRevealSlot: null,
    splashSlot: null,
    splashTitle: null,
    shuffleRoulette: null,
    optionSessionSeed: SEED,
    nightStartedAt: Date.now() - 23 * 60000,
    session: null,
    ...overrides,
  };
}

function session(stageKey, phase, qIndex, answerReveal = 0, extra = {}) {
  const slot = legit.slots.indexOf(stageKey);
  return {
    slotIndex: slot >= 0 ? slot : 0,
    stageKey,
    phase,
    qIndex,
    answerIndex: qIndex,
    answerReveal,
    ...extra,
  };
}

const shots = [
  { name: 'board', wait: '.tile-label', payload: baseProgress() },
  {
    name: 'intro',
    wait: '.intro-title',
    payload: baseProgress({ session: session('carolinaese:s3', 'intro', 0) }),
  },
  {
    name: 'pickone-logos-mid-reveal',
    wait: '.team-grid',
    payload: baseProgress({
      session: session('carolina-places:s1', 'question', 5),
      questionReveals: {
        'carolina-places:s1:5': { revealed: [true, true, false, false], next: 2, splash: null },
      },
    }),
  },
  {
    name: 'spot-the-fake',
    wait: '.pick-grid[data-pick-option-font-px]',
    payload: baseProgress({ session: session('carolinaese:s3', 'question', 3) }),
  },
  {
    name: 'answer-reveal-pickone',
    wait: '.pick-grid[data-pick-option-font-px]',
    payload: baseProgress({ session: session('carolinaese:s3', 'answers', 3, 1) }),
  },
  {
    name: 'answer-reveal-image',
    wait: '.hero-img',
    payload: baseProgress({ session: session('countries:s1', 'answers', 0, 1) }),
  },
  {
    name: 'scores',
    wait: '.scores-board',
    payload: baseProgress({
      session: session('carolinaese:s3', 'scores', 0, 0, {
        draftScores: { t1: 4, t2: 3, t3: 5, t4: 6, t5: 2 },
      }),
    }),
  },
];

const viewports = [
  { w: 1920, h: 1080 },
  { w: 1280, h: 720 },
];

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || '/usr/local/bin/google-chrome',
  args: ['--no-sandbox'],
});

async function seed(page, payload) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload },
  );
  await page.goto(`${BASE}?t=${Date.now()}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.TRIVIA_DATA);
}

for (const vp of viewports) {
  const size = `${vp.w}x${vp.h}`;
  for (const s of shots) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const page = await ctx.newPage();
    await seed(page, s.payload);
    await page.waitForSelector(s.wait, { timeout: 15000 });
    await page.waitForTimeout(700);
    const file = path.join(OUT, `${s.name}-${size}.png`);
    await page.screenshot({ path: file });
    console.log('wrote', file);
    await ctx.close();
  }

  const presenterShots = [
    {
      name: 'presenter-mid-question',
      wait: '.presenter-option',
      payload: baseProgress({ session: session('carolinaese:s3', 'question', 3) }),
    },
    { name: 'presenter-board', wait: '.presenter-tile', payload: baseProgress() },
  ];
  for (const s of presenterShots) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const audience = await ctx.newPage();
    await seed(audience, s.payload);
    const presenter = await ctx.newPage();
    await presenter.goto(PRESENTER, { waitUntil: 'networkidle' });
    await presenter.waitForSelector(s.wait, { timeout: 10000 });
    await presenter.waitForTimeout(300);
    const file = path.join(OUT, `${s.name}-${size}.png`);
    await presenter.screenshot({ path: file });
    console.log('wrote', file);
    await ctx.close();
  }
}

await browser.close();
