#!/usr/bin/env node
/**
 * Integration: start start-trivia.ps1 via pwsh, curl MIME types, optional Playwright e2e.
 * Env: PWSH=path to pwsh, SKIP_E2E=1 to skip Playwright.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PWSH = process.env.PWSH || 'pwsh';
const SCRIPT = path.join(REPO, 'start-trivia.ps1');

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function curlCheck(url, expectStatus, expectMime) {
  const res = await fetch(url);
  const ct = res.headers.get('content-type') || '';
  const line = `${res.status} ${ct.split(';')[0].trim()} ${url}`;
  if (res.status !== expectStatus) {
    throw new Error(`Expected HTTP ${expectStatus}, got ${line}`);
  }
  if (expectMime && !ct.toLowerCase().includes(expectMime.toLowerCase())) {
    throw new Error(`Expected Content-Type ~${expectMime}, got ${line}`);
  }
  console.log(line);
}

const child = spawn(PWSH, ['-NoProfile', '-File', SCRIPT], {
  cwd: REPO,
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, AUTEX_TRIVIA_NO_BROWSER: '1' },
});
let started = false;
child.stdout.on('data', (d) => {
  const t = String(d);
  process.stdout.write(`[pwsh] ${t}`);
  if (t.indexOf('Open: http://localhost:') >= 0) started = true;
});
child.stderr.on('data', (d) => process.stderr.write(`[pwsh err] ${d}`));

for (let i = 0; i < 50; i++) {
  if (started) break;
  try {
    const r = await fetch('http://localhost:8777/index.html', { signal: AbortSignal.timeout(500) });
    if (r.ok) {
      started = true;
      break;
    }
  } catch {
    await sleep(200);
  }
}
if (!started) {
  child.kill();
  throw new Error('start-trivia.ps1 did not become ready on port 8777');
}

const base = 'http://localhost:8777/';
await curlCheck(`${base}index.html`, 200, 'text/html');
await curlCheck(`${base}data/categories.json`, 200, 'application/json');
await curlCheck(`${base}site/app.js`, 200, 'javascript');
await curlCheck(`${base}assets/flags/fiji.svg`, 200, 'svg');
await curlCheck(`${base}site/fonts/Barlow-Regular.woff2`, 200, 'font/woff2');

if (!process.env.SKIP_E2E) {
  const e2e = spawn(
    process.execPath,
    ['site/e2e-full-game.mjs'],
    {
      cwd: REPO,
      env: {
        ...process.env,
        PLAYWRIGHT_EXECUTABLE_PATH:
          process.env.PLAYWRIGHT_EXECUTABLE_PATH || '/usr/local/bin/google-chrome',
      },
      stdio: 'inherit',
    },
  );
  const code = await new Promise((res) => e2e.on('close', res));
  if (code !== 0) {
    child.kill();
    process.exit(code);
  }
}

child.kill();
await sleep(300);
console.log('test-start-trivia-server: OK');