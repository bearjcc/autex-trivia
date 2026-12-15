/**
 * Produce a progress.slots snapshot reachable by deal + stage completes (for screenshots).
 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = { globalThis: {} };
sandbox.globalThis.window = sandbox.globalThis;
vm.runInNewContext(readFileSync(path.join(REPO, 'site/shuffle-deal.js'), 'utf8'), sandbox);
vm.runInNewContext(readFileSync(path.join(REPO, 'site/compile-data.js'), 'utf8'), sandbox);
const SD = sandbox.globalThis.ShuffleDeal;
const { compileCategories } = sandbox.globalThis.TriviaCompile;

const manifest = JSON.parse(readFileSync(path.join(REPO, 'data/categories.json'), 'utf8'));
const categories = manifest.files.map((f) =>
  JSON.parse(readFileSync(path.join(REPO, 'data/categories', f), 'utf8')),
);
const DATA = compileCategories(categories);
const stages = DATA.stages;
const familyNextStage = DATA.familyNextStage;

function complete(slots, pool, playedStages, slotIndex) {
  const stageKey = slots[slotIndex];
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

function advanceFamily(slots, pool, playedStages, fam, untilSuffix) {
  let slot = slots.findIndex((k) => k && k.startsWith(`${fam}:`));
  assert.ok(slot >= 0, `family ${fam} not on board`);
  while (slots[slot] && slots[slot].startsWith(`${fam}:`) && !slots[slot].endsWith(untilSuffix)) {
    complete(slots, pool, playedStages, slot);
  }
}

const playedStages = {};
const eligible = SD.freshNightEligibleKeys(playedStages, stages, familyNextStage);
const dealt = SD.dealSlotsFromPool(eligible, 9, stages, playedStages, familyNextStage);
const slots = [...dealt.slots];
const pool = [...dealt.pool];

assert.ok(SD.boardIsValid(slots, playedStages, stages, familyNextStage));

const onBoard = new Set(slots.filter(Boolean).map((k) => SD.stageFamily(k)));
const targets = [
  ['carolinaese', ':s3'],
  ['iso', ':s3'],
  ['world-leaders', ':s3'],
  ['countries', ':s2'],
  ['music', ':s2'],
  ['named-in-honour', ':s2'],
];
for (const [fam, suffix] of targets) {
  if (onBoard.has(fam)) advanceFamily(slots, pool, playedStages, fam, suffix);
}

assert.ok(SD.boardIsValid(slots, playedStages, stages, familyNextStage));

const stageNums = slots.filter(Boolean).map((k) => stages[k].stageNum);
assert.ok(stageNums.includes(1) && stageNums.includes(2) && stageNums.includes(3));

console.log(JSON.stringify({ slots, pool, playedStages }, null, 0));