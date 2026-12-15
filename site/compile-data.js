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
    return cat.title;
  }

  function stageQuestions(block) {
    if (Array.isArray(block)) return block;
    if (block && Array.isArray(block.questions)) return block.questions;
    return [];
  }

  function normText(t) {
    return String(t || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function normalizeHostNotes(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.map((s) => String(s).trim()).filter(Boolean);
    if (typeof raw === 'string' && raw.trim()) return [raw.trim()];
    return [];
  }

  function resolveAnswerText(q, options) {
    const texts = options.map((o) => (typeof o === 'string' ? o : o.text));
    let raw = String(q.answer ?? '').trim();
    if (/^[A-J]$/i.test(raw)) {
      const byLetter = options.find(
        (o) => typeof o === 'object' && o.letter && o.letter.toUpperCase() === raw.toUpperCase(),
      );
      if (byLetter) return typeof byLetter === 'string' ? byLetter : byLetter.text;
      const i = raw.toUpperCase().charCodeAt(0) - 65;
      return texts[i] || raw;
    }
    if (/^([A-J]),\s*/i.test(raw)) return raw.replace(/^[A-J],\s*/i, '').trim();
    return raw;
  }

  function compileQuestion(q) {
    const kind = q.kind || 'standard';
    let out = {
      prompt: q.prompt || '',
      spotLead: null,
      answer: q.answer,
      answerText: null,
      answerLetter: null,
      accept: q.accept ? [...q.accept] : [],
      kind: 'standard',
      pickOptions: null,
      spotOptions: null,
      spotImages: null,
      images: [],
      hostNotes: normalizeHostNotes(q.hostNotes),
    };

    if (kind === 'pick-one' || kind === 'spot-the-fake') {
      const options = q.options || [];
      const pickOptions = options.map((o) => {
        if (typeof o === 'string') return { text: o };
        const row = { text: o.text };
        if (o.image) row.image = o.image;
        return row;
      });
      const texts = pickOptions.map((o) => o.text);
      const answerText = resolveAnswerText(q, options);
      const hasImages = pickOptions.some((o) => o.image);

      out.kind = kind === 'spot-the-fake' ? 'spot-the-fake' : 'pick-one';
      out.spotLead = q.lead || null;
      out.pickOptions = pickOptions;
      out.answerText = answerText;
      out.answer = answerText;
      out.spotOptions = texts;
      if (hasImages) {
        out.spotImages = pickOptions.map((o) => o.image || '');
      }
      out.prompt = texts.join(' · ');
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