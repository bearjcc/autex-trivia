#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function checkImage(repoDir, image, loc, errors) {
  if (typeof image !== 'string' || !image.trim()) {
    errors.push(`${loc}: image must be a non-empty string`);
  } else if (!/^https?:/i.test(image) && !fs.existsSync(path.join(repoDir, image))) {
    errors.push(`${loc}: missing image ${image}`);
  }
}

export function validateAssets(repoDir = REPO) {
  const manifestPath = path.join(repoDir, 'data/categories.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest?.files) || manifest.files.length === 0) {
    return ['data/categories.json: missing or empty "files" list'];
  }

  const errors = [];

  function walk(node, loc) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((item, i) => walk(item, `${loc}[${i}]`));
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === 'image') checkImage(repoDir, v, loc, errors);
      else walk(v, `${loc}.${k}`);
    }
  }

  for (const file of manifest.files) {
    const cat = JSON.parse(fs.readFileSync(path.join(repoDir, 'data/categories', file), 'utf8'));
    walk(cat, file);
  }

  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = validateAssets(REPO);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('validate-assets: OK');
}