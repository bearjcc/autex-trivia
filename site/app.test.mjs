import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { STORAGE_KEY, loadCompiledBank, makeProgress, makeSession } from './test-helpers.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));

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
  const { categories } = loadCompiledBank();
  const DATA = sandbox.TriviaCompile.compileCategories(categories);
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
      focus() {
        el._focused = (el._focused || 0) + 1;
      },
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
    querySelector(sel) {
      return findAll(body, sel)[0] || null;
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
    JSON.stringify({ ...valid, pool: ['iso:s1'] }),
    JSON.stringify({ ...valid, session: makeSession(valid.slots[1]) }),
    JSON.stringify({ ...valid, session: makeSession(valid.slots[0], { qIndex: 6 }) }),
    JSON.stringify({ ...valid, session: { slotIndex: 0, stageKey: 'nope:s1', phase: 'intro', qIndex: 0, answerIndex: 0, answerReveal: 0 } }),
    JSON.stringify({ ...valid, shuffleRoulette: { phase: 'roulette' } }),
  ]) {
    assert.throws(() => HP.parseProgress(bad, DATA, SD));
  }

  const brokenBoard = {
    ...valid,
    playedStages: { 'countries:flags': true },
    slots: ['countries:outlines', 'countries:outlines', ...valid.slots.slice(2)],
    pool: ['countries:flags', ...valid.pool],
  };
  const repaired = HP.parseProgress(JSON.stringify(brokenBoard), DATA, SD);
  assert.ok(SD.boardIsValid(repaired.slots, repaired.playedStages, DATA.stages));
  assert.ok(!repaired.pool.includes('countries:flags'));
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
  store.set(STORAGE_KEY, JSON.stringify(live));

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
  assert.equal(JSON.parse(store.get(STORAGE_KEY)).teams[0].name, 'Live Team');

  // Valid import replaces live game and updates stored progress
  const imported = HP.createFreshProgress(DATA, SD, OS);
  imported.teams = [{ id: 't9', name: 'Imported Team' }];
  imported.teamsReady = true;
  imported.optionSessionSeed = 222222;
  fileInputs[0].files = [{ text: JSON.stringify(imported) }];
  fileInputs[0].dispatch('change');
  const afterImport = JSON.parse(store.get(STORAGE_KEY));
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
  const afterReset = JSON.parse(store.get(STORAGE_KEY));
  assert.equal(afterReset.teams.length, 0);
  assert.equal(afterReset.optionSessionSeed, 333333);
});

test('rankScores handles zero scores, tied leaders, and alphabetical tie-break', () => {
  const { HP } = makeSandbox();
  const teams = [
    { id: 't2', name: 'Zeta' },
    { id: 't1', name: 'Alpha' },
    { id: 't3', name: 'Beta' },
  ];

  const allZero = HP.rankScores(teams, [], { t1: 0, t2: 0, t3: 0 });
  assert.deepEqual(
    allZero.rows.map((r) => [r.name, r.total, r.leader]),
    [
      ['Alpha', 0, false],
      ['Beta', 0, false],
      ['Zeta', 0, false],
    ],
  );

  const rounds = [{ id: 'r1', stageKey: 'music:artists', tileLabel: 'Music', scores: { t1: 3, t2: 4, t3: 1 } }];
  const tied = HP.rankScores(teams, rounds, { t1: 2, t2: 1, t3: 2 });
  assert.deepEqual(
    tied.rows.map((r) => [r.name, r.round, r.total, r.leader]),
    [
      ['Alpha', 2, 5, true],
      ['Zeta', 1, 5, true],
      ['Beta', 2, 3, false],
    ],
  );
  assert.equal(tied.byTeamId.t1.leader, true);
  assert.equal(tied.byTeamId.t2.leader, true);
  assert.equal(tied.byTeamId.t3.leader, false);
});

test('a new night keeps the drawn set and history without changing the old bank save', () => {
  const { sandbox, DATA } = makeSandbox();
  const dom = createFakeDom();
  const p = makeProgress(DATA, {
    playedStages: { 'greek-roots:poly': true },
    session: makeSession('greek-roots:iso', { phase: 'scores', draftScores: { t1: 5 } }),
  });
  const store = new Map([[STORAGE_KEY, JSON.stringify(p)], ['autex-trivia-host-v1', 'old save']]);
  sandbox.document = dom.document;
  sandbox.localStorage = { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) };
  sandbox.TRIVIA_DATA = DATA;
  sandbox.TriviaHostBoot();
  dom.app.querySelector('.scores-round-input').dispatch('keydown', { key: 'Enter', preventDefault() {} });
  const scored = JSON.parse(store.get(STORAGE_KEY));
  assert.ok(['greek-roots:mono', 'greek-roots:bi-di', 'greek-roots:hyper'].includes(scored.slots[0]));
  const settings = dom.document.getElementById('settings-panel');
  settings.querySelectorAll('button').find(b => b.textContent === 'Start a new night').dispatch('click');
  const next = JSON.parse(store.get(STORAGE_KEY));
  assert.deepEqual(next.slots, scored.slots);
  assert.deepEqual(next.pool, scored.pool);
  assert.deepEqual(next.playedStages, { 'greek-roots:poly': true, 'greek-roots:iso': true });
  assert.deepEqual(next.rounds, []);
  assert.equal(next.archives[0].rounds[0].tileLabel, 'ISO');
  assert.equal(store.get('autex-trivia-host-v1'), 'old save');
});

test('scores screen updates totals in place and preserves Enter keyboard order', () => {
  const { sandbox, DATA, SD, OS, HP } = makeSandbox();
  const dom = createFakeDom();
  const store = new Map();

  const p = HP.createFreshProgress(DATA, SD, OS);
  const stageKey = p.slots[0];
  p.teams = [
    { id: 't1', name: 'Alpha' },
    { id: 't2', name: 'Beta' },
  ];
  p.teamsReady = true;
  p.revealed = Array(9).fill(true);
  p.openingRevealDone = true;
  p.openingNext = 9;
  p.session = {
    slotIndex: 0,
    stageKey,
    phase: 'scores',
    draftScores: { t1: 0, t2: 0 },
  };
  store.set(STORAGE_KEY, JSON.stringify(p));

  sandbox.document = dom.document;
  sandbox.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };
  sandbox.TRIVIA_DATA = DATA;
  sandbox.TriviaHostBoot();

  const inputsBefore = dom.app.querySelectorAll('.scores-round-input');
  assert.equal(inputsBefore.length, 2);
  // Zero scores -> no leader class
  assert.equal(dom.app.querySelectorAll('.scores-row--leader').length, 0);

  // Type score for Beta (second row) -> total updates in place, same input nodes remain
  inputsBefore[1].value = '5';
  inputsBefore[1].dispatch('input');
  const inputsAfter = dom.app.querySelectorAll('.scores-round-input');
  assert.strictEqual(inputsAfter[0], inputsBefore[0]);
  assert.strictEqual(inputsAfter[1], inputsBefore[1]);
  const totals = dom.app.querySelectorAll('.scores-total');
  assert.equal(totals[0].textContent, '0');
  assert.equal(totals[1].textContent, '5');
  assert.equal(dom.app.querySelectorAll('.scores-row--leader').length, 1);

  // Tie Alpha at 5 -> both rows become leaders in place
  inputsBefore[0].value = '5';
  inputsBefore[0].dispatch('input');
  assert.equal(dom.app.querySelectorAll('.scores-row--leader').length, 2);

  // Enter on input 0 focuses input 1; Enter on input 1 finishes the round
  inputsBefore[0].dispatch('keydown', { key: 'Enter', preventDefault() {} });
  assert.equal(inputsBefore[1]._focused, 1);
  inputsBefore[1].dispatch('keydown', { key: 'Enter', preventDefault() {} });
  const saved = JSON.parse(store.get(STORAGE_KEY));
  assert.equal(saved.session, null);
  assert.equal(saved.rounds.length, 1);
  assert.deepEqual(saved.rounds[0].scores, { t1: 5, t2: 5 });
});

test('board disables tiles and rejects presenter tile commands during roulette and landed hold', () => {
  for (const roulette of [
    { phase: 'roulette', targetSlot: 0, targetStageKey: 'music:artists', schedule: [0, 1, 0], step: 1, highlight: 0 },
    { phase: 'roulette', targetSlot: 0, targetStageKey: 'music:artists', schedule: [0, 1, 0], step: 3, highlight: 0 },
    { phase: 'landed', targetSlot: 0, targetStageKey: 'music:artists', schedule: [0, 1, 0], step: 3, highlight: 0 },
  ]) {
    const { sandbox, DATA, SD, OS, HP } = makeSandbox();
    const dom = createFakeDom();
    const store = new Map();
    const snapshots = [];
    let onCommand = null;

    const p = HP.createFreshProgress(DATA, SD, OS);
    p.teams = [{ id: 't1', name: 'Alpha' }];
    p.teamsReady = true;
    p.revealed = Array(9).fill(true);
    p.openingRevealDone = true;
    p.openingNext = 9;
    roulette.targetStageKey = p.slots[0];
    p.shuffleRoulette = roulette;
    store.set(STORAGE_KEY, JSON.stringify(p));

    sandbox.setTimeout = () => 1;
    sandbox.clearTimeout = () => {};
    sandbox.document = dom.document;
    sandbox.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    };
    sandbox.TriviaHostSync = {
      init(_role, handlers) {
        onCommand = handlers.onCommand;
      },
      publishSnapshot(snap) {
        snapshots.push(snap);
      },
    };
    sandbox.TRIVIA_DATA = DATA;
    sandbox.TriviaHostBoot();

    // Projector tiles and shuffle button are disabled
    const tileBtns = dom.app.querySelectorAll('.tile--filled');
    assert.ok(tileBtns.length > 0);
    tileBtns.forEach((btn) => assert.equal(btn.disabled, true));
    const shuffleBtn = dom.app.querySelector('.shuffle-bar');
    assert.equal(shuffleBtn.disabled, true);

    // Presenter snapshot marks tiles unplayable and shuffle disabled
    const snap = snapshots[snapshots.length - 1];
    assert.equal(snap.grid.shuffleEnabled, false);
    assert.ok(snap.grid.tiles.length > 0);
    snap.grid.tiles.forEach((t) => assert.equal(t.playable, false));

    // Remote tile command is ignored while roulette / landed hold is active
    onCommand({ type: 'tile', slotIndex: 0, source: 'presenter' });
    const saved = JSON.parse(store.get(STORAGE_KEY));
    assert.equal(saved.session, null);
  }
});

test('presenter boots directly from sync without question data, guides file:// opens, and reconnects', () => {
  function bootPresenter(protocol) {
    const dom = createFakeDom();
    const sent = [];
    let onSnapshot = null;
    let tickFn = null;
    let now = 10000;
    const sandbox = {
      globalThis: {},
      console,
      Date: { now: () => now },
      Math,
      String,
      Number,
      Boolean,
      Array,
      Object,
      JSON,
      setInterval: (fn) => {
        tickFn = fn;
        return 1;
      },
      clearInterval: () => {},
      document: { ...dom.document, readyState: 'complete' },
      location: { protocol },
      localStorage: { getItem: () => null },
      TriviaHostSync: {
        init(role, handlers) {
          assert.equal(role, 'presenter');
          onSnapshot = handlers.onSnapshot;
        },
        sendCommand(type, detail) {
          sent.push({ type, detail });
        },
      },
    };
    sandbox.globalThis = sandbox;
    sandbox.window = sandbox;
    vm.runInNewContext(readFileSync(path.join(dir, 'presenter-app.js'), 'utf8'), sandbox);
    return { dom, sent, getOnSnapshot: () => onSnapshot, tick: () => tickFn && tickFn(), setNow: (t) => { now = t; } };
  }

  // file:// shows direct-open guidance without starting sync
  const fileRun = bootPresenter('file:');
  assert.equal(fileRun.getOnSnapshot(), null);
  assert.match(fileRun.dom.app.querySelector('.presenter-waiting').textContent, /start-trivia\.bat/);

  // http: starts directly from sync (no TRIVIA_DATA), renders snapshot, sends 1 command per click, and reconnects after stale
  const httpRun = bootPresenter('http:');
  assert.ok(httpRun.getOnSnapshot());
  assert.ok(httpRun.dom.app.querySelector('.presenter-waiting'));

  const snap = {
    at: 10000,
    nightStartedAt: 9000,
    categoryLabel: 'Countries',
    difficulty: 1,
    position: 'Question 1 of 6',
    prompt: 'Name the country',
    answer: 'Fiji',
    answerOnScreen: false,
    hostNotes: ['Pacific warm-up'],
    hostIntro: '',
    nextHint: 'Next question',
    options: [],
    overlay: null,
    ui: { mode: 'question' },
    grid: { shuffleEnabled: false, tiles: [] },
    scores: { lines: [] },
  };
  httpRun.getOnSnapshot()(snap);
  assert.equal(httpRun.dom.app.querySelector('.presenter-answer').textContent, 'Fiji');
  assert.equal(httpRun.dom.app.querySelector('.presenter-question').textContent, 'Name the country');

  httpRun.dom.app.querySelector('.presenter-advance').dispatch('click');
  httpRun.dom.app.querySelector('.presenter-back').dispatch('click');
  assert.deepEqual(
    httpRun.sent.map((c) => c.type),
    ['advance', 'back'],
  );

  // Stale (>4s) shows reconnect message, fresh snapshot restores view
  httpRun.setNow(15000);
  httpRun.tick();
  assert.match(httpRun.dom.app.querySelector('.presenter-waiting').textContent, /not responding/);
  httpRun.getOnSnapshot()({ ...snap, at: 15000 });
  assert.equal(httpRun.dom.app.querySelector('.presenter-answer').textContent, 'Fiji');
});

test('shared test-helpers fixtures match current progress schema', () => {
  const { DATA, SD, HP } = makeSandbox();
  const board = makeProgress(DATA);
  const validatedBoard = HP.validateProgress(board, DATA, SD);
  assert.equal(validatedBoard.slots.length, 9);

  const stageKey = board.slots[0];
  const mid = makeProgress(DATA, { session: makeSession(stageKey, { phase: 'question', qIndex: 2 }) });
  const validatedMid = HP.validateProgress(mid, DATA, SD);
  assert.equal(validatedMid.session.stageKey, stageKey);
  assert.equal(validatedMid.session.qIndex, 2);
});
