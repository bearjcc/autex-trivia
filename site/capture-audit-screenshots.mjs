#!/usr/bin/env node
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = '/opt/cursor/artifacts';
mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8777/index.html';
const KEY = 'autex-trivia-host-v1';

const launchOpts = {
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || '/usr/local/bin/google-chrome',
  args: ['--no-sandbox'],
};

function boardProgress() {
  return {
    version: 3,
    slots: [
      'warriors:s1',
      'design-deep-cuts:s1',
      'countries:s1',
      'te-reo:s1',
      'math-terms:s1',
      'geometry:s1',
      'music:s1',
      'hyper:s1',
      'world-leaders:s1',
    ],
    pool: [],
    playedStages: {},
    teams: [{ id: 't1', name: 'Autex' }],
    teamsReady: true,
    teamSetupMode: false,
    revealed: Array(9).fill(true),
    openingRevealDone: true,
    openingNext: 9,
    rounds: [],
    archives: [],
    questionReveals: {},
    session: null,
  };
}

function questionProgress(stageKey, qIndex, phase, answerReveal) {
  const p = boardProgress();
  p.slots = Array(9).fill(null);
  p.slots[0] = stageKey;
  p.session = {
    slotIndex: 0,
    stageKey,
    phase,
    qIndex,
    answerIndex: qIndex,
    answerReveal,
  };
  return p;
}

const shots = [
  { name: 'board-1280x720', w: 1280, h: 720, payload: boardProgress() },
  {
    name: 'pickone-before-1280x720',
    w: 1280,
    h: 720,
    payload: questionProgress('carolinaese:s3', 0, 'question', 0),
  },
  {
    name: 'pickone-after-1280x720',
    w: 1280,
    h: 720,
    payload: questionProgress('carolinaese:s3', 0, 'answers', 1),
  },
  {
    name: 'image-question-1280x720',
    w: 1280,
    h: 720,
    payload: questionProgress('countries:s1', 0, 'question', 0),
  },
];

const browser = await chromium.launch(launchOpts);
for (const s of shots) {
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h } });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(
    ({ key, payload }) => localStorage.setItem(key, JSON.stringify(payload)),
    { key: KEY, payload: s.payload },
  );
  await page.goto(`${BASE}?shot=${s.name}&t=${Date.now()}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.TRIVIA_DATA);
  if (s.name.includes('pickone')) {
    await page.waitForSelector('.pick-grid', { timeout: 15000 });
    await page.waitForFunction(
      () => document.querySelector('.pick-grid')?.dataset?.pickOptionFontPx,
      null,
      { timeout: 15000 },
    );
  }
  if (s.name.includes('image')) await page.waitForSelector('.hero-img', { timeout: 15000 });
  if (s.name === 'board-1280x720') await page.waitForSelector('.tile--filled');
  await page.waitForTimeout(200);
  const file = path.join(OUT, `${s.name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log('wrote', file);
  await ctx.close();
}
await browser.close();