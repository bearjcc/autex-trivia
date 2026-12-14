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

  function familiesInBuild(stages) {
    const fams = new Set();
    Object.keys(stages).forEach((key) => fams.add(stageFamily(key)));
    return [...fams];
  }

  function familyStageChain(fam, familyNextStage, stages) {
    const chain = [];
    let key = `${fam}:s1`;
    if (!stages[key]) return chain;
    chain.push(key);
    for (let guard = 0; guard < 8; guard++) {
      const st = key.split(':')[1];
      const next = familyNextStage[fam]?.[st];
      if (!next || !stages[next]) break;
      chain.push(next);
      key = next;
    }
    return chain;
  }

  /** Next unplayed stage for this family (S1 until played, then S2, etc.). */
  function nextStageKeyForFamily(fam, playedStages, familyNextStage, stages) {
    for (const key of familyStageChain(fam, familyNextStage, stages)) {
      if (!playedStages[key]) return key;
    }
    return null;
  }

  function isEligibleStageKey(key, playedStages, familyNextStage, stages) {
    if (!validStageKey(key, stages, playedStages)) return false;
    const fam = stageFamily(key);
    return nextStageKeyForFamily(fam, playedStages, familyNextStage, stages) === key;
  }

  function dedupePool(keys, stages, playedStages, familyNextStage) {
    const seen = new Set();
    const out = [];
    keys.forEach((key) => {
      if (!isEligibleStageKey(key, playedStages, familyNextStage, stages) || seen.has(key)) return;
      seen.add(key);
      out.push(key);
    });
    return out;
  }

  function sanitizePool(pool, playedStages, stages, familyNextStage) {
    return dedupePool(pool || [], stages, playedStages, familyNextStage);
  }

  function allNextStageKeys(playedStages, stages, familyNextStage) {
    return familiesInBuild(stages)
      .map((fam) => nextStageKeyForFamily(fam, playedStages, familyNextStage, stages))
      .filter(Boolean);
  }

  /** Unplayed board + pool + each family's next stage (one key per family). */
  function shuffleEligibleKeys(progress, stages, gridSize, familyNextStage) {
    const playedStages = progress.playedStages || {};
    const eligible = [];
    const famSeen = new Set();
    const add = (key) => {
      if (!isEligibleStageKey(key, playedStages, familyNextStage, stages)) return;
      const fam = stageFamily(key);
      if (famSeen.has(fam)) return;
      famSeen.add(fam);
      eligible.push(key);
    };
    sanitizePool(progress.pool, playedStages, stages, familyNextStage).forEach(add);
    (progress.slots || []).forEach((key) => {
      if (key) add(key);
    });
    familiesInBuild(stages).forEach((fam) => {
      const next = nextStageKeyForFamily(fam, playedStages, familyNextStage, stages);
      if (next) add(next);
    });
    return eligible;
  }

  function dealSlotsFromPool(pool, gridSize, stages, playedStages, familyNextStage) {
    const bag = shuffle(
      dedupePool(pool, stages, playedStages, familyNextStage || {}),
    );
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
    const restSource = pool.filter((k) => !pickedSet.has(k));
    const rest = familyNextStage
      ? dedupePool(restSource, stages, playedStages, familyNextStage)
      : dedupePool(restSource, stages, playedStages, {});
    return { slots, pool: rest, picked };
  }

  function freshNightEligibleKeys(playedStages, stages, familyNextStage) {
    return allNextStageKeys(playedStages || {}, stages, familyNextStage);
  }

  global.ShuffleDeal = {
    stageFamily,
    shuffle,
    familyStageChain,
    nextStageKeyForFamily,
    isEligibleStageKey,
    shuffleEligibleKeys,
    dealSlotsFromPool,
    dedupePool,
    sanitizePool,
    freshNightEligibleKeys,
    allNextStageKeys,
  };
})(typeof window !== 'undefined' ? window : globalThis);