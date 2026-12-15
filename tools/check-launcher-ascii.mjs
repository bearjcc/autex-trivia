#!/usr/bin/env node
/**
 * Launcher scripts must be pure ASCII for Windows PowerShell 5.1 (ANSI default).
 * Run from repo root: node tools/check-launcher-ascii.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GLOBS = ['start-trivia.ps1', 'start-trivia.bat', 'tools/test-powershell-server.ps1'];

let failed = false;
for (const rel of GLOBS) {
  const file = path.join(REPO, rel);
  if (!fs.existsSync(file)) {
    console.error(`missing ${rel}`);
    failed = true;
    continue;
  }
  const buf = fs.readFileSync(file);
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] > 127) {
      console.error(`${rel}: non-ASCII byte 0x${buf[i].toString(16)} at offset ${i}`);
      failed = true;
      break;
    }
  }
}
if (failed) process.exit(1);
console.log('check-launcher-ascii: OK');