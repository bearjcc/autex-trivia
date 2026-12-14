#!/usr/bin/env node
/**
 * One-off export: site/data.js stages + ideas/*.md spares -> data/categories/*.json
 * Run from repo root: node tools/export-json-bank.mjs
 */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '..');
const DATA_JS = path.join(REPO, 'site/data.js');
const IDEAS = path.join(REPO, 'ideas');
const OUT_DIR = path.join(REPO, 'data/categories');

const FAMILY_FILES = {
  countries: ['countries.md'],
  'counting-roots': ['counting-roots.md'],
  'te-reo': ['te-reo.md'],
  'named-in-honour': ['named-in-honour.md'],
  'design-deep-cuts': ['design-deep-cuts.md'],
  'human-traits-animals': ['human-traits-animals.md'],
  carolinaese: ['carolinaese.md'],
  'carolina-places': ['carolina-places.md'],
  'sci-fi-on-screen': ['sci-fi-fantasy.md', 'made-in-nz.md'],
  'superlative-animals': ['superlative-animals.md', 'nz-animals.md'],
  'world-leaders': ['world-leaders.md'],
  music: ['music.md'],
  warriors: ['warriors.md'],
  'tongue-twisters': ['tongue-twisters.md'],
  hyper: ['hyper.md'],
  iso: ['iso.md'],
  geometry: ['geometry.md'],
};

function loadDataJs() {
  const code = fs.readFileSync(DATA_JS, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.TRIVIA_DATA;
}

function fixAssetPath(p) {
  if (!p) return null;
  return p.replace(/^\.\.\//, '');
}

function internalQuestionToJson(q) {
  if (q.kind === 'spot-fake' && q.spotOptions?.length) {
    const hasImages = q.spotImages?.length >= 2 && q.spotImages.every(Boolean);
    const kind = hasImages ? 'spot-the-fake' : 'pick-one';
    const letter =
      q.answerLetter ||
      (q.answer && /^([A-J]),/i.exec(q.answer)?.[1]?.toUpperCase()) ||
      null;
    const options = q.spotOptions.map((text, i) => {
      const opt = {
        letter: String.fromCharCode(65 + i),
        text,
      };
      if (hasImages && q.spotImages[i]) opt.image = fixAssetPath(q.spotImages[i]);
      return opt;
    });
    const out = { kind, options, answer: letter || q.answer };
    if (q.spotLead) out.lead = q.spotLead;
    if (q.hostNotes) out.hostNotes = q.hostNotes;
    if (q.accept?.length) out.accept = q.accept;
    return out;
  }
  const out = { prompt: q.prompt, answer: q.answer };
  if (q.images?.length) out.images = q.images.map(fixAssetPath);
  if (q.accept?.length) out.accept = q.accept;
  if (q.hostNotes) out.hostNotes = q.hostNotes;
  return out;
}

function readMd(file) {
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

function assetPath(p) {
  if (!p) return null;
  const t = p.replace(/`/g, '').trim();
  if (t.startsWith('assets/')) return t;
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
      return p;
    })
    .filter(Boolean);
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
  return letter;
}

function parseBoardTable(sectionLines) {
  const lines = sectionLines.filter((l) => l.trim().startsWith('|'));
  if (lines.length < 2) return [];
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
    const hasId = id && /^[a-z0-9][a-z0-9-]*$/i.test(id) && !/^[-:]+$/.test(id);
    const hasPrompt = stripMd(row['Host prompt'] || row['Host prompt (optional)'] || row.Prompt || '');
    if (!hasId && !hasPrompt) continue;
    rows.push(row);
  }
  return rows;
}

function col(row, names) {
  for (const n of names) {
    if (row[n] !== undefined && row[n] !== '') return row[n];
  }
  return '';
}

function spareRowToJson(row, ctx) {
  const { familyId } = ctx;
  const prompt = col(row, [
    'Host prompt (optional)',
    'Host prompt',
    'Prompt',
    'Prompt (Bear reads)',
    'R1 prompt',
    'L→C prompt',
    'Theme (host says)',
  ]);
  let answer = col(row, [
    'Answer',
    'Answer (fake)',
    'Answer (English)',
    'R1 answer (thing)',
    'R1 answer (person)',
    'L→C answer',
  ]);
  const notes = col(row, ['Notes', 'Notes / source', 'Pitfalls / notes']);
  const image = assetPath(col(row, ['Image']));
  const logosRaw =
    col(row, ['Logos (L → R)', 'Logos (L → R) ']) ||
    Object.entries(row).find(([k]) => k.startsWith('Logos'))?.[1] ||
    '';

  let kind = 'standard';
  let optText = prompt;
  if (logosRaw || (prompt && prompt.includes('·') && col(row, ['Answer (fake)']))) {
    kind = 'spot-the-fake';
    optText = prompt;
    answer = col(row, ['Answer (fake)', 'Answer']);
  } else if (familyId === 'carolina-places' && (logosRaw || prompt.includes('·'))) {
    kind = 'spot-the-fake';
    optText = prompt;
    answer = col(row, ['Answer (fake)', 'Answer']);
  } else if (optText && optText.includes('·')) {
    kind = 'pick-one';
    answer = col(row, ['Answer (fake)', 'Answer']);
  }

  if (kind === 'spot-the-fake' || kind === 'pick-one') {
    const spotOptions = parseSpotOptions(optText);
    const spotImages = parseLogoPaths(logosRaw);
    const letter = pickOneAnswerKey(spotOptions, answer);
    const options = spotOptions.map((text, i) => {
      const opt = { letter: OPTION_LETTERS[i], text: stripMd(text) };
      if (spotImages[i]) opt.image = spotImages[i];
      return opt;
    });
    let lead = stripMd(col(row, ['Theme (host says)']));
    if (!lead && familyId === 'carolina-places') {
      lead = 'Which one is not a real place in the Carolinas?';
    }
    if (!lead && kind === 'pick-one') lead = 'Which one is made up?';
    const out = { kind, options, answer: letter !== '?' ? letter : stripMd(answer) };
    if (lead) out.lead = lead;
    const hostNotes = stripMd([notes].filter(Boolean).join(' '));
    if (hostNotes) out.hostNotes = hostNotes;
    const acc = parseAccept(notes);
    if (acc.length) out.accept = acc;
    return out;
  }

  const out = { prompt: stripMd(prompt), answer: stripMd(answer) };
  if (image) {
    out.images = [image];
    if (!out.prompt) out.prompt = 'What country is this?';
  }
  const hostNotes = stripMd(notes);
  if (hostNotes) out.hostNotes = hostNotes;
  const acc = parseAccept(notes);
  if (acc.length) out.accept = acc;
  return out;
}

function parseSparesFromMd(md, familyId) {
  const lines = md.split('\n');
  const hard = [];
  const easy = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const h2 = line.match(/^## (.+)/);
    const h3 = line.match(/^### (.+)/);
    if (h2 || h3) {
      const title = (h2 || h3)[1];
      const isHard =
        /hard spare/i.test(title) && !/easy/i.test(title) && !/cut spare/i.test(title);
      const isEasy = /easy spare|easy or medium spare/i.test(title);
      const isCut = /cut spare/i.test(title);
      if (isHard || isEasy || isCut) {
        const bucket = isEasy ? easy : hard;
        const slice = [];
        i += 1;
        while (i < lines.length && !/^## /.test(lines[i])) {
          slice.push(lines[i]);
          i += 1;
        }
        parseBoardTable(slice).forEach((row) => {
          const q = spareRowToJson(row, { familyId });
          if (q.prompt || q.options?.length) bucket.push(q);
        });
        continue;
      }
    }
    i += 1;
  }
  return { hard, easy };
}

function parseFileMeta(md) {
  const hostIntroParen = md.match(/\*\*Host \(intro\):\*\*\s*([^\n]+)/);
  const hostIntroBlock = md.match(/\*\*Host intro:\*\*\s*([\s\S]*?)(?=\n\*\*[^*]+:\*\*|\n## )/);
  let hostIntro = null;
  if (hostIntroParen) hostIntro = stripMd(hostIntroParen[1]);
  else if (hostIntroBlock) hostIntro = stripMd(hostIntroBlock[1].replace(/\n+/g, ' '));
  return { hostIntro };
}

function deriveTitle(familyId, stagesInData) {
  const s1 = stagesInData.find((s) => s.stageNum === 1);
  return s1?.tileLabel || familyId;
}

function main() {
  const data = loadDataJs();
  const byFamily = {};
  for (const st of Object.values(data.stages)) {
    (byFamily[st.familyId] ||= { stages: {}, hostIntro: st.hostIntro }).stages[`s${st.stageNum}`] =
      {
        label: st.tileLabel,
        questions: st.questions.map(internalQuestionToJson),
      };
    if (st.hostIntro && st.stageNum === 1) {
      byFamily[st.familyId].hostIntro = st.hostIntro;
    }
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const manifest = [];

  for (const familyId of Object.keys(byFamily).sort()) {
    const files = FAMILY_FILES[familyId] || [];
    let hostIntro = byFamily[familyId].hostIntro || null;
    const spares = { hard: [], easy: [] };
    for (const file of files) {
      try {
        const md = readMd(file);
        const meta = parseFileMeta(md);
        if (!hostIntro && meta.hostIntro) hostIntro = meta.hostIntro;
        const parsed = parseSparesFromMd(md, familyId);
        spares.hard.push(...parsed.hard);
        spares.easy.push(...parsed.easy);
      } catch {
        /* missing md */
      }
    }

    const stageList = Object.values(data.stages).filter((s) => s.familyId === familyId);
    const title = deriveTitle(familyId, stageList);

    const stagesOut = {};
    for (const [sid, block] of Object.entries(byFamily[familyId].stages)) {
      const wantLabel = block.label;
      const defaultLabel =
        sid === 's1' ? title : `${title} ${parseInt(sid.slice(1), 10)}`;
      if (wantLabel && wantLabel !== defaultLabel) {
        stagesOut[sid] = { label: wantLabel, questions: block.questions };
      } else {
        stagesOut[sid] = block.questions;
      }
    }

    const cat = {
      id: familyId,
      title,
      ...(hostIntro ? { hostIntro } : {}),
      stages: stagesOut,
      ...(spares.hard.length || spares.easy.length ? { spares } : {}),
    };
    if (spares.hard.length === 0 && spares.easy.length === 0) delete cat.spares;
    else {
      cat.spares = {};
      if (spares.hard.length) cat.spares.hard = spares.hard;
      if (spares.easy.length) cat.spares.easy = spares.easy;
    }

    const fname = `${familyId}.json`;
    manifest.push(fname);
    fs.writeFileSync(path.join(OUT_DIR, fname), `${JSON.stringify(cat, null, 2)}\n`);
  }

  fs.writeFileSync(
    path.join(REPO, 'data/categories.json'),
    `${JSON.stringify({ files: manifest.sort() }, null, 2)}\n`,
  );
  console.log(`Wrote ${manifest.length} categories to data/categories/`);
}

main();