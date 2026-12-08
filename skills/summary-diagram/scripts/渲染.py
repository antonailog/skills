"""把 SVG 渲成 PNG（宽 1080），图放在 SVG 旁边。用 Playwright 的 Chromium。
字体从 ../assets/字体 加载（思源宋体、霞鹜文楷、朱雀仿宋、得意黑、马善政、Caveat、Instrument Serif），
思源黑体用本机装的 Noto Sans SC。用法：python3 渲染.py a.svg b.svg ...
图高超过 2400 时，另出几张分段预览（<名>.分段/1.png、2.png……，每段 1600 高、上下重叠 120），自查时一段段看，读图不会被缩小。"""
import pathlib, re, sys, tempfile
from playwright.sync_api import sync_playwright

NM = pathlib.Path(__file__).resolve().parents[1] / 'assets' / '字体' / 'node_modules'
CSS = ['@fontsource-variable/noto-serif-sc/index.css', 'lxgw-wenkai-webfont/lxgwwenkai-regular.css', 'lxgw-wenkai-webfont/lxgwwenkai-bold.css',
       '@chinese-fonts/zqfs/dist/ZhuqueFangsong-Regular/result.css', '@chinese-fonts/dyh/dist/SmileySans-Oblique/result.css',
       '@fontsource/ma-shan-zheng/index.css', '@fontsource-variable/caveat/index.css', '@fontsource/instrument-serif/index.css']
links = ''.join(f'<link rel="stylesheet" href="{(NM / c).as_uri()}">' for c in CSS if (NM / c).exists())
缺 = [c for c in CSS if not (NM / c).exists()]
if 缺:   # 缺字体时不中断，但要说出来：PNG 会用回退字体，和设字体的方案对不上
    print(f'提醒：{len(缺)} 个字体没装（{NM}），用到这些字体方案的图会用回退字体。到 {NM.parent} 跑 npm install。', file=sys.stderr)

files = [pathlib.Path(p).resolve() for p in sys.argv[1:]]
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    b = p.chromium.launch(); pg = b.new_page(device_scale_factor=1)
    for f in files:
        svg = f.read_text(encoding='utf-8')
        m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', svg) or re.search(r'<svg[^>]*height="([\d.]+)"()', svg)
        if not m:
            print(f'{f.name}：找不到 viewBox 或 height，跳过', file=sys.stderr); continue
        h = int(float(m.group(2) or m.group(1)))
        page = pathlib.Path(tmp) / 'p.html'
        page.write_text(f'<!doctype html><html><head><meta charset="utf-8">{links}</head><body style="margin:0">{svg}</body></html>', encoding='utf-8')
        pg.set_viewport_size({'width': 1080, 'height': h})
        pg.goto(page.as_uri())
        pg.evaluate('document.fonts.ready')
        pg.wait_for_timeout(400)
        pg.screenshot(path=str(f.with_suffix('.png')), full_page=False)
        seg = f.with_suffix('.分段')
        if seg.exists():
            for old in seg.glob('*.png'): old.unlink()
            if h <= 2400: seg.rmdir()
        if h > 2400:
            seg.mkdir(exist_ok=True); top = 0; k = 0
            while top < h:
                k += 1; hh = min(1600, h - top)
                pg.screenshot(path=str(seg / f'{k}.png'), clip={'x': 0, 'y': top, 'width': 1080, 'height': hh})
                if top + hh >= h: break
                top += 1600 - 120
        print(f.name, h, f'分段 {k}' if h > 2400 else '')
    b.close()
