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

  function sanitizePool(pool, playedStages, stages, slots = []) {
    const seen = new Set(slots.filter(Boolean).map(stageFamily));
    return pool.filter((key) => {
      if (!validStageKey(key, stages, playedStages)) return false;
      const family = stageFamily(key);
      if (seen.has(family)) return false;
      seen.add(family);
      return true;
    });
  }

  // Pick sets only on the first deal and after scoring. The board and pool
  // hold those exact keys until played, including across saves and shuffles.
  function freshNightEligibleKeys(playedStages, stages) {
    return sanitizePool(shuffle(Object.keys(stages)), playedStages, stages);
  }

  function shuffleEligibleKeys({ slots, pool, playedStages }, stages) {
    return sanitizePool([...slots, ...pool], playedStages, stages);
  }

  function boardIsValid(slots, playedStages, stages) {
    const famSeen = new Set();
    for (const key of slots || []) {
      if (!key) continue;
      if (!validStageKey(key, stages, playedStages)) return false;
      const fam = stageFamily(key);
      if (famSeen.has(fam)) return false;
      famSeen.add(fam);
    }
    return true;
  }

  function refillSlotAt(slots, pool, playedStages, index, stages) {
    const cleaned = sanitizePool(pool, playedStages, stages, slots);
    pool.length = 0;
    pool.push(...cleaned);
    slots[index] = pool.shift() ?? null;
  }

  function completeSlotStage(slots, pool, playedStages, slotIndex, stageKey, stages) {
    const key = stageKey || slots[slotIndex];
    if (!key) return null;
    playedStages[key] = true;
    const family = stageFamily(key);
    const remaining = Object.keys(stages).filter(
      (k) => stageFamily(k) === family && !playedStages[k],
    );
    if (remaining.length) {
      slots[slotIndex] = remaining[Math.floor(Math.random() * remaining.length)];
    } else {
      refillSlotAt(slots, pool, playedStages, slotIndex, stages);
    }
    return slots[slotIndex];
  }

  function repairBoardSlots(slots, pool, playedStages, stages) {
    const nextSlots = [...slots];
    const famKept = new Set();
    for (let i = 0; i < nextSlots.length; i++) {
      const key = nextSlots[i];
      if (!key) continue;
      const fam = stageFamily(key);
      const ok = validStageKey(key, stages, playedStages) && !famKept.has(fam);
      if (!ok) nextSlots[i] = null;
      else famKept.add(fam);
    }
    for (let i = 0; i < nextSlots.length; i++) {
      if (nextSlots[i] == null) {
        refillSlotAt(nextSlots, pool, playedStages, i, stages);
      }
    }
    return nextSlots;
  }

  function dealSlotsFromPool(pool, gridSize, stages, playedStages) {
    const bag = shuffle(sanitizePool(pool, playedStages, stages));
    const picked = bag.splice(0, gridSize);
    const slots = Array(gridSize).fill(null);
    picked.forEach((key, i) => {
      slots[i] = key;
    });
    return { slots, pool: bag, picked };
  }

  global.ShuffleDeal = {
    stageFamily,
    boardIsValid,
    completeSlotStage,
    repairBoardSlots,
    shuffleEligibleKeys,
    dealSlotsFromPool,
    sanitizePool,
    freshNightEligibleKeys,
  };
})(typeof window !== 'undefined' ? window : globalThis);