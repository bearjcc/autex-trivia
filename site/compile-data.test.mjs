import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '..');
const sandbox = { globalThis: {} };
sandbox.globalThis.window = sandbox.globalThis;
vm.runInNewContext(readFileSync(path.join(dir, 'compile-data.js'), 'utf8'), sandbox);
const { compileCategories } = sandbox.globalThis.TriviaCompile;

const manifest = JSON.parse(readFileSync(path.join(repo, 'data/categories.json'), 'utf8'));
const categories = manifest.files.map((f) =>
  JSON.parse(readFileSync(path.join(repo, 'data/categories', f), 'utf8')),
);

function collectEditorNotes(value, out) {
  if (Array.isArray(value)) {
    value.forEach((v) => collectEditorNotes(v, out));
  } else if (value && typeof value === 'object') {
    if (Array.isArray(value.editorNotes)) out.push(...value.editorNotes);
    Object.values(value).forEach((v) => collectEditorNotes(v, out));
  }
  return out;
}

test('editorNotes never reach compiled game data', () => {
  const data = compileCategories(categories);
  const json = JSON.stringify(data);
  assert.ok(!json.includes('editorNotes'));
  collectEditorNotes(categories, []).forEach((line) => {
    assert.ok(!json.includes(JSON.stringify(line).slice(1, -1)), `leaked: ${line}`);
  });
});

test('compiled questions keep hostNotes as an array of strings', () => {
  const data = compileCategories(categories);
  Object.values(data.stages).forEach((st) => {
    st.questions.forEach((q) => {
      assert.ok(Array.isArray(q.hostNotes));
      q.hostNotes.forEach((line) => assert.strictEqual(typeof line, 'string'));
    });
  });
});

test('compileQuestion supports pick-one and spot-the-fake option objects without display letters', () => {
  const textPick = sandbox.globalThis.TriviaCompile.compileQuestion({
    kind: 'pick-one',
    lead: 'Which one is made up?',
    options: [{ text: 'Alpha' }, { text: 'Beta' }],
    answer: 'Beta',
    hostNotes: ['Beta: FAKE'],
  });
  assert.strictEqual(textPick.kind, 'pick-one');
  assert.strictEqual(textPick.answerLetter, null);
  assert.strictEqual(textPick.answerText, 'Beta');
  assert.deepEqual(textPick.spotOptions, ['Alpha', 'Beta']);
  assert.strictEqual(textPick.spotImages, null);

  const logoPick = sandbox.globalThis.TriviaCompile.compileQuestion({
    kind: 'spot-the-fake',
    lead: 'Which team is fake?',
    options: [
      { text: 'Team A', image: 'assets/teams/a.png' },
      { text: 'Team B', image: 'assets/teams/b.png' },
    ],
    answer: 'Team B',
  });
  assert.strictEqual(logoPick.kind, 'spot-the-fake');
  assert.strictEqual(logoPick.answerLetter, null);
  assert.deepEqual(logoPick.spotImages, ['assets/teams/a.png', 'assets/teams/b.png']);
});

test('compileQuestion ignores non-array hostNotes', () => {
  const q = sandbox.globalThis.TriviaCompile.compileQuestion({
    prompt: 'Prompt',
    answer: 'Answer',
    hostNotes: 'plain string note',
  });
  assert.deepEqual(q.hostNotes, []);
});
