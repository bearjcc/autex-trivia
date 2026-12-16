#!/usr/bin/env node
/** Assert repo works under a /autex-trivia/ subpath (GitHub Pages project site). */
import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium } from 'playwright';
import { REPO, launchOptions, loadCompiledBank } from './test-helpers.mjs';

const base = new URL('http://localhost/autex-trivia/');
const { DATA } = loadCompiledBank();
const browser = await chromium.launch(launchOptions());
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  // Serve the repository only at the project prefix, without staging any files.
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
      return route.fulfill({ status: 404 });
    }
    return route.fulfill({ path: path.join(REPO, url.pathname.slice(base.pathname.length)) });
  });
  await page.goto(new URL('index.html', base).href, { waitUntil: 'networkidle' });
  assert.equal(await page.evaluate(() => window.TRIVIA_REPO_BASE), base.pathname);
  const keys = await page.evaluate(() => Object.keys(window.TRIVIA_DATA.stages));
  assert.deepEqual(keys, Object.keys(DATA.stages));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
console.log('test-subpath: OK');