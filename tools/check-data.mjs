#!/usr/bin/env node
/**
 * Optional validator for category JSON (not used at runtime).
 * Run from repo root: node tools/check-data.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import vm from 'vm';
import { checkImage } from './validate-assets.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EM_DASH = '\u2014';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const sandbox = { globalThis: {} };
sandbox.globalThis.window = sandbox.globalThis;
for (const script of ['option-shuffle.js', 'compile-data.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(REPO, 'site', script), 'utf8'), sandbox);
}
const { compileCategories } = sandbox.globalThis.TriviaCompile;
const { normText } = sandbox.globalThis.TriviaOptionShuffle;

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function clueText(text) {
  return normText(text.normalize('NFD').replace(/\p{M}/gu, '').replace(/\p{P}/gu, ' '));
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
      return;
    }
    try {
      return JSON.parse(text);
    } catch (e) {
      err(`${label}: invalid JSON (${e.message})`);
    }
  }

  function checkFields(value, loc, allowed) {
    for (const key of Object.keys(value)) {
      if (!allowed.includes(key)) err(`${loc}: unexpected field "${key}"`);
    }
  }

  function checkHostNotes(q, loc) {
    if (q.hostNotes === undefined) return;
    if (!Array.isArray(q.hostNotes)) {
      err(`${loc}: hostNotes must be an array of strings`);
      return;
    }
    q.hostNotes.forEach((line, i) => {
      if (!isText(line)) {
        err(`${loc}: hostNotes[${i}] must be a non-empty string`);
      } else if (!bracketsBalanced(line)) {
        err(`${loc}: hostNotes[${i}] has unbalanced brackets: ${line.slice(0, 64)}`);
      }
    });
  }

  function checkOptions({ options, answer }, loc) {
    if (!Array.isArray(options) || options.length < 2) {
      err(`${loc}: options must be an array with at least 2 choices`);
      return;
    }
    const plain = typeof options[0] === 'string';
    const expected = isText(answer) ? normText(answer) : '';
    let matches = 0;
    options.forEach((option, i) => {
      const at = `${loc} options[${i}]`;
      if (plain ? typeof option !== 'string' : !isObject(option)) {
        err(`${at}: options must be all strings or all {text, image} objects`);
        return;
      }
      if (!plain) {
        checkFields(option, at, ['text', 'image']);
        checkImage(repoDir, option.image, at, errors);
      }
      const text = plain ? option : option.text;
      if (!isText(text)) err(`${at}: option text must be a non-empty string`);
      else if (normText(text) === expected) matches++;
    });
    if (!expected) return;
    if (/^[A-J](?:$|,\s)/i.test(answer.trim())) {
      err(`${loc}: answer must be option text, not letter ${answer}`);
    }
    if (matches !== 1) {
      err(`${loc}: answer must match exactly one option text (got ${matches} matches)`);
    }
  }

  function checkQuestion(q, loc) {
    if (!isObject(q)) {
      err(`${loc}: question must be an object`);
      return;
    }
    checkFields(q, loc, ['prompt', 'image', 'answer', 'hostNotes', 'options']);
    if (!isText(q.answer)) err(`${loc}: answer must be a non-empty string`);
    const imageOnly = q.image !== undefined && q.prompt === undefined && q.options === undefined;
    if (!imageOnly && !isText(q.prompt)) err(`${loc}: prompt must be a non-empty string`);
    checkHostNotes(q, loc);
    if (q.options !== undefined) {
      if (q.image !== undefined) err(`${loc}: question image is not allowed with options`);
      checkOptions(q, loc);
    } else if (q.image !== undefined) {
      checkImage(repoDir, q.image, loc, errors);
    }
  }

  const manifest = readJson(manifestPath, 'data/categories.json');
  if (manifest === undefined) return { errors, warnings };
  if (!Array.isArray(manifest?.files) || manifest.files.length === 0) {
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
  const questionIndex = new Map();
  const answerIndex = new Map();
  const prompts = [];

  function indexQuestion(q, label) {
    if (!isObject(q)) return;
    const prompt = isText(q.prompt) ? clueText(q.prompt) : '';
    if (prompt) prompts.push({ prompt, label });
    if (prompt || isText(q.image)) {
      // Images and shuffled choices are part of the question, not just its wording.
      const choices = Array.isArray(q.options) ? q.options : [];
      const options = choices.map((opt) => {
        const text = typeof opt === 'string' ? opt : opt?.text;
        return [isText(text) ? clueText(text) : '', opt?.image];
      }).sort();
      const key = JSON.stringify([prompt, q.image, options]);
      const prev = questionIndex.get(key);
      if (prev) err(`duplicate question in ${prev} and ${label}`);
      else questionIndex.set(key, label);
    }
    if (!isText(q.answer)) return;
    for (const variant of q.answer.split('/')) {
      const answer = clueText(variant);
      if (!answer) continue;
      const prev = answerIndex.get(answer);
      if (prev && prev.label !== label) {
        err(`duplicate answer "${answer}" in ${prev.label} and ${label}`);
      } else if (!prev) {
        answerIndex.set(answer, { label, checkMention: /\p{Lu}/u.test(variant) || answer.includes(' ') });
      }
    }
  }

  function checkSets(cat, file) {
    if (!isObject(cat.sets) || !Object.keys(cat.sets).length) {
      err(`${file}: sets must be a non-empty object`);
      return;
    }
    for (const [key, set] of Object.entries(cat.sets)) {
      const loc = `${file} sets.${key}`;
      if (!SLUG.test(key)) err(`${loc}: set key must be a lowercase slug`);
      if (!isObject(set)) {
        err(`${loc}: set must be an object`);
        continue;
      }
      checkFields(set, loc, ['title', 'difficulty', 'hostIntro', 'questions']);
      if (!isText(set.title)) err(`${loc}: title must be a non-empty string`);
      if (!isText(set.hostIntro)) err(`${loc}: hostIntro must be a non-empty string`);
      if (![1, 2, 3].includes(set.difficulty)) err(`${loc}: difficulty must be an integer from 1 to 3`);
      if (!Array.isArray(set.questions)) {
        err(`${loc}: expected 6 questions`);
        continue;
      }
      if (set.questions.length !== 6) err(`${loc}: expected 6 questions, got ${set.questions.length}`);
      set.questions.forEach((q, i) => {
        const label = `${loc} q${i + 1}`;
        checkQuestion(q, label);
        indexQuestion(q, label);
      });
    }
  }

  function checkSpares(spares, file) {
    if (spares === undefined) return;
    if (!isObject(spares)) {
      err(`${file}: spares must be an object`);
      return;
    }
    checkFields(spares, `${file} spares`, ['hard', 'easy']);
    for (const [bucket, spareQs] of Object.entries(spares)) {
      if (!Array.isArray(spareQs)) {
        err(`${file} spares.${bucket}: expected an array`);
        continue;
      }
      if (bucket === 'hard' && spareQs.length > 0 && (spareQs.length < 2 || spareQs.length > 4)) {
        warn(`${file} spares.hard: host bank guideline is 2-4, got ${spareQs.length}`);
      }
      spareQs.forEach((q, i) => checkQuestion(q, `${file} spares.${bucket} q${i + 1}`));
    }
  }

  for (const file of [...listed].sort()) {
    const cat = readJson(path.join(categoriesDir, file), `data/categories/${file}`);
    if (cat === undefined) continue;
    if (!isObject(cat)) {
      err(`${file}: category must be an object`);
      continue;
    }
    checkFields(cat, file, ['id', 'sets', 'spares']);
    if (!isText(cat.id) || !SLUG.test(cat.id)) err(`${file}: id must be a lowercase slug`);
    else if (ids.has(cat.id)) err(`duplicate category id ${cat.id}`);
    else ids.add(cat.id);

    findEmDash(cat, file, errors);
    checkSets(cat, file);
    checkSpares(cat.spares, file);
    categories.push(cat);
  }

  for (const { prompt, label } of prompts) {
    const match = answerIndex.get(prompt);
    if (match) {
      if (match.label !== label) err(`prompt "${prompt}" in ${label} is the answer in ${match.label}`);
      else warn(`prompt "${prompt}" in ${label} gives its own answer`);
      continue;
    }
    // Mentions in longer clues and surname-only prompts need editorial review.
    const words = ` ${prompt} `;
    for (const [answer, source] of answerIndex) {
      if (!source.checkMention) continue;
      if (words.includes(` ${answer} `) || answer.endsWith(` ${prompt}`)) {
        warn(`possible giveaway: "${answer}" in ${label} (answer in ${source.label})`);
      }
    }
  }

  if (!errors.length) {
    try {
      compileCategories(categories);
    } catch (e) {
      err(`compile: ${e.message}`);
    }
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