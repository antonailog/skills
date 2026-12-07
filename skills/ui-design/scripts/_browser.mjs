// 共用：找到 playwright 并打开页面。先找项目里装的，再找全局装的。
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export async function loadChromium() {
  try {
    return (await import('playwright')).chromium;
  } catch {}
  try {
    const root = execSync('npm root -g', { encoding: 'utf8' }).trim();
    const require = createRequire(path.join(root, 'noop.js'));
    return require('playwright').chromium;
  } catch {}
  console.error('没找到 playwright。装一下：npm i -D playwright && npx playwright install chromium');
  process.exit(3);
}

// 目标可以是网址，也可以是本地文件路径
export function toUrl(target) {
  if (/^https?:\/\//.test(target) || target.startsWith('file://')) return target;
  // 本地文件后面可以带 ?参数 或 #锚点
  const m = target.match(/^(.*?)([?#].*)?$/);
  const abs = path.resolve(fs.existsSync(path.resolve(target)) ? target : m[1]);
  const tail = fs.existsSync(path.resolve(target)) ? '' : (m[2] || '');
  if (!fs.existsSync(abs)) {
    console.error(`找不到文件：${abs}`);
    process.exit(2);
  }
  return pathToFileURL(abs).href + tail;
}

export function parseArgs(argv) {
  const targets = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) opts[key] = true;
      else { opts[key] = next; i++; }
    } else targets.push(a);
  }
  return { targets, opts };
}

// 打开页面并等它稳定：关掉动效，等字体和图片
export async function freeze(page) {
  await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important}' }).catch(() => {});
  await page.waitForTimeout(300);
}

export async function openPage(browser, url, width, height, { frozen = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  if (frozen) await freeze(page);
  return { ctx, page, errors };
}
