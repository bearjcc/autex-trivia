import assert from 'node:assert';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { test } from 'node:test';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateBank } from '../tools/check-data.mjs';
import { validateAssets } from '../tools/validate-assets.mjs';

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

test('validateBank rejects missing manifest files and keeps spares out of duplicate-answer warnings', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'autex-bank-'));
  try {
    mkdirSync(path.join(tmp, 'data/categories'), { recursive: true });
    writeFileSync(path.join(tmp, 'data/categories.json'), JSON.stringify({}));
    const missingFiles = validateBank(tmp);
    assert.ok(missingFiles.errors.some((e) => e.includes('missing or empty "files"')));

    const makeQs = (prefix, sharedAnswer) =>
      Array.from({ length: 6 }, (_, i) => ({
        prompt: `${prefix} ${i + 1}`,
        answer: i === 0 && sharedAnswer ? sharedAnswer : `${prefix}-ans-${i + 1}`,
      }));

    writeFileSync(
      path.join(tmp, 'data/categories.json'),
      JSON.stringify({ files: ['alpha.json', 'beta.json'] }),
    );
    writeFileSync(
      path.join(tmp, 'data/categories/alpha.json'),
      JSON.stringify({
        id: 'alpha',
        title: 'Alpha',
        stages: { s1: makeQs('a', 'Shared Stage') },
        spares: { hard: [{ prompt: 'Spare', answer: 'Spare Only' }, { prompt: 'Spare 2', answer: 'Spare Two' }] },
      }),
    );
    writeFileSync(
      path.join(tmp, 'data/categories/beta.json'),
      JSON.stringify({
        id: 'beta',
        title: 'Beta',
        stages: {
          s1: [
            ...makeQs('b', 'Shared Stage').slice(0, 5),
            {
              kind: 'spot-the-fake',
              lead: 'Which is fake?',
              options: [
                { text: 'Real', image: 'assets/missing-real.png' },
                { text: 'Fake', image: 'assets/missing-fake.png' },
              ],
              answer: 'Fake',
            },
          ],
        },
        spares: { hard: [{ prompt: 'Dup spare', answer: 'Spare Only' }, { prompt: 'Spare B', answer: 'Spare B' }] },
      }),
    );

    const bank = validateBank(tmp);
    assert.equal(bank.warnings.filter((w) => w.includes('shared stage')).length, 1);
    assert.equal(bank.warnings.filter((w) => w.includes('spare only')).length, 0);
    assert.equal(bank.errors.filter((e) => e.includes('missing-real.png')).length, 1);
    assert.equal(bank.errors.filter((e) => e.includes('missing-fake.png')).length, 1);

    const assetErrors = validateAssets(tmp);
    assert.equal(assetErrors.length, 2);
    assert.equal(assetErrors.filter((e) => e.includes('missing-real.png')).length, 1);
    assert.equal(assetErrors.filter((e) => e.includes('missing-fake.png')).length, 1);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
