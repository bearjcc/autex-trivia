/**
 * Shared test setup: compiled question bank, Playwright launch options, and current-format progress fixtures.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const STORAGE_KEY = 'autex-trivia-host-v2';
export const DEFAULT_BASE = process.env.TRIVIA_TEST_BASE || 'http://localhost:8777/index.html';

export function launchOptions() {
  return {
    args: ['--no-sandbox'],
    ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}),
    ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH }
      : {}),
  };
}

export function loadCompiledBank(repoDir = REPO) {
  const sandbox = { globalThis: {} };
  sandbox.globalThis.window = sandbox.globalThis;
  vm.runInNewContext(readFileSync(path.join(repoDir, 'site/compile-data.js'), 'utf8'), sandbox);
  const { compileCategories } = sandbox.globalThis.TriviaCompile;
  const manifest = JSON.parse(readFileSync(path.join(repoDir, 'data/categories.json'), 'utf8'));
  const categories = manifest.files.map((f) =>
    JSON.parse(readFileSync(path.join(repoDir, 'data/categories', f), 'utf8')),
  );
  return { manifest, categories, DATA: compileCategories(categories) };
}

export function loadShuffleDeal() {
  // Keep fixture deals reproducible without changing the host's random source.
  let seed = 0xcafebabe;
  const math = Object.create(Math);
  math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const sandbox = { Math: math };
  vm.runInNewContext(readFileSync(new URL('./shuffle-deal.js', import.meta.url), 'utf8'), sandbox);
  return sandbox.ShuffleDeal;
}

export async function seedPage(page, payload) {
  if (page.url() === 'about:blank') await page.goto(DEFAULT_BASE, { waitUntil: 'networkidle' });
  await page.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: STORAGE_KEY, payload },
  );
  await page.reload();
  await page.waitForFunction(() => window.TRIVIA_DATA);
}

export async function readProgress(page) {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
}

export async function checkHiddenAnswer(page, question) {
  const labels = await page.locator('.pick-option, .pick-label').allTextContents();
  const texts = labels.map((label, index) => {
    assert.ok(label.startsWith(`${String.fromCharCode(65 + index)}. `), label);
    return label.slice(3);
  });
  assert.deepEqual([...texts].sort(), Array.from(question.options ?? [], (o) => o.text).sort());
  assert.equal(await page.locator('.question-body').textContent(), question.prompt + labels.join(''));
  const leaks = '.answer-reveal, .host-notes, .presenter-answer, .pick-build-correct, .pick-build-dim';
  assert.equal(await page.locator(leaks).count(), 0, `Early reveal: ${question.prompt}`);
  const correct = labels.find((label) => label.slice(3) === question.answer);
  if (question.options) assert.ok(correct, `Missing choice: ${question.answer}`);
  return { labels, correct };
}

export function makeSession(stageKey, overrides = {}) {
  return {
    slotIndex: 0,
    stageKey,
    phase: 'question',
    qIndex: 0,
    answerIndex: 0,
    answerReveal: 0,
    ...overrides,
  };
}

export function makeProgress(data, { slots, pool, playedStages = {}, ...overrides } = {}) {
  const gridSize = data.gridSize || 9;
  const { stages } = data;
  const { session } = overrides;
  if (!slots || !pool) {
    const SD = loadShuffleDeal();
    const reserved = slots ?? (session ? [session.stageKey] : []);
    const eligible = SD.sanitizePool(
      SD.freshNightEligibleKeys(playedStages, stages), playedStages, stages, reserved,
    );
    const dealt = SD.dealSlotsFromPool(eligible, gridSize - reserved.length, stages, playedStages);
    if (!slots) {
      slots = [...dealt.slots];
      if (session) slots.splice(session.slotIndex, 0, session.stageKey);
    }
    pool ??= dealt.pool;
  }
  return {
    slots: [...slots],
    pool: [...pool],
    playedStages,
    teams: [{ id: 't1', name: 'Team A' }],
    teamsReady: true,
    revealed: Array(gridSize).fill(true),
    openingRevealDone: true,
    openingNext: gridSize,
    pendingRevealSlot: null,
    splashSlot: null,
    splashTitle: null,
    rounds: [],
    archives: [],
    questionReveals: {},
    shuffleRoulette: null,
    optionSessionSeed: 0x12345678,
    nightStartedAt: Date.now() - 60000,
    session: null,
    ...overrides,
  };
}
