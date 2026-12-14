import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const sandbox = { globalThis: {} };
sandbox.globalThis.window = sandbox.globalThis;
vm.runInNewContext(readFileSync(path.join(dir, 'option-shuffle.js'), 'utf8'), sandbox);
vm.runInNewContext(readFileSync(path.join(dir, 'compile-data.js'), 'utf8'), sandbox);
const OS = sandbox.globalThis.TriviaOptionShuffle;
const { compileQuestion } = sandbox.globalThis.TriviaCompile;

const sample = compileQuestion({
  kind: 'pick-one',
  lead: 'Which one is made up?',
  options: [
    { text: 'Tar Heel' },
    { text: 'chiggerfoot' },
    { text: 'no-see-um' },
  ],
  answer: 'chiggerfoot',
});

test('answer letter matches correct option text after shuffle', () => {
  for (let seed = 1; seed < 80; seed++) {
    const p = OS.presentPickQuestion(sample, 'carolinaese:s3', 0, seed);
    const idx = p.spotOptions.findIndex((t) => OS.normText(t) === OS.normText('chiggerfoot'));
    assert.ok(idx >= 0);
    assert.equal(p.answerLetter, 'ABCDEFGHIJ'[idx]);
    assert.ok(p.answer.includes('chiggerfoot'));
  }
});

test('order is stable for the same session seed', () => {
  const a = OS.presentPickQuestion(sample, 'carolinaese:s3', 0, 12345);
  const b = OS.presentPickQuestion(sample, 'carolinaese:s3', 0, 12345);
  assert.deepEqual(a.spotOptions, b.spotOptions);
  assert.equal(a.answerLetter, b.answerLetter);
  const c = OS.applyPresentation(sample, 'carolinaese:s3', 0, 12345);
  assert.deepEqual(c.spotOptions, a.spotOptions);
});

test('order varies across session seeds', () => {
  const orders = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    OS._clearCache();
    const p = OS.presentPickQuestion(sample, 'carolinaese:s3', 0, seed);
    orders.add(p.spotOptions.join('|'));
  }
  assert.ok(orders.size >= 3, 'expected varied slot orders across seeds');
});

test('different question indices get independent shuffles', () => {
  const seen = new Set();
  for (let qIndex = 0; qIndex < 6; qIndex++) {
    OS._clearCache();
    const p = OS.presentPickQuestion(sample, 'carolinaese:s3', qIndex, 424242);
    seen.add(p.spotOptions.join('|'));
  }
  assert.ok(seen.size >= 2, 'expected more than one order across question indices');
});