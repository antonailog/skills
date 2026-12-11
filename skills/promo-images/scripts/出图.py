"""3:4 功能图，样式「虚线引导」：上面标题和一句说明，中间整屏截图（被放大的地方淡淡提亮），
下面是放大块，和原处错开；一根虚线从原处下沿正中连到放大块上沿正中，两头小圆点。

用法：python3 出图.py <宣传图目录> [名字…] [--横版 | --只横版]
读：配置.json  {"页面": [1440, 900], "放大": {"<名字>": [[x, y, w, h], …]}, "配色": {…可选}}
    文字.json  {"<名字>": {"t": 标题, "d": 说明}}
    截图/<名字>.png（整屏，宽 = 页面宽 × 倍数）
写：3比4/<名字>.png（2160×2880）；--横版 另出 长文用/<名字>.png（宽 2880），--只横版 只出横版（不用写放大区域）；看图.html。
每张出完打印自查：字被压小（太长）、标题带编号、放大块越界或叠在一起。"""
import asyncio, html, json, re, shutil, subprocess, sys
from pathlib import Path
from playwright.async_api import async_playwright

FONT = (Path(__file__).resolve().parent.parent / 'assets' / '字体' / 'SmileySans-Oblique.ttf').as_uri()
W, H, SX, SY, SW, BOTTOM, GAP = 1080, 1440, 60, 380, 960, 1400, 28
COLOR = {'底': '#F7F4F1', '光晕': '#ffc6a3 0%, #f9c7d6 40%, #d9ccff 75%, #c7d6ff 100%', '字': '#1d1c22', '说明': '#5d5868', '线': '#5d5868'}


def load(d):
    d = Path(d).resolve()
    cfg = json.loads((d / '配置.json').read_text(encoding='utf-8'))
    text = json.loads((d / '文字.json').read_text(encoding='utf-8')) if (d / '文字.json').exists() else {}
    return d, cfg, text


def crop(src, r, w, pw):
    x, y, cw, ch = r; z = w / cw
    return (f'<div style="position:relative;overflow:hidden;width:{w:.0f}px;height:{ch * z:.0f}px">'
            f'<img src="{src}" style="position:absolute;max-width:none;width:{pw * z:.1f}px;left:{-x * z:.1f}px;top:{-y * z:.1f}px"></div>')


def card(d, cfg, name, t):
    """一张图的 HTML。图片和字体都用绝对 file 地址，放进 iframe srcdoc 也能显示。"""
    pw, ph = cfg.get('页面', [1440, 900]); c = {**COLOR, **cfg.get('配色', {})}
    k = SW / pw; sh = ph * k; top0 = SY + sh + 70
    if top0 > BOTTOM - 150:
        raise ValueError(f'页面 {pw}×{ph} 太高，截图下面放不下放大块；用 1440×900 截')
    src = (d / '截图' / f'{name}.png').as_uri()
    zs = cfg['放大'][name]; room = (BOTTOM - top0 - GAP * (len(zs) - 1)) / len(zs)
    hl = sv = dots = pn = ''; top = top0
    for x, y, w, h in zs:
        z = min(900 / w, 1.9, room / h); zw, zh = w * z, h * z
        sx, sy, sw, shh = SX + x * k, SY + y * k, w * k, h * k
        px = min(max(sx + sw / 2 - zw / 2, 60), W - 60 - zw)
        hl += (f'<div style="position:absolute;left:{sx - 4:.1f}px;top:{sy - 4:.1f}px;width:{sw + 8:.1f}px;height:{shh + 8:.1f}px;border-radius:8px;'
               'background:rgba(255,255,255,.35);box-shadow:0 0 0 1.5px rgba(255,255,255,.95),0 6px 18px -6px rgba(60,40,90,.35)"></div>')
        x1, y1, x2, y2 = sx + sw / 2, sy + shh + 4, px + zw / 2, top; m = (y1 + y2) / 2
        sv += (f'<path d="M{x1:.1f},{y1:.1f} C{x1:.1f},{m:.1f} {x2:.1f},{m:.1f} {x2:.1f},{y2:.1f}" fill="none" stroke="{c["线"]}" '
               'stroke-width="2.2" stroke-dasharray="7 6" stroke-linecap="round"/>')
        dots += ''.join(f'<circle cx="{a:.1f}" cy="{b:.1f}" r="5.5" fill="{c["线"]}" stroke="#fff" stroke-width="2.5"/>' for a, b in ((x1, y1), (x2, y2)))
        pn += f'<div class="pn" style="left:{px:.0f}px;top:{top:.0f}px">{crop(src, [x, y, w, h], zw, pw)}</div>'; top += zh + GAP
    tt, td = (t['t'], t['d']) if t['t'] == '__T__' else (html.escape(t['t']), html.escape(t['d']))
    return f"""<meta charset="utf-8"><style>
@font-face {{ font-family:S; src:url("{FONT}"); }}
* {{ box-sizing:border-box; margin:0; }} html,body {{ width:{W}px; height:{H}px; overflow:hidden; }}
body {{ position:relative; background:{c['底']}; font-family:-apple-system,"PingFang SC",sans-serif; }}
.glow {{ position:absolute; left:0; right:0; top:0; height:620px; background:linear-gradient(180deg, transparent 0%, {c['底']} 100%), linear-gradient(100deg, {c['光晕']}); }}
.hd {{ position:absolute; left:64px; right:64px; top:118px; }}
.t {{ font:400 88px/1.2 S,"PingFang SC"; color:{c['字']}; white-space:nowrap; }}
.d {{ margin-top:22px; font:500 38px/1.5 -apple-system,"PingFang SC"; color:{c['说明']}; white-space:nowrap; }}
.shot {{ position:absolute; left:{SX}px; top:{SY}px; width:{SW}px; border-radius:16px; box-shadow:0 40px 70px -40px rgba(70,40,90,.55),0 0 0 1px rgba(255,255,255,.8); }}
.pn {{ position:absolute; border-radius:16px; overflow:hidden; background:#fff; box-shadow:0 0 0 1px rgba(15,15,15,.08),0 34px 60px -24px rgba(40,30,60,.5); }}
svg {{ position:absolute; inset:0; pointer-events:none; }}
</style><div class="glow"></div><div class="hd"><div class="t">{tt}</div><div class="d">{td}</div></div>
<script>document.fonts.ready.then(() => document.querySelectorAll('.t,.d').forEach((e) => {{ const f = parseFloat(getComputedStyle(e).fontSize); if (e.scrollWidth > 952) e.style.fontSize = Math.floor(f * 952 / e.scrollWidth) + 'px'; }}));</script>
<img class="shot" src="{src}">{hl}<svg width="{W}" height="{H}">{sv}</svg>{pn}<svg width="{W}" height="{H}">{dots}</svg>"""


CHECK = """() => { const fs = (s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize), out = [];
 if (fs('.t') < 70) out.push(`标题太长，字被压到 ${fs('.t')}px`); if (fs('.d') < 34) out.push(`说明太长，字被压到 ${fs('.d')}px`);
 const shot = document.querySelector('.shot').getBoundingClientRect(), ps = [...document.querySelectorAll('.pn')].map((e) => e.getBoundingClientRect());
 ps.forEach((r, i) => { if (r.top < shot.bottom || r.bottom > innerHeight - 20 || r.left < 0 || r.right > innerWidth) out.push(`放大块 ${i + 1} 越界或压住截图`);
  ps.slice(i + 1).forEach((q, j) => { if (r.bottom > q.top && q.bottom > r.top) out.push(`放大块 ${i + 1} 和 ${i + j + 2} 叠在一起`); }); });
 return out; }"""


def gallery(d, cfg):
    sec = []
    for sub, label, cls in (('3比4', '3:4 · 2160×2880', 'c'), ('长文用', '横版整屏 · 宽 2880', 'w')):
        fs = sorted((d / sub).glob('*.png')) if (d / sub).exists() else []
        if fs:
            sec.append(f'<h2>{label}</h2><div class="g {cls}">' + ''.join(f'<figure><img src="{sub}/{f.name}" alt="{f.stem}"><figcaption>{f.stem}</figcaption></figure>' for f in fs) + '</div>')
    name = html.escape(cfg.get('品牌', {}).get('名', ''))
    (d / '看图.html').write_text(f"""<!doctype html><meta charset="utf-8"><title>{name} 宣传图</title><style>
body{{margin:0;padding:28px 24px 60px;background:#f4f0ed;font:14px/1.6 -apple-system,"PingFang SC",sans-serif;color:#1f1d26}}h2{{font-size:17px;margin:30px 0 12px}}
.g{{display:grid;gap:18px}}.c{{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}}.w{{grid-template-columns:repeat(auto-fill,minmax(420px,1fr))}}
figure{{margin:0}}img{{width:100%;display:block;border-radius:10px;box-shadow:0 14px 30px -18px rgba(60,30,90,.5);cursor:zoom-in}}figcaption{{color:#8d8996;font-size:12px;margin-top:6px}}
#lb{{position:fixed;inset:0;background:rgba(0,0,0,.8);display:none;place-items:center;cursor:zoom-out}}#lb.on{{display:grid}}#lb img{{max-width:94vw;max-height:94vh;width:auto}}
</style>{''.join(sec)}<div id="lb"><img alt=""></div><script>const lb=document.getElementById('lb');document.querySelectorAll('figure img').forEach(i=>i.onclick=()=>{{lb.querySelector('img').src=i.src;lb.classList.add('on')}});lb.onclick=()=>lb.classList.remove('on');</script>""", encoding='utf-8')


def problem(d, cfg, text, n):
    """出这张之前就能看出来的问题；有就返回一句话。"""
    if n not in cfg.get('放大', {}):
        return '配置.json 的「放大」里没有这张'
    if not cfg['放大'][n]:
        return '「放大」是空的，至少框一块'
    if len(cfg['放大'][n]) > 2:
        return f'框了 {len(cfg["放大"][n])} 块，最多两块（三块会挤到角上、虚线交叉）；拆成两张或删一块'
    if not (d / '截图' / f'{n}.png').exists():
        return '截图/ 里没有这张图'
    if n not in text:
        return '文字.json 里没有这张，跳过（字要先给用户定）'


async def main(d, names, wide, only_wide):
    d, cfg, text = load(d)
    if only_wide:
        names = names or sorted(f.stem for f in (d / '截图').glob('*.png'))
    else:
        out = d / '3比4'; out.mkdir(exist_ok=True); names = names or list(cfg.get('放大', {}))
        await cards(d, cfg, text, names, out)
    if wide or only_wide:
        (d / '长文用').mkdir(exist_ok=True)
        for n in names:
            s, t = d / '截图' / f'{n}.png', d / '长文用' / f'{n}.png'
            if not s.exists():
                print(f'{n}：截图/ 里没有这张，横版没出'); continue
            if shutil.which('sips'):
                subprocess.run(['sips', '-Z', '2880', str(s), '--out', str(t)], capture_output=True, check=True)
            else:
                shutil.copy(s, t)
            if not t.exists():
                print(f'{n}：横版没写出来')
    gallery(d, cfg)


async def cards(d, cfg, text, names, out):
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
        for n in names:
            why = problem(d, cfg, text, n)
            if why:
                print(f'{n}：{why}'); continue
            f = out / f'.{n}.html'; f.write_text(card(d, cfg, n, text[n]), encoding='utf-8')
            await pg.goto(f.as_uri()); await pg.wait_for_timeout(700)
            await pg.screenshot(path=str(out / f'{n}.png')); bad = await pg.evaluate(CHECK); f.unlink()
            if re.match(r'\s*(\d{1,2}|[①-⑳])[\s.、·]', text[n]['t']): bad.append('标题开头像编号')
            print(f'{n}：' + ('；'.join(bad) if bad else '自查通过'))
        await b.close()


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a:
        sys.exit(__doc__)
    asyncio.run(main(a[0], a[1:], '--横版' in sys.argv, '--只横版' in sys.argv))
