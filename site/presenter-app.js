window.TriviaPresenterBoot = function () {
  if (window.TriviaPresenterBoot._started) return;
  window.TriviaPresenterBoot._started = true;
  const SYNC = window.TriviaHostSync;
  const STORAGE_KEY = 'autex-trivia-host-v1';
  let snapshot = null;
  let lastAt = 0;
  let timerTick = null;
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

  function appendBulletNotes(parent, lines, listClass) {
    if (!lines?.length) return;
    const ul = el('ul', listClass);
    lines.forEach((line) => {
      ul.appendChild(el('li', 'presenter-notes-item', line));
    });
    parent.appendChild(ul);
  }

  function renderSecondaryControls(shell, snap) {
    const row = el('div', 'presenter-controls-secondary');
  if (snap.grid?.shuffleEnabled) {
      const sh = el('button', null, 'Shuffle');
      sh.type = 'button';
      sh.addEventListener('click', () => send('shuffle'));
      row.appendChild(sh);
    }
    if (snap.ui?.mode === 'scores') {
      const fin = el('button', null, 'Finish round');
      fin.type = 'button';
      fin.addEventListener('click', () => send('finishScores'));
      row.appendChild(fin);
    }
    if (snap.ui?.mode === 'team-setup') {
      const cont = el('button', null, 'Continue teams');
      cont.type = 'button';
      cont.addEventListener('click', () => send('continueTeams'));
      row.appendChild(cont);
    }
    if (row.childNodes.length) shell.appendChild(row);
  }

  function renderFixedNav(app) {
    const row = el('div', 'presenter-controls-fixed');
    const backBtn = el('button', null, 'Back');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => send('back'));
    row.appendChild(backBtn);
    const nextBtn = el('button', null, 'Next');
    nextBtn.type = 'button';
    nextBtn.addEventListener('click', () => send('advance'));
    row.appendChild(nextBtn);
    app.appendChild(row);
  }

  function renderTiles(shell, snap) {
    if (!snap.grid?.tiles?.length) return;
    const wrap = el('div', 'presenter-tiles');
    snap.grid.tiles.forEach((t) => {
      const b = el('button', 'presenter-tile', t.label);
      b.type = 'button';
      if (t.playable) b.classList.add('presenter-tile--playable');
      b.disabled = !t.playable;
      b.addEventListener('click', () => send('tile', { slotIndex: t.slotIndex }));
      wrap.appendChild(b);
    });
    shell.appendChild(wrap);
  }

  function renderFromSnapshot(snap) {
    snapshot = snap;
    lastAt = snap.at || Date.now();
    const app = document.getElementById('app');
    app.replaceChildren();
    const shell = el('div', 'presenter-shell');

    const meta = el('div', 'presenter-meta');
    meta.appendChild(el('div', 'presenter-category', snap.categoryLabel || 'Autex trivia'));
    const elapsed = snap.nightStartedAt ? formatElapsed(Date.now() - snap.nightStartedAt) : '0:00';
    meta.appendChild(el('div', 'presenter-timer', elapsed));
    shell.appendChild(meta);

    if (snap.overlay?.title) {
      shell.appendChild(el('p', 'presenter-status', snap.overlay.title));
    } else if (snap.ui?.status) {
      shell.appendChild(el('p', 'presenter-status', snap.ui.status));
    }

    if (snap.prompt) {
      shell.appendChild(el('div', 'presenter-question', snap.prompt));
    }

    if (snap.options?.length) {
      const list = el('div', 'presenter-options');
      snap.options.forEach((o) => {
        list.appendChild(el('div', 'presenter-option', `${o.letter}. ${o.text}`));
      });
      shell.appendChild(list);
    }

    if (snap.answer) {
      shell.appendChild(el('div', 'presenter-answer', `Answer: ${snap.answer}`));
    }

    if (snap.hostIntro) {
      shell.appendChild(el('div', 'presenter-intro', snap.hostIntro));
    }
    appendBulletNotes(shell, snap.hostNotes, 'presenter-notes-list');

    if (snap.nextHint) {
      shell.appendChild(el('p', 'presenter-next', `Next: ${snap.nextHint}`));
    }

    if (snap.scores?.lines?.length) {
      const sc = el('div', 'presenter-scores');
      snap.scores.lines.forEach((line) => {
        const row = el('div', 'presenter-scores-line');
        row.appendChild(el('span', null, line.name));
        row.appendChild(el('span', null, line.detail));
        sc.appendChild(row);
      });
      shell.appendChild(sc);
    }

    renderTiles(shell, snap);
    renderSecondaryControls(shell, snap);
    app.appendChild(shell);
    renderFixedNav(app);
  }

  function staleCheck() {
    if (!snapshot) {
      if (Date.now() - openedAt < 3500) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          renderWaiting('Waiting for the projector window to send a live sync…');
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

  if (!SYNC) {
    renderWaiting('Presenter sync is not available in this browser.');
    return;
  }

  SYNC.init('presenter', { onSnapshot });
  timerTick = setInterval(() => {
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