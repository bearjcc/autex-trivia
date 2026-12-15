#!/usr/bin/env node
/**
 * Two-window presenter sync: option order match, no answer leak, commands both ways.
 */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.TRIVIA_TEST_BASE || 'http://localhost:8777/index.html';
const KEY = 'autex-trivia-host-v1';
const FIXED_SEED = 0xdecafbad;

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

function pickPickOneSession() {
  for (const stageKey of Object.keys(DATA.stages)) {
    const st = DATA.stages[stageKey];
    const qi = st.questions.findIndex(
      (q, i) =>
        (q.kind === 'pick-one' || q.pickOptions?.length) && i < st.questions.length - 1,
    );
    if (qi >= 0) return { stageKey, qIndex: qi };
  }
  throw new Error('no pick-one question found');
}

function sessionProgress(stageKey, qIndex) {
  const slots = Array(9).fill(null);
  slots[0] = stageKey;
  return {
    version: 3,
    slots,
    pool: Object.keys(DATA.stages).filter((k) => k !== stageKey).slice(0, 20),
    playedStages: {},
    teams: [{ id: 't1', name: 'Team A' }],
    teamsReady: true,
    teamSetupMode: false,
    revealed: [true, ...Array(8).fill(false)],
    openingRevealDone: true,
    openingNext: 9,
    rounds: [],
    archives: [],
    questionReveals: {},
    optionSessionSeed: FIXED_SEED,
    nightStartedAt: Date.now() - 60000,
    session: {
      slotIndex: 0,
      stageKey,
      phase: 'question',
      qIndex,
      answerIndex: 0,
      answerReveal: 0,
    },
    pendingRevealSlot: null,
    splashSlot: null,
    splashTitle: null,
    shuffleRoulette: null,
  };
}

async function main() {
  const { stageKey, qIndex } = pickPickOneSession();
  const progress = sessionProgress(stageKey, qIndex);
  const presenterUrl = BASE.replace(/index\.html.*$/, 'presenter.html');

  const browser = await chromium.launch(launchOpts);
  const context = await browser.newContext();
  const audience = await context.newPage();
  const presenter = await context.newPage();

  await audience.goto(BASE, { waitUntil: 'networkidle' });
  await audience.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload: progress },
  );
  await audience.reload({ waitUntil: 'networkidle' });

  await presenter.goto(presenterUrl, { waitUntil: 'networkidle' });
  await presenter.waitForSelector('.presenter-option', { timeout: 10000 });

  const audienceOptions = await audience.$$eval('.pick-option', (els) =>
    els.map((e) => e.textContent.trim()),
  );
  const presenterOptions = await presenter.$$eval('.presenter-option', (els) =>
    els.map((e) => e.textContent.trim()),
  );

  if (audienceOptions.length < 2) {
    throw new Error('audience pick-one options not visible');
  }
  if (presenterOptions.length < 2) {
    throw new Error('presenter options not visible');
  }
  if (JSON.stringify(audienceOptions) !== JSON.stringify(presenterOptions)) {
    throw new Error(
      `option order mismatch\naudience: ${JSON.stringify(audienceOptions)}\npresenter: ${JSON.stringify(presenterOptions)}`,
    );
  }

  const audienceAnswerLeak = await audience.$('.answer-reveal, .host-notes, .presenter-answer');
  if (audienceAnswerLeak) {
    throw new Error('audience page leaked answer or host notes selectors');
  }
  const audienceText = await audience.textContent('#app');
  if (/Answer:/i.test(audienceText) || /host-only/i.test(audienceText)) {
    throw new Error('audience page text contains answer leak');
  }

  const beforeQ = await audience.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('autex-trivia-host-v1'));
    return s.session.qIndex;
  });

  await presenter.click('button:has-text("Next")');
  await audience.waitForTimeout(400);
  const afterPresenterCmd = await audience.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('autex-trivia-host-v1'));
    return s.session.qIndex;
  });
  if (afterPresenterCmd === beforeQ) {
    throw new Error('presenter Next did not advance audience');
  }

  const optsBefore = await presenter.$$eval('.presenter-option', (els) =>
    els.map((e) => e.textContent.trim()),
  );
  await audience.bringToFront();
  await audience.keyboard.press('ArrowRight');
  await audience.waitForFunction(
    (prev) => {
      const s = JSON.parse(localStorage.getItem('autex-trivia-host-v1'));
      return s.session.qIndex > prev;
    },
    afterPresenterCmd,
    { timeout: 5000 },
  );
  await presenter.waitForFunction(
    (before) => {
      const els = [...document.querySelectorAll('.presenter-option')];
      const now = els.map((e) => e.textContent.trim()).join('|');
      return now.length > 0 && now !== before;
    },
    optsBefore.join('|'),
    { timeout: 5000 },
  );

  const presenterHint = await presenter.textContent('.presenter-next');
  if (!presenterHint || presenterHint.length < 4) {
    throw new Error('presenter missing next hint after sync');
  }

  await browser.close();
  console.log('e2e-presenter-sync: OK');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});