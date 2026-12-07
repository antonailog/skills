#!/usr/bin/env node
// 截图：每个目标出 1440 和 390 两个宽度的首屏图和整页图；多个目标时可以拼一张总览。
//
// 用法：
//   node shot.mjs <网址或文件> [更多目标...] --out <目录> [--name a,b,c] [--widths 1440,390] [--sheet]
//
// 输出：<目录>/<名字>-<宽度>-fold.png（首屏）、<目录>/<名字>-<宽度>-full.png（整页）
//       整页超过三屏时另出 <目录>/parts/<名字>-<宽度>-partN.png（按屏切段）
//       加 --sheet 时再出 <目录>/overview.png：所有目标的首屏并排
import fs from 'node:fs';
import path from 'node:path';
import { loadChromium, toUrl, parseArgs, openPage } from './_browser.mjs';

const HEIGHTS = { 1440: 900, 1280: 800, 1920: 1080, 768: 1024, 390: 844, 375: 812, 320: 640 };

const { targets, opts } = parseArgs(process.argv.slice(2));
if (!targets.length || !opts.out) {
  console.error('用法：node shot.mjs <网址或文件> [更多...] --out <目录> [--name a,b] [--widths 1440,390] [--sheet]');
  process.exit(2);
}
const outDir = path.resolve(String(opts.out));
fs.mkdirSync(outDir, { recursive: true });
const widths = String(opts.widths || '1440,390').split(',').map(Number).filter(Boolean);
const names = opts.name ? String(opts.name).split(',') : targets.map((t, i) => (targets.length === 1 ? 'page' : `page${i + 1}`));

const chromium = await loadChromium();
const browser = await chromium.launch();
const written = [];
const problems = [];

for (let i = 0; i < targets.length; i++) {
  const url = toUrl(targets[i]);
  const name = names[i] || `page${i + 1}`;
  for (const w of widths) {
    const h = HEIGHTS[w] || 900;
    const { ctx, page, errors } = await openPage(browser, url, w, h);
    // 滚到底再回顶，触发懒加载
    await page.evaluate(async () => {
      const step = window.innerHeight;
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(200);
    const fold = path.join(outDir, `${name}-${w}-fold.png`);
    const full = path.join(outDir, `${name}-${w}-full.png`);
    await page.screenshot({ path: fold });
    await page.screenshot({ path: full, fullPage: true });
    written.push(fold, full);
    // 整页超过三屏时，另外按屏切段，方便看清小字
    try {
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      if (total > h * 3) {
        const partsDir = path.join(outDir, 'parts');
        fs.mkdirSync(partsDir, { recursive: true });
        const n = Math.min(12, Math.ceil(total / h));
        for (let k = 0; k < n; k++) {
          const y = k * h; const ph = Math.min(h, total - y);
          if (ph < 40) break;
          const part = path.join(partsDir, `${name}-${w}-part${k + 1}.png`);
          await page.screenshot({ path: part, fullPage: true, clip: { x: 0, y, width: w, height: ph } });
          written.push(part);
        }
      }
    } catch (e) { problems.push(`${name} ${w}：切段没成功（${String(e).slice(0, 80)}），整页图照常可用`); }
    // 截图是不是几乎一片空白：取样像素看颜色种类
    const blank = await page.evaluate(() => {
      const t = (document.body.innerText || '').trim().length;
      const imgs = document.images.length;
      return t < 20 && imgs === 0;
    });
    if (blank) problems.push(`${name} ${w}：页面几乎没有内容，截图可能是空的`);
    if (errors.length) problems.push(`${name} ${w}：控制台有 ${errors.length} 条报错，第一条：${errors[0].slice(0, 160)}`);
    await ctx.close();
  }
}

if (opts.sheet) {
  const w0 = widths[0];
  const cells = names.slice(0, targets.length).map((n) => {
    const p = path.join(outDir, `${n}-${w0}-fold.png`);
    const b64 = fs.readFileSync(p).toString('base64');
    return `<figure><img src="data:image/png;base64,${b64}"><figcaption>${n}</figcaption></figure>`;
  }).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:24px;background:#e9e9e9;font:14px system-ui;display:grid;grid-template-columns:repeat(${Math.min(3, targets.length)},1fr);gap:24px}figure{margin:0}img{width:100%;display:block;background:#fff}figcaption{padding:8px 0;color:#333}</style>${cells}`;
  const ctx = await browser.newContext({ viewport: { width: 1800, height: 900 } });
  const page = await ctx.newPage();
  await page.setContent(html);
  const sheet = path.join(outDir, 'overview.png');
  await page.screenshot({ path: sheet, fullPage: true });
  written.push(sheet);
  await ctx.close();
}

await browser.close();
for (const f of written) console.log(f);
if (problems.length) {
  console.log('\n要先看一眼的：');
  for (const p of problems) console.log('- ' + p);
}
console.log('\n截图存好不等于看过。打开每张确认它是它该是的那一屏。');
