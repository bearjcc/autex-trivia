/**
 * Deterministic per-question option order from the saved game seed.
 */
(function (global) {
  function optionLetter(index) {
    return String.fromCharCode(65 + index);
  }

  function createSessionSeed() {
    return (Math.floor(Math.random() * 0xffffffff) >>> 0) ^ (Date.now() & 0xffffffff);
  }

  function mulberry32(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashQuestionSeed(sessionSeed, stageKey, qIndex) {
    let h = sessionSeed >>> 0;
    const s = `${stageKey}\0${qIndex}`;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  function normText(t) {
    return String(t || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function shuffleIndices(n, seed) {
    const rng = mulberry32(seed);
    const idx = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  }

  function applyPresentation(q, stageKey, qIndex, sessionSeed) {
    if (!q.options) return q;
    const order = shuffleIndices(q.options.length, hashQuestionSeed(sessionSeed, stageKey, qIndex));
    const options = order.map((index) => q.options[index]);
    const answer = normText(q.answer);
    const correctIndex = options.findIndex(({ text }) => normText(text) === answer);
    if (correctIndex < 0) throw new Error(`${stageKey} question ${qIndex + 1}: no matching option`);
    return {
      ...q,
      options,
      correctIndex,
      answer: `${optionLetter(correctIndex)}, ${options[correctIndex].text}`,
    };
  }

  global.TriviaOptionShuffle = { createSessionSeed, applyPresentation, optionLetter, normText };
})(typeof window !== 'undefined' ? window : globalThis);