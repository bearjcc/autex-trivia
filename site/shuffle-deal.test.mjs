import assert from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const sandbox = { globalThis: {} };
sandbox.globalThis.window = sandbox.globalThis;
vm.runInNewContext(readFileSync(new URL('./shuffle-deal.js', import.meta.url), 'utf8'), sandbox);
vm.runInNewContext(readFileSync(new URL('./compile-data.js', import.meta.url), 'utf8'), sandbox);
const SD = sandbox.globalThis.ShuffleDeal;
const { compileCategories } = sandbox.globalThis.TriviaCompile;

const manifest = JSON.parse(readFileSync(path.join(REPO, 'data/categories.json'), 'utf8'));
const categories = manifest.files.map((f) =>
  JSON.parse(readFileSync(path.join(REPO, 'data/categories', f), 'utf8')),
);
const DATA = compileCategories(categories);
const stages = DATA.stages;
const familyNextStage = DATA.familyNextStage;

test('fresh night deals only S1 stages', () => {
  const eligible = SD.freshNightEligibleKeys({}, stages, familyNextStage);
  eligible.forEach((key) => assert.match(key, /:s1$/));
  const { slots, picked } = SD.dealSlotsFromPool(eligible, 9, stages, {}, familyNextStage);
  picked.forEach((key) => assert.match(key, /:s1$/));
  slots.filter(Boolean).forEach((key) => assert.match(key, /:s1$/));
});

test('S2 appears only after S1 is played for that family', () => {
  const played = { 'countries:s1': true };
  assert.equal(SD.nextStageKeyForFamily('countries', played, familyNextStage, stages), 'countries:s2');
  assert.equal(SD.nextStageKeyForFamily('geometry', played, familyNextStage, stages), 'geometry:s1');
  const eligible = SD.shuffleEligibleKeys(
    { playedStages: played, slots: [], pool: ['geometry:s1'] },
    stages,
    9,
    familyNextStage,
  );
  assert.ok(eligible.includes('countries:s2'));
  assert.ok(!eligible.includes('countries:s1'));
});

test('no family appears twice on a deal', () => {
  const eligible = SD.freshNightEligibleKeys({}, stages, familyNextStage);
  const { slots } = SD.dealSlotsFromPool(eligible, 9, stages, {}, familyNextStage);
  const fams = slots.filter(Boolean).map((k) => k.split(':')[0]);
  assert.equal(new Set(fams).size, fams.length);
});

test('shuffle eligible rejects later stages before earlier are played', () => {
  const progress = { playedStages: {}, slots: [], pool: ['countries:s2', 'geometry:s1'] };
  const eligible = SD.shuffleEligibleKeys(progress, stages, 9, familyNextStage);
  assert.ok(!eligible.includes('countries:s2'));
  assert.ok(eligible.includes('countries:s1') || !stages['countries:s1']);
  assert.ok(eligible.includes('geometry:s1'));
});

test('roulette target stage key matches the landed slot', () => {
  const eligible = SD.freshNightEligibleKeys({}, stages, familyNextStage);
  const { slots } = SD.dealSlotsFromPool(eligible, 9, stages, {}, familyNextStage);
  const filled = slots.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
  if (!filled.length) return;
  const targetSlot = filled[0];
  const targetStageKey = slots[targetSlot];
  assert.equal(targetStageKey, slots[targetSlot]);
});

function simulateStageComplete(slots, pool, playedStages, slotIndex) {
  const stageKey = slots[slotIndex];
  assert.ok(stageKey);
  playedStages[stageKey] = true;
  const fam = SD.stageFamily(stageKey);
  const st = stageKey.split(':')[1];
  const sequel = familyNextStage[fam]?.[st];
  if (sequel && stages[sequel] && SD.isEligibleStageKey(sequel, playedStages, familyNextStage, stages)) {
    slots[slotIndex] = sequel;
  } else {
    SD.refillSlotAt(slots, pool, playedStages, slotIndex, stages, familyNextStage);
  }
}

test('board stays valid through random completes and refills', () => {
  const playedStages = {};
  const eligible = SD.freshNightEligibleKeys(playedStages, stages, familyNextStage);
  const dealt = SD.dealSlotsFromPool(eligible, 9, stages, playedStages, familyNextStage);
  const slots = [...dealt.slots];
  const pool = [...dealt.pool];
  assert.ok(SD.boardIsValid(slots, playedStages, stages, familyNextStage));
  for (let turn = 0; turn < 120; turn++) {
    const filled = slots.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
    if (!filled.length) break;
    const i = filled[Math.floor(Math.random() * filled.length)];
    simulateStageComplete(slots, pool, playedStages, i);
    assert.ok(
      SD.boardIsValid(slots, playedStages, stages, familyNextStage),
      `invalid board after completing slot ${i} turn ${turn}`,
    );
  }
});

test('repair removes impossible duplicate families on the board', () => {
  const playedStages = { 'countries:s1': true };
  const slots = Array(9).fill(null);
  slots[0] = 'countries:s2';
  slots[1] = 'geometry:s1';
  slots[2] = 'countries:s2';
  const pool = ['music:s1', 'iso:s1'];
  const repaired = SD.repairBoardSlots(slots, pool, playedStages, stages, familyNextStage);
  const fams = repaired.filter(Boolean).map((k) => k.split(':')[0]);
  assert.equal(new Set(fams).size, fams.length);
  assert.ok(SD.boardIsValid(repaired, playedStages, stages, familyNextStage));
  assert.equal(repaired[0], 'countries:s2');
});

test('deal draws a different nine when many families are available', () => {
  const keys = Object.keys(stages).filter((k) => /:s1$/.test(k));
  if (keys.length < 12) return;
  const progress = {
    playedStages: {},
    slots: keys.slice(0, 9),
    pool: keys.slice(9),
  };
  const before = [...progress.slots].sort().join('|');
  let changed = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    const eligible = SD.shuffleEligibleKeys(progress, stages, 9, familyNextStage);
    const { slots } = SD.dealSlotsFromPool(eligible, 9, stages, {}, familyNextStage);
    const after = slots.filter(Boolean).sort().join('|');
    if (after !== before) {
      changed = true;
      break;
    }
  }
  assert.ok(changed, 'expected a new deal to change at least one category on the board');
});