window.TriviaPresenterBoot = function () {
  if (window.TriviaPresenterBoot._started) return;
  window.TriviaPresenterBoot._started = true;
  const SYNC = window.TriviaHostSync;
  const STORAGE_KEY = 'autex-trivia-host-v1';
  let snapshot = null;
  let lastAt = 0;
  const openedAt = Date.now();

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function formatElapsed(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function send(type, detail) {
    SYNC?.sendCommand(type, detail || {});
  }

  function renderWaiting(message) {
    const app = document.getElementById('app');
    app.replaceChildren();
    app.appendChild(el('div', 'presenter-waiting', message));
  }

  function appendBulletNotes(parent, lines) {
    if (!lines?.length) return;
    const ul = el('ul', 'presenter-notes-list');
    lines.forEach((line) => {
      ul.appendChild(el('li', 'presenter-notes-item', line));
    });
    parent.appendChild(ul);
  }

  function actionButton(label, type) {
    const b = el('button', 'presenter-action', label);
    b.type = 'button';
    b.addEventListener('click', () => send(type));
    return b;
  }

  function renderFixedNav(app, snap) {
    const row = el('div', 'presenter-controls-fixed');
    if (snap.nextHint) row.appendChild(el('p', 'presenter-next', snap.nextHint));
    const backBtn = el('button', 'presenter-back', 'Back');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => send('back'));
    row.appendChild(backBtn);
    const nextBtn = el('button', 'presenter-advance', 'Next');
    nextBtn.type = 'button';
    nextBtn.addEventListener('click', () => send('advance'));
    row.appendChild(nextBtn);
    app.appendChild(row);
  }

  function renderBar(shell, snap) {
    const bar = el('header', 'presenter-bar');
    const title = el('div', 'presenter-bar-title');
    if (snap.stageNum) {
      const pips = el('span', 'presenter-pips');
      for (let i = 0; i < snap.stageNum; i++) pips.appendChild(el('span', 'presenter-pip'));
      title.appendChild(pips);
    }
    title.appendChild(el('span', 'presenter-category', snap.categoryLabel || 'Autex trivia'));
    if (snap.position) title.appendChild(el('span', 'presenter-position', snap.position));
    bar.appendChild(title);
    const elapsed = snap.nightStartedAt ? formatElapsed(Date.now() - snap.nightStartedAt) : '0:00';
    bar.appendChild(el('span', 'presenter-timer', elapsed));
    shell.appendChild(bar);
  }

  function renderSlideMirror(main, snap) {
    const slide = el('section', 'presenter-slide');
    if (snap.overlay?.title) slide.appendChild(el('p', 'presenter-overlay', snap.overlay.title));
    if (snap.prompt) slide.appendChild(el('p', 'presenter-question', snap.prompt));
    if (snap.options?.length) {
      const list = el('div', 'presenter-options');
      snap.options.forEach((o) => {
        const row = el('div', 'presenter-option');
        row.appendChild(el('span', 'presenter-letter', `${o.letter}.`));
        row.appendChild(document.createTextNode(` ${o.text}`));
        list.appendChild(row);
      });
      slide.appendChild(list);
    }
    if (slide.childNodes.length) main.appendChild(slide);
  }

  function renderQuestionCue(main, snap) {
    const cue = el('section', 'presenter-cue');
    const answerRow = el('div', 'presenter-answer-row');
    answerRow.appendChild(el('p', 'presenter-answer', snap.answer));
    answerRow.appendChild(
      snap.answerOnScreen
        ? el('span', 'presenter-onscreen presenter-onscreen--live', 'On screen')
        : el('span', 'presenter-onscreen', 'Not on screen'),
    );
    cue.appendChild(answerRow);
    appendBulletNotes(cue, snap.hostNotes);
    main.appendChild(cue);
  }

  function renderTiles(main, snap) {
    const cue = el('section', 'presenter-cue');
    if (snap.grid?.tiles?.length) {
      const wrap = el('div', 'presenter-tiles');
      snap.grid.tiles.forEach((t) => {
        const b = el('button', 'presenter-tile', t.label);
        b.type = 'button';
        b.disabled = !t.playable;
        b.style.gridColumn = String((t.slotIndex % 3) + 1);
        b.style.gridRow = String(Math.floor(t.slotIndex / 3) + 1);
        b.addEventListener('click', () => send('tile', { slotIndex: t.slotIndex }));
        wrap.appendChild(b);
      });
      cue.appendChild(wrap);
    }
    if (snap.grid?.shuffleEnabled) cue.appendChild(actionButton('Shuffle', 'shuffle'));
    main.appendChild(cue);
  }

  function renderScores(main, snap) {
    const cue = el('section', 'presenter-cue');
    const table = el('div', 'presenter-scores');
    const head = el('div', 'presenter-scores-line presenter-scores-head');
    head.appendChild(el('span', null, ''));
    head.appendChild(el('span', null, 'Round'));
    head.appendChild(el('span', null, 'Total'));
    table.appendChild(head);
    snap.scores.lines.forEach((line) => {
      const row = el('div', 'presenter-scores-line');
      if (line.leader) row.classList.add('presenter-scores-line--leader');
      row.appendChild(el('span', 'presenter-scores-name', line.name));
      row.appendChild(el('span', null, String(line.round)));
      row.appendChild(el('span', 'presenter-scores-total', String(line.total)));
      table.appendChild(row);
    });
    cue.appendChild(table);
    cue.appendChild(actionButton('Finish round', 'finishScores'));
    main.appendChild(cue);
  }

  function renderFromSnapshot(snap) {
    snapshot = snap;
    lastAt = snap.at || Date.now();
    const app = document.getElementById('app');
    app.replaceChildren();
    const shell = el('div', 'presenter-shell');
    renderBar(shell, snap);

    const main = el('main', 'presenter-main');
    const mode = snap.ui?.mode;
    if (mode === 'question' || mode === 'answers') {
      renderQuestionCue(main, snap);
      renderSlideMirror(main, snap);
    } else if (mode === 'grid') {
      renderTiles(main, snap);
      renderSlideMirror(main, snap);
    } else if (mode === 'scores') {
      renderScores(main, snap);
    } else if (mode === 'intro') {
      const cue = el('section', 'presenter-cue');
      cue.appendChild(el('p', 'presenter-intro', snap.hostIntro || snap.categoryLabel));
      main.appendChild(cue);
    } else if (mode === 'team-setup') {
      const cue = el('section', 'presenter-cue');
      cue.appendChild(actionButton('Continue teams', 'continueTeams'));
      main.appendChild(cue);
    }
    shell.appendChild(main);
    app.appendChild(shell);
    renderFixedNav(app, snap);
  }

  function staleCheck() {
    if (!snapshot) {
      if (Date.now() - openedAt < 3500) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          renderWaiting('Waiting for the projector window to send a live sync...');
          return;
        }
      } catch {
        /* ignore */
      }
      renderWaiting('Open the main game in the projector window, then press P there.');
      return;
    }
    if (Date.now() - lastAt > 4000) {
      renderWaiting('Projector window is not responding. Bring it back or refresh both windows.');
    }
  }

  function onSnapshot(snap) {
    if (!snap) return;
    renderFromSnapshot(snap);
  }

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
      e.preventDefault();
      send('advance');
    }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      send('back');
    }
    if ((e.key === 's' || e.key === 'S' || e.key === '0') && snapshot?.grid?.shuffleEnabled) {
      e.preventDefault();
      send('shuffle');
    }
  });

  if (location.protocol === 'file:') {
    renderWaiting(
      'Double-click start-trivia.bat in this folder, then press P in the projector window.',
    );
    return;
  }

  if (!SYNC) {
    renderWaiting('Presenter sync is not available in this browser.');
    return;
  }

  SYNC.init('presenter', { onSnapshot });
  setInterval(() => {
    if (snapshot?.nightStartedAt) {
      const timerEl = document.querySelector('.presenter-timer');
      if (timerEl) {
        timerEl.textContent = formatElapsed(Date.now() - snapshot.nightStartedAt);
      }
    }
    staleCheck();
  }, 1000);

  renderWaiting('Connect the projector window, then press P on that screen.');
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.TriviaPresenterBoot());
} else {
  window.TriviaPresenterBoot();
}