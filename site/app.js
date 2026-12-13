(function () {
  const DATA = window.TRIVIA_DATA;
  const STORAGE_KEY = 'autex-trivia-host-v1';
  const GRID_SIZE = DATA.gridSize || 6;

  let showHostNotes = false;
  let panelOpen = false;

  function allStageOneKeys() {
    return Object.keys(DATA.stages)
      .filter((k) => /:s1$/.test(k))
      .sort();
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function freshProgress() {
    const s1 = shuffle(allStageOneKeys());
    const slots = s1.slice(0, GRID_SIZE);
    while (slots.length < GRID_SIZE) slots.push(null);
    const pool = s1.slice(GRID_SIZE);
    return {
      version: 1,
      slots,
      pool,
      playedStages: {},
      session: null,
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshProgress();
      const p = JSON.parse(raw);
      if (!p.slots || p.slots.length !== GRID_SIZE) return freshProgress();
      return p;
    } catch {
      return freshProgress();
    }
  }

  let progress = loadProgress();

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  function nextStageKey(stageKey) {
    const [fam, st] = stageKey.split(':');
    const n = DATA.familyNextStage[fam]?.[st];
    return n || null;
  }

  function refillSlot(index) {
    if (progress.pool.length) {
      progress.slots[index] = progress.pool.shift();
    } else {
      progress.slots[index] = null;
    }
  }

  function completeStage(slotIndex, stageKey) {
    progress.playedStages[stageKey] = true;
    const sequel = nextStageKey(stageKey);
    if (sequel) progress.slots[slotIndex] = sequel;
    else refillSlot(slotIndex);
    progress.session = null;
    save();
  }

  function startStage(slotIndex, stageKey) {
    progress.session = {
      slotIndex,
      stageKey,
      phase: 'intro',
      qIndex: 0,
      answerIndex: 0,
    };
    save();
  }

  function stage() {
    const sk = progress.session?.stageKey;
    return sk ? DATA.stages[sk] : null;
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function renderGrid(root) {
    const h = el('h1', 'screen-title', 'Pick a category');
    root.appendChild(h);
    const grid = el('div', 'grid');
    progress.slots.forEach((key, i) => {
      if (!key) {
        const ph = el('div', 'tile empty');
        grid.appendChild(ph);
        return;
      }
      const st = DATA.stages[key];
      const btn = el('button', 'tile', st?.tileLabel || 'Category');
      btn.type = 'button';
      btn.addEventListener('click', () => {
        startStage(i, key);
        render();
      });
      grid.appendChild(btn);
    });
    root.appendChild(grid);
    root.appendChild(el('p', 'nav-hint', 'Choose any tile to begin.'));
  }

  function renderIntro(root, st) {
    root.appendChild(el('h1', 'screen-title', st.tileLabel));
    if (st.hostIntro) {
      root.appendChild(el('p', 'screen-sub', st.hostIntro));
    }
    root.appendChild(
      el(
        'p',
        'nav-hint',
        `${st.questions.length} question${st.questions.length === 1 ? '' : 's'}. Press space or right arrow when ready.`,
      ),
    );
  }

  function renderQuestion(root, st, q) {
    root.appendChild(el('h1', 'screen-title', st.tileLabel));
    const body = el('div', 'question-body');
    if (q.kind === 'spot-fake' && q.spotOptions?.length) {
      const ul = el('ul', 'spot-list');
      q.spotOptions.forEach((opt) => {
        ul.appendChild(el('li', null, opt));
      });
      body.appendChild(ul);
      if (q.spotImages?.length) {
        const row = el('div', 'logo-row');
        q.spotImages.forEach((src, idx) => {
          const img = document.createElement('img');
          img.src = src;
          img.alt = '';
          row.appendChild(img);
        });
        body.appendChild(row);
      }
    } else {
      body.textContent = q.prompt;
      if (q.images?.length && q.kind !== 'spot-fake') {
        const img = document.createElement('img');
        img.className = 'flag-img';
        img.src = q.images[0];
        img.alt = '';
        body.appendChild(img);
      }
    }
    root.appendChild(body);
    if (showHostNotes && q.hostNotes) {
      root.appendChild(el('div', 'host-notes', q.hostNotes));
    }
    root.appendChild(el('p', 'nav-hint', 'Space or right arrow: next. Left arrow: back.'));
  }

  function renderAnswer(root, st, q) {
    root.appendChild(el('h1', 'screen-title', st.tileLabel));
    const body = el('div', 'question-body');
    const line = el('p', null);
    line.textContent = q.prompt.length > 120 ? q.prompt.slice(0, 80) + '…' : q.prompt;
    body.appendChild(line);
    const ans = el('p', 'answer-reveal');
    ans.textContent = q.answer;
    body.appendChild(ans);
    const alsoList = (q.accept || []).filter((a) => a.length > 0 && a.length <= 48);
    if (alsoList.length) {
      const also = el('p', 'screen-sub');
      also.textContent = 'Also: ' + alsoList.join(', ');
      body.appendChild(also);
    }
    root.appendChild(body);
    if (showHostNotes && q.hostNotes) {
      root.appendChild(el('div', 'host-notes', q.hostNotes));
    }
    root.appendChild(el('p', 'nav-hint', 'Space or right arrow: next answer or back to grid.'));
  }

  function render() {
    const app = document.getElementById('app') || document.createElement('div');
    app.id = 'app';
    app.replaceChildren();
    document.body.prepend(app);

    const sess = progress.session;
    if (!sess) {
      renderGrid(app);
      return;
    }

    const st = stage();
    if (!st) {
      progress.session = null;
      save();
      renderGrid(app);
      return;
    }

    if (sess.phase === 'intro') {
      renderIntro(app, st);
      return;
    }

    const q = st.questions[sess.qIndex];
    if (sess.phase === 'question') {
      renderQuestion(app, st, q);
      return;
    }
    if (sess.phase === 'answers') {
      const aq = st.questions[sess.answerIndex];
      renderAnswer(app, st, aq);
    }
  }

  function advance() {
    const sess = progress.session;
    if (!sess) return;
    const st = stage();
    if (!st) return;

    if (sess.phase === 'intro') {
      sess.phase = 'question';
      sess.qIndex = 0;
      save();
      render();
      return;
    }

    if (sess.phase === 'question') {
      if (sess.qIndex < st.questions.length - 1) {
        sess.qIndex++;
        save();
        render();
      } else {
        sess.phase = 'answers';
        sess.answerIndex = 0;
        save();
        render();
      }
      return;
    }

    if (sess.phase === 'answers') {
      if (sess.answerIndex < st.questions.length - 1) {
        sess.answerIndex++;
        save();
        render();
      } else {
        completeStage(sess.slotIndex, sess.stageKey);
        render();
      }
    }
  }

  function back() {
    const sess = progress.session;
    if (!sess) return;
    const st = stage();
    if (!st) return;

    if (sess.phase === 'answers') {
      if (sess.answerIndex > 0) {
        sess.answerIndex--;
        save();
        render();
      } else {
        sess.phase = 'question';
        sess.qIndex = st.questions.length - 1;
        save();
        render();
      }
      return;
    }

    if (sess.phase === 'question') {
      if (sess.qIndex > 0) {
        sess.qIndex--;
        save();
        render();
      } else {
        sess.phase = 'intro';
        save();
        render();
      }
      return;
    }

    if (sess.phase === 'intro') {
      progress.session = null;
      save();
      render();
    }
  }

  function buildChrome() {
    const toolbar = el('div', 'toolbar');
    const settingsBtn = el('button', null, 'Settings');
    settingsBtn.type = 'button';
    settingsBtn.addEventListener('click', () => {
      panelOpen = !panelOpen;
      document.getElementById('settings-panel')?.classList.toggle('open', panelOpen);
    });
    toolbar.appendChild(settingsBtn);
    document.body.appendChild(toolbar);

    const panel = el('aside', 'panel');
    panel.id = 'settings-panel';
    panel.appendChild(el('h2', null, 'Settings'));

    const notesLabel = el('label');
    const notesCb = document.createElement('input');
    notesCb.type = 'checkbox';
    notesCb.checked = showHostNotes;
    notesCb.addEventListener('change', () => {
      showHostNotes = notesCb.checked;
      render();
    });
    notesLabel.appendChild(notesCb);
    notesLabel.appendChild(document.createTextNode('Show host notes on screen'));
    panel.appendChild(notesLabel);

    const exportBtn = el('button', null, 'Export progress');
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'autex-trivia-progress.json';
      a.click();
      URL.revokeObjectURL(a.href);
    });
    panel.appendChild(exportBtn);

    const importLabel = el('label', null, 'Import progress');
    const importInput = document.createElement('input');
    importInput.type = 'file';
    importInput.accept = 'application/json,.json';
    importInput.addEventListener('change', () => {
      const file = importInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          progress = JSON.parse(reader.result);
          save();
          render();
        } catch {
          alert('Could not read that file.');
        }
      };
      reader.readAsText(file);
    });
    panel.appendChild(importLabel);
    panel.appendChild(importInput);

    const resetBtn = el('button', null, 'Reset game');
    resetBtn.addEventListener('click', () => showResetDialog());
    panel.appendChild(resetBtn);

    document.body.appendChild(panel);
  }

  function showResetDialog() {
    const backdrop = el('div', 'dialog-backdrop');
    const box = el('div', 'dialog');
    box.appendChild(el('p', null, 'Clear saved progress and start a new grid?'));
    const actions = el('div', 'dialog-actions');
    const cancel = el('button', null, 'Cancel');
    const ok = el('button', null, 'Reset');
    cancel.addEventListener('click', () => backdrop.remove());
    ok.addEventListener('click', () => {
      progress = freshProgress();
      save();
      backdrop.remove();
      render();
    });
    actions.appendChild(cancel);
    actions.appendChild(ok);
    box.appendChild(actions);
    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      panelOpen = !panelOpen;
      document.getElementById('settings-panel')?.classList.toggle('open', panelOpen);
      return;
    }
    if (panelOpen && e.key === 'Escape') {
      panelOpen = false;
      document.getElementById('settings-panel')?.classList.remove('open');
      return;
    }
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
      e.preventDefault();
      advance();
    }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      back();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('.tile, .toolbar, .panel, .dialog-backdrop, input, button, label')) return;
    if (!progress.session) return;
    advance();
  });

  buildChrome();
  render();
})();