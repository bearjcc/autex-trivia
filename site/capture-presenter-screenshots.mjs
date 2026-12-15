#!/usr/bin/env node
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = '/opt/cursor/artifacts';
const BASE = process.env.TRIVIA_TEST_BASE || 'http://localhost:8777/index.html';
const KEY = 'autex-trivia-host-v1';
const FIXED_SEED = 0xcafebabe;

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

const stageKey = Object.keys(DATA.stages).find((k) =>
  DATA.stages[k].questions.some((q) => q.kind === 'pick-one' || q.pickOptions?.length),
);
const qIndex = DATA.stages[stageKey].questions.findIndex(
  (q) => q.kind === 'pick-one' || q.pickOptions?.length,
);

const progress = {
  version: 3,
  slots: [stageKey, ...Array(8).fill(null)],
  pool: [],
  playedStages: {},
  teams: [{ id: 't1', name: 'Auckland' }, { id: 't2', name: 'Wellington' }],
  teamsReady: true,
  revealed: [true, ...Array(8).fill(false)],
  openingRevealDone: true,
  openingNext: 9,
  optionSessionSeed: FIXED_SEED,
  nightStartedAt: Date.now() - 120000,
  session: { slotIndex: 0, stageKey, phase: 'question', qIndex, answerIndex: 0, answerReveal: 0 },
  rounds: [],
  archives: [],
  questionReveals: {},
  teamSetupMode: false,
  pendingRevealSlot: null,
  splashSlot: null,
  splashTitle: null,
  shuffleRoulette: null,
};

const launchOpts = {
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || '/usr/local/bin/google-chrome',
  args: ['--no-sandbox'],
};

async function main() {
  mkdirSync(OUT, { recursive: true });
  const presenterUrl = BASE.replace(/index\.html.*$/, 'presenter.html');
  const browser = await chromium.launch(launchOpts);
  const context = await browser.newContext();
  const audience = await context.newPage({ viewport: { width: 1280, height: 720 } });
  const presenter = await context.newPage({ viewport: { width: 960, height: 720 } });
  await audience.goto(BASE, { waitUntil: 'networkidle' });
  await audience.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload: progress },
  );
  await audience.reload({ waitUntil: 'networkidle' });
  await presenter.goto(presenterUrl, { waitUntil: 'networkidle' });
  await presenter.waitForSelector('.presenter-option', { timeout: 10000 });
  await audience.screenshot({ path: path.join(OUT, 'presenter-audience-mid-question.png') });
  await presenter.screenshot({ path: path.join(OUT, 'presenter-laptop-mid-question.png') });
  await browser.close();
  console.log('screenshots saved to', OUT);
}

main();