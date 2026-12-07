/* 量线框：放进选择页的舞台页里用（选择页读不到 iframe 里面，数只能由舞台页自己量、自己画）。
   用法见同目录 README.md「舞台页里量数」。三种标记：
   - 线框外层 <div class="wf" data-screen="844" style="width:390px">，data-screen 是一屏的高度（不写就用窗口高度）；
     每一屏的下沿画一条虚线「第 N 屏到这里」；
   - 线框旁边（和 .wf 同一个父元素里）放 <span data-len></span>，填上「总长 N 屏」；
   - 图块写 <div data-w="1280"><u></u></div>，data-w 是原图的界面宽度，<u> 里填上缩到百分之几。
   只量看得见的线框：几种骨架用 opt 切换、藏起来的不量。切换做法、摆状态以后调一次 measure() 重量。 */
(() => {
  const css = document.createElement('style');
  css.textContent = '.wf{position:relative}.wf>.fold{position:absolute;left:0;right:0;border-top:1.5px dashed #2563eb;pointer-events:none}.wf>.fold span{position:absolute;right:0;top:0;background:#2563eb;color:#fff;font:11px/1.6 -apple-system,"PingFang SC",sans-serif;padding:0 6px}';
  document.head.appendChild(css);
  window.measure = () => document.querySelectorAll('.wf').forEach((wf) => {
    if (!wf.getClientRects().length) return;   // 藏起来的骨架
    wf.querySelectorAll(':scope>.fold').forEach((x) => x.remove());
    wf.querySelectorAll('[data-w]').forEach((bx) => { const u = bx.querySelector('u'); if (u) u.textContent = Math.round(bx.offsetWidth / bx.dataset.w * 100) + '%'; });
    const scr = Number(wf.dataset.screen) || innerHeight, h = wf.offsetHeight, len = wf.parentElement.querySelector('[data-len]');
    if (len) len.textContent = `总长 ${(h / scr).toFixed(1)} 屏`;
    for (let y = scr, i = 1; y < h; y += scr, i++) wf.insertAdjacentHTML('beforeend', `<div class="fold" style="top:${y}px"><span>第 ${i} 屏到这里</span></div>`);
  });
  addEventListener('load', () => window.measure());   // 等图都加载完再量，不然量出来偏小
  let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(window.measure, 150); });   // 题目换了舞台宽度（单题 size）时重量
})();
