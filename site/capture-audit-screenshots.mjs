#!/usr/bin/env node
/**
 * Projector and presenter screenshots at 1920x1080 and 1280x720.
 * Run from repo root with a static server on :8777:
 *   node site/capture-audit-screenshots.mjs [outDir]
 */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_BASE, launchOptions, loadCompiledBank, makeProgress, makeSession, seedPage,
} from './test-helpers.mjs';

const OUT = process.argv[2] || '/opt/cursor/artifacts';
mkdirSync(OUT, { recursive: true });
const PRESENTER = new URL('presenter.html', DEFAULT_BASE).href;
const { DATA } = loadCompiledBank();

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

const scores = [
  { t1: 5, t2: 4, t3: 6, t4: 3, t5: 4 },
  { t1: 4, t2: 6, t3: 3, t4: 5, t5: 2 },
];
const rounds = Object.keys(legit.playedStages).map((stageKey, i) => ({
  id: `r${i + 1}`, stageKey, tileLabel: DATA.stages[stageKey].tileLabel, scores: scores[i],
}));
const board = makeProgress(DATA, { ...legit, teams, rounds });

function sessionProgress(session, questionReveals = {}) {
  return makeProgress(DATA, {
    playedStages: legit.playedStages,
    teams,
    rounds,
    questionReveals,
    session,
    optionSessionSeed: 0xcafebabe,
    nightStartedAt: Date.now() - 23 * 60000,
  });
}

const question = sessionProgress(makeSession('carolina:fake', { qIndex: 3 }));
const logos = makeSession('carolina:places', {
  qIndex: DATA.stages['carolina:places'].questions.findIndex((q) => q.options?.every((o) => o.image)),
});

const shots = [
  { name: 'board', wait: '.tile-label', payload: board },
  {
    name: 'intro',
    wait: '.intro-title',
    payload: sessionProgress(makeSession('carolina:fake', { phase: 'intro' })),
  },
  {
    name: 'pickone-logos-mid-reveal',
    wait: '.team-grid',
    payload: sessionProgress(logos, {
      [`${logos.stageKey}:${logos.qIndex}`]: { revealed: [true, true, false, false], next: 2, splash: null },
    }),
  },
  {
    name: 'spot-the-fake',
    wait: '.pick-grid[data-pick-option-font-px]',
    payload: question,
  },
  {
    name: 'answer-reveal-pickone',
    wait: '.pick-grid[data-pick-option-font-px]',
    payload: sessionProgress(makeSession('carolina:fake', {
      phase: 'answers', answerIndex: question.session.qIndex, answerReveal: 1,
    })),
  },
  {
    name: 'answer-reveal-image',
    wait: '.hero-img',
    payload: sessionProgress(makeSession('countries:flags', { phase: 'answers', answerReveal: 1 })),
  },
  {
    name: 'scores',
    wait: '.scores-board',
    payload: sessionProgress(makeSession('carolina:fake', {
      phase: 'scores', draftScores: { t1: 4, t2: 3, t3: 5, t4: 6, t5: 2 },
    })),
  },
];

const viewports = [
  { w: 1920, h: 1080 },
  { w: 1280, h: 720 },
];

const browser = await chromium.launch(launchOptions());

for (const vp of viewports) {
  const size = `${vp.w}x${vp.h}`;
  for (const s of shots) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const page = await ctx.newPage();
    await seedPage(page, s.payload);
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
      payload: question,
    },
    { name: 'presenter-board', wait: '.presenter-tile', payload: board },
  ];
  for (const s of presenterShots) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const audience = await ctx.newPage();
    await seedPage(audience, s.payload);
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
