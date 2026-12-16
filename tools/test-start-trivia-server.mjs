#!/usr/bin/env node
/**
 * Integration: start start-trivia.ps1, follow its announced port, check MIME types, optional Playwright e2e.
 * Env: PWSH=path to PowerShell executable, SKIP_E2E=1 to skip Playwright.
 */
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(REPO, 'start-trivia.ps1');

function resolvePowerShell() {
  if (process.env.PWSH) return process.env.PWSH;
  const candidates = process.platform === 'win32' ? ['pwsh', 'powershell'] : ['pwsh'];
  for (const exe of candidates) {
    const probe = spawnSync(exe, ['-NoProfile', '-Command', '$PSVersionTable.PSVersion.Major'], {
      stdio: 'ignore',
    });
    if (probe.status === 0) return exe;
  }
  return candidates[0];
}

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

const psExe = resolvePowerShell();
const psArgs =
  process.platform === 'win32'
    ? ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT]
    : ['-NoProfile', '-File', SCRIPT];

const child = spawn(psExe, psArgs, {
  cwd: REPO,
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, AUTEX_TRIVIA_NO_BROWSER: '1' },
});

let stdoutBuf = '';
let stderrBuf = '';
let announcedUrl = null;
let exited = false;
let exitCode = null;

child.stdout.on('data', (d) => {
  const t = String(d);
  stdoutBuf += t;
  process.stdout.write(`[pwsh] ${t}`);
  const m = stdoutBuf.match(/Open:\s*(http:\/\/localhost:\d+\/index\.html)/);
  if (m) announcedUrl = m[1];
});
child.stderr.on('data', (d) => {
  const t = String(d);
  stderrBuf += t;
  process.stderr.write(`[pwsh err] ${t}`);
});
child.on('exit', (code) => {
  exited = true;
  exitCode = code;
});

try {
  for (let i = 0; i < 60; i++) {
    if (announcedUrl || exited) break;
    await sleep(200);
  }
  if (!announcedUrl) {
    throw new Error(
      `start-trivia.ps1 did not announce a URL (exited=${exited}, code=${exitCode}): ${stderrBuf.trim()}`,
    );
  }

  const base = new URL('./', announcedUrl).href;
  await curlCheck(`${base}index.html`, 200, 'text/html');
  await curlCheck(`${base}data/categories.json`, 200, 'application/json');
  await curlCheck(`${base}site/app.js`, 200, 'javascript');
  await curlCheck(`${base}assets/flags/fiji.svg`, 200, 'svg');
  await curlCheck(`${base}site/fonts/Barlow-Regular.woff2`, 200, 'font/woff2');

  if (!process.env.SKIP_E2E) {
    const e2e = spawn(process.execPath, ['site/e2e-full-game.mjs'], {
      cwd: REPO,
      env: {
        ...process.env,
        TRIVIA_TEST_BASE: announcedUrl,
      },
      stdio: 'inherit',
    });
    const code = await new Promise((res) => e2e.on('close', res));
    if (code !== 0) process.exitCode = code;
  }
} finally {
  if (!exited) {
    child.kill();
    await sleep(300);
  }
}

if (!process.exitCode) {
  console.log(`test-start-trivia-server: OK (${announcedUrl})`);
}
