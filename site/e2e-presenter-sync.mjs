#!/usr/bin/env node
/**
 * Two-window presenter sync: option order, no answer leak, 1:1 command delivery.
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import {
  DEFAULT_BASE,
  STORAGE_KEY,
  checkHiddenAnswer,
  launchOptions,
  loadCompiledBank,
  makeProgress,
  makeSession,
  readProgress,
  seedPage,
} from './test-helpers.mjs';

const { DATA } = loadCompiledBank();
const browser = await chromium.launch(launchOptions());
const context = await browser.newContext();
const audience = await context.newPage();
const presenter = await context.newPage();
const presenterDataRequests = [];
presenter.on('request', (req) => {
  if (req.url().includes('/data/')) presenterDataRequests.push(req.url());
});

async function command(button) {
  const before = await readProgress(audience);
  await button.click();
  await audience.waitForFunction(
    ({ key, before }) => localStorage.getItem(key) !== before,
    { key: STORAGE_KEY, before: JSON.stringify(before) },
    { timeout: 5000 },
  );
  return readProgress(audience);
}

async function checkCue(stage, index) {
  const question = stage.questions[index];
  await presenter.waitForFunction(
    (prompt) => document.querySelector('.presenter-question')?.textContent === prompt,
    question.prompt,
  );
  const { labels, correct } = await checkHiddenAnswer(audience, question);
  assert.deepEqual(await presenter.locator('.presenter-option').allTextContents(), labels);
  assert.equal(await presenter.locator('.presenter-pip').count(), stage.difficulty);
  assert.equal(await presenter.locator('.presenter-onscreen--live').count(), 0);
  const answer = question.options ? `${correct[0]}, ${question.answer}` : question.answer;
  assert.equal(await presenter.locator('.presenter-answer').textContent(), answer);
  assert.deepEqual(await presenter.locator('.presenter-notes-item').allTextContents(), [...question.hostNotes]);
  return correct;
}

try {
  const choices = DATA.stages['carolina:fake'];
  await seedPage(audience, makeProgress(DATA, { session: makeSession(choices.key) }));
  await presenter.goto(new URL('presenter.html', DEFAULT_BASE).href);
  const next = presenter.locator('.presenter-advance');
  const back = presenter.locator('.presenter-back');
  await checkCue(choices, 0);
  for (const [button, index] of [[next, 1], [next, 2], [next, 3], [back, 2]]) {
    const { session } = await command(button);
    assert.equal(session.phase, 'question');
    assert.equal(session.qIndex, index);
    await checkCue(choices, index);
  }

  const places = DATA.stages['carolina:places'];
  const qIndex = places.questions.length - 1;
  const logos = places.questions[qIndex].options;
  assert.ok(logos.every((o) => o.image));
  await seedPage(audience, makeProgress(DATA, { session: makeSession(places.key, { qIndex }) }));
  await checkCue(places, qIndex);
  for (let i = 0; i < logos.length; i++) {
    await command(next);
    await audience.locator('.team-logo-slot img').nth(i).waitFor();
    assert.equal(await audience.locator('.team-logo-slot img').count(), i + 1);
    await checkCue(places, qIndex);
  }
  const { session } = await command(next);
  assert.equal(session.phase, 'answers');
  assert.equal(session.answerIndex, 0);
  assert.equal(session.answerReveal, 0);
  const correct = await checkCue(places, 0);
  assert.equal((await command(next)).session.answerReveal, 1);
  await presenter.locator('.presenter-onscreen--live').waitFor();
  assert.deepEqual(await audience.locator('.pick-build-correct').allTextContents(), [correct]);
  assert.equal((await command(back)).session.answerReveal, 0);
  await presenter.locator('.presenter-onscreen--live').waitFor({ state: 'detached' });
  await checkCue(places, 0);

  const phrases = DATA.stages['carolina:phrases'];
  await seedPage(audience, makeProgress(DATA, {
    session: makeSession(phrases.key, { phase: 'answers' }),
  }));
  await checkCue(phrases, 0);
  await command(next);
  await presenter.locator('.presenter-onscreen--live').waitFor();
  assert.equal(await audience.locator('.answer-reveal').textContent(), phrases.questions[0].answer);

  const board = makeProgress(DATA);
  await seedPage(audience, board);
  const tiles = presenter.locator('.presenter-tile');
  await tiles.first().waitFor();
  assert.deepEqual(await tiles.allTextContents(), board.slots.map((key) => DATA.stages[key].tileLabel));
  const opened = await command(tiles.first());
  assert.equal(opened.session.phase, 'intro');
  assert.equal(opened.session.stageKey, board.slots[0]);
  const set = DATA.stages[opened.session.stageKey];
  assert.equal(await presenter.locator('.presenter-intro').textContent(), set.hostIntro);
  assert.equal(await audience.locator('#app').textContent(), set.tileLabel);
  await seedPage(audience, board);
  const shuffled = await command(presenter.locator('button:has-text("Shuffle")'));
  assert.equal(shuffled.session, null);
  const { targetSlot, targetStageKey } = shuffled.shuffleRoulette;
  assert.equal(shuffled.slots[targetSlot], targetStageKey);
  assert.deepEqual([...shuffled.slots, ...shuffled.pool].sort(), [...board.slots, ...board.pool].sort());
  assert.deepEqual(presenterDataRequests, []);
} finally {
  await browser.close();
}
console.log('e2e-presenter-sync: OK');
