import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '..');

function loadBank() {
  const manifest = JSON.parse(readFileSync(path.join(repo, 'data/categories.json'), 'utf8'));
  return manifest.files.map((f) =>
    JSON.parse(readFileSync(path.join(repo, 'data/categories', f), 'utf8')),
  );
}

function makeSandbox() {
  const sandbox = {
    globalThis: {},
    setTimeout,
    clearTimeout,
    console,
    Math,
    Date,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    Error,
    Promise,
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.matchMedia = () => ({ matches: true });
  sandbox.requestAnimationFrame = () => {};
  for (const file of ['compile-data.js', 'shuffle-deal.js', 'option-shuffle.js', 'reveal.js', 'app.js']) {
    vm.runInNewContext(readFileSync(path.join(dir, file), 'utf8'), sandbox);
  }
  const DATA = sandbox.TriviaCompile.compileCategories(loadBank());
  return {
    sandbox,
    DATA,
    SD: sandbox.ShuffleDeal,
    OS: sandbox.TriviaOptionShuffle,
    HP: sandbox.TriviaHostProgress,
  };
}

function createFakeDom() {
  const docListeners = {};
  const byId = new Map();

  function makeEl(tag) {
    const classes = new Set();
    const listeners = {};
    const children = [];
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      type: '',
      value: '',
      checked: false,
      disabled: false,
      textContent: '',
      style: { setProperty() {} },
      dataset: {},
      children,
      childNodes: children,
      files: [],
      classList: {
        add(...cs) {
          cs.forEach((c) => classes.add(c));
        },
        remove(...cs) {
          cs.forEach((c) => classes.delete(c));
        },
        toggle(c, force) {
          if (force === undefined) {
            if (classes.has(c)) classes.delete(c);
            else classes.add(c);
          } else if (force) classes.add(c);
          else classes.delete(c);
        },
        contains(c) {
          return classes.has(c);
        },
      },
      get className() {
        return [...classes].join(' ');
      },
      set className(v) {
        classes.clear();
        String(v || '')
          .split(/\s+/)
          .filter(Boolean)
          .forEach((c) => classes.add(c));
      },
      appendChild(child) {
        children.push(child);
        if (child && child.id) byId.set(child.id, child);
        return child;
      },
      prepend(child) {
        children.unshift(child);
        if (child && child.id) byId.set(child.id, child);
        return child;
      },
      replaceChildren(...items) {
        children.length = 0;
        items.forEach((item) => children.push(item));
      },
      remove() {
        const idx = body.children.indexOf(el);
        if (idx >= 0) body.children.splice(idx, 1);
      },
      addEventListener(type, fn) {
        (listeners[type] ||= []).push(fn);
      },
      dispatch(type, ev = {}) {
        (listeners[type] || []).forEach((fn) => fn(ev));
      },
      querySelector(sel) {
        return findAll(el, sel)[0] || null;
      },
      querySelectorAll(sel) {
        return findAll(el, sel);
      },
      focus() {},
      closest() {
        return null;
      },
    };
    return el;
  }

  function matches(node, sel) {
    if (!node || !node.classList) return false;
    if (sel.startsWith('.')) return node.classList.contains(sel.slice(1));
    if (sel.startsWith('#')) return node.id === sel.slice(1);
    return node.tagName === sel.toUpperCase();
  }

  function findAll(root, sel, out = []) {
    for (const c of root.children || []) {
      if (matches(c, sel)) out.push(c);
      findAll(c, sel, out);
    }
    return out;
  }

  const body = makeEl('body');
  const app = makeEl('div');
  app.id = 'app';
  byId.set('app', app);
  body.appendChild(app);

  const document = {
    body,
    createElement: makeEl,
    createTextNode(text) {
      return { nodeType: 3, textContent: String(text) };
    },
    getElementById(id) {
      return byId.get(id) || null;
    },
    addEventListener(type, fn) {
      (docListeners[type] ||= []).push(fn);
    },
    querySelectorAll(sel) {
      return findAll(body, sel);
    },
  };

  return { document, body, app, docListeners };
}

test('fresh progress round-trips through JSON export and parseProgress', () => {
  const { DATA, SD, OS, HP } = makeSandbox();
  const fresh = HP.createFreshProgress(DATA, SD, OS);
  assert.equal('version' in fresh, false);
  assert.equal('teamSetupMode' in fresh, false);
  assert.equal(fresh.slots.length, 9);
  assert.equal(fresh.revealed.length, 9);
  assert.equal(fresh.shuffleRoulette, null);

  const exported = JSON.stringify(fresh);
  const imported = HP.parseProgress(exported, DATA, SD);
  assert.deepEqual(imported, fresh);
});

test('reload during play preserves active question and score sessions', () => {
  const { DATA, SD, OS, HP } = makeSandbox();
  const fresh = HP.createFreshProgress(DATA, SD, OS);
  const stageKey = fresh.slots[0];
  const midQuestion = {
    ...fresh,
    teams: [{ id: 't1', name: 'Kowhai' }],
    teamsReady: true,
    revealed: Array(9).fill(true),
    openingRevealDone: true,
    openingNext: 9,
    nightStartedAt: 1700000000000,
    session: {
      slotIndex: 0,
      stageKey,
      phase: 'question',
      qIndex: 3,
      answerIndex: 0,
      answerReveal: 0,
    },
  };
  const reloadedQ = HP.parseProgress(JSON.stringify(midQuestion), DATA, SD);
  assert.equal(reloadedQ.session.phase, 'question');
  assert.equal(reloadedQ.session.qIndex, 3);
  assert.equal(reloadedQ.optionSessionSeed, fresh.optionSessionSeed);

  const midScores = {
    ...midQuestion,
    session: {
      slotIndex: 0,
      stageKey,
      phase: 'scores',
      draftScores: { t1: 4 },
    },
  };
  const reloadedS = HP.parseProgress(JSON.stringify(midScores), DATA, SD);
  assert.equal(reloadedS.session.phase, 'scores');
  assert.equal(reloadedS.session.draftScores.t1, 4);
});

test('parseProgress rejects invalid inputs and repairs invalid board state', () => {
  const { DATA, SD, OS, HP } = makeSandbox();
  const valid = HP.createFreshProgress(DATA, SD, OS);

  for (const bad of [
    '{not json',
    'null',
    '{}',
    JSON.stringify({ ...valid, slots: [] }),
    JSON.stringify({ ...valid, revealed: [true] }),
    JSON.stringify({ ...valid, optionSessionSeed: 'bad' }),
    JSON.stringify({ ...valid, session: { slotIndex: 0, stageKey: 'nope:s1', phase: 'intro', qIndex: 0, answerIndex: 0, answerReveal: 0 } }),
    JSON.stringify({ ...valid, shuffleRoulette: { phase: 'roulette' } }),
  ]) {
    assert.throws(() => HP.parseProgress(bad, DATA, SD));
  }

  const brokenBoard = {
    ...valid,
    playedStages: { 'countries:s1': true },
    slots: ['countries:s2', 'countries:s2', ...valid.slots.slice(2)],
    pool: ['countries:s1', ...valid.pool],
  };
  const repaired = HP.parseProgress(JSON.stringify(brokenBoard), DATA, SD);
  assert.ok(SD.boardIsValid(repaired.slots, repaired.playedStages, DATA.stages, DATA.familyNextStage));
  assert.ok(!repaired.pool.includes('countries:s1'));
});

test('host import validates before replacing live game and reset refreshes option seed', () => {
  const { sandbox, DATA, SD, OS, HP } = makeSandbox();
  const dom = createFakeDom();
  const store = new Map();
  const alerts = [];

  const live = HP.createFreshProgress(DATA, SD, OS);
  live.teams = [{ id: 't1', name: 'Live Team' }];
  live.teamsReady = true;
  live.revealed = Array(9).fill(true);
  live.openingRevealDone = true;
  live.openingNext = 9;
  live.optionSessionSeed = 111111;
  store.set('autex-trivia-host-v1', JSON.stringify(live));

  sandbox.document = dom.document;
  sandbox.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };
  sandbox.alert = (msg) => alerts.push(msg);
  sandbox.FileReader = class {
    readAsText(file) {
      this.result = file.text;
      this.onload();
    }
  };
  sandbox.TRIVIA_DATA = DATA;
  sandbox.TriviaHostBoot();

  // Attempt invalid import -> alert fires, live game stays intact
  const panel = dom.document.getElementById('settings-panel');
  const fileInputs = panel.querySelectorAll('input').filter((i) => i.type === 'file');
  assert.equal(fileInputs.length, 1);
  fileInputs[0].files = [{ text: JSON.stringify({ slots: [] }) }];
  fileInputs[0].dispatch('change');
  assert.equal(alerts.length, 1);
  assert.equal(JSON.parse(store.get('autex-trivia-host-v1')).teams[0].name, 'Live Team');

  // Valid import replaces live game and updates stored progress
  const imported = HP.createFreshProgress(DATA, SD, OS);
  imported.teams = [{ id: 't9', name: 'Imported Team' }];
  imported.teamsReady = true;
  imported.optionSessionSeed = 222222;
  fileInputs[0].files = [{ text: JSON.stringify(imported) }];
  fileInputs[0].dispatch('change');
  const afterImport = JSON.parse(store.get('autex-trivia-host-v1'));
  assert.equal(afterImport.teams[0].name, 'Imported Team');
  assert.equal(afterImport.optionSessionSeed, 222222);

  // Reset replaces progress and changes optionSessionSeed
  const resetBtn = panel.querySelectorAll('button').find((b) => b.textContent === 'Reset game');
  assert.ok(resetBtn);
  resetBtn.dispatch('click');
  const okBtn = dom.body.querySelectorAll('button').find((b) => b.textContent === 'Reset');
  assert.ok(okBtn);
  const origCreate = OS.createSessionSeed;
  OS.createSessionSeed = () => 333333;
  try {
    okBtn.dispatch('click');
  } finally {
    OS.createSessionSeed = origCreate;
  }
  const afterReset = JSON.parse(store.get('autex-trivia-host-v1'));
  assert.equal(afterReset.teams.length, 0);
  assert.equal(afterReset.optionSessionSeed, 333333);
});
