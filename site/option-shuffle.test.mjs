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
  prompt: 'Which one did we invent for the menu?',
  options: ['Slush Puppie', 'hush puppy', 'Gush Puppy'],
  answer: 'Gush Puppy',
});

test('answer letter matches correct option text after shuffle', () => {
  for (let seed = 1; seed < 80; seed++) {
    const p = OS.applyPresentation(sample, 'carolina:fake', 0, seed);
    const idx = p.options.findIndex(({ text }) => OS.normText(text) === OS.normText(sample.answer));
    assert.ok(idx >= 0);
    assert.equal(p.correctIndex, idx);
    assert.equal(p.answer, `${'ABC'[idx]}, Gush Puppy`);
  }
});

test('order is stable for the same session seed', () => {
  const a = OS.applyPresentation(sample, 'carolina:fake', 0, 12345);
  const b = OS.applyPresentation(sample, 'carolina:fake', 0, 12345);
  assert.deepEqual(a.options, b.options);
  assert.equal(a.correctIndex, b.correctIndex);
  assert.deepEqual(sample.options.map(o => o.text), ['Slush Puppie', 'hush puppy', 'Gush Puppy']);
});

test('order varies across session seeds', () => {
  const orders = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const p = OS.applyPresentation(sample, 'carolina:fake', 0, seed);
    orders.add(p.options.map(o => o.text).join('|'));
  }
  assert.ok(orders.size >= 3, 'expected varied slot orders across seeds');
});

test('different question indices get independent shuffles', () => {
  const seen = new Set();
  for (let qIndex = 0; qIndex < 6; qIndex++) {
    const p = OS.applyPresentation(sample, 'carolina:fake', qIndex, 424242);
    seen.add(p.options.map(o => o.text).join('|'));
  }
  assert.ok(seen.size >= 2, 'expected more than one order across question indices');
});

test('applyPresentation preserves prompts and pairs images with shuffled options', () => {
  const textPresented = OS.applyPresentation(sample, 'carolina:fake', 0, 99);
  assert.equal(textPresented.prompt, sample.prompt);
  assert.match(textPresented.answer, /^[A-C], Gush Puppy$/);

  const logoSample = compileQuestion({
    prompt: 'Which team is fake?',
    options: [
      { text: 'One', image: 'img/1.png' },
      { text: 'Two', image: 'img/2.png' },
      { text: 'Three', image: 'img/3.png' },
    ],
    answer: 'Two',
  });
  const logoPresented = OS.applyPresentation(logoSample, 'carolina:places', 5, 99);
  assert.equal(logoPresented.prompt, logoSample.prompt);
  const expectedImage = { One: 'img/1.png', Two: 'img/2.png', Three: 'img/3.png' };
  logoPresented.options.forEach(({ text, image }) => {
    assert.equal(image, expectedImage[text]);
  });
  const twoIdx = logoPresented.options.findIndex(o => o.text === 'Two');
  assert.equal(logoPresented.correctIndex, twoIdx);
  assert.equal(logoPresented.answer, `${'ABC'[twoIdx]}, Two`);
});
