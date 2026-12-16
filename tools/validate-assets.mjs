#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function validateAssets(repoDir = REPO) {
  const manifestPath = path.join(repoDir, 'data/categories.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest?.files) || manifest.files.length === 0) {
    return ['data/categories.json: missing or empty "files" list'];
  }

  const missing = [];

  function check(rel, loc) {
    if (!rel || /^https?:/i.test(rel)) return;
    const p = path.join(repoDir, rel);
    if (!fs.existsSync(p)) missing.push(`${loc}: ${rel}`);
  }

  function walk(node, loc) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((item, i) => walk(item, `${loc}[${i}]`));
      return;
    }
    if (typeof node.image === 'string') check(node.image, loc);
    if (Array.isArray(node.images)) node.images.forEach((img) => check(img, loc));
    for (const [k, v] of Object.entries(node)) {
      if (k === 'images' || !v || typeof v !== 'object') continue;
      if (k === 'options' && Array.isArray(v)) {
        v.forEach((opt, i) => walk(opt, `${loc} opt${i}`));
      } else {
        walk(v, loc);
      }
    }
  }

  for (const file of manifest.files) {
    const cat = JSON.parse(fs.readFileSync(path.join(repoDir, 'data/categories', file), 'utf8'));
    walk(cat, file);
  }

  return missing;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const missing = validateAssets(REPO);
  if (missing.length) {
    console.error(missing.join('\n'));
    process.exit(1);
  }
  console.log('validate-assets: OK');
}