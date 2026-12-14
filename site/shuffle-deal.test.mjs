import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const sandbox = { globalThis: {} };
sandbox.globalThis.window = sandbox.globalThis;
vm.runInNewContext(readFileSync(new URL('./shuffle-deal.js', import.meta.url), 'utf8'), sandbox);
const { shuffleEligibleKeys, dealSlotsFromPool, shuffle } = sandbox.globalThis.ShuffleDeal;

function mockStages(n) {
  const stages = {};
  const keys = [];
  for (let i = 0; i < n; i++) {
    const key = `family-${String(i).padStart(2, '0')}:s1`;
    stages[key] = { tileLabel: key };
    keys.push(key);
  }
  return { stages, keys };
}

test('eligible keys include pool, board, and off-board stages', () => {
  const { stages, keys } = mockStages(20);
  stages['extra:s2'] = { tileLabel: 'Extra 2' };
  const progress = {
    playedStages: {},
    slots: keys.slice(0, 9),
    pool: keys.slice(9, 14),
  };
  const eligible = shuffleEligibleKeys(progress, stages, 9);
  assert.ok(eligible.includes('extra:s2'));
  assert.ok(eligible.length >= 20);
});

test('deal draws a different nine when the eligible pool is larger than the board', () => {
  const { stages, keys } = mockStages(30);
  const progress = {
    playedStages: {},
    slots: keys.slice(0, 9),
    pool: keys.slice(9),
  };
  const before = [...progress.slots].sort().join('|');
  let changed = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    const eligible = shuffleEligibleKeys(progress, stages, 9);
    const { slots } = dealSlotsFromPool(eligible, 9, stages, progress.playedStages);
    const after = slots.filter(Boolean).sort().join('|');
    if (after !== before) {
      changed = true;
      break;
    }
  }
  assert.ok(changed, 'expected a new deal to change at least one category on the board');
});

test('deal never places two stages from the same family', () => {
  const stages = {
    'a:s1': {},
    'a:s2': {},
    'b:s1': {},
    'c:s1': {},
  };
  const pool = ['a:s1', 'a:s2', 'b:s1', 'c:s1'];
  const { slots } = dealSlotsFromPool(pool, 9, stages, {});
  const fams = slots.filter(Boolean).map((k) => k.split(':')[0]);
  assert.equal(new Set(fams).size, fams.length);
});