#!/usr/bin/env node
/**
 * Parse ideas/*.md board tables into site/data.js for file:// host.
 * Run from repo root: node site/build-data.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '..');
const IDEAS = path.join(REPO, 'ideas');

const SKIPPED = [];

function read(file) {
  return fs.readFileSync(path.join(IDEAS, file), 'utf8');
}

function stripMd(s) {
  if (!s) return '';
  return s
    .replace(/\*\*/g, '')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

function parseAccept(notes) {
  if (!notes) return [];
  const also = notes.match(/\*\*Also:\*\*\s*([^*]+?)(?:\.\s|$)/i);
  if (also) {
    return also[1]
      .split(/[,;]/)
      .map((t) => stripMd(t))
      .filter((t) => t && t.length <= 48);
  }
  const acc = notes.match(/\bAccept\s+\*\*([^*]+)\*\*/i);
  if (acc) {
    const one = stripMd(acc[1]);
    return one.length <= 48 ? [one] : [];
  }
  return [];
}

function parseSpotOptions(text) {
  return stripMd(text)
    .split(/·|\u00b7/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const OPTION_LETTERS = 'ABCDEFGHIJ';

function pickOneAnswerKey(spotOptions, answerText) {
  const target = stripMd(answerText).toLowerCase();
  let idx = spotOptions.findIndex((o) => stripMd(o).toLowerCase() === target);
  if (idx < 0) {
    idx = spotOptions.findIndex((o) => {
      const low = stripMd(o).toLowerCase();
      return low.includes(target) || target.includes(low);
    });
  }
  const letter = idx >= 0 ? OPTION_LETTERS[idx] : '?';
  const label = idx >= 0 ? stripMd(spotOptions[idx]) : stripMd(answerText);
  return { answerLetter: letter, answerDisplay: `${letter}, ${label}` };
}

function assetPath(p) {
  if (!p) return null;
  const t = p.replace(/`/g, '').trim();
  if (t.startsWith('assets/')) return `../${t}`;
  return null;
}

function parseLogoPaths(text) {
  if (!text) return [];
  return text
    .split(/·|\u00b7/)
    .map((part) => {
      const m =
        part.match(/`(assets\/[^`]+)`/) ||
        part.match(/`(real\/[^`]+)`/) ||
        part.match(/`(fake\/[^`]+)`/);
      if (!m) return null;
      let p = m[1];
      if (p.startsWith('real/') || p.startsWith('fake/')) p = `assets/teams/${p}`;
      return `../${p}`;
    })
    .filter(Boolean);
}

function splitSections(md) {
  const lines = md.split('\n');
  const sections = [];
  let current = null;
  for (const line of lines) {
    const h2 = line.match(/^## (.+)/);
    if (h2) {
      if (current) sections.push(current);
      current = { title: h2[1], lines: [] };
      continue;
    }
    if (current) current.lines.push(line);
  }
  if (current) sections.push(current);
  return sections;
}

function findStageSection(sections, stageNum) {
  const re = new RegExp(`Stage ${stageNum}(?:\\s+set|\\s+[—-])`, 'i');
  return sections.find((s) => re.test(s.title));
}

function parseBoardTable(sectionLines) {
  const lines = sectionLines.filter((l) => l.trim().startsWith('|'));
  if (lines.length < 2) return { header: [], rows: [] };
  const header = lines[0]
    .split('|')
    .map((c) => c.trim())
    .filter(Boolean);
  const rows = [];
  for (let i = 2; i < lines.length; i++) {
    const cells = lines[i].split('|').map((c) => c.trim());
    if (cells.length < 3) continue;
    const row = {};
    header.forEach((h, idx) => {
      row[h] = cells[idx + 1] ?? '';
    });
    const id = row.ID || row.Id || '';
    if (!id || !/^[a-z0-9][a-z0-9-]*$/i.test(id)) continue;
    if (/^[-:]+$/.test(id)) continue;
    rows.push(row);
  }
  return { header, rows };
}

function col(row, names) {
  for (const n of names) {
    if (row[n] !== undefined && row[n] !== '') return row[n];
  }
  return '';
}

function deriveSpotLead(row, familyId, stageNum) {
  const hostPrompt = stripMd(
    col(row, ['Host prompt (optional)', 'Host prompt', 'Prompt (the thing)']),
  );
  if (hostPrompt) return hostPrompt;
  const theme = stripMd(col(row, ['Theme (host says)']));
  if (theme) {
    const questionInTheme = theme.match(/[^.!?]*\?/);
    if (questionInTheme) return questionInTheme[0].trim();
    const which = theme.match(/\bwhich\b[^.!?]*/i);
    if (which) {
      const chunk = which[0].trim();
      return chunk.endsWith('?') ? chunk : `${chunk}?`;
    }
  }
  if (familyId === 'carolina-places') {
    return 'Which one is not a real place in the Carolinas?';
  }
  if (familyId === 'carolinaese' && stageNum === 3) {
    return 'Which one is made up?';
  }
  return 'Which one is made up?';
}

function pickPromptAnswer(row, stageNum, familyId) {
  if (familyId === 'named-in-honour') {
    const n = stageNum;
    return {
      prompt: col(row, [`R${n} prompt`]),
      answer: col(row, [`R${n} answer (thing)`, `R${n} answer (person)`, `R${n} answer`]),
    };
  }
  if (familyId === 'world-leaders' && stageNum === 1) {
    return { prompt: col(row, ['L→C prompt']), answer: col(row, ['L→C answer']) };
  }
  if (familyId === 'world-leaders' && stageNum === 2) {
    return { prompt: col(row, ['C→L prompt']), answer: col(row, ['C→L answer']) };
  }
  const prompt = col(row, [
    'Prompt',
    'Prompt (Bear reads)',
    'Prompt (Bear reads the list)',
    'Host prompt (optional)',
    'Host prompt',
    'Read-aloud question',
    'Prompt (four names)',
    'Prompt (three names)',
    'Prompt (three names)',
    'Prompt (Māori)',
    'Prompt (te reo)',
    'Prompt (on screen)',
    'Prompt (place name)',
    'Prompt (the thing)',
    'L→C prompt',
    'R1 prompt',
    'R2 prompt',
    'R3 prompt',
  ]);
  const answer = col(row, [
    'Answer',
    'Answer (fake)',
    'Answer (English)',
    'Answer (gloss)',
    'Answer (phrase)',
    'L→C answer',
    'C→L answer',
    'R1 answer (thing)',
    'R2 answer (person)',
    'R3 answer (person)',
  ]);
  return { prompt, answer };
}

function rowToQuestion(row, ctx) {
  const { stageNum, familyId, onAirTitle } = ctx;
  let { prompt, answer } = pickPromptAnswer(row, stageNum, familyId);
  const notes = col(row, ['Notes', 'Notes / source', 'Pitfalls / notes']);
  const diff = parseInt(col(row, ['Diff']), 10) || 99;
  const image = assetPath(col(row, ['Image']));
  const logosRaw =
    col(row, ['Logos (L → R)', 'Logos (L → R) ']) ||
    Object.entries(row).find(([k]) => k.startsWith('Logos'))?.[1] ||
    '';
  const theme = col(row, ['Theme (host says)']);

  let kind = 'standard';
  let spotOptions = null;
  let spotImages = null;

  if (
    logosRaw ||
    (prompt && prompt.includes('·') && col(row, ['Answer (fake)']))
  ) {
    const optText = prompt;
    if (optText && optText.includes('·')) {
      kind = 'spot-fake';
      spotOptions = parseSpotOptions(optText);
      spotImages = parseLogoPaths(logosRaw);
      answer = col(row, ['Answer (fake)', 'Answer']);
    }
  }
  if (familyId === 'carolina-places' && logosRaw) {
    kind = 'spot-fake';
    spotOptions = parseSpotOptions(prompt);
    spotImages = parseLogoPaths(logosRaw);
    answer = col(row, ['Answer (fake)', 'Answer']);
    prompt = spotOptions.join(' · ');
  } else if (familyId === 'carolina-places' && prompt.includes('·')) {
    kind = 'spot-fake';
    spotOptions = parseSpotOptions(prompt);
    prompt = spotOptions.join(' · ');
  }
  if (stageNum === 3 && familyId === 'carolinaese') {
    kind = 'spot-fake';
    spotOptions = parseSpotOptions(col(row, ['Prompt (Bear reads the list)', 'Prompt (Bear reads)']));
    prompt = spotOptions.join(' · ');
    answer = col(row, ['Answer (fake)']);
  }

  let spotLead = null;
  if (kind === 'spot-fake' && spotOptions?.length) {
    spotLead = deriveSpotLead(row, familyId, stageNum);
  }

  let displayPrompt = stripMd(prompt);
  if (kind === 'spot-fake' && spotOptions?.length) {
    displayPrompt = spotOptions.join(' · ');
  }

  if (image && !displayPrompt) displayPrompt = 'What country is this?';

  let answerLetter = null;
  let answerDisplay = stripMd(answer);
  if (kind === 'spot-fake' && spotOptions?.length) {
    const keyed = pickOneAnswerKey(spotOptions, answer);
    answerLetter = keyed.answerLetter;
    answerDisplay = keyed.answerDisplay;
  }

  return {
    prompt: displayPrompt,
    spotLead,
    answer: answerDisplay,
    answerLetter,
    accept: parseAccept(notes),
    kind,
    spotOptions,
    spotImages,
    images: image ? [image] : spotImages?.length ? spotImages : [],
    hostNotes: stripMd([theme, notes].filter(Boolean).join(' ')),
    diff,
  };
}

function parseFileMeta(md) {
  const onAir = md.match(/\*\*On-air title:\*\*\s*\*\*([^*]+)\*\*/);
  const hostIntroParen = md.match(/\*\*Host \(intro\):\*\*\s*([^\n]+)/);
  const hostIntroBlock = md.match(/\*\*Host intro:\*\*\s*([\s\S]*?)(?=\n\*\*[^*]+:\*\*|\n## )/);
  let hostIntro = null;
  if (hostIntroParen) hostIntro = stripMd(hostIntroParen[1]);
  else if (hostIntroBlock) hostIntro = stripMd(hostIntroBlock[1].replace(/\n+/g, ' '));
  return {
    onAirTitle: onAir ? onAir[1].trim() : null,
    hostIntro,
  };
}

function titleForStage(metaTitle, baseTitle, stageNum) {
  const t = metaTitle || baseTitle;
  if (stageNum === 1) return t;
  return `${t} ${stageNum}`;
}

function buildStage(familyId, baseTitle, file, stageNum, meta) {
  const md = read(file);
  const fileMeta = parseFileMeta(md);
  const sections = splitSections(md);
  let sec = findStageSection(sections, stageNum);
  if (familyId === 'world-leaders' && stageNum === 1) {
    sec = findStageSection(sections, 2);
  }
  if (!sec) return null;
  const stopAt = sec.lines.findIndex((l) => /^### /.test(l) || /^## /.test(l));
  const slice = stopAt === -1 ? sec.lines : sec.lines.slice(0, stopAt);
  const { rows } = parseBoardTable(slice);
  if (!rows.length) return null;
  const questions = rows
    .map((row) =>
      rowToQuestion(row, {
        stageNum,
        familyId,
        onAirTitle: meta.onAirTitle,
      }),
    )
    .sort((a, b) => a.diff - b.diff);

  if (questions.length !== 6) {
    SKIPPED.push(
      `${familyId} stage ${stageNum}: ${questions.length} questions (need exactly 6 in ${file})`,
    );
    return null;
  }

  const board = questions.map(({ diff, ...q }) => q);

  if (!board.length) return null;

  const key = `${familyId}:s${stageNum}`;
  return {
    key,
    familyId,
    stageNum,
    tileLabel: titleForStage(fileMeta.onAirTitle || meta.onAirTitle, baseTitle, stageNum),
    hostIntro: fileMeta.hostIntro || meta.hostIntro || null,
    questions: board,
  };
}

const FAMILIES = [
  { id: 'countries', title: 'Countries', files: [['countries.md', 1], ['countries.md', 2], ['countries.md', 3]] },
  { id: 'counting-roots', title: 'Counting roots', files: [['counting-roots.md', 1], ['counting-roots.md', 2], ['counting-roots.md', 3]] },
  { id: 'te-reo', title: 'Te reo', files: [['te-reo.md', 1], ['te-reo.md', 2], ['te-reo.md', 3]] },
  { id: 'named-in-honour', title: 'Named in honour', files: [['named-in-honour.md', 1], ['named-in-honour.md', 2], ['named-in-honour.md', 3]] },
  { id: 'design-deep-cuts', title: 'Design deep cuts', files: [['design-deep-cuts.md', 1], ['design-deep-cuts.md', 2], ['design-deep-cuts.md', 3]] },
  { id: 'human-traits-animals', title: 'Animals with human traits', files: [['human-traits-animals.md', 1], ['human-traits-animals.md', 2], ['human-traits-animals.md', 3]] },
  { id: 'carolinaese', title: 'Got to Be NC', files: [['carolinaese.md', 1], ['carolinaese.md', 2], ['carolinaese.md', 3]], onAirTitle: 'Got to Be NC' },
  { id: 'carolina-places', title: 'In My Mind I\'m Going to Carolina', files: [['carolina-places.md', 1]], onAirTitle: "In My Mind I'm Going to Carolina" },
  { id: 'sci-fi-on-screen', title: 'Sci-fi on screen', files: [['sci-fi-fantasy.md', 1], ['made-in-nz.md', 2]] },
  { id: 'superlative-animals', title: 'Superlative animals', files: [['superlative-animals.md', 1], ['nz-animals.md', 2]] },
  { id: 'world-leaders', title: 'World leaders', files: [['world-leaders.md', 1], ['world-leaders.md', 2], ['world-leaders.md', 3]] },
  { id: 'music', title: 'Music', files: [['music.md', 1], ['music.md', 2]] },
  { id: 'warriors', title: 'Warriors', files: [['warriors.md', 1], ['warriors.md', 2]] },
  { id: 'tongue-twisters', title: 'Tongue twisters', files: [['tongue-twisters.md', 1], ['tongue-twisters.md', 2]] },
  { id: 'hyper', title: 'Hyper', files: [['hyper.md', 1]] },
  { id: 'iso', title: 'Iso', files: [['iso.md', 1], ['iso.md', 3]] },
  { id: 'geometry', title: 'Geometry', files: [['geometry.md', 1]] },
];

const SKIP_FAMILIES = new Set(['poly', 'flags', 'place-names']);

const stages = {};
const familyNextStage = {};

for (const fam of FAMILIES) {
  if (SKIP_FAMILIES.has(fam.id)) continue;
  const meta = { onAirTitle: fam.onAirTitle || fam.title, hostIntro: null };
  const built = [];
  for (const [file, stageNum] of fam.files) {
    const st = buildStage(fam.id, fam.title, file, stageNum, meta);
    if (st) {
      stages[st.key] = st;
      built.push(stageNum);
    } else {
      SKIPPED.push(`${fam.id} stage ${stageNum} (no board rows in ${file})`);
    }
  }
  if (built.length) {
    familyNextStage[fam.id] = {};
    for (let i = 0; i < built.length - 1; i++) {
      familyNextStage[fam.id][`s${built[i]}`] = `${fam.id}:s${built[i + 1]}`;
    }
  } else {
    SKIPPED.push(`${fam.id} (no stages)`);
  }
}

[
  ['music', 'stage 3 TBD (not in build)'],
  ['warriors', 'stage 3 TBD'],
  ['tongue-twisters', 'stage 3 TBD'],
  ['sci-fi-on-screen', 'stage 3 TBD'],
  ['superlative-animals', 'stage 3 TBD'],
  ['hyper', 'stages 2–3 TBD'],
  ['iso', 'stage 2 TBD'],
].forEach(([f, r]) => SKIPPED.push(`${f}: ${r}`));

const out = {
  version: 1,
  gridSize: 9,
  pointsPerStage: 6,
  stages,
  familyNextStage,
  skipped: SKIPPED,
};

const js = `// Generated by site/build-data.mjs — do not edit by hand.\nwindow.TRIVIA_DATA = ${JSON.stringify(out, null, 2)};\n`;
fs.writeFileSync(path.join(__dirname, 'data.js'), js);
console.log(`Wrote ${Object.keys(stages).length} stages to site/data.js`);
console.log('Skipped:', SKIPPED.length);