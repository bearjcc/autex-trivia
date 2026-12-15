#!/usr/bin/env node
/** Assert repo works under a /autex-trivia/ subpath (GitHub Pages project site). */
import { chromium } from 'playwright';
import { mkdirSync, symlinkSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STAGING = path.join('/tmp', 'autex-trivia-pages-test');
const PORT = 8766;

function stageRepo() {
  rmSync(STAGING, { recursive: true, force: true });
  mkdirSync(STAGING, { recursive: true });
  const target = path.join(STAGING, 'autex-trivia');
  symlinkSync(REPO, target, 'dir');
}

stageRepo();
const server = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: STAGING, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 400));

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || '/usr/local/bin/google-chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
const url = `http://127.0.0.1:${PORT}/autex-trivia/index.html`;
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.TRIVIA_DATA, null, { timeout: 15000 });
const base = await page.evaluate(() => window.TRIVIA_REPO_BASE);
const ok = await page.evaluate(async () => {
  const res = await fetch(`${window.TRIVIA_REPO_BASE}data/categories.json`);
  return res.ok;
});
await browser.close();
server.kill();

if (base !== '/autex-trivia/') {
  console.error(`test-subpath FAILED: TRIVIA_REPO_BASE=${JSON.stringify(base)} expected /autex-trivia/`);
  process.exit(1);
}
if (!ok) {
  console.error('test-subpath FAILED: categories.json fetch under subpath');
  process.exit(1);
}
const bad = errors.filter(
  (e) => !/favicon/i.test(e) && !/404.*File not found/i.test(e),
);
if (bad.length) {
  console.error('test-subpath FAILED: console errors', bad);
  process.exit(1);
}
console.log('test-subpath: OK');