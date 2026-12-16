#!/usr/bin/env node
/**
 * Two-window presenter sync: option order, no answer leak, 1:1 command delivery.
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
  args: ['--no-sandbox'],
  ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH }
    : {}),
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
    slots,
    pool: Object.keys(DATA.stages).filter((k) => k !== stageKey).slice(0, 20),
    playedStages: {},
    teams: [{ id: 't1', name: 'Team A' }],
    teamsReady: true,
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

function boardProgress(slots, extra = {}) {
  return {
    slots,
    pool: Object.keys(DATA.stages).filter((k) => !slots.includes(k)).slice(0, 30),
    playedStages: {},
    teams: [{ id: 't1', name: 'Team A' }],
    teamsReady: true,
    revealed: slots.map((k) => !!k),
    openingRevealDone: true,
    openingNext: 9,
    rounds: [],
    archives: [],
    questionReveals: {},
    optionSessionSeed: FIXED_SEED,
    nightStartedAt: Date.now() - 60000,
    session: null,
    pendingRevealSlot: null,
    splashSlot: null,
    splashTitle: null,
    shuffleRoulette: null,
    ...extra,
  };
}

async function readFingerprint(page) {
  return page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key));
    const sess = s.session;
    if (!sess) {
      return `grid:${JSON.stringify(s.shuffleRoulette || null)}:${s.slots.join('|')}`;
    }
    const qrKey = `${sess.stageKey}:${sess.phase === 'answers' ? sess.answerIndex : sess.qIndex}`;
    const qr = s.questionReveals?.[qrKey];
    const qrPart = qr ? `${qr.revealed.join('')}:${qr.next}:${qr.splash ? 's' : '-'}` : '-';
    return `sess:${sess.phase}:${sess.qIndex}:${sess.answerIndex}:${sess.answerReveal}:${sess.stageKey}:${qrPart}`;
  }, KEY);
}

async function readSessionState(page) {
  return page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key));
    const sess = s.session;
    if (!sess) {
      return {
        hasSession: false,
        shuffleGen: s.shuffleRoulette ? JSON.stringify(s.shuffleRoulette) : '',
        slots: s.slots.slice(),
      };
    }
    return {
      hasSession: true,
      phase: sess.phase,
      qIndex: sess.qIndex,
      answerIndex: sess.answerIndex,
      answerReveal: sess.answerReveal,
      stageKey: sess.stageKey,
    };
  }, KEY);
}

async function expectSingleStep(audience, presenter, runAction, expectFn) {
  const fpBefore = await readFingerprint(audience);
  const before = await readSessionState(audience);
  await runAction();
  await audience.waitForFunction(
    ({ key, fpBefore }) => {
      const s = JSON.parse(localStorage.getItem(key));
      const sess = s.session;
      let fp;
      if (!sess) {
        fp = `grid:${JSON.stringify(s.shuffleRoulette || null)}:${s.slots.join('|')}`;
      } else {
        const qrKey = `${sess.stageKey}:${sess.phase === 'answers' ? sess.answerIndex : sess.qIndex}`;
        const qr = s.questionReveals?.[qrKey];
        const qrPart = qr ? `${qr.revealed.join('')}:${qr.next}:${qr.splash ? 's' : '-'}` : '-';
        fp = `sess:${sess.phase}:${sess.qIndex}:${sess.answerIndex}:${sess.answerReveal}:${sess.stageKey}:${qrPart}`;
      }
      return fp !== fpBefore;
    },
    { key: KEY, fpBefore },
    { timeout: 5000 },
  );
  const after = await readSessionState(audience);
  if (expectFn && !expectFn(before, after)) {
    throw new Error(
      `single-step assert failed\nbefore: ${JSON.stringify(before)}\nafter: ${JSON.stringify(after)}`,
    );
  }
  await presenter.waitForTimeout(120);
}

async function main() {
  const { stageKey, qIndex } = pickPickOneSession();
  const progress = sessionProgress(stageKey, qIndex);
  const presenterUrl = BASE.replace(/index\.html.*$/, 'presenter.html');

  const browser = await chromium.launch(launchOpts);
  const context = await browser.newContext();
  const audience = await context.newPage();
  const presenter = await context.newPage();
  const presenterDataRequests = [];
  presenter.on('request', (req) => {
    if (req.url().includes('/data/')) presenterDataRequests.push(req.url());
  });

  await audience.goto(BASE, { waitUntil: 'networkidle' });
  await audience.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload: progress },
  );
  await audience.reload({ waitUntil: 'networkidle' });

  await presenter.goto(presenterUrl, { waitUntil: 'networkidle' });
  await presenter.waitForSelector('.presenter-option', { timeout: 10000 });
  if (presenterDataRequests.length) {
    throw new Error(`presenter requested category data: ${presenterDataRequests.join(', ')}`);
  }

  const audienceOptions = await audience.$$eval('.pick-option', (els) =>
    els.map((e) => e.textContent.trim()),
  );
  const presenterOptions = await presenter.$$eval('.presenter-option', (els) =>
    els.map((e) => e.textContent.trim()),
  );

  if (JSON.stringify(audienceOptions) !== JSON.stringify(presenterOptions)) {
    throw new Error('option order mismatch between audience and presenter');
  }

  const audienceAnswerLeak = await audience.$('.answer-reveal, .host-notes, .presenter-answer');
  if (audienceAnswerLeak) throw new Error('audience leaked answer or host notes');

  const st0 = await readSessionState(audience);
  if (!st0.hasSession || st0.qIndex !== qIndex) throw new Error('bad initial session');

  for (let n = 0; n < 3; n++) {
    await expectSingleStep(
      audience,
      presenter,
      () => presenter.click('button:has-text("Next")'),
      (b, a) => a.hasSession && b.hasSession && a.qIndex === b.qIndex + 1,
    );
  }

  await expectSingleStep(
    audience,
    presenter,
    () => presenter.click('button:has-text("Back")'),
    (b, a) => a.hasSession && b.hasSession && a.qIndex === b.qIndex - 1,
  );

  const spotStage = 'carolina-places:s1';
  const spotLastQ = DATA.stages[spotStage].questions.length - 1;
  await audience.evaluate(
    ({ key, lastQ, sk }) => {
      const s = JSON.parse(localStorage.getItem(key));
      s.slots[0] = sk;
      s.session = {
        slotIndex: 0,
        stageKey: sk,
        phase: 'question',
        qIndex: lastQ,
        answerIndex: 0,
        answerReveal: 0,
      };
      s.questionReveals = {};
      localStorage.setItem(key, JSON.stringify(s));
    },
    { key: KEY, lastQ: spotLastQ, sk: spotStage },
  );
  await audience.reload({ waitUntil: 'networkidle' });
  await audience.waitForSelector('.team-grid-item', { timeout: 10000 });
  await presenter.goto(presenterUrl, { waitUntil: 'networkidle' });
  await presenter.waitForSelector('.presenter-question', { timeout: 10000 });

  let phase = (await readSessionState(audience)).phase;
  let revealSteps = 0;
  while (phase === 'question' && revealSteps < 12) {
    await expectSingleStep(audience, presenter, () => presenter.click('button:has-text("Next")'));
    phase = (await readSessionState(audience)).phase;
    revealSteps += 1;
  }
  if (phase !== 'answers') {
    throw new Error(`spot-the-fake reveal sequence did not reach answers (got ${phase} after ${revealSteps} steps)`);
  }
  console.log(`spot-the-fake reveal steps: ${revealSteps} (each step counted once)`);

  await expectSingleStep(
    audience,
    presenter,
    () => presenter.click('button:has-text("Next")'),
    (b, a) =>
      a.hasSession &&
      b.phase === 'answers' &&
      a.phase === 'answers' &&
      b.answerReveal === 0 &&
      a.answerReveal === 1,
  );

  await expectSingleStep(
    audience,
    presenter,
    () => presenter.click('button:has-text("Back")'),
    (b, a) =>
      a.hasSession &&
      b.phase === 'answers' &&
      a.phase === 'answers' &&
      b.answerReveal === 1 &&
      a.answerReveal === 0,
  );

  const slots = Object.keys(DATA.stages)
    .filter((k) => k.endsWith(':s1'))
    .slice(0, 9);
  while (slots.length < 9) slots.push(null);
  const board = boardProgress(slots);
  await audience.goto(BASE, { waitUntil: 'networkidle' });
  await audience.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload: board },
  );
  await audience.reload({ waitUntil: 'networkidle' });
  await presenter.goto(presenterUrl, { waitUntil: 'networkidle' });
  await presenter.waitForSelector('.presenter-tile', { timeout: 10000 });

  const tileLabel = DATA.stages[slots[0]]?.tileLabel;
  await expectSingleStep(
    audience,
    presenter,
    () => presenter.locator('.presenter-tile', { hasText: tileLabel }).first().click(),
    (b, a) => !b.hasSession && a.hasSession && a.phase === 'intro',
  );

  await audience.goto(BASE, { waitUntil: 'networkidle' });
  await audience.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload: board },
  );
  await audience.reload({ waitUntil: 'networkidle' });
  await presenter.goto(presenterUrl, { waitUntil: 'networkidle' });
  await presenter.waitForSelector('button:has-text("Shuffle")', { timeout: 10000 });

  await expectSingleStep(
    audience,
    presenter,
    () => presenter.click('button:has-text("Shuffle")'),
    (b, a) => !b.hasSession && !a.hasSession && !!a.shuffleGen && a.shuffleGen !== b.shuffleGen,
  );

  await browser.close();
  console.log('e2e-presenter-sync: OK');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});