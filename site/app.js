(function (global) {
  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function isInt(v) {
    return typeof v === 'number' && Number.isInteger(v);
  }

  function emptyRevealState(gridSize) {
    return {
      revealed: Array(gridSize).fill(false),
      openingRevealDone: false,
      openingNext: 0,
      pendingRevealSlot: null,
      splashSlot: null,
      splashTitle: null,
    };
  }

  function createFreshProgress(data, SD, OS) {
    const gridSize = data.gridSize || 9;
    const playedStages = {};
    const eligible = SD.freshNightEligibleKeys(playedStages, data.stages, data.familyNextStage);
    const { slots, pool } = SD.dealSlotsFromPool(
      eligible,
      gridSize,
      data.stages,
      playedStages,
      data.familyNextStage,
    );
    return {
      slots,
      pool,
      playedStages,
      session: null,
      teams: [],
      teamsReady: false,
      rounds: [],
      archives: [],
      questionReveals: {},
      ...emptyRevealState(gridSize),
      shuffleRoulette: null,
      optionSessionSeed: OS.createSessionSeed() >>> 0,
      nightStartedAt: null,
    };
  }

  function isValidSession(s, data, gridSize) {
    if (!isPlainObject(s)) return false;
    if (!isInt(s.slotIndex) || s.slotIndex < 0 || s.slotIndex >= gridSize) return false;
    if (typeof s.stageKey !== 'string' || !data.stages[s.stageKey]) return false;
    if (s.phase === 'scores') return isPlainObject(s.draftScores);
    if (s.phase !== 'intro' && s.phase !== 'question' && s.phase !== 'answers') return false;
    return isInt(s.qIndex) && isInt(s.answerIndex) && isInt(s.answerReveal);
  }

  function isValidRoulette(r, gridSize) {
    if (!isPlainObject(r)) return false;
    if (r.phase !== 'reveal' && r.phase !== 'roulette' && r.phase !== 'landed') return false;
    if (!isInt(r.targetSlot) || r.targetSlot < 0 || r.targetSlot >= gridSize) return false;
    if (typeof r.targetStageKey !== 'string' || !r.targetStageKey) return false;
    if (!Array.isArray(r.schedule) || !r.schedule.every(isInt)) return false;
    if (!isInt(r.step)) return false;
    if (r.highlight !== null && !isInt(r.highlight)) return false;
    return true;
  }

  function validateProgressShape(raw, data) {
    const gridSize = data.gridSize || 9;
    if (!isPlainObject(raw)) throw new Error('progress must be an object');
    if (
      !Array.isArray(raw.slots) ||
      raw.slots.length !== gridSize ||
      !raw.slots.every((k) => k === null || (typeof k === 'string' && k.length > 0))
    ) {
      throw new Error('invalid slots');
    }
    if (!Array.isArray(raw.pool) || !raw.pool.every((k) => typeof k === 'string')) {
      throw new Error('invalid pool');
    }
    if (!isPlainObject(raw.playedStages)) throw new Error('invalid playedStages');
    if (
      !Array.isArray(raw.teams) ||
      !raw.teams.every((t) => isPlainObject(t) && typeof t.id === 'string' && typeof t.name === 'string')
    ) {
      throw new Error('invalid teams');
    }
    if (typeof raw.teamsReady !== 'boolean') throw new Error('invalid teamsReady');
    if (!Array.isArray(raw.rounds)) throw new Error('invalid rounds');
    if (!Array.isArray(raw.archives)) throw new Error('invalid archives');
    if (!isPlainObject(raw.questionReveals)) throw new Error('invalid questionReveals');
    if (
      !Array.isArray(raw.revealed) ||
      raw.revealed.length !== gridSize ||
      !raw.revealed.every((v) => typeof v === 'boolean')
    ) {
      throw new Error('invalid revealed');
    }
    if (typeof raw.openingRevealDone !== 'boolean') throw new Error('invalid openingRevealDone');
    if (!isInt(raw.openingNext)) throw new Error('invalid openingNext');
    if (raw.pendingRevealSlot !== null && !isInt(raw.pendingRevealSlot)) {
      throw new Error('invalid pendingRevealSlot');
    }
    if (raw.splashSlot !== null && !isInt(raw.splashSlot)) throw new Error('invalid splashSlot');
    if (raw.splashTitle !== null && typeof raw.splashTitle !== 'string') {
      throw new Error('invalid splashTitle');
    }
    if (raw.shuffleRoulette !== null && !isValidRoulette(raw.shuffleRoulette, gridSize)) {
      throw new Error('invalid shuffleRoulette');
    }
    if (typeof raw.optionSessionSeed !== 'number' || !Number.isFinite(raw.optionSessionSeed)) {
      throw new Error('invalid optionSessionSeed');
    }
    if (raw.nightStartedAt !== null && (typeof raw.nightStartedAt !== 'number' || !Number.isFinite(raw.nightStartedAt))) {
      throw new Error('invalid nightStartedAt');
    }
    if (raw.session !== null && !isValidSession(raw.session, data, gridSize)) {
      throw new Error('invalid session');
    }
  }

  function enforceBoardValidity(p, data, SD) {
    const played = p.playedStages;
    const pool = SD.sanitizePool(p.pool, played, data.stages, data.familyNextStage);
    const slots = SD.boardIsValid(p.slots, played, data.stages, data.familyNextStage)
      ? [...p.slots]
      : SD.repairBoardSlots(p.slots, pool, played, data.stages, data.familyNextStage);
    return { ...p, slots, pool };
  }

  function validateProgress(raw, data, SD) {
    validateProgressShape(raw, data);
    const normalized = {
      slots: [...raw.slots],
      pool: [...raw.pool],
      playedStages: { ...raw.playedStages },
      session: raw.session ? { ...raw.session } : null,
      teams: raw.teams.map((t) => ({ id: t.id, name: t.name })),
      teamsReady: raw.teamsReady,
      rounds: raw.rounds.map((r) => ({ ...r, scores: r.scores ? { ...r.scores } : {} })),
      archives: raw.archives.slice(),
      questionReveals: { ...raw.questionReveals },
      revealed: [...raw.revealed],
      openingRevealDone: raw.openingRevealDone,
      openingNext: raw.openingNext,
      pendingRevealSlot: raw.pendingRevealSlot,
      splashSlot: raw.splashSlot,
      splashTitle: raw.splashTitle,
      shuffleRoulette: raw.shuffleRoulette
        ? { ...raw.shuffleRoulette, schedule: [...raw.shuffleRoulette.schedule] }
        : null,
      optionSessionSeed: raw.optionSessionSeed >>> 0,
      nightStartedAt: raw.nightStartedAt,
    };
    return enforceBoardValidity(normalized, data, SD);
  }

  function parseProgress(rawText, data, SD) {
    const parsed = JSON.parse(rawText);
    return validateProgress(parsed, data, SD);
  }

  global.TriviaHostProgress = {
    createFreshProgress,
    validateProgress,
    parseProgress,
  };
})(typeof window !== 'undefined' ? window : globalThis);

window.TriviaHostBoot = function () {
  const DATA = window.TRIVIA_DATA;
  if (!DATA) return;

  function assetUrl(src) {
    if (!src) return '';
    if (/^https?:\/\//.test(src) || src.startsWith('/')) return src;
    const base = window.TRIVIA_REPO_BASE || '';
    return base + src;
  }
  const STORAGE_KEY = 'autex-trivia-host-v1';
  const GRID_SIZE = DATA.gridSize || 9;
  const R = window.TriviaReveal;
  const SD = window.ShuffleDeal;
  const OS = window.TriviaOptionShuffle;
  const HP = window.TriviaHostProgress;
  const OPT_LETTERS = 'ABCDEFGHIJ';
  const SHUFFLE_LAND_MS = 1500;

  function presentedQuestion(stageKey, qIndex, seed) {
    const useSeed = seed != null ? seed : progress.optionSessionSeed >>> 0;
    const q = DATA.stages[stageKey]?.questions[qIndex];
    if (!q || !OS.isPickQuestion(q)) return q;
    return OS.applyPresentation(q, stageKey, qIndex, useSeed);
  }

  function optionLetter(index) {
    return OPT_LETTERS[index] || String(index + 1);
  }

  function labeledOption(index, text) {
    return `${optionLetter(index)}. ${text}`;
  }

  function labeledOptionEl(tag, cls, index, text) {
    const e = el(tag, cls);
    e.appendChild(el('span', 'pick-letter', `${optionLetter(index)}.`));
    e.appendChild(document.createTextNode(` ${text}`));
    return e;
  }

  let showHostNotes = false;
  let panelOpen = false;
  const revealTimer = R.createTimerHost();
  let teamSetupFromSettings = false;
  let settingsRoundEdit = null;

  function newTeamId() {
    return `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  }

  function freshProgress() {
    return HP.createFreshProgress(DATA, SD, OS);
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshProgress();
      return HP.parseProgress(raw, DATA, SD);
    } catch {
      return freshProgress();
    }
  }

  let progress = loadProgress();

  let presenterPopupBlockedEl = null;

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  function stageFamily(stageKey) {
    return stageKey.split(':')[0];
  }

  function nextStageKey(stageKey) {
    const [fam, st] = stageKey.split(':');
    return DATA.familyNextStage[fam]?.[st] || null;
  }

  /** Unplayed board tile returns to pool (sequel stage kept as-is; played stages never return). */
  function boardKeyForPool(key) {
    if (!key || progress.playedStages[key]) return null;
    return key;
  }

  function unplayedBoardKeys() {
    return progress.slots.map((key) => boardKeyForPool(key)).filter(Boolean);
  }

  function shuffleEligibleKeys() {
    return SD.shuffleEligibleKeys(progress, DATA.stages, GRID_SIZE, DATA.familyNextStage);
  }

  function shuffleEnabled() {
    return shuffleEligibleKeys().length > 0;
  }

  function dealSlotsFromPool(pool) {
    return SD.dealSlotsFromPool(
      pool,
      GRID_SIZE,
      DATA.stages,
      progress.playedStages,
      DATA.familyNextStage,
    );
  }

  function filledSlotIndices() {
    const out = [];
    progress.slots.forEach((key, i) => {
      if (key) out.push(i);
    });
    return out;
  }

  function buildRouletteSchedule(targetSlot, filled) {
    const list = filled.length ? filled : [targetSlot];
    const hops = 14 + Math.floor(Math.random() * 10);
    const schedule = [];
    let cur = list[Math.floor(Math.random() * list.length)];
    for (let i = 0; i < hops - 1; i++) {
      const choices = list.filter((idx) => list.length === 1 || idx !== cur);
      cur = choices[Math.floor(Math.random() * choices.length)];
      schedule.push(cur);
    }
    schedule.push(targetSlot);
    return schedule;
  }

  let rouletteTimer = null;

  function clearRouletteTimer() {
    if (rouletteTimer) {
      clearTimeout(rouletteTimer);
      rouletteTimer = null;
    }
  }

  function rouletteActive() {
    const r = progress.shuffleRoulette;
    return !!(r && r.phase === 'roulette' && r.step < r.schedule.length);
  }

  function shuffleLandedHold() {
    return progress.shuffleRoulette?.phase === 'landed';
  }

  function finishShuffleLand() {
    const r = progress.shuffleRoulette;
    if (!r || r.phase !== 'landed') return;
    clearRouletteTimer();
    const slot = r.targetSlot;
    const key = r.targetStageKey || progress.slots[slot];
    progress.shuffleRoulette = null;
    save();
    if (key) startStage(slot, key);
    render();
  }

  function landShufflePick() {
    const r = progress.shuffleRoulette;
    if (!r) return;
    clearRouletteTimer();
    const slot = r.targetSlot;
    r.phase = 'landed';
    r.highlight = slot;
    r.step = r.schedule.length;
    save();
    render();
    const delay = R.prefersReducedMotion() ? 250 : SHUFFLE_LAND_MS;
    rouletteTimer = setTimeout(finishShuffleLand, delay);
  }

  function rouletteTick() {
    const r = progress.shuffleRoulette;
    if (!r || r.phase !== 'roulette') return;
    if (r.step >= r.schedule.length) {
      landShufflePick();
      return;
    }
    r.highlight = r.schedule[r.step];
    r.step += 1;
    save();
    render();
    if (r.step >= r.schedule.length) {
      const delay = window.TriviaReveal.prefersReducedMotion() ? 60 : 420;
      rouletteTimer = setTimeout(landShufflePick, delay);
      return;
    }
    const delay = window.TriviaReveal.prefersReducedMotion()
      ? 40
      : 70 + r.step * 38;
    rouletteTimer = setTimeout(rouletteTick, delay);
  }

  function beginShuffleRoulette() {
    const r = progress.shuffleRoulette;
    if (!r || r.phase !== 'reveal') return;
    r.phase = 'roulette';
    r.step = 0;
    r.highlight = null;
    save();
    if (window.TriviaReveal.prefersReducedMotion()) {
      r.highlight = r.targetSlot;
      r.step = r.schedule.length;
      save();
      landShufflePick();
      return;
    }
    rouletteTick();
  }

  function maybeStartShuffleRoulette() {
    if (
      progress.shuffleRoulette?.phase === 'reveal' &&
      progress.openingRevealDone &&
      !needsGridReveal()
    ) {
      beginShuffleRoulette();
    }
  }

  function resumeShuffleRouletteIfNeeded() {
    const r = progress.shuffleRoulette;
    if (!r) return;
    if (!progress.openingRevealDone || needsGridReveal()) return;
    if (r.phase === 'landed') {
      clearRouletteTimer();
      const delay = R.prefersReducedMotion() ? 250 : SHUFFLE_LAND_MS;
      rouletteTimer = setTimeout(finishShuffleLand, delay);
      return;
    }
    if (r.phase !== 'roulette') return;
    if (r.step >= r.schedule.length) {
      landShufflePick();
      return;
    }
    clearRouletteTimer();
    rouletteTick();
  }

  function performShuffle() {
    if (!progress.teamsReady || progress.session || showTeamSetup()) return;
    if (!shuffleEnabled() || needsGridReveal() || rouletteActive()) return;
    const merged = shuffleEligibleKeys();
    const { slots, pool } = dealSlotsFromPool(merged);
    const filled = slots.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
    if (!filled.length) return;
    const targetSlot = filled[Math.floor(Math.random() * filled.length)];
    const targetStageKey = slots[targetSlot];
    revealTimer.clear();
    clearRouletteTimer();
    progress.slots = slots;
    progress.pool = pool;
    progress.session = null;
    progress.pendingRevealSlot = null;
    progress.splashSlot = null;
    progress.splashTitle = null;
    progress.revealed = Array(GRID_SIZE).fill(false);
    progress.openingRevealDone = false;
    progress.openingNext = 0;
    progress.shuffleRoulette = {
      phase: 'reveal',
      targetSlot,
      targetStageKey,
      schedule: buildRouletteSchedule(targetSlot, filled),
      step: 0,
      highlight: null,
    };
    save();
    render();
    triggerGridReveal();
  }

  function skipShuffleRoulette() {
    if (rouletteActive()) landShufflePick();
    else if (shuffleLandedHold()) finishShuffleLand();
  }

  function refillSlot(index) {
    progress.pool = SD.sanitizePool(
      progress.pool,
      progress.playedStages,
      DATA.stages,
      DATA.familyNextStage,
    );
    const onBoard = new Set(
      progress.slots.map((key, i) => (i !== index && key ? stageFamily(key) : null)).filter(Boolean),
    );
    while (progress.pool.length) {
      const key = progress.pool.shift();
      if (
        !SD.isEligibleStageKey(key, progress.playedStages, DATA.familyNextStage, DATA.stages)
      ) {
        continue;
      }
      if (onBoard.has(stageFamily(key))) continue;
      progress.slots[index] = key;
      return;
    }
    progress.slots[index] = null;
  }

  function tileLabel(slotIndex) {
    const key = progress.slots[slotIndex];
    return key ? DATA.stages[key]?.tileLabel || 'Category' : '';
  }

  function gridSeq() {
    return {
      revealed: progress.revealed,
      next: progress.openingNext,
      splash:
        progress.splashSlot != null && progress.splashTitle
          ? { index: progress.splashSlot, title: progress.splashTitle }
          : null,
    };
  }

  function syncGridSplash(seq) {
    if (seq.splash) {
      progress.splashSlot = seq.splash.index;
      progress.splashTitle = seq.splash.title;
    } else {
      progress.splashSlot = null;
      progress.splashTitle = null;
    }
  }

  function finishGridSettle(seq, landingIndex) {
    if (!progress.openingRevealDone) {
      progress.openingNext = R.nextUnrevealed(seq, landingIndex + 1);
      if (progress.openingNext === -1) progress.openingRevealDone = true;
    }
    if (progress.pendingRevealSlot === landingIndex) {
      progress.pendingRevealSlot = null;
    }
    syncGridSplash(seq);
    save();
    revealTimer.markLanding(landingIndex, render);
    render();
    maybeStartShuffleRoulette();
  }

  function settleGridSplash() {
    const seq = gridSeq();
    const result = R.settleSplash(seq);
    if (!result) return;
    syncGridSplash(seq);
    finishGridSettle(seq, result.landingIndex);
  }

  function startGridReveal(slotIndex) {
    revealTimer.clear();
    const title = tileLabel(slotIndex);
    if (!title) return;
    const seq = gridSeq();
    R.startSplash(seq, slotIndex, { title });
    syncGridSplash(seq);
    save();
    render();
    revealTimer.scheduleAutoSettle(settleGridSplash);
  }

  function needsGridReveal() {
    if (rouletteActive() || shuffleLandedHold()) return false;
    const seq = gridSeq();
    if (R.splashActive(seq)) return true;
    if (!progress.openingRevealDone && R.nextUnrevealed(seq, progress.openingNext) >= 0) {
      return true;
    }
    if (progress.pendingRevealSlot !== null) return true;
    return false;
  }

  function triggerGridReveal() {
    const seq = gridSeq();
    if (R.splashActive(seq)) {
      settleGridSplash();
      return;
    }
    if (!progress.openingRevealDone) {
      const idx = R.nextUnrevealed(seq, progress.openingNext);
      if (idx >= 0) startGridReveal(idx);
      return;
    }
    if (progress.pendingRevealSlot !== null) {
      startGridReveal(progress.pendingRevealSlot);
    }
  }

  function isMultiImageQuestion(q) {
    return (
      q &&
      q.spotImages?.length >= 2 &&
      q.spotOptions?.length >= 2 &&
      q.spotImages.every((src) => src && src.length > 0)
    );
  }

  function questionRevealKey(stageKey, qIndex) {
    return `${stageKey}:${qIndex}`;
  }

  function getQuestionSeq(stageKey, qIndex, count) {
    const key = questionRevealKey(stageKey, qIndex);
    const existing = progress.questionReveals[key];
    if (!existing || existing.revealed.length !== count) {
      progress.questionReveals[key] = R.createSequence(count);
    }
    return progress.questionReveals[key];
  }

  function activeQuestionSplash() {
    const sess = progress.session;
    if (!sess || sess.phase !== 'question') return null;
    const st = stage();
    if (!st) return null;
    const q = presentedQuestion(sess.stageKey, sess.qIndex);
    if (!isMultiImageQuestion(q)) return null;
    const seq = getQuestionSeq(sess.stageKey, sess.qIndex, q.spotOptions.length);
    return seq.splash;
  }

  function settleQuestionSplash() {
    const sess = progress.session;
    if (!sess || sess.phase !== 'question') return;
    const st = stage();
    const q = presentedQuestion(sess.stageKey, sess.qIndex);
    const seq = getQuestionSeq(sess.stageKey, sess.qIndex, q.spotOptions.length);
    const result = R.settleSplash(seq);
    if (!result) return;
    save();
    revealTimer.markLanding(result.landingIndex, render);
    render();
  }

  function startQuestionReveal() {
    const sess = progress.session;
    if (!sess || sess.phase !== 'question') return false;
    const st = stage();
    const q = presentedQuestion(sess.stageKey, sess.qIndex);
    if (!isMultiImageQuestion(q)) return false;
    const seq = getQuestionSeq(sess.stageKey, sess.qIndex, q.spotOptions.length);
    if (R.splashActive(seq)) {
      settleQuestionSplash();
      return true;
    }
    if (R.allRevealed(seq)) return false;
    const idx = R.nextUnrevealed(seq, seq.next);
    if (idx < 0) return false;
    R.startSplash(seq, idx, {
      imageSrc: q.spotImages[idx],
      caption: labeledOption(idx, q.spotOptions[idx]),
    });
    save();
    render();
    revealTimer.scheduleAutoSettle(settleQuestionSplash);
    return true;
  }

  function questionNeedsRevealStep() {
    const sess = progress.session;
    if (!sess || sess.phase !== 'question') return false;
    const st = stage();
    const q = presentedQuestion(sess.stageKey, sess.qIndex);
    if (!isMultiImageQuestion(q)) return false;
    const seq = getQuestionSeq(sess.stageKey, sess.qIndex, q.spotOptions.length);
    return R.needsRevealStep(seq);
  }

  function nightTotalsBeforeDraft(excludeDraft) {
    const totals = Object.fromEntries(progress.teams.map((t) => [t.id, 0]));
    progress.rounds.forEach((round) => {
      progress.teams.forEach((t) => {
        totals[t.id] += Number(round.scores[t.id]) || 0;
      });
    });
    if (!excludeDraft && progress.session?.phase === 'scores' && progress.session.draftScores) {
      progress.teams.forEach((t) => {
        totals[t.id] += Number(progress.session.draftScores[t.id]) || 0;
      });
    }
    return totals;
  }

  function showTeamSetup() {
    return !progress.teamsReady || teamSetupFromSettings;
  }

  function completeStageAfterScores(sess) {
    const slotIndex = sess.slotIndex;
    const stageKey = sess.stageKey;
    progress.playedStages[stageKey] = true;
    const sequel = nextStageKey(stageKey);
    if (
      sequel &&
      SD.isEligibleStageKey(sequel, progress.playedStages, DATA.familyNextStage, DATA.stages)
    ) {
      progress.slots[slotIndex] = sequel;
    } else {
      refillSlot(slotIndex);
    }
    progress.session = null;
    if (progress.slots[slotIndex]) {
      progress.revealed[slotIndex] = false;
      progress.pendingRevealSlot = slotIndex;
    }
    save();
  }

  function completeStage(slotIndex, stageKey) {
    const st = DATA.stages[stageKey];
    progress.session = {
      slotIndex,
      stageKey,
      phase: 'scores',
      draftScores: Object.fromEntries(progress.teams.map((t) => [t.id, 0])),
    };
    save();
  }

  function finishScoresRound() {
    const sess = progress.session;
    if (!sess || sess.phase !== 'scores') return;
    const st = stage();
    progress.rounds.push({
      id: `r${Date.now()}`,
      stageKey: sess.stageKey,
      tileLabel: st?.tileLabel || 'Category',
      scores: { ...sess.draftScores },
    });
    completeStageAfterScores(sess);
    render();
  }

  function archiveCurrentNight() {
    if (progress.teams.length === 0 && progress.rounds.length === 0) return;
    progress.archives.push({
      id: `n${Date.now()}`,
      archivedAt: Date.now(),
      teams: JSON.parse(JSON.stringify(progress.teams)),
      rounds: JSON.parse(JSON.stringify(progress.rounds)),
    });
  }

  function startNewNightReveal() {
    archiveCurrentNight();
    progress.rounds = [];
    progress.session = null;
    progress.revealed = Array(GRID_SIZE).fill(false);
    progress.openingRevealDone = false;
    progress.openingNext = 0;
    progress.pendingRevealSlot = null;
    progress.splashSlot = null;
    progress.splashTitle = null;
    progress.shuffleRoulette = null;
    progress.teamsReady = false;
    teamSetupFromSettings = false;
    revealTimer.clear();
    clearRouletteTimer();
    save();
    render();
  }

  function startStage(slotIndex, stageKey) {
    if (!progress.teamsReady || showTeamSetup()) return;
    if (!progress.revealed[slotIndex] || needsGridReveal()) return;
    progress.session = {
      slotIndex,
      stageKey,
      phase: 'intro',
      qIndex: 0,
      answerIndex: 0,
      answerReveal: 0,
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

  function stageDifficulty(stageKey) {
    const n = DATA.stages[stageKey]?.stageNum;
    return Math.min(3, Math.max(1, n || 1));
  }

  function buildDifficultyPips(count, inverted) {
    const wrap = el('div', inverted ? 'difficulty-pips difficulty-pips--inverted' : 'difficulty-pips');
    const n = Math.min(3, Math.max(1, count));
    for (let i = 0; i < n; i++) {
      wrap.appendChild(el('span', 'difficulty-pip'));
    }
    return wrap;
  }

  function appendStageScreenTitle(root, stageKey) {
    const st = DATA.stages[stageKey];
    const h = el('h1', 'screen-title stage-header');
    h.appendChild(buildDifficultyPips(stageDifficulty(stageKey), false));
    h.appendChild(el('span', 'stage-title-text', st?.tileLabel || 'Category'));
    root.appendChild(h);
  }

  function appendTileLabel(tileEl, stageKey, rouletteHighlight) {
    tileEl.appendChild(el('div', 'tile-top-band'));
    const labelSlot = el('div', 'tile-label-slot');
    labelSlot.appendChild(el('span', 'tile-label', DATA.stages[stageKey]?.tileLabel || 'Category'));
    tileEl.appendChild(labelSlot);
    const bottomBand = el('div', 'tile-bottom-band');
    bottomBand.appendChild(buildDifficultyPips(stageDifficulty(stageKey), rouletteHighlight));
    tileEl.appendChild(bottomBand);
  }

  const TILE_BAND_PRESETS = [
    { pip: '2.4vh', gap: '1.6vh' },
    { pip: '2.1vh', gap: '1.1vh' },
    { pip: '1.8vh', gap: '0.7vh' },
  ];

  const FONT_FACES = ['700 1em "Barlow Condensed"', '400 1em "Barlow"', '600 1em "Barlow"'];
  let fontsLoaded = null;

  /** Fit measurements are only valid once the self-hosted faces are in use. */
  function whenFontsReady(fn) {
    if (!fontsLoaded) {
      fontsLoaded = document.fonts
        ? Promise.all(FONT_FACES.map((f) => document.fonts.load(f))).catch(() => {})
        : Promise.resolve();
    }
    fontsLoaded.then(() => {
      requestAnimationFrame(() => requestAnimationFrame(fn));
    });
  }

  function measureLabelWrapped(label, slot, fontPx) {
    label.style.fontSize = `${fontPx}px`;
    label.style.maxWidth = '100%';
    label.style.width = '100%';
    label.style.whiteSpace = 'normal';
    label.style.lineHeight = '1.18';
    void slot.offsetHeight;
    return (
      label.scrollHeight <= slot.clientHeight + 1 && label.scrollWidth <= slot.clientWidth + 1
    );
  }

  function allTileLabelsFit(buttons, fontPx) {
    for (const btn of buttons) {
      const slot = btn.querySelector('.tile-label-slot');
      const label = btn.querySelector('.tile-label');
      if (!slot || !label) continue;
      if (!measureLabelWrapped(label, slot, fontPx)) return false;
    }
    return true;
  }

  function maxUniformTileFont(buttons, minPx, maxPx) {
    const hi = Math.floor(maxPx);
    const lo = Math.max(10, Math.floor(minPx));
    for (let size = hi; size >= lo; size--) {
      if (allTileLabelsFit(buttons, size)) return size;
    }
    for (let size = lo - 1; size >= 10; size--) {
      if (allTileLabelsFit(buttons, size)) return size;
    }
    return 10;
  }

  function applyTileBandPreset(gridEl, preset) {
    gridEl.style.setProperty('--tile-pip-size', preset.pip);
    gridEl.style.setProperty('--tile-pip-gap', preset.gap);
    void gridEl.offsetHeight;
  }

  function fitUniformTileLabels(gridEl) {
    const buttons = [...gridEl.querySelectorAll('.tile--filled')];
    if (!buttons.length) return;
    buttons.forEach((btn) => {
      const label = btn.querySelector('.tile-label');
      if (label) {
        label.style.fontSize = '';
        label.style.width = '';
        label.style.whiteSpace = 'normal';
      }
    });
    const maxPx = parseFloat(getComputedStyle(buttons[0]).fontSize);
    const minPx = (window.innerHeight * 5.5) / 100;
    let chosenPreset = TILE_BAND_PRESETS[0];
    let chosenFont = 10;
    for (const preset of TILE_BAND_PRESETS) {
      applyTileBandPreset(gridEl, preset);
      const fit = maxUniformTileFont(buttons, minPx, maxPx);
      if (fit > chosenFont) {
        chosenFont = fit;
        chosenPreset = preset;
      }
    }
    applyTileBandPreset(gridEl, chosenPreset);
    while (chosenFont > 10 && !allTileLabelsFit(buttons, chosenFont)) {
      chosenFont -= 1;
    }
    const fontPx = chosenFont;
    buttons.forEach((btn) => {
      const slot = btn.querySelector('.tile-label-slot');
      const label = btn.querySelector('.tile-label');
      if (!slot || !label) return;
      label.style.fontSize = `${fontPx}px`;
      label.style.width = '100%';
      label.style.whiteSpace = 'normal';
    });
    gridEl.dataset.tileLabelFontPx = String(fontPx);
  }

  function pickOptionsFit(grid, region, options, fontPx) {
    options.forEach((el) => {
      el.style.fontSize = `${fontPx}px`;
    });
    void grid.offsetWidth;
    return grid.getBoundingClientRect().width <= region.clientWidth + 1;
  }

  function fitUniformPickOptions(bodyEl) {
    const grid = bodyEl.querySelector('.pick-grid');
    const region = bodyEl.querySelector('.question-options-region');
    if (!grid || !region) return;
    const options = [...grid.querySelectorAll('.pick-option')];
    if (!options.length) return;
    options.forEach((el) => {
      el.style.fontSize = '';
    });
    const maxPx = Math.floor(parseFloat(getComputedStyle(options[0]).fontSize));
    const minPx = 14;
    let chosen = minPx;
    for (let size = maxPx; size >= minPx; size--) {
      if (pickOptionsFit(grid, region, options, size)) {
        chosen = size;
        break;
      }
    }
    options.forEach((el) => {
      el.style.fontSize = `${chosen}px`;
    });
    grid.dataset.pickOptionFontPx = String(chosen);
  }

  function pruneTeams() {
    progress.teams = progress.teams.filter((t) => t.name.trim().length > 0);
    if (progress.teams.length === 0) {
      progress.teams.push({ id: newTeamId(), name: 'Team 1' });
    }
  }

  function finishTeamSetup() {
    pruneTeams();
    progress.teamsReady = true;
    teamSetupFromSettings = false;
    if (!progress.nightStartedAt) progress.nightStartedAt = Date.now();
    save();
    render();
  }

  function renderTeamSetup(root) {
    root.appendChild(el('h1', 'screen-title', 'Teams'));
    const list = el('div', 'team-setup-list');
    progress.teams.forEach((team, index) => {
      const row = el('div', 'team-setup-row');
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'team-setup-name';
      input.value = team.name;
      input.placeholder = `Team ${index + 1}`;
      input.addEventListener('input', () => {
        team.name = input.value;
        save();
      });
      row.appendChild(input);
      const remove = el('button', 'team-setup-remove', 'Remove');
      remove.type = 'button';
      remove.addEventListener('click', () => {
        progress.teams = progress.teams.filter((t) => t.id !== team.id);
        if (progress.teams.length === 0) {
          progress.teams.push({ id: newTeamId(), name: '' });
        }
        save();
        render();
      });
      row.appendChild(remove);
      list.appendChild(row);
    });
    root.appendChild(list);
    const add = el('button', 'team-setup-add', 'Add team');
    add.type = 'button';
    add.addEventListener('click', () => {
      progress.teams.push({ id: newTeamId(), name: '' });
      save();
      render();
    });
    root.appendChild(add);
    const go = el('button', 'primary-action', 'Continue');
    go.type = 'button';
    go.addEventListener('click', finishTeamSetup);
    root.appendChild(go);
  }

  function attachScoreInputNav(input, inputs, index) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const next = inputs[index + 1];
        if (next) next.focus();
        else finishScoresRound();
      }
    });
  }

  function renderScores(root, sess, st) {
    appendStageScreenTitle(root, sess.stageKey);
    const totals = nightTotalsBeforeDraft(false);
    const rows = progress.teams
      .map((t) => ({
        team: t,
        roundPts: Number(sess.draftScores[t.id]) || 0,
        total: totals[t.id] || 0,
      }))
      .sort((a, b) => b.total - a.total || a.team.name.localeCompare(b.team.name));
    const leaderTotal = rows.length ? rows[0].total : 0;
    const wrap = el('div', 'scores-table');
    const head = el('div', 'scores-header');
    head.appendChild(el('span', 'scores-name', ''));
    head.appendChild(el('span', 'scores-col-label', 'Round'));
    head.appendChild(el('span', 'scores-col-label', 'Total'));
    wrap.appendChild(head);
    const board = el('div', 'scores-board');
    board.style.setProperty('--score-rows', String(rows.length));
    wrap.appendChild(board);
    const inputs = [];
    rows.forEach((row, index) => {
      const line = el('div', 'scores-row');
      if (row.total === leaderTotal && leaderTotal > 0) {
        line.classList.add('scores-row--leader');
      }
      line.appendChild(el('span', 'scores-name', row.team.name));
      const roundInput = document.createElement('input');
      roundInput.type = 'number';
      roundInput.className = 'scores-round-input';
      roundInput.min = '0';
      roundInput.step = '1';
      roundInput.inputMode = 'numeric';
      roundInput.value = String(sess.draftScores[row.team.id] ?? 0);
      roundInput.addEventListener('input', () => {
        sess.draftScores[row.team.id] = roundInput.value === '' ? 0 : Number(roundInput.value);
        save();
        renderScoresTotalsOnly();
      });
      inputs.push(roundInput);
      line.appendChild(roundInput);
      const totalEl = el('span', 'scores-total', String(row.total));
      totalEl.dataset.teamId = row.team.id;
      line.appendChild(totalEl);
      board.appendChild(line);
    });
    inputs.forEach((inp, i) => attachScoreInputNav(inp, inputs, i));
    root.appendChild(wrap);

    root.__scoresRefresh = () => {
      const t2 = nightTotalsBeforeDraft(false);
      const sorted = progress.teams
        .map((t) => ({ id: t.id, total: t2[t.id] || 0, name: t.name }))
        .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
      const lead = sorted.length ? sorted[0].total : 0;
      board.querySelectorAll('.scores-row').forEach((line) => {
        const tid = line.querySelector('.scores-total')?.dataset.teamId;
        const val = t2[tid] || 0;
        const totalSpan = line.querySelector('.scores-total');
        if (totalSpan && totalSpan.textContent !== String(val)) {
          totalSpan.textContent = String(val);
          totalSpan.classList.remove('scores-total--tick');
          void totalSpan.offsetWidth;
          totalSpan.classList.add('scores-total--tick');
        }
        line.classList.toggle('scores-row--leader', val === lead && lead > 0);
      });
    };
  }

  function renderScoresTotalsOnly() {
    const app = document.getElementById('app');
    if (app && typeof app.__scoresRefresh === 'function') app.__scoresRefresh();
  }

  function renderGrid(root) {
    const r = progress.shuffleRoulette;
    const rouletteOn = r?.phase === 'roulette';
    const landedOn = r?.phase === 'landed';
    const highlightPick = rouletteOn || landedOn;
    const highlight = r?.highlight;
    const playable =
      progress.teamsReady &&
      progress.openingRevealDone &&
      !needsGridReveal() &&
      !highlightPick &&
      !rouletteActive();
    const wrap = el('div', 'grid-screen');
    if (highlightPick) wrap.classList.add('grid-screen--roulette');
    const grid = el('div', 'grid grid--9');
    progress.slots.forEach((key, i) => {
      if (!key) {
        grid.appendChild(el('div', 'tile tile--blank tile--empty'));
        return;
      }
      const shown = progress.revealed[i];
      const landing = revealTimer.landing === i;
      const rouletteHere = highlight === i && highlightPick;
      if (!shown) {
        const blank = el('div', 'tile tile--blank');
        if (landing) blank.classList.add('tile--landing');
        if (rouletteHere) blank.classList.add('tile--roulette');
        grid.appendChild(blank);
        return;
      }
      const btn = el('button', 'tile tile--filled');
      appendTileLabel(btn, key, rouletteHere);
      if (landing) btn.classList.add('tile--landing');
      if (rouletteHere) btn.classList.add('tile--roulette');
      btn.type = 'button';
      btn.disabled = !playable;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (playable) {
          startStage(i, key);
          render();
        }
      });
      grid.appendChild(btn);
    });
    wrap.appendChild(grid);
    whenFontsReady(() => fitUniformTileLabels(grid));
    if (progress.teamsReady && !progress.session) {
      const shuffleBtn = el('button', 'shuffle-bar', 'Shuffle');
      shuffleBtn.type = 'button';
      const canShuffle =
        shuffleEnabled() &&
        !needsGridReveal() &&
        !rouletteActive() &&
        !rouletteOn &&
        !landedOn;
      shuffleBtn.disabled = !canShuffle;
      shuffleBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        performShuffle();
      });
      wrap.appendChild(shuffleBtn);
    }
    root.appendChild(wrap);
  }

  function renderIntro(root, st) {
    const body = el('div', 'intro-body');
    const sk = progress.session?.stageKey;
    if (sk) body.appendChild(buildDifficultyPips(stageDifficulty(sk), false));
    body.appendChild(el('h1', 'intro-title', st.tileLabel));
    root.appendChild(body);
  }

  function isPickOneTextQuestion(q, hasTeamGrid) {
    if (hasTeamGrid || !q.spotOptions?.length) return false;
    return q.kind === 'pick-one' || q.kind === 'spot-the-fake';
  }

  function appendQuestionPromptBlock(body, text) {
    const line = String(text ?? '').trim();
    if (!line) return;
    const block = el('div', 'question-prompt-block');
    block.appendChild(el('p', 'question-text', line));
    block.appendChild(el('div', 'question-divider'));
    body.appendChild(block);
  }

  function correctOptionIndex(q) {
    if (!q.spotOptions?.length) return -1;
    if (q.answerLetter) {
      const idx = String(q.answerLetter).toUpperCase().charCodeAt(0) - 65;
      if (idx >= 0 && idx < q.spotOptions.length) return idx;
    }
    const want = OS.normText(q.answerText ?? q.answer);
    return q.spotOptions.findIndex((t) => OS.normText(t) === want);
  }

  function standardAnswerText(q) {
    if (q.spotOptions?.length) return null;
    return String(q.answer ?? '').trim();
  }

  function appendStandardAnswerSlot(body, q) {
    const reduced = R.prefersReducedMotion();
    const slot = el('div', 'answer-build-slot');
    const inner = el('div', 'answer-build-reveal');
    const ans = el('p', 'answer-reveal');
    ans.textContent = standardAnswerText(q);
    inner.appendChild(ans);
    const alsoList = (q.accept || []).filter((a) => a.length > 0 && a.length <= 48);
    if (alsoList.length) {
      const also = el('p', 'answer-also');
      also.textContent = 'Also: ' + alsoList.join(', ');
      inner.appendChild(also);
    }
    slot.appendChild(inner);
    body.appendChild(slot);
    if (reduced) {
      inner.classList.add('answer-build-reveal--visible');
    } else {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => inner.classList.add('answer-build-reveal--visible')),
      );
    }
  }

  function renderQuestionScreen(root, st, q, sess, answerBuildStep) {
    const inAnswers = sess.phase === 'answers';
    const showPickReveal = inAnswers && answerBuildStep === 1;
    const showStandardReveal = inAnswers && answerBuildStep === 1;
    const seqQIndex = inAnswers ? sess.answerIndex : sess.qIndex;

    appendStageScreenTitle(root, sess.stageKey);
    const hasTeamGrid = isMultiImageQuestion(q);
    const hasImage = q.images?.length && !hasTeamGrid;
    const isPickOneText = isPickOneTextQuestion(q, hasTeamGrid);
    const isPickOne = isPickOneText || hasTeamGrid;
    let bodyClass = 'question-body';
    if (hasTeamGrid) bodyClass += ' question-body--visual question-body--logos';
    else if (isPickOneText) bodyClass += ' question-body--visual question-body--pickone';
    else if (hasImage) bodyClass += ' question-body--visual question-body--image';
    else bodyClass += ' question-body--text';
    if (inAnswers) bodyClass += ' question-body--answer-build';
    if (!isPickOne) bodyClass += ' question-body--with-answer-slot';
    const body = el('div', bodyClass);

    const correctIdx = correctOptionIndex(q);
    const reduced = R.prefersReducedMotion();

    if (hasTeamGrid) {
      appendQuestionPromptBlock(body, q.spotLead);
      const seq = inAnswers
        ? null
        : getQuestionSeq(sess.stageKey, seqQIndex, q.spotOptions.length);
      const grid = el('div', 'team-grid');
      q.spotOptions.forEach((opt, idx) => {
        const landing = !inAnswers && revealTimer.landing === idx;
        const cell = el('div', 'team-grid-item');
        if (landing) cell.classList.add('tile--landing');
        if (showPickReveal && idx !== correctIdx) {
          cell.classList.add('pick-build-dim');
          if (reduced) cell.classList.add('pick-build-dim--instant');
        }
        if (showPickReveal && idx === correctIdx) {
          cell.classList.add('pick-build-correct');
        }
        const slot = el('div', 'team-logo-slot');
        const revealed = inAnswers || seq.revealed[idx];
        if (!revealed) {
          slot.classList.add('team-logo-slot--blank');
        } else {
          const img = document.createElement('img');
          img.src = assetUrl(q.spotImages[idx] || q.spotImages[0]);
          img.alt = '';
          slot.appendChild(img);
        }
        cell.appendChild(slot);
        const label = labeledOptionEl('span', 'pick-label', idx, opt);
        cell.appendChild(label);
        grid.appendChild(cell);
      });
      body.appendChild(grid);
    } else if (isPickOneText) {
      appendQuestionPromptBlock(body, q.spotLead);
      const optionsRegion = el('div', 'question-options-region');
      const grid = el('div', 'pick-grid');
      if (q.spotOptions.length === 3) grid.classList.add('pick-grid--3');
      q.spotOptions.forEach((opt, idx) => {
        const cell = labeledOptionEl('div', 'pick-option', idx, opt);
        if (showPickReveal && idx !== correctIdx) {
          cell.classList.add('pick-build-dim');
          if (reduced) cell.classList.add('pick-build-dim--instant');
        }
        if (showPickReveal && idx === correctIdx) {
          cell.classList.add('pick-build-correct');
        }
        grid.appendChild(cell);
      });
      optionsRegion.appendChild(grid);
      body.appendChild(optionsRegion);
    } else {
      appendQuestionPromptBlock(body, q.prompt);
      if (hasImage) {
        const stageEl = el('div', 'visual-stage');
        const img = document.createElement('img');
        img.className = 'hero-img';
        img.src = assetUrl(q.images[0]);
        img.alt = '';
        stageEl.appendChild(img);
        body.appendChild(stageEl);
      }
      if (showStandardReveal) appendStandardAnswerSlot(body, q);
    }

    root.appendChild(body);
    if (isPickOneText) {
      whenFontsReady(() => fitUniformPickOptions(body));
    }
    if (showHostNotes && q.hostNotes?.length) {
      const notesEl = el('div', 'host-notes');
      notesEl.textContent = q.hostNotes.join('\n');
      root.appendChild(notesEl);
    }
  }

  function renderQuestion(root, st, q, sess) {
    renderQuestionScreen(root, st, q, sess, 0);
  }

  function snapshotOptionsFor(q) {
    if (!q?.spotOptions?.length) return [];
    return q.spotOptions.map((text, i) => ({
      letter: optionLetter(i),
      text,
    }));
  }

  function snapshotAnswerFor(raw, presented) {
    if (!presented) return '';
    return String(presented.answer ?? raw?.answer ?? '').trim();
  }

  function computeNextHint() {
    if (showTeamSetup()) return 'Continue when team names are ready';
    const qSplash = activeQuestionSplash();
    const seq = gridSeq();
    if (qSplash) return 'Reveal next image';
    if (R.splashActive(seq) && progress.splashTitle) return 'Reveal category tile';
    if (rouletteActive() || shuffleLandedHold()) return 'Shuffle landing';
    if (!progress.session) {
      if (needsGridReveal() || !progress.openingRevealDone) return 'Reveal next tile';
      return 'Pick a category or shuffle the board';
    }
    const sess = progress.session;
    if (sess.phase === 'scores') return 'Enter round scores, then finish the round';
    if (sess.phase === 'intro') return 'Start the questions';
    if (sess.phase === 'question') {
      if (questionNeedsRevealStep()) return 'Reveal next logo image';
      const st = stage();
      if (st && sess.qIndex < st.questions.length - 1) return 'Next question';
      return 'Move to answer walk-through';
    }
    if (sess.phase === 'answers') {
      if (!sess.answerReveal) return 'Reveal answer on screen';
      const st = stage();
      if (st && sess.answerIndex < st.questions.length - 1) return 'Next answer';
      return 'Finish category and score the round';
    }
    return '';
  }

  function buildPresenterSnapshot() {
    const at = Date.now();
    const seed = progress.optionSessionSeed >>> 0;
    const snap = {
      at,
      audienceAlive: true,
      nightStartedAt: progress.nightStartedAt,
      categoryLabel: '',
      stageNum: 0,
      position: '',
      prompt: '',
      answer: '',
      answerOnScreen: false,
      hostNotes: [],
      hostIntro: '',
      nextHint: computeNextHint(),
      options: [],
      overlay: null,
      ui: { mode: 'grid' },
      grid: { shuffleEnabled: false, tiles: [] },
      scores: { lines: [] },
    };

    if (showTeamSetup()) {
      snap.ui.mode = 'team-setup';
      snap.categoryLabel = 'Teams';
      return snap;
    }

    const qSplash = activeQuestionSplash();
    const gSeq = gridSeq();
    if (qSplash) {
      snap.overlay = { title: qSplash.caption || 'Image reveal' };
    } else if (R.splashActive(gSeq) && progress.splashTitle) {
      snap.overlay = { title: progress.splashTitle };
    }

    const sess = progress.session;
    if (!sess) {
      snap.ui.mode = 'grid';
      const rouletteOn = progress.shuffleRoulette?.phase === 'roulette';
      const landedOn = progress.shuffleRoulette?.phase === 'landed';
      const highlightPick = rouletteOn || landedOn;
      const playable =
        progress.teamsReady &&
        progress.openingRevealDone &&
        !needsGridReveal() &&
        !highlightPick &&
        !rouletteActive();
      snap.grid.shuffleEnabled =
        shuffleEnabled() &&
        !needsGridReveal() &&
        !rouletteActive() &&
        !rouletteOn &&
        !landedOn;
      progress.slots.forEach((key, i) => {
        if (!key || !progress.revealed[i]) return;
        snap.grid.tiles.push({
          slotIndex: i,
          label: DATA.stages[key]?.tileLabel || 'Category',
          playable,
        });
      });
      snap.categoryLabel = 'Board';
      return snap;
    }

    const st = stage();
    if (!st) return snap;

    snap.categoryLabel = st.tileLabel || 'Category';
    const stageKey = sess.stageKey;
    snap.stageNum = stageDifficulty(stageKey);

    if (sess.phase === 'scores') {
      snap.ui.mode = 'scores';
      const totals = nightTotalsBeforeDraft(false);
      const rows = progress.teams
        .map((t) => ({
          name: t.name,
          roundPts: Number(sess.draftScores[t.id]) || 0,
          total: totals[t.id] || 0,
        }))
        .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
      const lead = rows.length ? rows[0].total : 0;
      snap.scores.lines = rows.map((r) => ({
        name: r.name,
        round: r.roundPts,
        total: r.total,
        leader: lead > 0 && r.total === lead,
      }));
      return snap;
    }

    if (sess.phase === 'intro') {
      snap.ui.mode = 'intro';
      snap.hostIntro = st.hostIntro || '';
      return snap;
    }

    const qIndex = sess.phase === 'answers' ? sess.answerIndex : sess.qIndex;
    const raw = st.questions[qIndex];
    const q = presentedQuestion(stageKey, qIndex, seed);
    snap.ui.mode = sess.phase === 'answers' ? 'answers' : 'question';
    snap.prompt =
      q.spotLead || q.prompt || (raw && (raw.spotLead || raw.prompt)) || '';
    snap.options = snapshotOptionsFor(q);
    snap.hostNotes = raw?.hostNotes || [];
    snap.answer = snapshotAnswerFor(raw, q);
    snap.answerOnScreen = sess.phase === 'answers' && !!sess.answerReveal;
    const noun = sess.phase === 'answers' ? 'Answer' : 'Question';
    snap.position = `${noun} ${qIndex + 1} of ${st.questions.length}`;
    return snap;
  }

  let hostSyncReady = false;

  function runPresenterCommand(type, detail) {
    if (!type) return;
    switch (type) {
      case 'advance':
        advance();
        break;
      case 'back':
        back();
        break;
      case 'shuffle':
        performShuffle();
        break;
      case 'tile': {
        const i = detail?.slotIndex;
        if (typeof i !== 'number' || i < 0 || i >= GRID_SIZE) break;
        const key = progress.slots[i];
        const rouletteOn = progress.shuffleRoulette?.phase === 'roulette';
        const landedOn = progress.shuffleRoulette?.phase === 'landed';
        const playable =
          progress.teamsReady &&
          progress.openingRevealDone &&
          !needsGridReveal() &&
          !rouletteOn &&
          !landedOn &&
          !rouletteActive();
        if (key && progress.revealed[i] && playable && !progress.session) {
          startStage(i, key);
          render();
        }
        break;
      }
      case 'finishScores':
        finishScoresRound();
        break;
      case 'continueTeams':
        if (showTeamSetup()) finishTeamSetup();
        break;
      default:
        break;
    }
    publishPresenterSnapshot();
  }

  function showPresenterPopupBlocked() {
    if (!presenterPopupBlockedEl) {
      presenterPopupBlockedEl = el('div', 'presenter-popup-blocked');
      presenterPopupBlockedEl.textContent =
        'Pop-up blocked: allow pop-ups for this site, then press P again.';
      document.body.appendChild(presenterPopupBlockedEl);
    }
    presenterPopupBlockedEl.classList.add('visible');
    clearTimeout(showPresenterPopupBlocked._t);
    showPresenterPopupBlocked._t = setTimeout(() => {
      presenterPopupBlockedEl?.classList.remove('visible');
    }, 6000);
  }

  function publishPresenterSnapshot() {
    if (hostSyncReady) {
      window.TriviaHostSync.publishSnapshot(buildPresenterSnapshot());
    }
  }

  function openPresenterWindow() {
    const base = window.TRIVIA_REPO_BASE || '';
    let url;
    try {
      url = new URL('presenter.html', new URL(base || './', location.href)).href;
    } catch {
      url = `${base}presenter.html`;
    }
    const win = window.open(url, 'autex-trivia-presenter', 'noopener,width=980,height=760');
    if (!win) {
      showPresenterPopupBlocked();
      return;
    }
    publishPresenterSnapshot();
  }

  function render() {
    const app = document.getElementById('app') || document.createElement('div');
    app.id = 'app';
    app.replaceChildren();
    delete app.__scoresRefresh;
    document.body.prepend(app);

    const qSplash = activeQuestionSplash();
    const seq = gridSeq();
    if (qSplash) {
      R.mountSplashOverlay(app, el, qSplash);
      publishPresenterSnapshot();
      return;
    }
    if (R.splashActive(seq) && progress.splashTitle) {
      R.mountSplashOverlay(app, el, seq.splash);
      publishPresenterSnapshot();
      return;
    }

    if (showTeamSetup()) {
      if (progress.teams.length === 0) {
        progress.teams.push({ id: newTeamId(), name: '' });
      }
      renderTeamSetup(app);
      publishPresenterSnapshot();
      return;
    }

    const sess = progress.session;
    if (!sess) {
      renderGrid(app);
      publishPresenterSnapshot();
      return;
    }

    const st = stage();
    if (!st) {
      progress.session = null;
      save();
      renderGrid(app);
      publishPresenterSnapshot();
      return;
    }

    if (sess.phase === 'scores') {
      renderScores(app, sess, st);
      publishPresenterSnapshot();
      return;
    }

    if (sess.phase === 'intro') {
      renderIntro(app, st);
      publishPresenterSnapshot();
      return;
    }

    const q = presentedQuestion(sess.stageKey, sess.qIndex);
    if (sess.phase === 'question') {
      renderQuestion(app, st, q, sess);
      publishPresenterSnapshot();
      return;
    }
    if (sess.phase === 'answers') {
      const aq = presentedQuestion(sess.stageKey, sess.answerIndex);
      renderQuestionScreen(app, st, aq, sess, sess.answerReveal ? 1 : 0);
    }
    publishPresenterSnapshot();
  }

  function advanceCategory() {
    const sess = progress.session;
    if (!sess) return;
    if (sess.phase === 'scores') return;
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
      if (questionNeedsRevealStep()) {
        startQuestionReveal();
        return;
      }
      if (sess.qIndex < st.questions.length - 1) {
        sess.qIndex++;
        save();
        render();
      } else {
        sess.phase = 'answers';
        sess.answerIndex = 0;
        sess.answerReveal = 0;
        save();
        render();
      }
      return;
    }

    if (sess.phase === 'answers') {
      if (!sess.answerReveal) {
        sess.answerReveal = 1;
        save();
        render();
        return;
      }
      sess.answerReveal = 0;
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

  function advance() {
    if (showTeamSetup()) return;
    if (rouletteActive() || shuffleLandedHold()) {
      skipShuffleRoulette();
      return;
    }
    if (progress.session?.phase === 'scores') {
      finishScoresRound();
      return;
    }
    if (progress.session) {
      advanceCategory();
      return;
    }
    if (needsGridReveal() || !progress.openingRevealDone) {
      triggerGridReveal();
    }
  }

  function back() {
    const sess = progress.session;
    if (!sess) return;
    if (sess.phase === 'scores') return;
    const st = stage();
    if (!st) return;

    if (sess.phase === 'answers') {
      if (sess.answerReveal) {
        sess.answerReveal = 0;
        save();
        render();
        return;
      }
      if (sess.answerIndex > 0) {
        sess.answerIndex--;
        sess.answerReveal = 1;
        save();
        render();
      } else {
        sess.phase = 'question';
        sess.qIndex = st.questions.length - 1;
        sess.answerReveal = 0;
        save();
        render();
      }
      return;
    }

    if (sess.phase === 'question') {
      const q = presentedQuestion(sess.stageKey, sess.qIndex);
      if (isMultiImageQuestion(q)) {
        const seq = getQuestionSeq(sess.stageKey, sess.qIndex, q.spotOptions.length);
        if (R.splashActive(seq)) {
          settleQuestionSplash();
          return;
        }
      }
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

  function renderPastRoundsEditor(panel) {
    const wrap = el('div', 'panel-rounds');
    wrap.appendChild(el('h3', null, 'Past round scores'));
    if (progress.rounds.length === 0) {
      wrap.appendChild(el('p', 'panel-muted', 'No rounds scored yet this night.'));
      panel.appendChild(wrap);
      return;
    }
    progress.rounds.forEach((round, ri) => {
      const block = el('div', 'panel-round');
      const title = el('button', 'panel-round-title', round.tileLabel);
      title.type = 'button';
      title.addEventListener('click', () => {
        settingsRoundEdit = settingsRoundEdit === round.id ? null : round.id;
        renderSettingsPanel();
      });
      block.appendChild(title);
      if (settingsRoundEdit === round.id) {
        progress.teams.forEach((t) => {
          const row = el('label', 'panel-round-row');
          row.appendChild(document.createTextNode(t.name));
          const inp = document.createElement('input');
          inp.type = 'number';
          inp.className = 'panel-round-input';
          inp.value = String(round.scores[t.id] ?? 0);
          inp.addEventListener('change', () => {
            round.scores[t.id] = inp.value === '' ? 0 : Number(inp.value);
            save();
          });
          row.appendChild(inp);
          block.appendChild(row);
        });
      }
      wrap.appendChild(block);
    });
    panel.appendChild(wrap);
  }

  function syncChromeVisibility() {
    document.body.classList.toggle('chrome-visible', panelOpen);
  }

  function renderSettingsPanel() {
    const panel = document.getElementById('settings-panel');
    if (!panel) return;
    panel.replaceChildren();
    panel.appendChild(el('h2', null, 'Settings'));

    const kb = el('div', 'panel-keyboard');
    kb.appendChild(el('h3', null, 'Keyboard (host)'));
    const kbList = el('ul', 'panel-kb-list');
    [
      'Space or Right arrow: next',
      'Left arrow: back',
      'Click empty area: next (grid, questions, logo reveal)',
      'H: open or close Settings',
      'Escape: close Settings',
      'Scores: Space when done editing round points',
      'Team setup: Continue when names are ready',
      'S or 0: Shuffle (grid, when available)',
      'P: open presenter window (laptop screen; keep projector on this window)',
    ].forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      kbList.appendChild(li);
    });
    kb.appendChild(kbList);
    panel.appendChild(kb);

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

    const editTeamsBtn = el('button', null, 'Edit teams');
    editTeamsBtn.addEventListener('click', () => {
      teamSetupFromSettings = true;
      panelOpen = false;
      panel.classList.remove('open');
      render();
    });
    panel.appendChild(editTeamsBtn);

    const newNightBtn = el('button', null, 'Start a new night');
    newNightBtn.addEventListener('click', () => startNewNightReveal());
    panel.appendChild(newNightBtn);

    renderPastRoundsEditor(panel);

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
          const next = HP.parseProgress(reader.result, DATA, SD);
          revealTimer.clear();
          clearRouletteTimer();
          progress = next;
          teamSetupFromSettings = false;
          if (OS._clearCache) OS._clearCache();
          save();
          renderSettingsPanel();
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
  }

  function buildChrome() {
    const toolbar = el('div', 'toolbar');
    const settingsBtn = el('button', null, 'Settings');
    settingsBtn.type = 'button';
    settingsBtn.addEventListener('click', () => {
      panelOpen = !panelOpen;
      document.getElementById('settings-panel')?.classList.toggle('open', panelOpen);
      syncChromeVisibility();
    });
    toolbar.appendChild(settingsBtn);
    document.body.appendChild(toolbar);

    const panel = el('aside', 'panel');
    panel.id = 'settings-panel';
    document.body.appendChild(panel);
    renderSettingsPanel();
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
      revealTimer.clear();
      clearRouletteTimer();
      progress = freshProgress();
      if (OS._clearCache) OS._clearCache();
      teamSetupFromSettings = false;
      save();
      backdrop.remove();
      renderSettingsPanel();
      render();
    });
    actions.appendChild(cancel);
    actions.appendChild(ok);
    box.appendChild(actions);
    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
  }

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
      if (e.key !== 'Escape') return;
    }
    if (e.key === 'h' || e.key === 'H') {
      panelOpen = !panelOpen;
      document.getElementById('settings-panel')?.classList.toggle('open', panelOpen);
      syncChromeVisibility();
      return;
    }
    if ((e.key === 'p' || e.key === 'P') && !panelOpen) {
      e.preventDefault();
      openPresenterWindow();
      return;
    }
    if (panelOpen && e.key === 'Escape') {
      panelOpen = false;
      document.getElementById('settings-panel')?.classList.remove('open');
      syncChromeVisibility();
      return;
    }
    if (
      (e.key === 's' || e.key === 'S' || e.key === '0') &&
      !panelOpen &&
      !progress.session &&
      progress.teamsReady &&
      !showTeamSetup()
    ) {
      e.preventDefault();
      performShuffle();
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
    if (
      e.target.closest(
        '.tile--filled, .shuffle-bar, .toolbar, .panel, .dialog-backdrop, .team-setup-list, .scores-board, .scores-table, .primary-action, input, button, label',
      )
    ) {
      return;
    }
    if (showTeamSetup()) return;
    if (progress.session?.phase === 'scores') return;
    if (progress.session) {
      if (progress.session.phase === 'question' && questionNeedsRevealStep()) {
        startQuestionReveal();
        return;
      }
      advanceCategory();
      return;
    }
    if (needsGridReveal() || !progress.openingRevealDone) {
      triggerGridReveal();
    }
  });

  buildChrome();
  if (window.TriviaHostSync) {
    window.TriviaHostSync.init('audience', {
      onCommand(cmd) {
        if (cmd.source === 'audience') return;
        runPresenterCommand(cmd.type, cmd);
      },
      onPresenterHello: publishPresenterSnapshot,
    });
    hostSyncReady = true;
  }
  render();
  resumeShuffleRouletteIfNeeded();
};

if (window.TRIVIA_DATA) {
  window.TriviaHostBoot();
}