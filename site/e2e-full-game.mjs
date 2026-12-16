#!/usr/bin/env node
/**
 * Play through board + one stage per category (question + answer reveal).
 * Run: python3 -m http.server 8777 (repo root), then node site/e2e-full-game.mjs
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
const DATA = compileCategories(
  manifest.files.map((f) =>
    JSON.parse(readFileSync(path.join(REPO, 'data/categories', f), 'utf8')),
  ),
);

const launchOpts = {
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || '/usr/local/bin/google-chrome',
  args: ['--no-sandbox'],
};

function freshProgress() {
  const slots = Object.keys(DATA.stages)
    .filter((k) => k.endsWith(':s1'))
    .slice(0, 9);
  while (slots.length < 9) slots.push(null);
  return {
    slots: slots.slice(0, 9),
    pool: Object.keys(DATA.stages).filter((k) => !slots.includes(k)),
    playedStages: {},
    teams: [{ id: 't1', name: 'Team A' }, { id: 't2', name: 'Team B' }],
    teamsReady: true,
    revealed: Array(9).fill(false),
    openingRevealDone: false,
    openingNext: 0,
    pendingRevealSlot: null,
    splashSlot: null,
    splashTitle: null,
    rounds: [],
    archives: [],
    questionReveals: {},
    shuffleRoulette: null,
    optionSessionSeed: 0x12345678,
    nightStartedAt: Date.now(),
    session: null,
  };
}

async function key(page, k) {
  await page.keyboard.press(k);
  await page.waitForTimeout(80);
}

const browser = await chromium.launch(launchOpts);
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
const consoleErrors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (e) => consoleErrors.push(String(e)));
page.on('requestfailed', (req) => {
  const u = req.url();
  if (!u.includes('favicon')) consoleErrors.push(`request failed: ${u}`);
});

const errors = [];

async function goFresh() {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload: freshProgress() },
  );
  await page.goto(`${BASE}?e2e=${Date.now()}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.TRIVIA_DATA && document.querySelector('.grid'));
}

await goFresh();

// Reveal all tiles
for (let i = 0; i < 12; i++) {
  await key(page, ' ');
  const done = await page.evaluate(() => {
    const tiles = document.querySelectorAll('.tile--filled:not(:disabled)');
    return tiles.length >= 1 && !document.querySelector('.tile--blank:not(.tile--landing)');
  });
  if (done) break;
}

const stageKeys = Object.keys(DATA.stages).sort();
for (const stageKey of stageKeys) {
  const st = DATA.stages[stageKey];
  await page.evaluate(
    ({ key, stageKey, stLabel }) => {
      const slots = Array(9).fill(null);
      slots[0] = stageKey;
      const payload = JSON.parse(localStorage.getItem(key));
      payload.slots = slots;
      payload.pool = [];
      payload.revealed = Array(9).fill(true);
      payload.openingRevealDone = true;
      payload.session = null;
      payload.shuffleRoulette = null;
      localStorage.setItem(key, JSON.stringify(payload));
    },
    { key: KEY, stageKey, stLabel: st.tileLabel },
  );
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.TRIVIA_DATA);

  await page.evaluate(
    ({ key, stageKey }) => {
      const p = JSON.parse(localStorage.getItem(key));
      p.session = {
        slotIndex: 0,
        stageKey,
        phase: 'intro',
        qIndex: 0,
        answerIndex: 0,
        answerReveal: 0,
      };
      localStorage.setItem(key, JSON.stringify(p));
    },
    { key: KEY, stageKey },
  );
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.intro-title', { timeout: 10000 });
  await key(page, ' '); // intro -> q0

  async function advanceToScores(maxPresses) {
    for (let i = 0; i < maxPresses; i++) {
      if (await page.$('.scores-table')) return true;
      await key(page, ' ');
      await page.waitForTimeout(60);
    }
    return false;
  }

  const presses = 6 * st.questions.length * 3 + 12;
  if (!(await advanceToScores(presses))) {
    errors.push(`${stageKey}: expected scores screen after category`);
  } else {
    await key(page, ' ');
    await page.waitForSelector('.grid', { timeout: 8000 });
  }
}

// localStorage survives reload
await goFresh();
await page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem('autex-trivia-host-v1'));
  p.openingRevealDone = true;
  p.revealed = Array(9).fill(true);
  p.session = {
    slotIndex: 0,
    stageKey: Object.keys(window.TRIVIA_DATA.stages)[0],
    phase: 'question',
    qIndex: 2,
    answerIndex: 0,
    answerReveal: 0,
  };
  localStorage.setItem('autex-trivia-host-v1', JSON.stringify(p));
});
await page.reload({ waitUntil: 'networkidle' });
const survived = await page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem('autex-trivia-host-v1'));
  return p.session?.qIndex === 2;
});
if (!survived) errors.push('localStorage session did not survive reload');

// GitHub Pages project sites serve at /autex-trivia/ — repoBase() derives from style.css href.
const baseOk = await page.evaluate(async () => {
  const link = document.querySelector('link[href*="site/style.css"]');
  if (!link) return false;
  const u = new URL(link.href, location.href);
  const base = u.pathname.replace(/site\/style\.css.*/, '');
  const res = await fetch(`${base}data/categories.json`);
  return res.ok;
});
if (!baseOk) errors.push('repoBase + categories.json fetch failed');

await browser.close();

const badConsole = consoleErrors.filter(
  (m) =>
    !/favicon/i.test(m) &&
    !/404.*File not found/i.test(m) &&
    !/404 \(Not Found\)/i.test(m),
);
if (badConsole.length) {
  errors.push('Console errors:\n' + badConsole.slice(0, 20).join('\n'));
}

if (errors.length) {
  console.error('e2e-full-game FAILED:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`e2e-full-game: OK (${stageKeys.length} stages)`);