/**
 * Produce a reproducible screenshot board after two rounds.
 */
import assert from 'node:assert/strict';
import { loadCompiledBank, loadShuffleDeal } from '../site/test-helpers.mjs';

const { DATA: { stages } } = loadCompiledBank();
const SD = loadShuffleDeal();
const playedStages = {};
const eligible = SD.freshNightEligibleKeys(playedStages, stages);
const { slots, pool } = SD.dealSlotsFromPool(eligible, 9, stages, playedStages);
assert.ok(SD.boardIsValid(slots, playedStages, stages));
for (const index of [0, 1]) {
  SD.completeSlotStage(slots, pool, playedStages, index, slots[index], stages);
}

assert.ok(SD.boardIsValid([...slots, ...pool], playedStages, stages));
assert.deepEqual(new Set(slots.map((key) => stages[key].difficulty)), new Set([1, 2, 3]));

console.log(JSON.stringify({ slots, pool, playedStages }));