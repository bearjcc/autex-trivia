/**
 * Shared test setup: compiled question bank, Playwright launch options, and current-format progress fixtures.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const STORAGE_KEY = 'autex-trivia-host-v1';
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

export function makeProgress(data, overrides = {}) {
  const gridSize = data.gridSize || 9;
  const defaultSlots = Object.keys(data.stages)
    .filter((k) => k.endsWith(':s1'))
    .slice(0, gridSize);
  while (defaultSlots.length < gridSize) defaultSlots.push(null);
  const slots = overrides.slots ? [...overrides.slots] : defaultSlots;
  const pool =
    overrides.pool !== undefined
      ? [...overrides.pool]
      : Object.keys(data.stages).filter((k) => !slots.includes(k));
  return {
    slots,
    pool,
    playedStages: {},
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
