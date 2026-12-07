#!/usr/bin/env node
// 检查：在 1440 和 390 两个宽度下查能从页面上量出来的毛病。
//
// 用法：
//   node check.mjs <网址或文件> [--tokens <CSS、带 :root 的 HTML 或 DESIGN.md>] [--scale <导出倍数>] [--out <结果.json>] [--widths 1440,390] [--ok 11,2] [--before <脚本.js>]
//   --scale 成品要导出成图时给导出倍数（比如 3）：按这个倍数判断图够不够大。不给就按 1 倍算
//   --ok 后面跟 principles.md 第二节的条号：看过并确认不算的嫌疑，不再报
//   --before 交互页用：页面打开后先在页面里跑这个脚本（比如点开一张卡、展开详情），等 1 秒再查。点开才出现的内容也查得到
//
// 分两类报：
//   事实   量得出来、不用争的：横向溢出、文字被截断、标题孤字、对比度不够、变量以外的颜色、图被放大到超过原图、控制台报错
//   嫌疑   principles.md 第二节里能从代码认出来的默认做法。是线索不是结论，要人看过才算
//
// 全过只说明没有查得出的毛病，不说明设计好。
import fs from 'node:fs';
import path from 'node:path';
import { loadChromium, toUrl, parseArgs, openPage, freeze } from './_browser.mjs';

const HEIGHTS = { 1440: 900, 1280: 800, 768: 1024, 390: 844, 375: 812, 320: 640 };
const { targets, opts } = parseArgs(process.argv.slice(2));
if (!targets.length) {
  console.error('用法：node check.mjs <网址或文件> [--tokens <变量文件.css>] [--out <结果.json>] [--widths 1440,390]');
  process.exit(2);
}
const url = toUrl(targets[0]);
const widths = String(opts.widths || '1440,390').split(',').map(Number).filter(Boolean);
const okRefs = new Set(String(opts.ok || '').split(',').map((x) => Number(x.trim())).filter(Boolean));
const scale = Number(opts.scale) > 0 ? Number(opts.scale) : 1;

// 从变量文件里取出所有看起来是颜色的值，交给浏览器换算成 rgb
let tokenValues = [];
if (opts.tokens) {
  const css = fs.readFileSync(path.resolve(String(opts.tokens)), 'utf8');
  const isDoc = /\.(md|ya?ml|json)$/i.test(String(opts.tokens));
  // CSS 和 HTML：只认 --名字: 值 这样的变量声明，别的地方写死的色值不算变量
  for (const m of css.matchAll(/--[\w-]+\s*:\s*([^;}{]+)[;}]/g)) tokenValues.push(m[1].trim());
  // DESIGN.md 这类文档：认 key: "#hex" 和 key: "oklch(...)"
  if (isDoc) {
    for (const m of css.matchAll(/:\s*["']?(#[0-9a-fA-F]{3,8})["']?/g)) tokenValues.push(m[1]);
    for (const m of css.matchAll(/:\s*["']?((?:oklch|oklab|lab|lch|rgba?|hsla?|color)\([^)\n]*\))/g)) tokenValues.push(m[1]);
  }
  if (!tokenValues.length) console.error('提醒：--tokens 给的文件里没认出任何颜色，「变量以外的颜色」这一项不会查。');
}

const chromium = await loadChromium();
const browser = await chromium.launch();
const report = { target: targets[0], widths: {}, summary: { facts: 0, suspects: 0 } };

for (const w of widths) {
  const { ctx, page, errors } = await openPage(browser, url, w, HEIGHTS[w] || 900, { frozen: false });
  if (opts.before) { await page.evaluate(fs.readFileSync(path.resolve(String(opts.before)), 'utf8')).catch((e) => errors.push('--before 脚本出错：' + e.message)); await page.waitForTimeout(1000); }
  // transition 要在关掉动效之前读
  const transAll = await page.evaluate(() => {
    const seen = new Set(); const out = [];
    for (const el of document.body.querySelectorAll('*')) {
      const s = getComputedStyle(el);
      if (!/(^|,\s*)all(\s|,|$)/.test(s.transitionProperty)) continue;
      if (!s.transitionDuration.split(',').some((d) => parseFloat(d) > 0)) continue;
      const k = el.tagName + '.' + (typeof el.className === 'string' ? el.className : '');
      if (seen.has(k)) continue; seen.add(k);
      out.push(k.toLowerCase().replace(/\s+/g, '.').replace(/\.$/, ''));
    }
    return out;
  });
  await freeze(page);
  const res = await page.evaluate(inPage, { tokenValues, isWide: w >= 1024 });
  const blown = await page.evaluate(upscaled, scale);
  if (blown.length) res.facts.push({ id: '图被放大到超过原图', count: blown.length, items: blown.slice(0, 5) });
  if (transAll.length) res.suspects.push({ id: 'transition: all', ref: 15, count: transAll.length, items: transAll.slice(0, 5) });
  res.suspects = res.suspects.filter((x) => !okRefs.has(x.ref));
  if (errors.length) res.facts.push({ id: '控制台报错', count: errors.length, items: errors.slice(0, 3).map((e) => e.slice(0, 200)) });
  report.widths[w] = res;
  report.summary.facts += res.facts.length;
  report.summary.suspects += res.suspects.length;
  await ctx.close();
}
await browser.close();

if (opts.out) {
  const out = path.resolve(String(opts.out));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(report, null, 2));
}

for (const w of widths) {
  const r = report.widths[w];
  console.log(`\n== ${w} 宽 ==`);
  console.log(`用了 ${r.variety.colors} 种颜色、${r.variety.fontSizes} 种字号、${r.variety.fontFamilies} 种字体、${r.variety.radii} 种圆角`);
  if (!r.facts.length) console.log('事实：没查出');
  for (const f of r.facts) {
    console.log(`事实｜${f.id}｜${f.count} 处`);
    for (const it of f.items) console.log(`    ${it}`);
  }
  if (!r.suspects.length) console.log('嫌疑：没查出');
  for (const s of r.suspects) {
    console.log(`嫌疑｜${s.id}｜${s.count} 处｜对应 principles.md 第二节第 ${s.ref} 条`);
    for (const it of s.items) console.log(`    ${it}`);
  }
}
console.log('\n事实要修。嫌疑要自己打开页面看过再定：品牌本来就这样、项目规范或 brief 里写明要的，不算。');
if (opts.out) console.log(`完整结果：${path.resolve(String(opts.out))}`);
process.exit(report.summary.facts ? 1 : 0);

// ---------- 以下在页面里执行 ----------
// 图被放大到超过原图：显示宽度乘以导出倍数，比原图的像素还多一成以上，导出来就是糊的
async function upscaled(scale) {
  const out = [];
  const natural = (src) => new Promise((r) => { const im = new Image(); im.onload = () => r([im.naturalWidth, im.naturalHeight]); im.onerror = () => r(null); im.src = src; });
  const label = (el) => { let t = el.tagName.toLowerCase(); if (typeof el.className === 'string' && el.className.trim()) t += '.' + el.className.trim().split(/\s+/)[0]; return t; };
  const isSvg = (u) => /\.svg(\?|#|$)/i.test(u) || /^data:image\/svg/i.test(u);
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect(); if (r.width < 24 || r.height < 24) continue;
    const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden') continue;
    let nat = null, shown = 0;
    if (el.tagName === 'IMG') {
      if (!el.naturalWidth || isSvg(el.currentSrc || el.src)) continue;
      nat = [el.naturalWidth, el.naturalHeight]; shown = r.width;
    } else {
      const layers = s.backgroundImage.split(/,(?![^(]*\))/);
      const idx = layers.findIndex((x) => /url\(/.test(x)); if (idx < 0) continue;
      const mm = layers[idx].match(/url\(["']?([^"')]+)["']?\)/); if (!mm) continue;   // 内联的 SVG 背景取不到网址，跳过
      const src = mm[1]; if (isSvg(src)) continue;
      nat = await natural(src); if (!nat || !nat[0]) continue;
      const sizes = s.backgroundSize.split(','); const bs = sizes[idx % sizes.length].trim();
      const ratio = nat[0] / nat[1];
      if (bs === 'cover') shown = Math.max(r.width, r.height * ratio);
      else if (bs === 'contain') shown = Math.min(r.width, r.height * ratio);
      else {
        const [bw, bh] = bs.split(/\s+/);
        if (bw && bw.endsWith('px')) shown = parseFloat(bw);
        else if (bw && bw.endsWith('%')) shown = r.width * parseFloat(bw) / 100;
        else if (bh && bh.endsWith('px')) shown = parseFloat(bh) * ratio;
        else shown = nat[0];
      }
    }
    const need = shown * scale;
    if (need > nat[0] * 1.1) out.push(`${label(el)} 要 ${Math.round(need)} 像素宽，原图只有 ${nat[0]}，放大了 ${(need / nat[0]).toFixed(2)} 倍`);
  }
  return out;
}

function inPage({ tokenValues, isWide }) {
  const vw = document.documentElement.clientWidth;
  const facts = [];
  const suspects = [];
  const push = (arr, id, items, ref) => { if (items.length) arr.push({ id, ref, count: items.length, items: items.slice(0, 5) }); };

  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3) return false; // 1 像素的是给读屏用的隐藏文字
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.01;
  };
  const label = (el) => {
    let t = el.tagName.toLowerCase();
    if (el.id) t += '#' + el.id;
    else if (typeof el.className === 'string' && el.className.trim()) t += '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.');
    const txt = (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    return txt ? `${t}「${txt}」` : t;
  };
  const all = [...document.body.querySelectorAll('*')].filter((el) => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName) && visible(el));

  // 把任意颜色写法换算成 [r,g,b,a]
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 1;
  const c2d = cvs.getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const rgba = (str) => {
    if (!str) return null;
    if (cache.has(str)) return cache.get(str);
    let out = null;
    c2d.clearRect(0, 0, 1, 1); c2d.fillStyle = '#000'; c2d.fillStyle = str;
    const probeA = c2d.fillStyle; c2d.fillStyle = '#fff'; c2d.fillStyle = str;
    if (probeA === c2d.fillStyle) { // 两次结果一样，说明这个写法被认出来了
      c2d.fillRect(0, 0, 1, 1);
      const d = c2d.getImageData(0, 0, 1, 1).data;
      out = [d[0], d[1], d[2], d[3] / 255];
    }
    cache.set(str, out);
    return out;
  };
  const key = (c) => c && `${c[0]},${c[1]},${c[2]}`;
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const hue = (c) => { const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); const d = mx - mn; if (d < 0.08) return null; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h; };
  const colorsIn = (str) => (str.match(/(rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*(\([^()]*\)[^()]*)*\)|#[0-9a-f]{3,8}\b/gi) || []).map(rgba).filter(Boolean);
  const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
  const bgOf = (el) => { // 往上找第一个不透明的背景；中间遇到背景图就说不准
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage && s.backgroundImage !== 'none') return null;
      const c = rgba(s.backgroundColor);
      if (c && c[3] > 0.95) return c;
      if (c && c[3] > 0.05) return null;
    }
    const root = rgba(getComputedStyle(document.documentElement).backgroundColor);
    return root && root[3] > 0.95 ? root : [255, 255, 255, 1];
  };

  // ---- 事实 ----
  // 1 横向溢出
  if (document.documentElement.scrollWidth > vw + 1) {
    const over = all.filter((el) => { const r = el.getBoundingClientRect(); return r.right > vw + 1 && r.width <= vw * 1.5 && getComputedStyle(el).position !== 'fixed'; })
      .filter((el, _, arr) => !arr.some((o) => o !== el && el.contains(o)))
      .map((el) => `${label(el)} 右边超出 ${Math.round(el.getBoundingClientRect().right - vw)}px`);
    push(facts, '横向溢出', over.length ? over : [`页面宽 ${document.documentElement.scrollWidth}px，窗口 ${vw}px`]);
  }
  // 2 文字被截断
  push(facts, '文字被截断', all.filter((el) => {
    if (!hasOwnText(el)) return false;
    const s = getComputedStyle(el);
    const clipX = (s.overflowX === 'hidden' || s.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 1;
    const clipY = (s.overflowY === 'hidden' || s.overflowY === 'clip') && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0;
    return clipX || clipY;
  }).map(label));
  // 3 标题孤字：最后一行只有一个字。列表、卡片里重复出现的标题也查（h4—h6、类名带 title 的）；限定了行数、末行被截掉的不算
  const orphan = [...document.body.querySelectorAll('h1,h2,h3,h4,h5,h6,[class*="title"]')].filter(visible).filter((h) => {
    if (h.scrollHeight > h.clientHeight + 2 && /hidden|clip/.test(getComputedStyle(h).overflowY)) return false;
    const txt = (h.innerText || '').trim();
    if (txt.length < 6 || txt.length > 80 || !/[一-鿿]/.test(txt)) return false;
    // 标题里有竖排、绝对定位或行内块的小块时，行的概念不成立，跳过
    if ([...h.querySelectorAll('*')].some((c) => { const cs = getComputedStyle(c); return cs.writingMode !== 'horizontal-tb' || cs.position === 'absolute' || cs.display === 'inline-block' || cs.display === 'inline-flex'; })) return false;
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    const tops = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      for (let i = 0; i < n.textContent.length; i++) {
        if (!n.textContent[i].trim()) continue;
        const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
        const r = rg.getClientRects()[0]; if (r) tops.push(Math.round(r.top));
      }
    }
    if (!tops.length) return false;
    const last = tops[tops.length - 1];
    const lines = new Set(tops.map((t) => Math.round(t / 4))).size;
    return lines > 1 && tops.filter((t) => Math.abs(t - last) < 4).length === 1;
  });
  const orphanTop = orphan.filter((h) => !orphan.some((o) => o !== h && o.contains(h)));   // 标题里套着带 title 类名的元素时只算外层
  const orphanBy = new Map(); for (const h of orphanTop) { const k = h.tagName.toLowerCase() + (typeof h.className === 'string' && h.className.trim() ? '.' + h.className.trim().split(/\s+/)[0] : ''); orphanBy.set(k, [...(orphanBy.get(k) || []), (h.innerText || '').trim().slice(0, 24)]); }
  push(facts, '标题最后一行只剩一个字', [...orphanBy].map(([k, xs]) => (xs.length > 1 ? `${k}：${xs.length} 处，如「${xs[0]}」` : `${k}「${xs[0]}」`)));
  // 4 对比度
  const lowSeen = new Set();
  const low = [];
  for (const el of all) {
    if (!hasOwnText(el)) continue;
    const s = getComputedStyle(el);
    const fg = rgba(s.color); const bg = bgOf(el);
    if (!fg || !bg || fg[3] < 0.5) continue;
    const size = parseFloat(s.fontSize); const bold = Number(s.fontWeight) >= 600;
    const need = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5;
    const r = ratio(fg, bg);
    if (r < need - 0.05) {
      const k = `${key(fg)}|${key(bg)}`;
      if (lowSeen.has(k)) continue; lowSeen.add(k);
      low.push(`${label(el)} 对比度 ${r.toFixed(2)}，至少要 ${need}`);
    }
  }
  push(facts, '对比度不够', low);

  // ---- 用了多少种 ----
  const used = new Map(); const sizes = new Set(); const fams = new Set(); const radii = new Set();
  for (const el of all) {
    const s = getComputedStyle(el);
    if (hasOwnText(el)) { const c = rgba(s.color); if (c && c[3] > 0.05) used.set(key(c), el); sizes.add(s.fontSize); fams.add(s.fontFamily.split(',')[0].replace(/["']/g, '').trim()); }
    const b = rgba(s.backgroundColor); if (b && b[3] > 0.05) used.set(key(b), el);
    if (parseFloat(s.borderTopWidth) > 0) { const bc = rgba(s.borderTopColor); if (bc && bc[3] > 0.05) used.set(key(bc), el); }
    if (parseFloat(s.borderTopLeftRadius) > 0) radii.add(s.borderTopLeftRadius);
  }
  // 5 变量以外的颜色
  if (tokenValues.length) {
    const allowed = new Set(['0,0,0', '255,255,255']);
    for (const v of tokenValues) { const c = rgba(v); if (c) allowed.add(key(c)); for (const c2 of colorsIn(v)) allowed.add(key(c2)); }
    const off = [...used.entries()].filter(([k]) => !allowed.has(k)).map(([k, el]) => `rgb(${k}) 用在 ${label(el)}`);
    push(facts, '变量文件里没有的颜色', off);
  }

  // ---- 嫌疑 ----
  const cardLike = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); if (r.width < 120 || r.height < 60 || r.width > vw * 0.98) return false; const bg = rgba(s.backgroundColor); return parseFloat(s.borderTopLeftRadius) >= 4 && ((bg && bg[3] > 0.05) || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none'); };
  const cards = all.filter(cardLike);
  const purple = (c) => { const h = hue(c); return h !== null && h >= 225 && h <= 315; };

  push(suspects, '蓝紫渐变背景', [document.body, ...all].filter((el) => { const bi = getComputedStyle(el).backgroundImage; if (!/gradient/.test(bi)) return false; const r = el.getBoundingClientRect(); if (r.width * r.height < 20000) return false; const cs = colorsIn(bi).filter((c) => c[3] > 0.2); return cs.length >= 2 && cs.filter(purple).length >= 2; }).map(label), 1);
  push(suspects, '发光光晕（零偏移的彩色大模糊阴影）', all.filter((el) => { const sh = getComputedStyle(el).boxShadow; if (sh === 'none') return false; return sh.split(/,(?![^(]*\))/).some((p) => { const nums = (p.replace(/(rgba?|oklch|hsla?|color)\([^)]*\)/g, '').match(/-?[\d.]+px/g) || []).map(parseFloat); const c = colorsIn(p)[0]; return nums.length >= 3 && Math.abs(nums[0]) < 1 && Math.abs(nums[1]) < 1 && nums[2] >= 20 && c && hue(c) !== null; }); }).map(label), 1);
  if (isWide) {
    const h1 = [...document.body.querySelectorAll('h1')].find(visible);
    if (h1) { const s = getComputedStyle(h1); const r = h1.getBoundingClientRect(); const centered = s.textAlign === 'center' && Math.abs(r.left + r.width / 2 - vw / 2) < vw * 0.04 && r.top < innerHeight; if (centered) push(suspects, '居中的首屏标题', [label(h1)], 2); }
  }
  const rows = [];
  for (const p of all) {
    const kids = [...p.children].filter(visible);
    if (kids.length < 3 || kids.length > 6) continue;
    const rs = kids.map((k) => k.getBoundingClientRect());
    const sameRow = rs.every((r) => Math.abs(r.top - rs[0].top) < 4); const sameW = rs.every((r) => Math.abs(r.width - rs[0].width) < 3 && r.width > 150);
    if (!sameRow || !sameW) continue;
    const shape = (k) => !!k.querySelector('svg,img,i,[class*="icon"]') && !!k.querySelector('h2,h3,h4,h5,strong,b') && !!k.querySelector('p,span,div');
    if (kids.every(shape) && kids.every((k) => (k.innerText || '').trim().length < 160)) rows.push(`${label(p)} 里并排 ${kids.length} 张一样宽的「图标、标题、短说明」`);
  }
  push(suspects, '等宽卡片一排', rows, 3);
  push(suspects, '卡片套卡片', cards.filter((el) => cards.some((o) => o !== el && o.contains(el))).map(label), 4);
  const blur = all.filter((el) => { const s = getComputedStyle(el); return (s.backdropFilter && s.backdropFilter !== 'none') || (s.webkitBackdropFilter && s.webkitBackdropFilter !== 'none'); });
  if (blur.length >= 3) push(suspects, '毛玻璃用了多处', blur.map(label), 5);
  push(suspects, '左侧彩色竖条', all.filter((el) => { const s = getComputedStyle(el); const l = parseFloat(s.borderLeftWidth), t = parseFloat(s.borderTopWidth), r = parseFloat(s.borderRightWidth); const c = rgba(s.borderLeftColor); return l >= 3 && t <= 1 && r <= 1 && c && c[3] > 0.3 && hue(c) !== null && el.getBoundingClientRect().height > 30; }).map(label), 6);
  const emojiRe = /^(?:\p{Extended_Pictographic}|\p{Emoji_Presentation})[️‍\p{Extended_Pictographic}]*$/u;
  const emojiLead = /^(?:\p{Extended_Pictographic}|\p{Emoji_Presentation})️?\s/u;
  push(suspects, '表情符号当图标', all.filter((el) => hasOwnText(el) && (emojiRe.test((el.innerText || '').trim()) || (el.children.length === 0 && emojiLead.test((el.innerText || '').trim())))).map(label), 7);
  const eyebrows = [...document.body.querySelectorAll('h1,h2,h3')].filter(visible).map((h) => h.previousElementSibling).filter((p) => { if (!p || !visible(p)) return false; const s = getComputedStyle(p); const t = (p.innerText || '').trim(); const ls = parseFloat(s.letterSpacing) || 0; const fs2 = parseFloat(s.fontSize); return t.length > 0 && t.length <= 24 && fs2 <= 14 && (s.textTransform === 'uppercase' || ls >= fs2 * 0.06); });
  if (eyebrows.length >= 2) push(suspects, '小节标题上方的小眉标', eyebrows.map(label), 9);
  push(suspects, '渐变文字', all.filter((el) => { const s = getComputedStyle(el); const clip = s.backgroundClip || s.webkitBackgroundClip; return clip === 'text' && /gradient/.test(s.backgroundImage); }).map(label), 10);
  // 标题里单挑一个词换颜色
  push(suspects, '标题里单独一个词换了颜色', [...document.body.querySelectorAll('h1,h2,h3')].filter(visible).filter((h) => {
    const base = rgba(getComputedStyle(h).color); if (!base) return false;
    return [...h.querySelectorAll('span,em,strong,b,i,mark')].some((c) => { const cc = rgba(getComputedStyle(c).color); const t = (c.innerText || '').trim(); return cc && t.length > 0 && t.length < (h.innerText || '').trim().length && key(cc) !== key(base) && hue(cc) !== null; });
  }).map(label), 10);
  // 奶油底 + 锈橙强调色 + 衬线大标题
  {
    const pageBg = bgOf(document.body); const h1e = [...document.body.querySelectorAll('h1')].find(visible);
    const bh = pageBg && hue(pageBg); const cream = pageBg && lum(pageBg) > 0.78 && (pageBg[0] - pageBg[2]) >= 6 && (pageBg[0] - pageBg[2]) <= 40;
    const serif = h1e && /serif|song|ming|宋|明朝|playfair|fraunces|georgia|times|garamond|newsreader|lora|cormorant/i.test(getComputedStyle(h1e).fontFamily) && !/sans-serif\s*$/i.test(getComputedStyle(h1e).fontFamily.split(',')[0]);
    const rust = [...used.keys()].map((k) => k.split(',').map(Number)).some((c) => { const h = hue(c); const mx = Math.max(...c), mn = Math.min(...c); return h !== null && (h <= 28 || h >= 350) && mx - mn > 90 && mx > 150; });
    if (cream && serif && rust) push(suspects, '奶油色底、锈橙强调色、衬线大标题三样齐了', [label(h1e)], 12);
  }
  // 画出来的插图：比图标大、元素多的内联 SVG
  push(suspects, '画出来的插图（比图标大的内联 SVG）', [...document.body.querySelectorAll('svg')].filter(visible).filter((v) => { const r = v.getBoundingClientRect(); return r.width > 96 && r.height > 64 && v.querySelectorAll('path,line,rect,circle,polygon,polyline,ellipse').length >= 8 && !v.closest('[class*="chart"],[class*="graph"],figure[data-chart]'); }).map((v) => `${label(v)} ${Math.round(v.getBoundingClientRect().width)}×${Math.round(v.getBoundingClientRect().height)}`), 14);
  const defaults = ['inter', 'roboto', 'arial', 'helvetica', 'space grotesk', 'fraunces', 'system-ui', '-apple-system', 'sans-serif', 'blinkmacsystemfont', 'segoe ui'];
  const h1f = [...document.body.querySelectorAll('h1')].find(visible);
  if (h1f) { const f = getComputedStyle(h1f).fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase(); if (defaults.includes(f)) push(suspects, '大标题用的是默认字体（要正确的工具页不算）', [`${label(h1f)} 用 ${f}`], 11); }

  return { facts, suspects, variety: { colors: used.size, fontSizes: sizes.size, fontFamilies: fams.size, radii: radii.size } };
}
