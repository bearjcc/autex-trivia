(function (global) {
  function stageFamily(stageKey) {
    return stageKey.split(':')[0];
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function validStageKey(key, stages, playedStages) {
    return !!(key && stages[key] && !playedStages[key]);
  }

  function dedupePool(keys, stages, playedStages) {
    const seen = new Set();
    const out = [];
    keys.forEach((key) => {
      if (!validStageKey(key, stages, playedStages) || seen.has(key)) return;
      seen.add(key);
      out.push(key);
    });
    return out;
  }

  /** Unplayed board + pool + every other unplayed stage in the build (not on board). */
  function shuffleEligibleKeys(progress, stages, gridSize) {
    const playedStages = progress.playedStages || {};
    const slots = progress.slots || [];
    const eligible = [];
    const add = (key) => {
      if (!validStageKey(key, stages, playedStages)) return;
      if (eligible.includes(key)) return;
      eligible.push(key);
    };
    (progress.pool || []).forEach(add);
    slots.forEach((key) => {
      if (key && !playedStages[key]) add(key);
    });
    Object.keys(stages).forEach((key) => {
      if (slots.includes(key)) return;
      add(key);
    });
    return eligible;
  }

  function dealSlotsFromPool(pool, gridSize, stages, playedStages) {
    const bag = shuffle([...pool]);
    const picked = [];
    const familiesUsed = new Set();
    for (const key of bag) {
      if (picked.length >= gridSize) break;
      const fam = stageFamily(key);
      if (familiesUsed.has(fam)) continue;
      familiesUsed.add(fam);
      picked.push(key);
    }
    const slots = Array(gridSize).fill(null);
    picked.forEach((key, i) => {
      slots[i] = key;
    });
    const pickedSet = new Set(picked);
    const rest = dedupePool(
      pool.filter((k) => !pickedSet.has(k)),
      stages,
      playedStages,
    );
    return { slots, pool: rest, picked };
  }

  global.ShuffleDeal = {
    stageFamily,
    shuffle,
    shuffleEligibleKeys,
    dealSlotsFromPool,
    dedupePool,
  };
})(typeof window !== 'undefined' ? window : globalThis);