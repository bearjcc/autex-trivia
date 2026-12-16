/**
 * Compile category JSON (manifest + files) into window.TRIVIA_DATA shape.
 * Loaded in browser and in Node tests via vm.
 */
(function (global) {
  function compileQuestion(q) {
    const out = {
      prompt: q.prompt || '',
      image: q.image,
      answer: q.answer,
      hostNotes: q.hostNotes || [],
    };
    if (q.options) {
      out.options = q.options.map((option) =>
        typeof option === 'string' ? { text: option } : option,
      );
    }
    return out;
  }

  function compileCategories(categories, meta = {}) {
    const stages = {};
    for (const { id, sets } of categories) {
      for (const [slug, set] of Object.entries(sets)) {
        const key = `${id}:${slug}`;
        if (stages[key]) throw new Error(`Duplicate set: ${key}`);
        stages[key] = {
          key,
          familyId: id,
          difficulty: set.difficulty,
          tileLabel: set.title,
          hostIntro: set.hostIntro,
          questions: set.questions.map(compileQuestion),
        };
      }
    }

    return {
      version: meta.version ?? 1,
      gridSize: meta.gridSize ?? 9,
      pointsPerStage: meta.pointsPerStage ?? 6,
      stages,
    };
  }

  global.TriviaCompile = {
    compileCategories,
    compileQuestion,
  };
})(typeof window !== 'undefined' ? window : globalThis);