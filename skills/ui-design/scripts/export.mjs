#!/usr/bin/env node
// 导出：把页面里的一块导出成一张图。海报、长图这类成品用它出最终的图。
//
// 用法：
//   node export.mjs <网址或文件> <输出.png> [--selector .poster] [--width 390] [--scale 3]
//   --selector  要导出的那一块，默认 .poster；写 body 导出整页
//   --width     窗口宽度，默认 390
//   --scale     像素倍数，默认 3（390 宽导出成 1170 像素宽）
//
// 导出以后自己打开看一眼，并跑 check.mjs --scale <同一个倍数> 查图够不够大。
import { loadChromium, toUrl, parseArgs } from './_browser.mjs';

const { targets, opts } = parseArgs(process.argv.slice(2));
if (targets.length < 2) {
  console.error('用法：node export.mjs <网址或文件> <输出.png> [--selector .poster] [--width 390] [--scale 3]');
  process.exit(2);
}
const [target, out] = targets;
const selector = String(opts.selector || '.poster');
const width = Number(opts.width || 390);
const scale = Number(opts.scale || 3);

const chromium = await loadChromium();
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: scale });
const page = await ctx.newPage();
await page.goto(toUrl(target), { waitUntil: 'networkidle', timeout: 45000 });
await page.evaluate(() => document.fonts && document.fonts.ready);
await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))));
const el = await page.$(selector);
if (!el) {
  console.error(`页面里没找到 ${selector}`);
  await browser.close();
  process.exit(2);
}
await el.screenshot({ path: out });
const box = await el.boundingBox();
await browser.close();
console.log(`导出 ${out}：${Math.round(box.width * scale)}×${Math.round(box.height * scale)} 像素（${scale} 倍）`);
