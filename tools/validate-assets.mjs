#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(REPO, 'data/categories.json'), 'utf8'));
const missing = [];

function walk(obj, loc) {
  if (!obj || typeof obj !== 'object') return;
  if (typeof obj.image === 'string') check(obj.image, loc);
  if (Array.isArray(obj.images)) obj.images.forEach((i) => check(i, loc));
  if (Array.isArray(obj.options)) obj.options.forEach((o, i) => walk(o, `${loc} opt${i}`));
  for (const v of Object.values(obj)) {
    if (v && typeof v === 'object') walk(v, loc);
  }
}

function check(rel, loc) {
  if (!rel || /^https?:/i.test(rel)) return;
  const p = path.join(REPO, rel);
  if (!fs.existsSync(p)) missing.push(`${loc}: ${rel}`);
}

for (const file of manifest.files) {
  const cat = JSON.parse(fs.readFileSync(path.join(REPO, 'data/categories', file), 'utf8'));
  walk(cat, file);
}

if (missing.length) {
  console.error(missing.join('\n'));
  process.exit(1);
}
console.log('validate-assets: OK');