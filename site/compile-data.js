/**
 * Compile category JSON (manifest + files) into window.TRIVIA_DATA shape.
 * Loaded in browser and in Node tests via vm.
 */
(function (global) {
  const OPTION_LETTERS = 'ABCDEFGHIJ';

  function stageFamily(stageKey) {
    return stageKey.split(':')[0];
  }

  function tileLabelFor(cat, stageId) {
    const block = cat.stages?.[stageId];
    if (block && typeof block === 'object' && !Array.isArray(block) && block.label) {
      return block.label;
    }
    const n = parseInt(stageId.replace(/^s/, ''), 10) || 1;
    if (n === 1) return cat.title;
    return `${cat.title} ${n}`;
  }

  function stageQuestions(block) {
    if (Array.isArray(block)) return block;
    if (block && Array.isArray(block.questions)) return block.questions;
    return [];
  }

  function normalizeAnswerLetter(q) {
    if (q.answer && /^[A-J]$/i.test(String(q.answer).trim())) {
      return String(q.answer).trim().toUpperCase();
    }
    if (q.answer && /^[A-J],/i.test(String(q.answer))) {
      return String(q.answer).trim().charAt(0).toUpperCase();
    }
    return null;
  }

  function compileQuestion(q) {
    const kind = q.kind || 'standard';
    let out = {
      prompt: q.prompt || '',
      spotLead: null,
      answer: q.answer,
      answerLetter: null,
      accept: q.accept ? [...q.accept] : [],
      kind: 'standard',
      spotOptions: null,
      spotImages: null,
      images: [],
      hostNotes: q.hostNotes || '',
    };

    if (kind === 'pick-one' || kind === 'spot-the-fake') {
      const options = q.options || [];
      const texts = options.map((o) => (typeof o === 'string' ? o : o.text));
      const images = options.map((o) => (typeof o === 'object' ? o.image : null)).filter(Boolean);
      const letters = options.map((o, i) =>
        typeof o === 'object' && o.letter ? o.letter.toUpperCase() : OPTION_LETTERS[i],
      );
      const letterAns =
        normalizeAnswerLetter(q) ||
        (typeof q.answer === 'string' && q.answer.length === 1 ? q.answer.toUpperCase() : null);
      let answerDisplay = q.answer;
      const idx = letterAns ? letters.indexOf(letterAns) : -1;
      if (letterAns && idx >= 0) {
        answerDisplay = `${letterAns}, ${texts[idx]}`;
      } else if (letterAns && texts.length) {
        const match = texts.findIndex(
          (t) => String(t).toLowerCase() === String(q.answer).toLowerCase(),
        );
        if (match >= 0) answerDisplay = `${letters[match]}, ${texts[match]}`;
      }

      out.kind = 'spot-fake';
      out.spotLead = q.lead || null;
      out.spotOptions = texts;
      const imgList =
        kind === 'spot-the-fake' && images.length >= 2
          ? options.map((o) => (typeof o === 'object' ? o.image || '' : ''))
          : [];
      out.spotImages = imgList.length ? imgList : [];
      if (imgList.length >= 2 && imgList.every(Boolean)) {
        out.images = [...imgList];
      }
      out.prompt = texts.join(' · ');
      out.answer = answerDisplay;
      out.answerLetter = letterAns || (idx >= 0 ? letters[idx] : null);
      if (letterAns && !out.answerLetter) out.answerLetter = letterAns;
      return out;
    }

    out.prompt = q.prompt || '';
    out.answer = q.answer;
    if (q.images?.length) out.images = [...q.images];
    if (!out.prompt && out.images.length) out.prompt = 'What country is this?';
    return out;
  }

  function buildFamilyNextStage(categories) {
    const familyNextStage = {};
    categories.forEach((cat) => {
      const stageIds = Object.keys(cat.stages || {})
        .filter((k) => /^s\d+$/.test(k))
        .sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10));
      if (!stageIds.length) return;
      familyNextStage[cat.id] = {};
      for (let i = 0; i < stageIds.length - 1; i++) {
        const cur = stageIds[i];
        const next = stageIds[i + 1];
        familyNextStage[cat.id][cur] = `${cat.id}:${next}`;
      }
    });
    return familyNextStage;
  }

  function compileCategories(categories, meta = {}) {
    const stages = {};
    categories.forEach((cat) => {
      if (!cat.id || !cat.title) return;
      Object.keys(cat.stages || {})
        .filter((k) => /^s\d+$/.test(k))
        .sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10))
        .forEach((stageId) => {
          const questions = stageQuestions(cat.stages[stageId]);
          const stageNum = parseInt(stageId.slice(1), 10);
          const key = `${cat.id}:${stageId}`;
          stages[key] = {
            key,
            familyId: cat.id,
            stageNum,
            tileLabel: tileLabelFor(cat, stageId),
            hostIntro: cat.hostIntro || null,
            questions: questions.map(compileQuestion),
          };
        });
    });

    return {
      version: meta.version ?? 1,
      gridSize: meta.gridSize ?? 9,
      pointsPerStage: meta.pointsPerStage ?? 6,
      stages,
      familyNextStage: buildFamilyNextStage(categories),
    };
  }

  global.TriviaCompile = {
    compileCategories,
    compileQuestion,
    tileLabelFor,
    stageFamily,
  };
})(typeof window !== 'undefined' ? window : globalThis);