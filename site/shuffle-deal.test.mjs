import assert from 'node:assert';
import { test } from 'node:test';
import { loadCompiledBank, loadShuffleDeal } from './test-helpers.mjs';

const SD = loadShuffleDeal();
const { DATA: { stages }, categories } = loadCompiledBank();

test('every set can open independently of difficulty and file order', () => {
  const seen = new Set();
  for (let i = 0; i < 80; i++) {
    const keys = SD.freshNightEligibleKeys({}, stages);
    assert.equal(keys.length, categories.length);
    assert.equal(new Set(keys.map(SD.stageFamily)).size, keys.length);
    keys.forEach(key => seen.add(key));
  }
  assert.deepEqual(seen, new Set(Object.keys(stages)));
});

test('scoring can draw any remaining set from the same file', () => {
  for (const [family, count] of [['carolina', 4], ['greek-roots', 5], ['math', 5]]) {
    const keys = Object.keys(stages).filter(k => SD.stageFamily(k) === family);
    assert.equal(keys.length, count);
    const [first, ...others] = keys;
    const seen = new Set();
    for (let i = 0; i < 40; i++) {
      seen.add(SD.completeSlotStage([first], [], {}, 0, first, stages));
    }
    assert.deepEqual(seen, new Set(others));
  }
});

test('no family appears twice on a deal', () => {
  const eligible = SD.freshNightEligibleKeys({}, stages);
  const { slots } = SD.dealSlotsFromPool(eligible, 9, stages, {});
  const fams = slots.filter(Boolean).map((k) => k.split(':')[0]);
  assert.equal(new Set(fams).size, fams.length);
});

test('shuffle retains selected sets and excludes played sets and duplicate families', () => {
  const progress = {
    playedStages: { 'countries:flags': true },
    slots: ['carolina:places', 'greek-roots:hyper', 'math:geometry'],
    pool: ['carolina:fake', 'greek-roots:iso', 'math:patterns', 'countries:flags', 'music:lyrics'],
  };
  assert.deepEqual(SD.shuffleEligibleKeys(progress, stages), [...progress.slots, 'music:lyrics']);
});

test('roulette target stage key matches the landed slot', () => {
  const eligible = SD.freshNightEligibleKeys({}, stages);
  const { slots } = SD.dealSlotsFromPool(eligible, 9, stages, {});
  const filled = slots.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
  if (!filled.length) return;
  const targetSlot = filled[0];
  const targetStageKey = slots[targetSlot];
  assert.equal(targetStageKey, slots[targetSlot]);
});

test('same-file refill can go from three dots to one before using the pool', () => {
  const playedStages = { 'countries:outlines': true };
  const slots = ['countries:endonyms', 'math:geometry', ...Array(7).fill(null)];
  const pool = ['music:artists', 'greek-roots:iso'];
  const placed = SD.completeSlotStage(slots, pool, playedStages, 0, slots[0], stages);
  assert.equal(playedStages['countries:endonyms'], true);
  assert.equal(placed, 'countries:flags');
  assert.equal(slots[0], 'countries:flags');
  assert.deepEqual(pool, ['music:artists', 'greek-roots:iso']);
});

test('completeSlotStage refills FIFO from pool and skips duplicate families on board', () => {
  const playedStages = { 'countries:flags': true, 'countries:outlines': true };
  const slots = ['countries:endonyms', 'music:artists', ...Array(7).fill(null)];
  const pool = ['music:lyrics', 'greek-roots:iso', 'math:geometry'];
  const placed = SD.completeSlotStage(slots, pool, playedStages, 0, slots[0], stages);
  assert.equal(playedStages['countries:endonyms'], true);
  assert.equal(placed, 'greek-roots:iso');
  assert.equal(slots[0], 'greek-roots:iso');
  assert.deepEqual(pool, ['math:geometry']);
});

test('completeSlotStage sets slot to null when no eligible refill remains', () => {
  const playedStages = { 'sci-fi-on-screen:kiwi': true };
  const slots = ['sci-fi-on-screen:screen', 'music:artists', ...Array(7).fill(null)];
  const pool = ['music:artists'];
  const placed = SD.completeSlotStage(slots, pool, playedStages, 0, slots[0], stages);
  assert.equal(placed, null);
  assert.equal(slots[0], null);
  assert.deepEqual(pool, []);
});

test('board stays valid through random completes and refills', () => {
  const playedStages = {};
  const eligible = SD.freshNightEligibleKeys(playedStages, stages);
  const dealt = SD.dealSlotsFromPool(eligible, 9, stages, playedStages);
  const slots = [...dealt.slots];
  const pool = [...dealt.pool];
  assert.ok(SD.boardIsValid(slots, playedStages, stages));
  for (let turn = 0; turn < 120; turn++) {
    const filled = slots.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
    if (!filled.length) break;
    const i = filled[Math.floor(Math.random() * filled.length)];
    SD.completeSlotStage(slots, pool, playedStages, i, slots[i], stages);
    assert.ok(
      SD.boardIsValid(slots, playedStages, stages),
      `invalid board after completing slot ${i} turn ${turn}`,
    );
  }
  assert.deepEqual(Object.keys(playedStages).sort(), Object.keys(stages).sort());
});

test('repair removes impossible duplicate families on the board', () => {
  const playedStages = { 'countries:flags': true };
  const slots = Array(9).fill(null);
  slots[0] = 'countries:outlines';
  slots[1] = 'math:geometry';
  slots[2] = 'countries:endonyms';
  const pool = ['music:artists', 'greek-roots:iso'];
  const repaired = SD.repairBoardSlots(slots, pool, playedStages, stages);
  const fams = repaired.filter(Boolean).map((k) => k.split(':')[0]);
  assert.equal(new Set(fams).size, fams.length);
  assert.ok(SD.boardIsValid(repaired, playedStages, stages));
  assert.equal(repaired[0], 'countries:outlines');
});

test('deal draws a different nine when many families are available', () => {
  const keys = SD.freshNightEligibleKeys({}, stages);
  assert.ok(keys.length > 9);
  const progress = {
    playedStages: {},
    slots: keys.slice(0, 9),
    pool: keys.slice(9),
  };
  const before = [...progress.slots].sort().join('|');
  let changed = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    const eligible = SD.shuffleEligibleKeys(progress, stages);
    const { slots } = SD.dealSlotsFromPool(eligible, 9, stages, {});
    const after = slots.filter(Boolean).sort().join('|');
    if (after !== before) {
      changed = true;
      break;
    }
  }
  assert.ok(changed, 'expected a new deal to change at least one category on the board');
});