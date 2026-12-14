#!/usr/bin/env node
/**
 * Losslessly migrate pick-one JSON: answer by option text, drop letter fields.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data/categories');
const LETTERS = 'ABCDEFGHIJ';

function optionText(o) {
  return typeof o === 'string' ? o : o?.text ?? '';
}

function migrateQuestion(q) {
  const kind = q.kind;
  if (kind !== 'pick-one' && kind !== 'spot-the-fake') return false;
  const options = q.options || [];
  if (!options.length) return false;

  let answerText = String(q.answer ?? '').trim();
  if (/^[A-J]$/i.test(answerText)) {
    const i = answerText.toUpperCase().charCodeAt(0) - 65;
    const byLetter = options.find(
      (o) => typeof o === 'object' && o.letter && o.letter.toUpperCase() === answerText.toUpperCase(),
    );
    answerText = optionText(byLetter ?? options[i]);
  } else if (/^([A-J]),/i.test(answerText)) {
    answerText = answerText.replace(/^[A-J],\s*/i, '').trim();
  }

  q.answer = answerText;
  q.options = options.map((o) => {
    if (typeof o === 'string') return { text: o };
    const { text, image } = o;
    const out = { text };
    if (image) out.image = image;
    return out;
  });
  return true;
}

function walk(obj) {
  let n = 0;
  if (!obj || typeof obj !== 'object') return n;
  if (Array.isArray(obj)) {
    obj.forEach((item) => {
      if (item && typeof item === 'object' && migrateQuestion(item)) n++;
    });
    return n;
  }
  if (obj.stages) {
    Object.values(obj.stages).forEach((block) => {
      const qs = Array.isArray(block) ? block : block?.questions || [];
      qs.forEach((q) => {
        if (migrateQuestion(q)) n++;
      });
    });
  }
  if (obj.spares) {
    ['hard', 'easy'].forEach((k) => {
      (obj.spares[k] || []).forEach((q) => {
        if (migrateQuestion(q)) n++;
      });
    });
  }
  return n;
}

let total = 0;
for (const file of fs.readdirSync(DIR)) {
  if (!file.endsWith('.json') || file.startsWith('_')) continue;
  const p = path.join(DIR, file);
  const data = JSON.parse(fs.readFileSync(p, 'utf8'));
  const n = walk(data);
  if (n) {
    fs.writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`);
    console.log(file, n);
    total += n;
  }
}
console.log('migrated', total);