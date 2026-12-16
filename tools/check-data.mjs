#!/usr/bin/env node
/**
 * Optional validator for category JSON (not used at runtime).
 * Run from repo root: node tools/check-data.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import vm from 'vm';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EM_DASH = '\u2014';

const sandbox = { globalThis: {} };
sandbox.globalThis.window = sandbox.globalThis;
vm.runInNewContext(fs.readFileSync(path.join(REPO, 'site/compile-data.js'), 'utf8'), sandbox);
const { compileCategories } = sandbox.globalThis.TriviaCompile;

function stageQuestions(block) {
  if (Array.isArray(block)) return block;
  if (block?.questions) return block.questions;
  return [];
}

function findEmDash(value, trail, hits) {
  if (value == null) return;
  if (typeof value === 'string') {
    if (value.includes(EM_DASH)) hits.push(`${trail}: em dash`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => findEmDash(v, `${trail}[${i}]`, hits));
    return;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) findEmDash(v, `${trail}.${k}`, hits);
  }
}

function bracketsBalanced(text) {
  let paren = 0;
  let square = 0;
  for (const c of String(text)) {
    if (c === '(') paren += 1;
    if (c === ')') paren -= 1;
    if (c === '[') square += 1;
    if (c === ']') square -= 1;
    if (paren < 0 || square < 0) return false;
  }
  return paren === 0 && square === 0;
}

function norm(t) {
  return String(t || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function validateBank(repoDir = REPO) {
  const categoriesDir = path.join(repoDir, 'data/categories');
  const manifestPath = path.join(repoDir, 'data/categories.json');
  const errors = [];
  const warnings = [];
  const err = (msg) => errors.push(msg);
  const warn = (msg) => warnings.push(msg);

  function readJson(filePath, label) {
    let text;
    try {
      text = fs.readFileSync(filePath, 'utf8');
    } catch (e) {
      err(`${label}: cannot read (${e.message})`);
      return null;
    }
    try {
      return JSON.parse(text);
    } catch (e) {
      err(`${label}: invalid JSON (${e.message})`);
      return null;
    }
  }

  function checkImage(rel, loc) {
    if (!rel || /^https?:/i.test(rel)) return;
    if (!fs.existsSync(path.join(repoDir, rel))) err(`${loc}: missing image ${rel}`);
  }

  function checkHostNotes(q, loc) {
    if (q.hostNotes === undefined || q.hostNotes === null) return;
    if (!Array.isArray(q.hostNotes)) {
      err(`${loc}: hostNotes must be an array of strings`);
      return;
    }
    q.hostNotes.forEach((line, i) => {
      if (typeof line !== 'string' || !line.trim()) {
        err(`${loc}: hostNotes[${i}] must be a non-empty string`);
      } else if (!bracketsBalanced(line)) {
        err(`${loc}: hostNotes[${i}] has unbalanced brackets: ${line.slice(0, 64)}`);
      }
    });
  }

  function checkEditorNotes(q, loc) {
    if (q.editorNotes === undefined || q.editorNotes === null) return;
    if (!Array.isArray(q.editorNotes)) {
      err(`${loc}: editorNotes must be an array of strings`);
      return;
    }
    q.editorNotes.forEach((line, i) => {
      if (typeof line !== 'string' || !line.trim()) {
        err(`${loc}: editorNotes[${i}] must be a non-empty string`);
      }
    });
  }

  function checkQuestion(q, ctx) {
    const { file, stageId, qi } = ctx;
    const loc = `${file} ${stageId} q${qi + 1}`;
    const kind = q.kind || 'standard';
    checkHostNotes(q, loc);
    checkEditorNotes(q, loc);
    if (kind === 'pick-one' || kind === 'spot-the-fake') {
      const options = q.options || [];
      if (options.length < 2) err(`${loc}: pick-one needs at least 2 options`);
      options.forEach((o, i) => {
        if (!o || typeof o !== 'object' || Array.isArray(o)) {
          err(`${loc}: options[${i}] must be an object with text`);
          return;
        }
        if (typeof o.text !== 'string' || !o.text.trim()) {
          err(`${loc}: options[${i}].text must be a non-empty string`);
        }
        if (o.letter !== undefined) {
          err(`${loc}: option "letter" is assigned at display time; use { text } options`);
        }
        if (o.image) checkImage(o.image, loc);
      });
      const texts = options.map((o) => (o && typeof o === 'object' && typeof o.text === 'string' ? o.text : ''));
      const ans = String(q.answer || '').trim();
      if (/^[A-J](?:$|,\s)/i.test(ans)) {
        err(`${loc}: answer must be option text, not letter ${ans}`);
      }
      const matches = texts.filter((t) => norm(t) === norm(ans));
      if (matches.length !== 1) {
        err(`${loc}: answer must match exactly one option text (got ${matches.length} matches)`);
      }
      return;
    }
    if (q.answer === undefined || q.answer === null || q.answer === '') {
      err(`${loc}: missing answer`);
    }
    if (!String(q.prompt || '').trim() && !(q.images?.length)) {
      err(`${loc}: missing prompt (and no images)`);
    }
    (q.images || []).forEach((img) => checkImage(img, loc));
  }

  const manifest = readJson(manifestPath, 'data/categories.json');
  if (!manifest) return { errors, warnings };
  if (!Array.isArray(manifest.files) || manifest.files.length === 0) {
    err('data/categories.json: missing or empty "files" list');
    return { errors, warnings };
  }

  const listed = new Set();
  for (const entry of manifest.files) {
    const name = String(entry).trim();
    if (!name.endsWith('.json')) {
      err(`data/categories.json: bad entry "${entry}"`);
      continue;
    }
    listed.add(name);
  }

  const onDisk = new Set(
    fs
      .readdirSync(categoriesDir)
      .filter((f) => f.endsWith('.json') && !f.startsWith('_')),
  );

  for (const f of listed) {
    if (!onDisk.has(f)) err(`data/categories.json lists ${f} but file is missing`);
  }
  for (const f of onDisk) {
    if (!listed.has(f)) err(`data/categories/${f} is not listed in data/categories.json`);
  }

  const categories = [];
  const ids = new Set();
  const answerIndex = new Map();

  function indexAnswer(q, label, catId) {
    const kind = q.kind || 'standard';
    if (kind === 'pick-one' || kind === 'spot-the-fake') return;
    const ans = String(q.answer || '')
      .trim()
      .toLowerCase();
    if (!ans) return;
    const prev = answerIndex.get(ans);
    if (prev && prev.catId !== catId) {
      warn(
        `duplicate answer across category families: "${ans.slice(0, 48)}" in ${prev.label} and ${label}`,
      );
    } else if (!prev) {
      answerIndex.set(ans, { catId, label });
    }
  }

  for (const file of [...listed].sort()) {
    const cat = readJson(path.join(categoriesDir, file), `data/categories/${file}`);
    if (!cat) continue;
    if (!cat.id) err(`${file}: missing id`);
    else if (ids.has(cat.id)) err(`duplicate category id ${cat.id}`);
    else ids.add(cat.id);
    if (!cat.title) err(`${file}: missing title`);

    const emHits = [];
    findEmDash(cat, file, emHits);
    emHits.forEach((msg) => err(msg));

    const catId = cat.id || file;
    Object.entries(cat.stages || {}).forEach(([stageId, block]) => {
      const qs = stageQuestions(block);
      if (qs.length !== 6) {
        err(`${file} stage ${stageId}: expected 6 questions, got ${qs.length}`);
      }
      qs.forEach((q, qi) => {
        checkQuestion(q, { file, stageId, qi });
        indexAnswer(q, `${file} ${stageId} q${qi + 1}`, catId);
      });
    });

    ['hard', 'easy'].forEach((bucket) => {
      const spareQs = cat.spares?.[bucket] || [];
      if (bucket === 'hard' && spareQs.length > 0 && (spareQs.length < 2 || spareQs.length > 4)) {
        warn(`${file} spares.hard: host bank guideline is 2-4, got ${spareQs.length}`);
      }
      spareQs.forEach((q, qi) => {
        checkQuestion(q, { file, stageId: `spares.${bucket}`, qi });
      });
    });

    categories.push(cat);
  }

  try {
    compileCategories(categories);
  } catch (e) {
    err(`compile: ${e.message}`);
  }

  return { errors, warnings };
}

function main() {
  const { errors, warnings } = validateBank(REPO);
  if (warnings.length) console.warn(warnings.join('\n'));
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('check-data: OK');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}