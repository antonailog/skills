"""出 文字确认.html：左边是成图预览（和 出图.py 同一份排版，改字实时换），右边逐张改标题和说明，候选点一下就换上。
用户改完点「复制我的文字」贴回对话，Claude 照抄进 文字.json。

用法：python3 文字确认页.py <宣传图目录> [Gemini 回答文件…]
候选：文字.json 里现在的字排第一（没有就跳过）；每个 Gemini 回答文件取最后一个 ```json 代码块，
      格式 {"<名字>": [{"t": 标题, "d": 说明}, …]}，按文件顺序标成「Gemini 第 1 份 · 2」这样。
      容得下：```JSON 大写、没有代码块（整段就是 JSON）、尾逗号、字段写成 title/desc。
      名字和 配置.json 对不上的会列出来，不悄悄丢。"""
import hashlib, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from 出图 import card, load  # noqa: E402

PAGE = r"""<!doctype html><html lang="zh"><meta charset="utf-8"><title>宣传图 · 文字确认</title>
<style>
@font-face{font-family:S;src:url("__FONT__")}
*{box-sizing:border-box}html,body{height:100%;margin:0}body{display:grid;grid-template-rows:52px 1fr;font:14px/1.6 -apple-system,"PingFang SC",sans-serif;color:#18181b;background:#f4f4f5}
header{display:flex;align-items:center;gap:8px;padding:0 16px;background:#18181b;color:#fff}header b{font-size:14px;margin-right:auto}
button{font:inherit;border:1px solid #d4d4d8;background:#fff;border-radius:8px;padding:6px 12px;cursor:pointer;color:#18181b}button:hover{border-color:#a1a1aa}
header button{background:#27272a;border-color:#3f3f46;color:#fff}header .pri{background:#2563eb;border-color:#2563eb}
main{display:grid;grid-template-columns:minmax(360px,1fr) 560px;min-height:0}
#left{display:grid;place-items:center;min-height:0;padding:18px;overflow:hidden}#box{position:relative;overflow:hidden;border-radius:14px;box-shadow:0 12px 50px rgba(0,0,0,.14);background:#fff}
#box iframe{position:absolute;left:0;top:0;width:1080px;height:1440px;border:0;transform-origin:0 0}
aside{background:#fff;border-left:1px solid #e4e4e7;display:grid;grid-template-rows:auto 1fr;min-height:0}
nav{display:flex;gap:6px;flex-wrap:wrap;padding:12px 18px;border-bottom:1px solid #e4e4e7}nav button{padding:4px 10px}nav button.on{background:#18181b;color:#fff;border-color:#18181b}nav button.ch:after{content:"";display:inline-block;width:6px;height:6px;border-radius:9px;background:#2563eb;margin-left:6px;vertical-align:2px}
#form{overflow:auto;padding:16px 18px 40px}.fd{margin-bottom:22px}.hd{display:flex;align-items:center;gap:10px;margin-bottom:6px}.hd b{font-size:15px}.hd em{font-style:normal;color:#71717a;font-size:12px}.hd em.bad{color:#dc2626;font-weight:600}
textarea{width:100%;font:17px/1.5 -apple-system,"PingFang SC";border:1px solid #d4d4d8;border-radius:10px;padding:9px 12px;resize:vertical;min-height:44px}
h4{margin:6px 0 8px;font-size:13px;color:#71717a;font-weight:500}
.cs{display:grid;gap:6px}.cs button{display:grid;text-align:left;gap:2px;padding:8px 11px;line-height:1.45}.cs button.on{border-color:#2563eb;background:#eff6ff}
.cs button b{font-size:15px}.cs button span{color:#52525b}.cs button small{color:#a1a1aa;font-size:11px}
</style>
<header><b>宣传图 · 文字确认</b><button id="reset">这一张恢复</button><button id="copy" class="pri">复制我的文字</button></header>
<main><div id="left"><div id="box"><iframe id="fr" title="成图预览"></iframe></div></div><aside><nav id="nav"></nav><div id="form"></div></aside></main>
<script>
const D = __DATA__, KEY = '__KEY__', $ = (i) => document.getElementById(i);
const def = () => D.map((x) => ({ t: x.cands[0].t, d: x.cands[0].d }));
let V = def(); try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.length === D.length) V = x; } catch (e) {}
let cur = 0; const save = () => { try { localStorage.setItem(KEY, JSON.stringify(V)); } catch (e) {} };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function wide(t, font) { const c = wide.c || (wide.c = document.createElement('canvas').getContext('2d')); c.font = font; return c.measureText(t).width; }
function show() { const x = D[cur], v = V[cur]; $('fr').srcdoc = x.html.replace('__T__', () => esc(v.t)).replace('__D__', () => esc(v.d)); }
function meta() {
  const v = V[cur], tf = Math.min(88, Math.floor(88 * 952 / Math.max(1, wide(v.t, '400 88px S')))), df = Math.min(38, Math.floor(38 * 952 / Math.max(1, wide(v.d, '500 38px "PingFang SC"'))));
  $('mt').textContent = `${v.t.length} 字 · 字号 ${tf}${tf < 70 ? '，太长，字变小了' : ''}`; $('mt').className = tf < 70 ? 'bad' : '';
  $('md').textContent = `${v.d.length} 字 · 字号 ${df}${df < 34 ? '，一行放不下，字被压小了' : '，一行放得下'}`; $('md').className = df < 34 ? 'bad' : '';
}
function nav() { $('nav').innerHTML = D.map((x, i) => `<button data-i="${i}" class="${i === cur ? 'on' : ''} ${JSON.stringify(V[i]) !== JSON.stringify(def()[i]) ? 'ch' : ''}">${x.name}</button>`).join(''); }
function form() {
  const v = V[cur], x = D[cur];
  $('form').innerHTML = `<div class="fd"><div class="hd"><b>标题</b><em id="mt"></em></div><textarea data-k="t" rows="1" aria-label="标题"></textarea></div>`
    + `<div class="fd"><div class="hd"><b>说明</b><em id="md"></em></div><textarea data-k="d" rows="2" aria-label="说明"></textarea></div>`
    + `<h4>候选（点一下换成这条）</h4><div class="cs">${x.cands.map((c, j) => `<button data-j="${j}" class="${c.t === v.t && c.d === v.d ? 'on' : ''}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span><small>${c.src}</small></button>`).join('')}</div>`;
  $('form').querySelectorAll('textarea').forEach((t) => t.value = v[t.dataset.k]); meta(); nav();
}
$('nav').onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b) return; cur = +b.dataset.i; form(); show(); };
$('form').oninput = (e) => { const t = e.target; if (!t.dataset.k) return; V[cur][t.dataset.k] = t.value.replace(/\n/g, ''); save(); show(); meta(); nav(); };
$('form').onclick = (e) => { const b = e.target.closest('[data-j]'); if (!b) return; const c = D[cur].cands[+b.dataset.j]; V[cur] = { t: c.t, d: c.d }; save(); form(); show(); };
$('reset').onclick = () => { V[cur] = def()[cur]; save(); form(); show(); };
$('copy').onclick = async () => {
  const t = '【宣传图 · 文字】\n' + V.map((v, i) => { const c = D[i].cands.find((c) => c.t === v.t && c.d === v.d); return `${D[i].name}（${c ? c.src : '改过'}）\n标题：${v.t}\n说明：${v.d}`; }).join('\n');
  try { await navigator.clipboard.writeText(t); } catch (e) { const x = document.createElement('textarea'); x.value = t; document.body.append(x); x.select(); document.execCommand('copy'); x.remove(); }
  $('copy').textContent = '已复制'; setTimeout(() => $('copy').textContent = '复制我的文字', 1600);
};
function size() { const r = $('left').getBoundingClientRect(), k = Math.min((r.width - 36) / 1080, (r.height - 36) / 1440); $('box').style.width = 1080 * k + 'px'; $('box').style.height = 1440 * k + 'px'; $('fr').style.transform = `scale(${k})`; }
addEventListener('resize', size); size(); form(); show(); document.fonts.load('88px S').then(meta);
</script></html>"""


def gemini(f):
    """读一份 Gemini 回答，返回 {名字: [{t, d}]}；读不出就带文件名退出。"""
    raw = Path(f).read_text(encoding='utf-8')
    blocks = re.findall(r'```(?:json)?\s*(\{.*?\})\s*```', raw, re.S | re.I)
    body = blocks[-1] if blocks else raw.strip()
    try:
        data = json.loads(re.sub(r',\s*([}\]])', r'\1', body))
    except json.JSONDecodeError as e:
        sys.exit(f'{f}：最后一个代码块不是合法 JSON（{e}）。请 Gemini 按 {{"<名字>": [{{"t": 标题, "d": 说明}}]}} 重给')
    out = {}
    for name, cs in data.items():
        out[name] = []
        for c in cs if isinstance(cs, list) else []:
            t, dd = c.get('t') or c.get('title'), c.get('d') or c.get('desc') or c.get('description')
            if t and dd:
                out[name].append({'t': t, 'd': dd})
            else:
                print(f'{f}：{name} 有一条缺标题或说明，跳过：{c}')
    return out


def main(d, files):
    d, cfg, text = load(d)
    gems = [gemini(f) for f in files]
    for f, g in zip(files, gems):
        stray = [n for n in g if n not in cfg['放大']]
        if stray:
            print(f'{f}：这些名字 配置.json 里没有，候选没放进页面：{"、".join(stray)}（名字要和 配置.json「放大」里的一字不差）')
    items = []
    for name in cfg['放大']:
        zs = cfg['放大'][name]
        if not zs or len(zs) > 2 or not (d / '截图' / f'{name}.png').exists():
            print(f'{name}：放大区域是空的、超过两块，或缺截图，先修好；这张不放进确认页'); continue
        cands = [{'t': text[name]['t'], 'd': text[name]['d'], 'src': '现在的'}] if name in text else []
        for gi, g in enumerate(gems, 1):
            cands += [{'t': c['t'], 'd': c['d'], 'src': f'Gemini 第 {gi} 份 · {j}'} for j, c in enumerate(g.get(name, []), 1)]
        if not cands:
            sys.exit(f'{name} 没有候选：先让 Gemini 出字，或在 文字.json 里放一条')
        items.append({'name': name, 'cands': cands, 'html': card(d, cfg, name, {'t': '__T__', 'd': '__D__'})})
    from 出图 import FONT
    key = 'promo-text-' + hashlib.md5(str(d).encode()).hexdigest()[:8]
    html = PAGE.replace('__FONT__', FONT).replace('__KEY__', key).replace('__DATA__', json.dumps(items, ensure_ascii=False).replace('</', '<\\/'))
    (d / '文字确认.html').write_text(html, encoding='utf-8')
    print(d / '文字确认.html', f'{len(items)} 张，{sum(len(x["cands"]) for x in items)} 条候选')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2:])
