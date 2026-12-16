#!/usr/bin/env node
/** Play the entire bank from one board, including refills, answers and scoring. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import {
  checkHiddenAnswer,
  launchOptions,
  loadCompiledBank,
  loadShuffleDeal,
  makeProgress,
  readProgress,
  seedPage,
} from './test-helpers.mjs';

const { DATA } = loadCompiledBank();
const SD = loadShuffleDeal();
const stageKeys = Object.keys(DATA.stages).sort();
const browser = await chromium.launch(launchOptions());
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
const consoleErrors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error' && !msg.location().url.includes('favicon')) consoleErrors.push(msg.text());
});
page.on('pageerror', (e) => consoleErrors.push(String(e)));
page.on('requestfailed', (req) => {
  const u = req.url();
  if (!u.includes('favicon')) consoleErrors.push(`request failed: ${u}`);
});

const next = () => page.keyboard.press('Space');
let shuffled = false;

async function playSet(stage) {
  const { key, questions, tileLabel, difficulty } = stage;
  assert.equal(await page.locator('.intro-title').textContent(), tileLabel);
  assert.equal(await page.locator('.intro-body .difficulty-pip').count(), difficulty);
  await next();
  const orders = [];
  for (const [i, q] of questions.entries()) {
    const { labels } = await checkHiddenAnswer(page, q);
    orders.push(labels);
    if (labels.some((label, j) => label.slice(3) !== q.options[j].text)) shuffled = true;
    if (key === 'carolina:fake' && i === 2) {
      const before = await readProgress(page);
      await page.reload({ waitUntil: 'networkidle' });
      assert.deepEqual(await readProgress(page), before, 'Saved game changed on reload');
      assert.deepEqual((await checkHiddenAnswer(page, q)).labels, labels, 'Options changed on reload');
    }
    if (q.image) {
      assert.ok((await page.locator('.hero-img').getAttribute('src')).endsWith(q.image));
    }
    if (q.options?.every((o) => o.image)) {
      const logos = page.locator('.team-logo-slot img');
      for (const [index, label] of labels.entries()) {
        assert.equal(await logos.count(), index);
        await next();
        const option = q.options.find((o) => o.text === label.slice(3));
        assert.ok((await logos.nth(index).getAttribute('src')).endsWith(option.image));
      }
      assert.deepEqual((await checkHiddenAnswer(page, q)).labels, labels);
    }
    await next();
  }

  for (const [i, q] of questions.entries()) {
    const { labels, correct } = await checkHiddenAnswer(page, q);
    assert.deepEqual(labels, orders[i], `${key} question ${i + 1}: option order changed`);
    await next();
    if (q.options) {
      assert.deepEqual(await page.locator('.pick-build-correct').allTextContents(), [correct]);
      assert.equal(await page.locator('.pick-build-dim').count(), labels.length - 1);
    } else {
      assert.equal(await page.locator('.answer-reveal').textContent(), q.answer);
      const fits = await page.locator('.question-body').evaluate((body) => {
        const answer = body.querySelector('.answer-reveal').getBoundingClientRect();
        const clue = body.querySelector('.hero-img, .question-prompt-block');
        return answer.bottom <= body.getBoundingClientRect().bottom + 1
          && answer.top >= clue.getBoundingClientRect().bottom - 1;
      });
      assert.ok(fits, `${key} q${i + 1}: answer overlaps the clue or runs off screen`);
    }
    await next();
  }
  await page.locator('.scores-table').waitFor();
  await next();
  await page.locator('.grid').waitFor();
}

try {
  await seedPage(page, makeProgress(DATA, {
    teams: [{ id: 't1', name: 'Team A' }, { id: 't2', name: 'Team B' }],
    revealed: Array(DATA.gridSize).fill(false),
    openingRevealDone: false,
    openingNext: 0,
  }));
  assert.ok(await page.evaluate(async () => {
    const css = document.querySelector('link[href*="site/style.css"]');
    const base = new URL('../', css.href).pathname;
    return base === window.TRIVIA_REPO_BASE && (await fetch(`${base}data/categories.json`)).ok;
  }), 'repoBase + categories.json fetch failed');
  for (let i = 0; i < DATA.gridSize; i++) {
    await next();
    await page.locator('.tile--filled').nth(i).waitFor();
  }

  let progress = await readProgress(page);
  for (let i = 0; i < stageKeys.length; i++) {
    const { slots, pool, playedStages } = progress;
    assert.ok(SD.boardIsValid([...slots, ...pool], playedStages, DATA.stages));
    const slot = slots.findIndex(Boolean);
    assert.notEqual(slot, -1, `Board empty after ${i} sets`);
    const stage = DATA.stages[slots[slot]];
    const tile = page.locator('.tile').nth(slot);
    assert.equal(await tile.locator('.difficulty-pip').count(), stage.difficulty);
    await tile.click();
    await playSet(stage);
    progress = await readProgress(page);
    assert.equal(progress.playedStages[stage.key], true);
    assert.equal(progress.rounds[i].stageKey, stage.key);
    if (progress.pendingRevealSlot !== null) {
      await next();
      await page.locator('.tile--filled:not(:disabled)').first().waitFor();
    }
  }
  assert.deepEqual(Object.keys(progress.playedStages).sort(), stageKeys);
  assert.deepEqual([...progress.slots, ...progress.pool].filter(Boolean), []);
  assert.ok(shuffled, 'No choice order differed from the bank');
  assert.deepEqual(consoleErrors, []);
} finally {
  await browser.close();
}
console.log(`e2e-full-game: OK (${stageKeys.length} sets)`);
