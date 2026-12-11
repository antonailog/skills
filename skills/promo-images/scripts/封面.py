"""小红书封面（3:4，2160×2880）：左上 Logo + 产品名，一到两行得意黑大字，一行黑底小字，下面真实截图；
右上角留空（小红书卡片的图标在那里），不放网址和二维码。

用法：python3 封面.py <宣传图目录> [版式…]    版式 A 整屏、B 整屏放大（右边截掉一截，字更大更近）、C 三块拼贴
读：配置.json  {"品牌": {"名": "群聊简报", "字": "报"（Logo 上的字，省略就取名字第一个字）}, "封面": {"截图": "<名字>", "拼贴": [["<名字>", [x, y, w, h]], …正好三块]}}
    底色固定是晨昏渐变，不读 配置.json 的「配色」。
    封面字.json [{"l1": 第一行大字, "l2": 第二行（可省）, "s": 黑底小字}, …]
写：封面/<版式>-<第几种字>.png。用户挑定后复制成 3比4/0-封面.png。"""
import asyncio, html, json, sys
from pathlib import Path
from playwright.async_api import async_playwright

FONT = (Path(__file__).resolve().parent.parent / 'assets' / '字体' / 'SmileySans-Oblique.ttf').as_uri()
CSS = """@font-face { font-family:S; src:url("%s"); }
* { box-sizing:border-box; margin:0; } html,body { width:1080px; height:1440px; overflow:hidden; }
body { position:relative; font-family:-apple-system,"PingFang SC",sans-serif; color:#1d1c22;
  background:radial-gradient(80%% 50%% at 0%% 0%%, #ffc6a3 0%%, transparent 70%%), radial-gradient(70%% 50%% at 100%% 10%%, #d9ccff 0%%, transparent 70%%), radial-gradient(60%% 40%% at 60%% 40%%, #f9c7d6 0%%, transparent 75%%), #F7F4F1; }
.brand { position:absolute; left:64px; top:60px; display:flex; align-items:center; gap:18px; font:600 40px/1 "Songti SC",serif; }
.logo { width:76px; height:76px; border-radius:22px; display:grid; place-items:center; font:700 42px/1 "Songti SC",serif; color:#fff; background:linear-gradient(150deg,#f3a26b,#6d5bd0 70%%,#24204a); box-shadow:0 14px 30px -12px rgba(109,91,208,.6); }
.big { position:absolute; left:60px; right:60px; top:190px; }
.big div { font:400 190px/1.1 S,"PingFang SC"; white-space:nowrap; letter-spacing:.01em; }
.pill { display:inline-block; margin-top:34px; padding:18px 40px; border-radius:999px; background:#1d1c22; color:#fff; font:600 46px/1.2 -apple-system,"PingFang SC"; white-space:nowrap; }
.shot { position:absolute; border-radius:20px; box-shadow:0 50px 90px -40px rgba(60,30,90,.55), 0 0 0 1.5px rgba(255,255,255,.85); }
.crop { position:absolute; overflow:hidden; border-radius:18px; background:#fff; box-shadow:0 0 0 1px rgba(15,15,15,.08), 0 40px 70px -26px rgba(40,30,60,.5); }
.crop img { position:absolute; max-width:none; }
""" % FONT
# 大字超过 960 宽就缩；画面跟在字下面 64px（按两行字时排在 770 来算），字少一行画面就往上提
FIT = """<script>document.fonts.ready.then(() => { document.querySelectorAll('.big div').forEach((e) => { if (e.scrollWidth > 960) e.style.fontSize = Math.floor(190 * 960 / e.scrollWidth) + 'px'; });
 const dy = Math.round(document.querySelector('.big').getBoundingClientRect().bottom + 64) - 770;
 document.querySelectorAll('.shot,.crop').forEach((e) => { e.style.top = (parseFloat(e.style.top) + dy) + 'px'; }); });</script>"""


def crop(src, pw, r, w, left, top, rot=0):
    x, y, cw, ch = r; z = w / cw
    return (f'<div class="crop" style="left:{left}px;top:{top}px;width:{w:.0f}px;height:{ch * z:.0f}px;transform:rotate({rot}deg)">'
            f'<img src="{src}" style="width:{pw * z:.1f}px;left:{-x * z:.1f}px;top:{-y * z:.1f}px"></div>')


def page(d, cfg, t, lay):
    shot = lambda n: (d / '截图' / f'{n}.png').as_uri()
    pw = cfg.get('页面', [1440, 900])[0]; c = cfg.get('封面', {}); b = cfg['品牌']
    main = c.get('截图') or next(iter(cfg.get('放大', {})), None)
    if lay == 'A':
        body = f'<img class="shot" src="{shot(main)}" style="left:70px;top:770px;width:1130px">'
    elif lay == 'B':
        body = f'<img class="shot" src="{shot(main)}" style="left:70px;top:770px;width:1340px">'
    else:  # C
        pos = [(640, 60, 790, -3), (600, 420, 1010, 2.5), (520, 120, 1270, -1.5)]
        body = ''.join(crop(shot(n), pw, r, *p) for (n, r), p in zip(c['拼贴'], pos))
    e = html.escape; lines = ''.join(f'<div>{e(x)}</div>' for x in (t['l1'], t.get('l2')) if x)
    return (f'<meta charset="utf-8"><style>{CSS}</style><div class="brand"><span class="logo">{e(b.get("字") or b["名"][:1])}</span>{e(b["名"])}</div>'
            f'<div class="big">{lines}<span class="pill">{e(t["s"])}</span></div>{body}{FIT}')


async def main(d, lays):
    d = Path(d).resolve(); cfg = json.loads((d / '配置.json').read_text(encoding='utf-8'))
    texts = json.loads((d / '封面字.json').read_text(encoding='utf-8')); out = d / '封面'; out.mkdir(exist_ok=True)
    if not cfg.get('品牌', {}).get('名'):
        sys.exit('配置.json 缺「品牌」：{"名": 产品名, "字": Logo 上的字}')
    pin = cfg.get('封面', {}).get('拼贴')
    lays = [x.upper() for x in lays] or (['A', 'B', 'C'] if pin else ['A', 'B'])
    if set(lays) - {'A', 'B', 'C'}:
        sys.exit(f'版式只有 A、B、C，收到 {lays}')
    if 'C' in lays and (not pin or len(pin) != 3):
        sys.exit('C 版要在 配置.json 的「封面.拼贴」里正好写三块：[["<名字>", [x, y, w, h]], …]')
    if {'A', 'B'} & set(lays) and not (cfg.get('封面', {}).get('截图') or cfg.get('放大')):
        sys.exit('A、B 版要用一张整屏：配置.json 写「封面.截图」')
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 1080, 'height': 1440}, device_scale_factor=2)
        for lay in lays:
            for i, t in enumerate(texts, 1):
                h = out / f'.{lay}-{i}.html'; h.write_text(page(d, cfg, t, lay), encoding='utf-8')
                await pg.goto(h.as_uri()); await pg.wait_for_timeout(700)
                await pg.screenshot(path=str(out / f'{lay}-{i}.png')); h.unlink()
                print(f'封面/{lay}-{i}.png')
        await b.close()


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    asyncio.run(main(sys.argv[1], sys.argv[2:]))
