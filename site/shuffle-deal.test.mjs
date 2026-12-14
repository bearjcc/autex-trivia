import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const sandbox = { globalThis: {} };
sandbox.globalThis.window = sandbox.globalThis;
vm.runInNewContext(readFileSync(new URL('./shuffle-deal.js', import.meta.url), 'utf8'), sandbox);
const SD = sandbox.globalThis.ShuffleDeal;

const familyNextStage = {
  a: { s1: 'a:s2', s2: 'a:s3' },
  b: { s1: 'b:s2' },
  c: {},
};

function buildStages() {
  return {
    'a:s1': { tileLabel: 'A 1' },
    'a:s2': { tileLabel: 'A 2' },
    'a:s3': { tileLabel: 'A 3' },
    'b:s1': { tileLabel: 'B 1' },
    'b:s2': { tileLabel: 'B 2' },
    'c:s1': { tileLabel: 'C 1' },
  };
}

test('fresh night deals only S1 stages', () => {
  const stages = buildStages();
  const eligible = SD.freshNightEligibleKeys({}, stages, familyNextStage);
  assert.deepEqual(
    eligible.sort(),
    ['a:s1', 'b:s1', 'c:s1'].sort(),
  );
  const { slots, picked } = SD.dealSlotsFromPool(eligible, 9, stages, {}, familyNextStage);
  picked.forEach((key) => assert.match(key, /:s1$/));
  slots.filter(Boolean).forEach((key) => assert.match(key, /:s1$/));
});

test('S2 appears only after S1 is played for that family', () => {
  const stages = buildStages();
  const played = { 'a:s1': true };
  assert.equal(SD.nextStageKeyForFamily('a', played, familyNextStage, stages), 'a:s2');
  assert.equal(SD.nextStageKeyForFamily('b', played, familyNextStage, stages), 'b:s1');
  const eligible = SD.shuffleEligibleKeys(
    { playedStages: played, slots: [], pool: ['b:s1'] },
    stages,
    9,
    familyNextStage,
  );
  assert.ok(eligible.includes('a:s2'));
  assert.ok(!eligible.includes('a:s1'));
  assert.ok(!eligible.includes('a:s3'));
});

test('no family appears twice on a deal', () => {
  const stages = buildStages();
  const eligible = SD.freshNightEligibleKeys({}, stages, familyNextStage);
  const { slots } = SD.dealSlotsFromPool(eligible, 9, stages, {}, familyNextStage);
  const fams = slots.filter(Boolean).map((k) => k.split(':')[0]);
  assert.equal(new Set(fams).size, fams.length);
});

test('shuffle eligible rejects later stages before earlier are played', () => {
  const stages = buildStages();
  const progress = { playedStages: {}, slots: [], pool: ['a:s2', 'b:s1'] };
  const eligible = SD.shuffleEligibleKeys(progress, stages, 9, familyNextStage);
  assert.ok(!eligible.includes('a:s2'));
  assert.ok(eligible.includes('a:s1'));
  assert.ok(eligible.includes('b:s1'));
});

test('roulette target stage key matches the landed slot', () => {
  const stages = buildStages();
  const eligible = SD.freshNightEligibleKeys({}, stages, familyNextStage);
  const { slots } = SD.dealSlotsFromPool(eligible, 9, stages, {}, familyNextStage);
  const filled = slots.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
  const targetSlot = filled[1];
  const targetStageKey = slots[targetSlot];
  const shuffleRoulette = { targetSlot, targetStageKey };
  assert.equal(targetStageKey, slots[shuffleRoulette.targetSlot]);
  assert.equal(stages[shuffleRoulette.targetStageKey].tileLabel, stages[slots[targetSlot]].tileLabel);
});

test('deal draws a different nine when many families are available', () => {
  const stages = {};
  const familyNextStageMany = {};
  const keys = [];
  for (let i = 0; i < 30; i++) {
    const fam = `family-${String(i).padStart(2, '0')}`;
    const key = `${fam}:s1`;
    stages[key] = {};
    familyNextStageMany[fam] = { s1: `${fam}:s2` };
    stages[`${fam}:s2`] = {};
    keys.push(key);
  }
  const progress = {
    playedStages: {},
    slots: keys.slice(0, 9),
    pool: keys.slice(9),
  };
  const before = [...progress.slots].sort().join('|');
  let changed = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    const eligible = SD.shuffleEligibleKeys(progress, stages, 9, familyNextStageMany);
    const { slots } = SD.dealSlotsFromPool(eligible, 9, stages, {}, familyNextStageMany);
    const after = slots.filter(Boolean).sort().join('|');
    if (after !== before) {
      changed = true;
      break;
    }
  }
  assert.ok(changed, 'expected a new deal to change at least one category on the board');
});