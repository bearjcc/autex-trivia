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
const { compileCategories, compileQuestion } = sandbox.globalThis.TriviaCompile;

const manifest = JSON.parse(readFileSync(path.join(repo, 'data/categories.json'), 'utf8'));
const categories = manifest.files.map((f) =>
  JSON.parse(readFileSync(path.join(repo, 'data/categories', f), 'utf8')),
);

function makeSet(title, difficulty = 1) {
  return {
    title,
    difficulty,
    hostIntro: `Name the ${title} items.`,
    questions: Array.from({ length: 6 }, (_, i) => ({
      prompt: `${title} ${i + 1}`,
      answer: `${title}-ans-${i + 1}`,
    })),
  };
}

function writeBank(t, ...cats) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'autex-bank-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  mkdirSync(path.join(tmp, 'data/categories'), { recursive: true });
  const files = cats.map((cat) => `${cat.id}.json`);
  writeFileSync(path.join(tmp, 'data/categories.json'), JSON.stringify({ files }));
  cats.forEach((cat, i) => {
    writeFileSync(path.join(tmp, 'data/categories', files[i]), JSON.stringify(cat));
  });
  return tmp;
}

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
  const set = makeSet('Notes');
  set.questions[0].editorNotes = ['Private editorial history'];
  const input = [...categories, { id: 'notes', sets: { notes: set } }];
  const data = compileCategories(input);
  assert.ok(data.stages['notes:notes']);
  const json = JSON.stringify(data);
  assert.ok(!json.includes('editorNotes'));
  collectEditorNotes(input, []).forEach((line) => {
    assert.ok(!json.includes(JSON.stringify(line).slice(1, -1)), `leaked: ${line}`);
  });
});

test('each set compiles with its own title, difficulty, intro and six questions', () => {
  const sets = { 'first-set': makeSet('First'), second: makeSet('Second', 3) };
  const { stages } = compileCategories([{ id: 'alpha', sets }]);
  assert.strictEqual(Object.keys(stages).length, 2);
  for (const [slug, set] of Object.entries(sets)) {
    const stage = stages[`alpha:${slug}`];
    assert.strictEqual(stage.tileLabel, set.title);
    assert.strictEqual(stage.difficulty, set.difficulty);
    assert.strictEqual(stage.hostIntro, set.hostIntro);
    assert.deepEqual(stage.questions.map((q) => q.answer), set.questions.map((q) => q.answer));
  }
});

test('compiled questions keep hostNotes as an array of strings', () => {
  const data = compileCategories(categories);
  assert.ok(Object.keys(data.stages).length);
  Object.values(data.stages).forEach((st) => {
    st.questions.forEach((q) => {
      assert.ok(Array.isArray(q.hostNotes));
      q.hostNotes.forEach((line) => assert.strictEqual(typeof line, 'string'));
    });
  });
});

test('compileQuestion keeps prompts and pairs option text with images without display fields', () => {
  const textPick = compileQuestion({
    prompt: 'Which one is made up?',
    options: ['Alpha', 'Beta'],
    answer: 'Beta',
    hostNotes: ['Beta: FAKE'],
  });
  assert.strictEqual(textPick.prompt, 'Which one is made up?');
  assert.strictEqual(textPick.answer, 'Beta');
  assert.deepEqual(textPick.options, [{ text: 'Alpha' }, { text: 'Beta' }]);
  assert.deepEqual(textPick.hostNotes, ['Beta: FAKE']);

  const options = [
    { text: 'Team A', image: 'assets/teams/a.png' },
    { text: 'Team B', image: 'assets/teams/b.png' },
  ];
  const logoPick = compileQuestion({ prompt: 'Which team is fake?', options, answer: 'Team B' });
  assert.strictEqual(logoPick.answer, 'Team B');
  assert.deepEqual(logoPick.options, options);
  for (const pick of [textPick, logoPick]) {
    assert.deepStrictEqual(Object.keys(pick).sort(), ['answer', 'hostNotes', 'image', 'options', 'prompt']);
  }
});

test('compileQuestion preserves a single image without adding choices', () => {
  const q = compileQuestion({ image: 'assets/flags/fiji.svg', answer: 'Fiji' });
  assert.strictEqual(q.image, 'assets/flags/fiji.svg');
  assert.strictEqual(q.answer, 'Fiji');
  assert.deepEqual(q.hostNotes, []);
  assert.ok(!('options' in q));
});

test('validateBank accepts sets, single images and both choice formats', (t) => {
  const set = makeSet('Places', 2);
  const image = 'https://example.org/flag.svg';
  set.questions[0] = { image, answer: 'Fiji' };
  set.questions[1] = { prompt: 'Name the capital.', image, answer: 'Suva', hostNotes: ['Fiji'] };
  set.questions[2] = { prompt: 'Which city?', options: ['New York', 'Suva'], answer: ' NEW  york ' };
  set.questions[3] = {
    prompt: 'Which flag?',
    options: [{ text: 'Fiji', image }, { text: 'Samoa', image }],
    answer: 'Samoa',
  };
  const tmp = writeBank(t, { id: 'alpha', sets: { 'place-names': set, rivers: makeSet('Rivers', 3) } });
  assert.deepStrictEqual(validateBank(tmp), { errors: [], warnings: [] });
  assert.deepStrictEqual(validateAssets(tmp), []);
});

test('validateBank rejects empty sets, old category fields and invalid set metadata', (t) => {
  const tmp = writeBank(
    t,
    { id: 'empty', sets: {} },
    { id: 'old', hostIntro: 'Old intro', stages: {} },
    {
      id: 'alpha',
      sets: {
        'Bad slug': { title: ' ', hostIntro: '', difficulty: 0, questions: [] },
        high: makeSet('High', 4),
        fractional: makeSet('Fractional', 1.5),
        string: makeSet('String', '2'),
        missing: { questions: null },
        nested: { ...makeSet('Nested'), variants: [] },
      },
    },
  );
  const errors = validateBank(tmp).errors.join('\n');
  assert.match(errors, /empty\.json: sets/);
  assert.match(errors, /old\.json: sets/);
  assert.match(errors, /old\.json: .*hostIntro/);
  assert.match(errors, /old\.json: .*stages/);
  assert.match(errors, /nested: .*variants/);
  for (const field of ['lowercase slug', 'title', 'hostIntro', 'difficulty', '6 questions']) {
    assert.match(errors, new RegExp(`Bad slug: .*${field}`));
  }
  for (const key of ['high', 'fractional', 'string', 'missing']) {
    assert.match(errors, new RegExp(`${key}: .*difficulty`));
  }
});

test('validateBank rejects malformed clues, host notes and retired fields in sets and spares', (t) => {
  const set = makeSet('Places');
  const clue = { prompt: 'Where?', answer: 'Here' };
  const retired = { ...clue, kind: 'standard', lead: '', images: [], accept: [], editorNotes: [] };
  set.questions = [
    retired, { answer: 'Here' }, { ...clue, answer: ' ' }, { ...clue, answer: 42 },
    { ...clue, image: ['a.svg'] }, { ...clue, hostNotes: 'plain string note' },
  ];
  const spares = { hard: [retired, { ...clue, hostNotes: null }], easy: [{ ...clue, hostNotes: [1] }] };
  const tmp = writeBank(t, { id: 'alpha', sets: { places: set }, spares });
  const errors = validateBank(tmp).errors.join('\n');
  for (const field of ['kind', 'lead', 'images', 'accept', 'editorNotes']) {
    assert.match(errors, new RegExp(`places q1: .*${field}`));
    assert.match(errors, new RegExp(`hard q1: .*${field}`));
  }
  assert.match(errors, /places q2: prompt/);
  assert.match(errors, /places q3: answer/);
  assert.match(errors, /places q4: answer/);
  assert.match(errors, /places q5: image/);
  assert.match(errors, /places q6: hostNotes/);
  assert.match(errors, /hard q2: hostNotes/);
  assert.match(errors, /easy q1: hostNotes/);
});

test('validateBank requires uniform choices and exactly one matching answer', (t) => {
  const set = makeSet('Places');
  const pick = { prompt: 'Where?', options: ['New York', 'Suva'], answer: 'Suva' };
  const image = 'https://example.org/flag.svg';
  set.questions = [
    { ...pick, prompt: undefined },
    { ...pick, image },
    { ...pick, options: ['New York', { text: 'Suva', image }] },
    { ...pick, options: [{ text: 'New York' }, { text: 'Suva', image, letter: 'B' }] },
    { ...pick, answer: 'London' },
    { ...pick, options: ['Suva', ' SUVA '] },
  ];
  const spares = {
    easy: [
      { ...pick, options: ['Suva'] },
      { ...pick, options: null },
      { ...pick, options: ['Suva', ' '] },
      { ...pick, answer: 'B' },
    ],
  };
  const tmp = writeBank(t, { id: 'alpha', sets: { places: set }, spares });
  const errors = validateBank(tmp).errors.join('\n');
  assert.match(errors, /places q1: prompt/);
  assert.match(errors, /places q2: .*image/);
  assert.match(errors, /places q3 .*all strings/);
  assert.match(errors, /places q4 .*image/);
  assert.match(errors, /places q4 .*letter/);
  assert.match(errors, /places q5: .*0 matches/);
  assert.match(errors, /places q6: .*2 matches/);
  assert.match(errors, /easy q1: options/);
  assert.match(errors, /easy q2: options/);
  assert.match(errors, /easy q3 .*option text/);
  assert.match(errors, /easy q4: .*not letter/);
});

test('validateBank rejects a missing files list', (t) => {
  const tmp = writeBank(t);
  writeFileSync(path.join(tmp, 'data/categories.json'), JSON.stringify({}));
  assert.ok(validateBank(tmp).errors.some((e) => e.includes('missing or empty "files"')));
});

test('validateBank catches reversed clues, aliases and repeated choices across playable sets', (t) => {
  const first = makeSet('First');
  const next = makeSet('Next');
  first.questions[0] = { prompt: 'Vladimir Putin', answer: 'Russia' };
  next.questions[0] = { prompt: 'President of Russia', answer: 'VLADIMIR  PUTIN / Putin' };
  first.questions[1] = { prompt: 'Capital?', answer: 'Wellington / Wellington Harbour' };
  first.questions[2] = { prompt: '  CAPITAL ', options: ['Wellington', 'Hamilton'], answer: 'Wellington' };
  next.questions[1] = { prompt: 'capital', answer: 'Suva' };
  next.questions[2] = { prompt: 'Capital?', options: ['Hamilton', 'Wellington'], answer: 'Hamilton' };
  const tmp = writeBank(t, { id: 'alpha', sets: { first, next } });
  const { errors, warnings } = validateBank(tmp);
  assert.strictEqual(errors.length, 4);
  assert.match(errors.join('\n'), /vladimir putin.*first q1.*next q1/i);
  assert.match(errors.join('\n'), /duplicate answer.*wellington.*first q2.*first q3/i);
  assert.match(errors.join('\n'), /duplicate question.*first q2.*next q2/);
  assert.match(errors.join('\n'), /duplicate question.*first q3.*next q3/);
  assert.strictEqual(warnings.length, 1);
  assert.match(warnings[0], /russia.*next q1.*first q1/i);
});

test('validateBank distinguishes images and checks whole names across families', (t) => {
  const first = makeSet('First');
  const next = makeSet('Next');
  first.questions[0] = { prompt: 'Name the country', image: 'https://example.org/a.svg', answer: 'Fiji' };
  first.questions[1] = { prompt: 'Name the country', image: 'https://example.org/b.svg', answer: 'Samoa' };
  first.questions[2] = { prompt: 'Who leads Samoa?', answer: 'Someone' };
  first.questions[3] = { prompt: 'Samoan capital', answer: 'Apia' };
  first.questions[4].prompt = 'Putin';
  next.questions[0].answer = 'Name the country';
  next.questions[1].answer = 'Vladimir Putin';
  const tmp = writeBank(t, { id: 'alpha', sets: { first } }, { id: 'beta', sets: { next } });
  const { errors, warnings } = validateBank(tmp);
  assert.strictEqual(errors.length, 2);
  assert.ok(errors.every((e) => /name the country.*beta\.json/i.test(e)));
  assert.strictEqual(warnings.length, 2);
  assert.match(warnings.join('\n'), /samoa.*first q3.*first q2/i);
  assert.match(warnings.join('\n'), /putin.*first q5.*next q2/i);
});

test('validateBank compares accented variants once per clue and checks for self-reveals', (t) => {
  const set = makeSet('Names');
  set.questions[1] = { prompt: 'Heaviest parrot', answer: 'K\u0101k\u0101p\u014d / Kakapo' };
  set.questions[2] = { prompt: 'KAKAPO!', answer: 'Night parrot' };
  set.questions[3] = { prompt: 'kiwi', answer: 'Kiwi / kiwifruit' };
  const { errors, warnings } = validateBank(writeBank(t, { id: 'birds', sets: { names: set } }));
  assert.strictEqual(errors.length, 1);
  assert.match(errors[0], /kakapo.*names q3.*names q2/);
  assert.strictEqual(warnings.length, 1);
  assert.match(warnings[0], /names q4.*own answer/);
});

test('validators check set, option and spare images but exclude spares from duplicate answers', (t) => {
  const alpha = makeSet('Alpha');
  const beta = makeSet('Beta');
  alpha.questions[0].answer = 'Shared answer';
  beta.questions[0].answer = 'Shared answer';
  alpha.questions[1].image = 'assets/missing-question.png';
  beta.questions[5] = {
    prompt: 'Which is fake?',
    options: [
      { text: 'Real', image: 'assets/missing-real.png' },
      { text: 'Fake', image: 'assets/missing-fake.png' },
    ],
    answer: 'Fake',
  };
  const spare = { prompt: 'Spare', answer: 'Spare Only' };
  const tmp = writeBank(
    t,
    { id: 'alpha', sets: { first: alpha }, spares: { easy: [spare] } },
    { id: 'beta', sets: { first: beta }, spares: { easy: [{ ...spare, image: 'assets/missing-spare.png' }] } },
  );
  const bank = validateBank(tmp);
  assert.strictEqual(bank.errors.filter((e) => e.includes('shared answer')).length, 1);
  assert.ok(![...bank.errors, ...bank.warnings].some((e) => e.includes('spare only')));
  assert.strictEqual(bank.errors.length, 5);
  const assets = validateAssets(tmp);
  assert.strictEqual(assets.length, 4);
  for (const errors of [bank.errors, assets]) {
    for (const name of ['question', 'real', 'fake', 'spare']) {
      assert.strictEqual(errors.filter((e) => e.includes(`missing-${name}.png`)).length, 1);
    }
  }
});
