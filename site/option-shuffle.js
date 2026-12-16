/**
 * Deterministic per-question option order from an in-memory session seed (set once per page load).
 */
(function (global) {
  const LETTERS = 'ABCDEFGHIJ';

  const presentationCache = new Map();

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

  function canonicalOptions(q) {
    return Array.isArray(q?.pickOptions) ? q.pickOptions : [];
  }

  function answerTextFromQuestion(q) {
    return String(q.answerText ?? q.answer ?? '').trim();
  }

  function isPickQuestion(q) {
    if (!q) return false;
    return (
      (q.kind === 'pick-one' || q.kind === 'spot-the-fake') &&
      canonicalOptions(q).length >= 2
    );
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

  function presentPickQuestion(q, stageKey, qIndex, sessionSeed) {
    const cacheKey = `${sessionSeed}|${stageKey}|${qIndex}`;
    if (presentationCache.has(cacheKey)) {
      return presentationCache.get(cacheKey);
    }
    const canonical = canonicalOptions(q);
    const answerText = answerTextFromQuestion(q);
    const perm = shuffleIndices(canonical.length, hashQuestionSeed(sessionSeed, stageKey, qIndex));
    const spotOptions = [];
    const spotImages = [];
    let answerLetter = null;
    let answerDisplay = answerText;

    perm.forEach((origI, displayI) => {
      const letter = LETTERS[displayI];
      const text = canonical[origI].text;
      const image = canonical[origI].image || '';
      spotOptions.push(text);
      spotImages.push(image);
      if (normText(text) === normText(answerText)) {
        answerLetter = letter;
        answerDisplay = `${letter}, ${text}`;
      }
    });

    const hasImages = canonical.some((c) => c.image);
    const out = {
      spotOptions,
      spotImages: hasImages ? spotImages : null,
      answerLetter,
      answer: answerDisplay,
    };
    presentationCache.set(cacheKey, out);
    return out;
  }

  function applyPresentation(q, stageKey, qIndex, sessionSeed) {
    if (!isPickQuestion(q)) return q;
    const p = presentPickQuestion(q, stageKey, qIndex, sessionSeed);
    return {
      ...q,
      spotOptions: p.spotOptions,
      spotImages: p.spotImages,
      answerLetter: p.answerLetter,
      answer: p.answer,
    };
  }

  global.TriviaOptionShuffle = {
    createSessionSeed,
    presentPickQuestion,
    applyPresentation,
    isPickQuestion,
    hashQuestionSeed,
    shuffleIndices,
    normText,
    _clearCache: () => presentationCache.clear(),
  };
})(typeof window !== 'undefined' ? window : globalThis);