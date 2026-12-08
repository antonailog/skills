"""总结图组件：每个函数画一块内容，名字和总结图指南、组件库里的组件名一致。

约定：
- 调用 组件(c, x, y, w, 数据..., T)，c 是 Svg，T 是 配色；T 之前的参数按位置传，返回内容底边 y（boxed 例外，返回框高）。
- 直接画在画布上的（自带底色或自带卡片）：纵向流程配解释、要点卡、结论块、代码块、并排、瀑布，
  以及 深=True 时的分段流程、判定阶梯、对照表。其余组件只画内容，要白卡片就用 boxed 套：
  boxed(s, lambda c, x, y, w: 文件树(c, x, y, w, 行, T), L, y0, CW)。
  取舍卡、卡片网格、数字卡、问答卡、四象限自带浅底小块，放进 并排(卡片=True) 时外面会再套一层白卡，这是正常的。
- 凡是写「行」「说明行」的地方，传一个字符串或列表都行；放不下的行按飞书字宽自动折行（排版.折）。
  超宽的字（按飞书字宽算）记进 s.over，生成时打印出来。
- 组件只画数据里给的字；栏头、角标这类字由调用方传，不传就不画。少数组件有默认字：取舍卡「选了 / 放弃」、
  现状和下一步「已经 / 下一步」、前后对比条「之前 / 之后」、问答卡的「Q」、层级堆叠的「L1…」，按原文改。
- 默认浅色。「高亮」多数是深色（它就是全图最重的那块时用）；「强调」是强调色浅底（最重的在别处时用）。
  各组件高亮具体是哪一档，见组件库.md「高亮」一节。
- 只用飞书能转的元素：rect、circle、line、path、text、渐变、投影。"""
import math
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from 排版 import Svg, L, CW, INK, INK2, INK3, LINE, SEP, tw, tw飞书, tw标题, pw, chips, Col, boxed, measure, 折, 折行  # noqa: F401
from 画图工具 import 配色, 等宽  # noqa: F401

GR, GRB = '#F9FAFB', '#E5E7EB'   # 中性浅底、中性边
_序 = __import__('itertools').count(1)   # 渐变 id 编号


def _集(v):
    """高亮、强调的下标统一成集合：传一个数、元组、列表、集合都行，None 是空。"""
    if v is None: return set()
    if isinstance(v, (int, str)): return {v}
    return set(v)


def _ls(v):
    if v is None: return []
    return [v] if isinstance(v, str) else list(v)


def _块(c, x, y, w, h, T, hot=False, 弱=False):
    """组件里的一个小块：默认浅底主色边，高亮深底，弱是中性灰。返回 (名字色, 说明色)。"""
    if hot:
        c.rect(x, y, w, h, 8, T.D); return '#FFFFFF', '#CBD5E1'
    if 弱:
        c.rect(x, y, w, h, 8, GR, GRB, 1); return INK, INK2
    c.rect(x, y, w, h, 8, T.P, T.BD, 1); return T.TX, INK2


# ---------------- 结构类 ----------------

def 文件树(c, x, y, w, 行, T, 高亮=()):
    """行：[(层级, 名字, 说明)]，层级从 0 起，文件夹名字以 / 结尾。高亮：要用主色标出的名字。
    层级 0 不画连线；子项从父项名字下面伸出竖线。"""
    rh = 34; cys = []; nx = lambda lv: x + lv * 30; 高亮 = _集(高亮)
    for i, (lv, n, d) in enumerate(行):
        cy = y + i * rh + 17; cys.append(cy)
        if lv:
            sx = nx(lv - 1) + 8
            top = next((cys[j] if 行[j][0] == lv else cys[j] + 12 for j in range(i - 1, -1, -1) if 行[j][0] <= lv), y)
            c.line(sx, top, sx, cy, '#9CA3AF', 1.5); c.line(sx, cy, nx(lv) - 6, cy, '#9CA3AF', 1.5)
        hot = n in 高亮
        c.text(nx(lv), cy + 6, n, 18, 700, T.M if hot else INK)
        dx = nx(lv) + tw(n, 18, 700) + 14
        if d: c.text(dx, cy + 6, d, 15, 400, INK3, maxw=x + w - dx)
    return y + len(行) * rh


def 组成拆解(c, x, y, w, 段, T, 高亮=None, 标题=None):
    """段：[(名字, 说明行)]。一根横条按顺序等分，下面对着每段写说明。高亮：段的下标，深色。"""
    if 标题: c.text(x, y + 16, 标题, 15, 700, INK3); y += 30
    n = len(段); g = 4; sw = (w - g * (n - 1)) / n; bh = 48
    for i, (name, ls) in enumerate(段):
        sx = x + i * (sw + g); fg, _ = _块(c, sx, y, sw, bh, T, (i) in _集(高亮))
        c.mid(sx + 14, y, bh, name, 15, fw=700, fill=fg, maxw=sw - 14)
    yy = y + bh + 14; bottom = yy
    for i, (name, ls) in enumerate(段):
        sx = x + i * (sw + g)
        c.line(sx + 1, y + bh + 4, sx + 1, yy + 26 * len(折行(ls, sw - 16, 15, 500 if (i) in _集(高亮) else 400)) - 6, GRB, 1)
        k = Col(c, sx + 12, yy, sw - 16); k.ts(_ls(ls), 15, 500 if (i) in _集(高亮) else 400, INK if (i) in _集(高亮) else INK2, lh=26)
        bottom = max(bottom, k.y)
    return bottom


def 占比条(c, x, y, w, 段, T, 高亮=None, 尾=None, 合计=None, 标题=None):
    """段：[(名字, 数值, 数值文字, 说明)]，按数值比例分段。高亮：段下标，深色。
    尾：不按比例的最后一段文字（比如「持续增长」），画成虚线框。合计：右下角一句。
    太窄放不下字的段，名字和数值进下面的图例行。"""
    if 标题: c.text(x, y + 16, 标题, 15, 700, INK3); y += 30
    tail = 110 if 尾 else 0; bw = w - tail - (8 if 尾 else 0); tot = sum(p[1] for p in 段); bh = 48
    cx = x; small = []
    for i, (n, v, vt, d) in enumerate(段):   # 不高亮的段都用同一种浅色，靠白缝分开；交替配色会被读成强调
        ww = bw * v / tot; hot = (i) in _集(高亮)
        col = T.D if hot else T.BD
        c.rect(cx, y, ww - 2, bh, 6, col)
        if ww > 120: c.mid(cx + 12, y, bh, vt, 15, fw=700, fill='#FFFFFF' if hot else T.TX, maxw=ww - 14)
        else: small.append((n, vt, col))
        cx += ww
    if 尾:
        c.rect(cx + 6, y, tail, bh, 6, '#FFFFFF', T.M, 1.5, 'stroke-dasharray="5 4"'); c.mid(cx + 18, y, bh, 尾, 15, fw=700, fill=T.TX)
    cx = x; ly = y + bh + 14
    for i, (n, v, vt, d) in enumerate(段):
        ww = bw * v / tot
        if ww > 120:
            fg = INK
            c.line(cx + 1, y + bh + 4, cx + 1, ly + 46, LINE, 1)
            c.text(cx + 10, ly + 16, n, 15, 700, fg, maxw=ww - 12)
            if d: c.text(cx + 10, ly + 38, d, 15, 500 if (i) in _集(高亮) else 400, INK if (i) in _集(高亮) else INK2, maxw=ww - 12)
        cx += ww
    ly += 62
    lx = x
    for n, vt, col in small:
        c.rect(lx, ly, 14, 14, 3, col); t = f'{n} {vt}'; c.text(lx + 22, ly + 13, t, 15, 400, INK2); lx += 22 + tw(t, 15) + 28
    if 合计: c.text(x + w, ly + 13, 合计, 15, 700, INK, 'end')
    return ly + 16 if (small or 合计) else ly - 16


def 层级堆叠(c, x, y, w, 层, T, 高亮=None, 强调=None):
    """层：[(名字, 说明)]，从上到下越来越窄（上面最常用，越往下越少用）。默认都是浅色；高亮：层下标，那一层深色。"""
    n = len(层); fills = [T.D if (i) in _集(高亮) else T.AP if i in _集(强调) else T.P for i in range(n)]   # 不交替配色，靠逐层变窄表示层次
    step = min(48, (w * 0.3) / max(1, n - 1)); rh = 56
    for i, (name, d) in enumerate(层):
        lw = w - i * step; lx = x + i * step / 2; dark = fills[i] in (T.M, T.D, T.D2)
        c.rect(lx, y, lw, rh, 10, fills[i], T.BD if not dark else None)
        c.text(lx + 22, y + 35, f'L{i + 1}', 15, 700, '#FFFFFF' if dark else T.M)
        c.text(lx + 64, y + 35, name, 18, 700, '#FFFFFF' if dark else INK)
        nx = lx + 64 + tw(name, 18, 700) + 18
        c.text(nx, y + 35, d, 15, 400, '#E5E7EB' if dark else INK2, maxw=lx + lw - nx)
        y += rh + 8
    return y - 8


def 四象限(c, x, y, w, 横轴, 纵轴, 格, T, 高亮=None):
    """横轴=(左端, 右端)，纵轴=(下端, 上端)；格：四个 (名字, 例子行)，顺序 左上、右上、左下、右下。高亮：格下标。"""
    lab = 28; gx = x + lab; gw = (w - lab) / 2
    gh = max(150, max(26 + 34 * len(折行(nm, gw - 48, 18, 700)) + 26 * len(折行(ls, gw - 48, 15)) for nm, ls in 格) + 20)
    for i, (name, ls) in enumerate(格):
        cx = gx + (i % 2) * gw; cy = y + (i // 2) * gh; hot = (i) in _集(高亮)
        c.rect(cx + 4, cy + 4, gw - 8, gh - 8, 10, T.AP if hot else GR, T.ABD if hot else GRB, 1)
        k = Col(c, cx + 24, cy + 22, gw - 48); k.t(name, 18, 700, T.AT if hot else INK, lh=34); k.ts(_ls(ls), 15, lh=26)
    c.line(gx + gw, y, gx + gw, y + 2 * gh, T.M, 1.5); c.line(gx, y + gh, gx + 2 * gw, y + gh, T.M, 1.5)
    c.text(gx + 4, y + 2 * gh + 22, 横轴[0], 15, 700, INK3); c.text(gx + 2 * gw, y + 2 * gh + 22, '→ ' + 横轴[1], 15, 700, INK3, 'end')
    c.text(x + 4, y + 18, '↑', 15, 700, INK3)  # 纵轴两端竖排，一字一行
    for j, ch in enumerate(纵轴[1]): c.text(x + 4, y + 40 + j * 18, ch, 15, 700, INK3)
    for j, ch in enumerate(纵轴[0]): c.text(x + 4, y + 2 * gh - 18 * (len(纵轴[0]) - j) + 4, ch, 15, 700, INK3)
    return y + 2 * gh + 30


def 三圆相交(c, x, y, w, 圆, 中心, T, 结论=None):
    """圆：三个 (名字, 说明行)，顺序 左上、右上、下；中心：交集里的两个字；结论：底下一条强调色横条。
    左圆的字放在圆左边、右圆的放右边、下圆的放在圆下面，说明长了不会压到圆。"""
    third = '#6B7280'   # 第三个圆用中性灰：一张图只用主色和一个强调色
    vx, vy, r = x + w / 2, y + 30 + 62 + 24, 62
    cs = [(vx - 40, vy - 24, T.M), (vx + 40, vy - 24, T.A), (vx, vy + 44, third)]
    for cx, cy, col in cs:
        c.add(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="{col}" fill-opacity="0.14" stroke="{col}" stroke-width="1.5"/>')
    side = [(vx - 40 - r - 18, vy - 40, 'end'), (vx + 40 + r + 18, vy - 40, 'start'), (vx, vy + 44 + r + 30, 'middle')]
    bottom = vy + 44 + r
    for (tx, ty, an), (t, d) in zip(side, 圆):
        room = (tx - x) if an == 'end' else (x + w - tx) if an == 'start' else w
        c.text(tx, ty, t, 18, 700, INK, an, maxw=room)
        yy = ty + 24
        for ln in 折行(d, room, 15): c.text(tx, yy, ln, 15, 400, INK2, an, maxw=room); yy += 22
        bottom = max(bottom, yy - 14)
    c.text(vx, vy + 8, 中心, 15, 700, T.D, 'middle')
    yy = bottom + 18
    if 结论:
        c.rect(x, yy, w, 36, 8, T.AP); c.mid(x + 14, yy, 36, 结论, 15, fw=700, fill=T.AT); yy += 36
    return yy


def 中心辐射(c, x, y, w, 中心, 分支, T, 高亮=None, 中心宽=240):
    """中心：(名字, 说明行)；分支：[(名字, 说明行)]，四到八个，前一半放左边、后一半放右边，用曲线连到中心。
    适合「一个主题由哪几块组成」的全貌，比纵向一条条往下排更像一张地图。高亮：分支下标，主色边。"""
    n = len(分支); nl = (n + 1) // 2; gap = 72; bw = (w - 中心宽 - 2 * gap) / 2; g = 14
    hs = [measure(lambda cc, xx, yy, ww, it=it: _名说(cc, xx, yy, ww, it[0], it[1]), bw, 16) for it in 分支]
    left, right = list(range(nl)), list(range(nl, n))
    colh = lambda ids: sum(hs[i] for i in ids) + g * (len(ids) - 1)
    ch = measure(lambda cc, xx, yy, ww: _名说(cc, xx, yy, ww, 中心[0], 中心[1], 24, '#FFFFFF', '#CBD5E1'), 中心宽, 22)
    H = max(colh(left), colh(right), ch, 120)
    cx0 = x + bw + gap; cy = y + H / 2
    c.rect(cx0, cy - ch / 2, 中心宽, ch, 12, T.D)
    _名说(c, cx0 + 22, cy - ch / 2 + 22, 中心宽 - 44, 中心[0], 中心[1], 24, '#FFFFFF', '#CBD5E1')
    for ids, bx, ex, sx in ((left, x, x + bw, cx0), (right, x + w - bw, x + w - bw, cx0 + 中心宽)):
        by = y + (H - colh(ids)) / 2
        for i in ids:
            hot = (i) in _集(高亮); my = by + hs[i] / 2; mx = (sx + ex) / 2
            c.path(f'M{sx:.1f} {cy:.1f} C{mx:.1f} {cy:.1f} {mx:.1f} {my:.1f} {ex:.1f} {my:.1f}', T.M if hot else '#9CA3AF', 2 if hot else 1.5)
            c.rect(bx, by, bw, hs[i], 10, T.P if hot else '#FFFFFF', T.M if hot else GRB, 2 if hot else 1)
            _名说(c, bx + 16, by + 16, bw - 32, 分支[i][0], 分支[i][1], 18, T.TX if hot else INK)
            by += hs[i] + g
    return y + H


def _字段(c, x, y, w, ls):
    """纵向流程配解释右边默认的几行字（18 号，自动折行），返回底边。"""
    k = Col(c, x, y, w); k.ts(ls, 18, 400, INK2, lh=30); return k.y - 8


def _名说(c, x, y, w, 名, 说, fs=18, f1=INK, f2=INK2):
    """名字一行（粗）+ 说明几行，返回底边。"""
    k = Col(c, x, y, w)
    for t in _ls(名): k.t(t, fs, 700, f1, lh=round(fs * 1.5))
    k.ts(_ls(说), 15, 400, f2, lh=24)
    return k.y - 6


def 关系图(c, x, y, w, 中心, T, 上=(), 下=(), 上名=None, 下名=None):
    """谁找它、它找谁。中心=(名字, 说明行, 胶囊列表)，深色；上：找它的 [(名字, 说明行, 线上的字)]；下：它找的 [(名字, 说明行, 线上的字)]。
    箭头从上面的卡指向中心、从中心指向下面的卡，线上的字写调用方式（接口、命令、读写什么）。上名、下名：两排的小标题，不传就不画。"""
    def row(items, top):
        n = len(items); g = 20; bw = (w - g * (n - 1)) / n
        H = max(measure(lambda cc, xx, yy, ww, it=it: _名说(cc, xx, yy, ww, it[0], it[1]), bw, 16) for it in items)
        for i, (nm, d, _) in enumerate(items):
            bx = x + i * (bw + g); c.rect(bx, top, bw, H, 10, T.P, T.BD, 1); _名说(c, bx + 16, top + 16, bw - 32, nm, d, 18, T.TX)
        return H, [(x + i * (bw + g) + bw / 2, bw) for i in range(n)]
    gap = 76; yy = y
    if 上:
        if 上名: c.text(x, yy + 15, 上名, 15, 700, INK3); yy += 28
        H, xs = row(上, yy); a0 = yy + H; yy += H + gap
    name, d, pills = (list(中心) + [None, None])[:3]
    def draw(cc, xx, y0, ww):
        b = _名说(cc, xx, y0, ww, name, d, 24, '#FFFFFF', '#CBD5E1')
        if pills:
            b += 12; cx = xx
            for t in pills:
                pw_ = pw(t, 15, 500)
                if cx > xx and cx + pw_ > xx + ww: cx = xx; b += 36
                cc.pill(cx, b, t, 15, '#FFFFFF', T.D2, 28, 500); cx += pw_ + 8
            b += 28
        return b
    ch = boxed(c, draw, x, yy, w, 24, 'rect', T.D)
    if 上:
        for (mx, bw), (_, _, lab) in zip(xs, 上):
            c.arrow(mx, a0 + 2, mx, yy - 4, T.M, 1.5)
            if lab: c.text(mx + 10, (a0 + yy) / 2 + 5, lab, 15, 500, T.TX, maxw=bw / 2 - 10)
    yy += ch
    if 下:
        top = yy + gap; H, xs = row(下, top)
        for (mx, bw), (_, _, lab) in zip(xs, 下):
            c.arrow(mx, yy + 2, mx, top - 4, T.M, 1.5)
            if lab: c.text(mx + 10, (yy + top) / 2 + 5, lab, 15, 500, T.TX, maxw=bw / 2 - 10)
        yy = top + H
        if 下名: c.text(x, yy + 26, 下名, 15, 700, INK3); yy += 34
    return yy


# ---------------- 流程类 ----------------

def 纵向流程配解释(c, x, y, w, 步, T, 左宽=None, 编号=None):
    """步：[(名字, 右侧)]，右侧是几行字，或 draw(c, x, y, w) 函数（返回底边）画属于这一步的内容。
    自带卡片：左边编号节点和竖线，右边每步一张白卡，直接画在画布上。只给六步以上、每步要解释的流程用。
    左宽：默认按最长的步骤名算；编号：节点里的字，默认 1、2、3，可以传 ['0', '1', …, '附录'] 或 A–F。"""
    左宽 = 左宽 or min(max(250, max(max(tw标题(n, 24), tw飞书(n, 24, 700)) for n, _ in 步) + 80), w * 0.4)   # 飞书字宽更宽，按宽的算
    编号 = 编号 or [str(i + 1) for i in range(len(步))]
    rx = x + 左宽; rw = w - 左宽; ty = y + 4; cys = []
    for i, (name, right) in enumerate(步):
        draw = right if callable(right) else (lambda ls: lambda cc, xx, yy, ww: _字段(cc, xx, yy, ww, ls))(_ls(right))
        h = boxed(c, draw, rx, ty, rw, minh=68)   # 右侧空时卡也要高过编号圆
        cy = ty + 34; cys.append(cy)
        c.num(x + 26, cy, 编号[i], T.TX, r=20, fs=18)   # 序号圆用「字」档深色，白字才看得清
        c.text(x + 58, cy + 8, name, 24, 700, INK, maxw=左宽 - 58)
        c.line(min(x + 58 + tw标题(name, 24) + 12, rx - 20), cy, rx - 8, cy, T.BD, 1.5, 'stroke-dasharray="3 4"')
        ty += h + 16
    for a, b in zip(cys, cys[1:]): c.line(x + 26, a + 22, x + 26, b - 22, T.M, 2.5)
    return ty - 16


def 流程线(c, x, y, w, 步, T, 高亮=None, 序号=False):
    """步：[(名字, 说明行)]，五步以内横排，名字也可以是几行。默认浅色块，高亮那步深色。序号=True 时名字前加 1 2 3。"""
    n = len(步); g = 22; bw = (w - g * (n - 1)) / n
    def nm(i, s0):   # 名字的每一行；开序号时加在第一行前面，再折
        ls = _ls(s0)
        if 序号 and ls: ls[0] = f'{i + 1}  {ls[0]}'
        return 折行(ls, bw - 24, 15, 700)
    bh = max(len(nm(i, s[0])) for i, s in enumerate(步)) * 22 + 26; bottom = y + bh
    for i, (name, ls) in enumerate(步):
        bx = x + i * (bw + g); hot = (i) in _集(高亮)
        fg, _ = _块(c, bx, y, bw, bh, T, hot)
        names = nm(i, name)
        ty = y + (bh - 22 * len(names)) / 2 + 16
        for t in names: c.text(bx + 14, ty, t, 15, 700, fg, maxw=bw - 24); ty += 22
        if i < n - 1: c.arrow(bx + bw + 3, y + bh / 2, bx + bw + g - 3, y + bh / 2, T.M, 1.5)
        k = Col(c, bx + 4, y + bh + 12, bw - 8); k.ts(_ls(ls), 15, 400, INK if hot else INK2, lh=24)
        bottom = max(bottom, k.y)
    return bottom


def 胶囊链(c, x, y, w, 步, T, 高亮=(), h=32, 强调=()):
    """步：[名字]，一串短步骤或一串概念用箭头连起来，一行放不下自动换到下一行。
    比流程线紧凑，适合超过五步、每步只有几个字的流程。高亮：深色的下标；强调：强调色浅底的下标。换行时箭头留在上一行末尾。"""
    cx = x; ag = 30; 高亮, 强调 = _集(高亮), _集(强调)
    for i, t in enumerate(步):
        pw_ = pw(t, 15, 700 if (i in 高亮 or i in 强调) else 500)
        if i and cx + ag + pw_ > x + w:   # 换行：箭头留在上一行末尾，下一行从胶囊开始
            if cx + ag <= x + w + 4: c.arrow(cx + 4, y + h / 2, cx + ag - 4, y + h / 2, T.M, 1.5)
            y += h + 16; cx = x
        elif i:
            c.arrow(cx + 4, y + h / 2, cx + ag - 4, y + h / 2, T.M, 1.5); cx += ag
        hot = i in 高亮; acc = i in 强调   # 高亮深色；强调是强调色浅底，全图最重的在别处时用
        if acc: c.pill(cx, y, t, 15, T.AT, T.AP, h, 700, T.ABD)
        else: c.pill(cx, y, t, 15, '#FFFFFF' if hot else T.TX, T.D if hot else T.P, h, 700 if hot else 500, None if hot else T.BD)
        cx += pw_
    return y + h


def 带回环的流程(c, x, y, w, 步, 回环, T):
    """步：[(名字, 说明行)]；回环：[(从, 到, 条件)]，从第几步绕回第几步（下标），条件写在回环线上。主线实线，回环虚线走下方。"""
    n = len(步); g = 36; bw = (w - g * (n - 1)) / n
    bh = max(measure(lambda cc, xx, yy, ww, it=it: _名说(cc, xx, yy, ww, it[0], it[1], 18), bw, 14) for it in 步) - 2
    for i, (name, d) in enumerate(步):
        bx = x + i * (bw + g)
        c.rect(bx, y, bw, bh, 10, T.P, T.BD, 1)
        _名说(c, bx + 14, y + 12, bw - 28, name, d, 18, T.TX)
        if i < n - 1: c.arrow(bx + bw + 4, y + bh / 2, bx + bw + g - 4, y + bh / 2, T.M, 1.5)
    ly = y + bh
    for k, (a, b, cond) in enumerate(回环):
        ax = x + a * (bw + g) + bw * 0.5 - k * 24; bx_ = x + b * (bw + g) + bw * 0.5 - k * 24; low = ly + 34 + k * 40
        c.path(f'M{ax:.1f} {ly + 2:.1f} L{ax:.1f} {low:.1f} L{bx_:.1f} {low:.1f} L{bx_:.1f} {ly + 6:.1f}', T.A, 1.5, 'none',
               'stroke-dasharray="5 4" marker-end="url(#ar)"')
        c.text((ax + bx_) / 2, low - 8, cond, 15, 700, T.AT, 'middle')
    return ly + 34 + (len(回环) - 1) * 40 + 8


def 环形循环(c, x, y, w, 步, T, 中心=None, 高亮=None, R=150):
    """步：[(名字, 说明行)]，三到六步首尾相接成一个圈，比如「写 → 测 → 改 → 再写」。中心：圈中间一两行字（循环的名字或目的）。
    第一步在正上方，顺时针走。说明写在节点外侧。"""
    R = max(80, min(R, (w - 300) / 2))   # 窄栏里自动缩圈，留出两侧说明的位置；再窄也不小于 80
    if w < 460: c.over.append(f'环形循环：栏宽 {w:.0f} 太窄（至少 460），两侧说明会出栏，放整行')
    n = len(步); ox = x + w / 2; nh = 40
    pad_top = 30 + 22 * len(折行(步[0][1], w, 15))
    oy = y + pad_top + nh / 2 + R
    pts = []
    for i in range(n):
        a = -math.pi / 2 + 2 * math.pi * i / n
        pts.append((a, ox + R * math.cos(a), oy + R * math.sin(a), max(pw(_ls(步[i][0])[0], 15) + 8, 110)))
    c.add(f'<circle cx="{ox:.1f}" cy="{oy:.1f}" r="{R}" fill="none" stroke="{T.P}" stroke-width="10"/>')
    def ext(a, nw): return (abs(nw / 2 * math.sin(a)) + abs(nh / 2 * math.cos(a)) + 10) / R
    for i in range(n):
        a1, _, _, w1 = pts[i]; a2, _, _, w2 = pts[(i + 1) % n]
        if a2 <= a1: a2 += 2 * math.pi
        s, e = a1 + ext(a1, w1), a2 - ext(a2, w2)
        p1 = (ox + R * math.cos(s), oy + R * math.sin(s)); p2 = (ox + R * math.cos(e), oy + R * math.sin(e))
        c.path(f'M{p1[0]:.1f} {p1[1]:.1f} A{R} {R} 0 0 1 {p2[0]:.1f} {p2[1]:.1f}', T.M, 2, 'none', 'marker-end="url(#ar)"')
    bottom = oy + R + nh / 2
    for i, ((a, px, py, nw), (name, d)) in enumerate(zip(pts, 步)):
        hot = (i) in _集(高亮)
        fg, _ = _块(c, px - nw / 2, py - nh / 2, nw, nh, T, hot)
        c.mid(px, py - nh / 2, nh, _ls(name)[0], 15, fw=700, fill=fg, anchor='middle')
        ca, sa = math.cos(a), math.sin(a)
        if abs(ca) > 0.35:     # 左右两侧：说明放在节点外侧，宽度到栏边为止
            an = 'start' if ca > 0 else 'end'; tx = px + (nw / 2 + 14) * (1 if ca > 0 else -1)
            room = (x + w - tx) if ca > 0 else (tx - x); ds = 折行(d, room, 15); ty = py - 11 * (len(ds) - 1) + 5
        else:                  # 上下：说明放在节点上方或下方
            an = 'middle'; tx = px; room = w; ds = 折行(d, room, 15)
            ty = py - nh / 2 - 12 - 22 * (len(ds) - 1) if sa < 0 else py + nh / 2 + 22
        for t in ds:
            c.text(tx, ty, t, 15, 400, INK2, an, maxw=room); ty += 22
        bottom = max(bottom, ty - 16)
    if 中心:
        ls = _ls(中心); ty = oy - 13 * (len(ls) - 1) + 6
        for t in ls: c.text(ox, ty, t, 18, 700, T.TX, 'middle', maxw=2 * R - 60); ty += 26
    return bottom


def 条件链(c, x, y, w, 框, 条件, T, 强调=()):
    """框：[名字...]，条件：框之间的 len(框)-1 个条件，写在箭头上方。强调：要用强调色的框下标。一行放下，放不下就缩短文字。"""
    cx = x; bh = 36; y += 22
    for i, t in enumerate(框):
        bw = pw(t, 15) + 20; hot = i in 强调
        c.rect(cx, y, bw, bh, 8, T.AP if hot else T.P, T.A if hot else T.BD, 1)
        c.mid(cx + bw / 2, y, bh, t, 15, fw=700, fill=T.AT if hot else T.TX, anchor='middle')
        cx += bw
        if i < len(条件):
            seg = max(tw(条件[i], 15) + 24, 56)
            c.text(cx + seg / 2, y - 6, 条件[i], 15, 400, INK3, 'middle')
            c.arrow(cx + 4, y + bh / 2, cx + seg - 6, y + bh / 2, T.A, 1.5)
            cx += seg
    if cx > x + w: c.over.append(f'条件链超宽 {cx - x:.0f} > {w:.0f}')
    return y + bh


def 分叉路线(c, x, y, w, 起点, 路线, T, 起点宽=170):
    """同一个起点分出两三条路，各走到哪里。起点=(名字, 说明行)；
    路线：[(线上的字, 途经=[(名字, 说明行)], 终点=(名字, 说明行), 好, 注)]，好=False 的路用强调色虚线（走错的路），好=True 主色实线、途经深色（换成的路），
    好=None 主色实线、途经浅色（两条都正常、按条件分流时用）；注：线下面一行小字，可以 None。
    适合「问题出在哪条路、换成哪条路」「两种做法各自经过什么」。"""
    nh = lambda it, bw: measure(lambda cc, xx, yy, ww: _名说(cc, xx, yy, ww, it[0], it[1], 18), bw, 14)
    bend = x + 起点宽 + 28
    labw = max(max(tw飞书(r[0], 15, 700), tw飞书((r[4] if len(r) > 4 else None) or '', 15)) for r in 路线) + 36
    nx0 = bend + max(labw, 120)
    lanes = []
    for lab, via, end, good, *note in 路线:
        note = note[0] if note else None
        k = len(via) + 1; bw = (x + w - nx0 - 44 * (k - 1)) / k   # 先算出这条路每张卡多宽，再按这个宽度量高
        h = max([nh(v, bw) for v in via] + [nh(end, bw)])
        lanes.append((lab, via, end, good, note, h, h + 34 + (24 if note else 0) + 20, bw))
    H = sum(l[6] for l in lanes)
    sh = measure(lambda cc, xx, yy, ww: _名说(cc, xx, yy, ww, 起点[0], 起点[1], 18), 起点宽, 16)
    sy = y + H / 2 - sh / 2
    c.rect(x, sy, 起点宽, sh, 10, '#FFFFFF', '#9CA3AF', 1.5); _名说(c, x + 16, sy + 16, 起点宽 - 32, 起点[0], 起点[1], 18)
    c.line(x + 起点宽, y + H / 2, bend, y + H / 2, '#9CA3AF', 2)   # 几条路共用的主干用中性色
    ly = y
    for lab, via, end, good, note, h, lh, bw in lanes:
        col = T.A if good is False else T.M; dash = 'stroke-dasharray="7 5" ' if good is False else ''
        top = ly + 34; mid = top + h / 2
        c.text(bend + 14, mid - 10, lab, 15, 700, T.AT if good is False else T.M)
        if note: c.text(bend + 14, mid + 26, note, 15, 400, INK2, maxw=nx0 - bend - 20)
        c.path(f'M{bend:.1f} {y + H / 2:.1f} L{bend:.1f} {mid:.1f} L{nx0 - 4:.1f} {mid:.1f}', col, 2, 'none',
               dash + 'marker-end="url(#ar)"')
        k = len(via) + 1; g = 44
        for j, it in enumerate(list(via) + [end]):
            bx = nx0 + j * (bw + g); last = j == k - 1
            if last: c.rect(bx, top, bw, h, 10, '#FFFFFF', '#9CA3AF', 1.5); f1 = INK
            elif good: c.rect(bx, top, bw, h, 10, T.D); f1 = '#FFFFFF'
            elif good is None: c.rect(bx, top, bw, h, 10, T.P, T.BD, 1); f1 = T.TX
            else: c.rect(bx, top, bw, h, 10, T.AP, T.A, 1.5); f1 = T.AT
            oh = nh(it, bw); _名说(c, bx + 14, top + 14 + (h - oh) / 2, bw - 28, it[0], it[1], 18, f1, '#CBD5E1' if f1 == '#FFFFFF' else INK2)
            if not last: c.path(f'M{bx + bw + 3:.1f} {mid:.1f} L{bx + bw + g - 3:.1f} {mid:.1f}', col, 2, 'none', dash + 'marker-end="url(#ar)"')
        ly += lh
    return y + H - 20


def 泳道(c, x, y, w, 道, 步, T, 高亮=None, 道宽=None):
    """道：[角色名]，两到四条（比如 用户、Claude、Gemini）；步：[(道下标, 名字, 说明行)]，按先后排，每步占一列，箭头依次连起来。
    适合几方来回交接的流程，一眼看出每步是谁做的。高亮：步下标，深色。"""
    道宽 = 道宽 or min(max(110, max(tw飞书(d, 15, 700) for d in 道) + 24), w * 0.22)
    n = len(步); colw = (w - 道宽) / n
    lh = [max([56] + [measure(lambda cc, xx, yy, ww, st=st: _名说(cc, xx, yy, ww, st[1], st[2], 15), colw - 20, 12) for st in 步 if st[0] == k]) + 20 for k in range(len(道))]
    lys = [y + sum(lh[:k]) for k in range(len(道))]
    for k, name in enumerate(道):
        c.rect(x, lys[k], w, lh[k], 0, GR if k % 2 == 0 else '#FFFFFF')
        c.text(x + 14, lys[k] + lh[k] / 2 + 5, name, 15, 700, INK3, maxw=道宽 - 14)
        if k: c.line(x, lys[k], x + w, lys[k], GRB, 1)
    boxes = []
    for i, (k, name, d) in enumerate(步):
        bx = x + 道宽 + i * colw + 10; bw = colw - 20; by = lys[k] + 12; bh = lh[k] - 24
        fg, f2 = _块(c, bx, by, bw, bh, T, (i) in _集(高亮))
        _名说(c, bx + 12, by + 10, bw - 24, name, d, 15, fg, f2)
        boxes.append((bx, by, bw, bh))
    for (ax, ay, aw, ah), (bx, by, bw, bh) in zip(boxes, boxes[1:]):
        y1 = ay + ah / 2; y2 = by + bh / 2; x1 = ax + aw; x2 = bx
        if abs(y1 - y2) < 1: c.arrow(x1 + 2, y1, x2 - 3, y2, T.M, 1.5)
        else:
            xm = (x1 + x2) / 2
            c.path(f'M{x1 + 2:.1f} {y1:.1f} L{xm:.1f} {y1:.1f} L{xm:.1f} {y2:.1f} L{x2 - 3:.1f} {y2:.1f}', T.M, 1.5, 'none', 'marker-end="url(#ar)"')
    return y + sum(lh)


def 时间线(c, x, y, w, 节点, T, 当前=None):
    """节点：[(日期, 名字, 说明行)]，横排，六个以内。当前：节点下标，实心大点。"""
    n = len(节点); sp = w / n; ly = y + 40
    c.line(x, ly, x + w, ly, T.BD, 3)
    bottom = ly
    for i, (d, name, ls) in enumerate(节点):
        d = str(d); cx = x + sp * i + sp / 2; cur = i == 当前
        c.text(cx, y + 18, d, 15, 700, T.TX if cur else INK3, 'middle')
        if cur: c.dot(cx, ly, 10, T.M)
        else: c.add(f'<circle cx="{cx:.1f}" cy="{ly}" r="7" fill="#FFFFFF" stroke="{T.M}" stroke-width="2"/>')
        yy = ly + 40
        for t in 折行(name, sp - 8, 18, 700): c.text(cx, yy, t, 18, 700, INK, 'middle'); yy += 26
        yy += 0
        for t in 折行(ls, sp - 8, 15):
            c.text(cx, yy, t, 15, 400, INK2, 'middle'); yy += 24
        bottom = max(bottom, yy - 10)
    return bottom


def 刻度尺(c, x, y, w, 刻度, T, 总=None, 区段=(), 高亮=()):
    """刻度：[(位置, 时间文字, 名字)]，位置是数（秒、分钟、页码），按比例落在尺上；总：尺的总长，默认最大位置。
    区段：[(起, 止, 名字)]，画在尺上方的色带（比如课程的几大段）。标签多时自动错开成几层，不会叠在一起。高亮：刻度下标。
    适合时间码、页码多的材料：课程、播客、长视频。"""
    tot = 总 or max(p for p, *_ in 刻度) or 1; X = lambda p: x + w * p / tot; 高亮 = _集(高亮)
    ry = y
    if 区段:
        above = any(tw(n, 15, 700) + 20 >= X(b) - X(a) for a, b, n in 区段); by = y + (26 if above else 0)
        for i, (a, b, name) in enumerate(区段):
            bx = X(a); bw = X(b) - bx
            c.rect(bx + 1, by, bw - 2, 30, 15, T.P, T.BD, 1)   # 区段都用同一种浅色，交替配色会被读成强调
            if tw(name, 15, 700) + 20 < bw: c.mid(bx + bw / 2, by, 30, name, 15, fw=700, fill=T.TX, anchor='middle')
            else: c.text(min(bx + 2, x + w - tw(name, 15, 700)), y + 16, name, 15, 700, T.TX)
        ry = by + 42
    c.line(x, ry, x + w, ry, T.BD, 3)
    ends = []; levels = 0; place = []
    for i, (p, tt, name) in enumerate(刻度):   # 标签左端对准自己的刻度，放不下就往下一层，不往左挪（往左挪会被读成上一根刻度的）
        px = X(p); lw = max(tw飞书(tt, 15, 700), tw飞书(name, 15)) + 12
        lx = min(px - 2, x + w - lw)
        lv = next((k for k, e in enumerate(ends) if e + 8 <= lx), None)
        if lv is None: lv = len(ends); ends.append(0)
        ends[lv] = lx + lw; levels = max(levels, lv + 1); place.append((i, px, lx, lw, lv))
    for i, px, lx, lw, lv in place:            # 先画引线和刻度点，再画带白底的标签，引线就不会穿过字
        hot = i in 高亮; ty = ry + 18 + lv * 50
        c.line(px, ry - 6, px, ty + 2, T.M if hot else LINE, 1.5 if hot else 1)
        c.dot(px, ry, 6 if hot else 4, T.M if hot else T.BD)
    for i, px, lx, lw, lv in place:
        hot = i in 高亮; ty = ry + 18 + lv * 50; _, tt, name = 刻度[i]
        c.rect(lx, ty, lw, 44, 4, '#FFFFFF')
        c.text(lx + 4, ty + 16, tt, 15, 700, T.TX if hot else INK3)
        c.text(lx + 4, ty + 36, name, 15, 500 if hot else 400, INK if hot else INK2)
    return ry + 18 + levels * 50 - 6


# ---------------- 对比类 ----------------

def 左右对照(c, x, y, w, 左名, 右名, 行, T, 高亮行=None, 维度宽=None, 平级=True):
    """行：[(维度, 左, 右)]，左右可以是几行字；没有维度就写 None。高亮行：差别最大的那一行，用强调色底。
    平级=True（默认）两边一样重，比两样平级的东西；平级=False 左灰右黑，讲「之前 → 之后」。"""
    dim = 维度宽 if 维度宽 is not None else (min(max((tw飞书(r[0], 18, 700) for r in 行 if r[0]), default=0) + 24, w * 0.3) if any(r[0] for r in 行) else 0)
    cw = (w - dim - 16) / 2; lx = x + dim; rx = lx + cw + 16
    if 平级: c.pill(lx, y, 左名, 15, T.TX, T.P, 28); c.pill(rx, y, 右名, 15, T.TX, T.P, 28)
    else: c.pill(lx, y, 左名, 15, INK2, GR, 28); c.pill(rx, y, 右名, 15, T.TX, T.P, 28)
    y += 42
    for i, (d, a, b) in enumerate(行):
        h = 30 * max(len(折行(a, cw, 18)), len(折行(b, cw, 18, 400 if 平级 else 500))) + 14
        if i == 高亮行: c.rect(x - 8, y - 4, w + 16, h + 8, 8, T.AP)
        elif i: c.line(x, y - 4, x + w, y - 4, SEP, 1)
        if d: c.text(x, y + 26, d, 18, 700, T.AT if i == 高亮行 else INK, maxw=dim - 8)
        Col(c, lx, y + 6, cw).ts(_ls(a), 18, 400, INK if 平级 else INK3, lh=30)
        Col(c, rx, y + 6, cw).ts(_ls(b), 18, 400 if 平级 else 500, INK, lh=30)
        y += h + 8
    return y - 8


def 前后对比条(c, x, y, w, 行, T, 前名='之前', 后名='之后', 合计=None, 合计深=False):
    """行：[(名字, 前值, 前文字, 后值, 后文字, 变化)]；值是数字时按同一比例画条，值是 None 时画虚线框（没法量化的，比如「无限增长」）。
    合计：(名字, 前文字, 后文字, 变化)，画成最底下一条总计，默认主色浅底；合计深=True 深色底（它就是全图最重那块时用）。"""
    lab = max(200, max(tw飞书(r[0], 18, 700) for r in 行) + 16); bw = w - lab - 160; hb = bw / 2 - 10
    mx = max([r[1] or 0 for r in 行] + [r[3] or 0 for r in 行]) or 1; sc = hb / mx
    c.text(x + lab, y + 16, 前名, 15, 700, T.AT); c.text(x + lab + hb + 20, y + 16, 后名, 15, 700, T.TX); y += 32
    for t, b, bt, a, at, sv in 行:
        c.text(x, y + 22, t, 18, 700, INK, maxw=lab - 8)
        if b:
            c.rect(x + lab, y + 6, b * sc, 24, 5, T.ABD)   # 浅色条配深色字：彩色实底上放白字对比不够
            if b * sc + 8 + tw飞书(bt, 15, 700) <= hb: c.text(x + lab + b * sc + 8, y + 23, bt, 15, 700, T.AT)
            else: c.text(x + lab + 10, y + 23, bt, 15, 700, T.AT)   # 条后面放不下就写在条里
        elif b is None: c.rect(x + lab, y + 6, hb * 0.9, 24, 5, '#FFFFFF', T.A, 1.5, 'stroke-dasharray="5 4"'); c.text(x + lab + 10, y + 23, bt, 15, 700, T.AT)
        else: c.text(x + lab, y + 23, bt, 15, 700, T.AT)
        ax = x + lab + hb + 20
        if a:
            c.rect(ax, y + 6, a * sc, 24, 5, T.BD)
            if a * sc + 8 + tw飞书(at, 15, 700) <= hb: c.text(ax + a * sc + 8, y + 23, at, 15, 700, T.TX)
            else: c.text(ax + 10, y + 23, at, 15, 700, T.TX)
        elif a is None: c.rect(ax, y + 6, hb * 0.9, 24, 5, '#FFFFFF', T.M, 1.5, 'stroke-dasharray="5 4"'); c.text(ax + 10, y + 23, at, 15, 700, T.TX)   # 没法量化：虚线框
        else: c.text(ax, y + 23, at, 15, 700, T.TX)   # 0：不画条，只写字
        if sv: c.pill(x + w - 120, y + 4, sv, 15, T.TX, T.P, 28)
        y += 46
    if 合计:
        n, bt, at, sv = 合计
        c.line(x, y, x + w, y, SEP, 1); y += 16
        if 合计深: c.rect(x - 4, y, w + 8, 76, 10, T.D); f1, fb, fa = '#FFFFFF', T.ABD, '#FFFFFF'
        else: c.rect(x - 4, y, w + 8, 76, 10, T.P, T.BD, 1); f1, fb, fa = INK, T.AT, T.TX
        c.text(x + 16, y + 46, n, 18, 700, f1, maxw=lab - 16)
        c.text(x + lab, y + 50, bt, 36, 700, fb); c.text(x + lab + hb + 20, y + 50, at, 36, 700, fa)
        if sv: c.pill(x + w - 140, y + 22, sv, 18, T.TX, '#FFFFFF' if not 合计深 else T.BD, 34)
        y += 76
    return y


def 分组条形(c, x, y, w, 系列, 行, T, 最大=None, 名宽=None, 起=0):
    """系列：[名字]，两到四个（比如几个模型）；行：[(维度名, [值...], [值文字...])]，值文字可以省掉（直接写数）。
    每个维度一组横条，同一系列同一个颜色，长短按同一比例。适合「几样东西在几个指标上的数」。
    起：条从多少开始画（数都挤在 77–96 这种时传 70），图例后面会注明「条从 70 起」。"""
    if len(系列) > 4: raise ValueError('分组条形最多 4 个系列；更多的改用对照表')
    cols = [T.M, T.A, T.BD, '#9CA3AF'][:len(系列)]   # 不用深色档：深色留给全图最重的那块
    lx = x
    for nm, col in zip(系列, cols):
        c.rect(lx, y + 2, 14, 14, 3, col); c.text(lx + 22, y + 15, nm, 15, 500, INK2); lx += 22 + tw(nm, 15) + 28
    if 起: c.text(lx, y + 15, f'条从 {起} 起', 15, 400, INK3)
    y += 34
    nw = 名宽 or min(max(tw飞书(r[0], 18, 700) for r in 行) + 20, w * 0.3)
    mx = (最大 or max(v for r in 行 for v in r[1])) - 起 or 1; bw = w - nw - 90
    for name, vals, *txt in 行:
        txt = txt[0] if txt else [str(v) for v in vals]
        gh = len(vals) * 22 - 4
        c.text(x, y + gh / 2 + 6, name, 18, 700, INK, maxw=nw - 8)
        for j, (v, t) in enumerate(zip(vals, txt)):
            by = y + j * 22; ww = max(bw * (v - 起) / mx, 2)
            c.rect(x + nw, by, ww, 18, 4, cols[j]); c.text(x + nw + ww + 8, by + 14, t, 15, 700 if j == 0 else 400, INK2)
        y += gh + 20
    return y - 20


def 对照表(c, x, y, w, 表头, 行, T, 列宽=None, 高亮行=None, 深=False):
    """表头：[列名...]，第一列是行名；行：[[行名, 格, 格...]]，格和行名都可以是几行字。列宽：各列占比，默认第一列窄、其余平分。
    高亮行：行下标，主色浅底。深=True：自带深色底、白字，整张表就是全图最重的那块时用（直接画在画布上）。"""
    if 深 is True:
        sub = Svg(); b = 对照表(sub, x + 28, y + 24, w - 56, 表头, 行, T, 列宽, 高亮行, '内'); h = b - y + 24
        c.rect(x, y, w, h, 14, T.D); c.p += sub.p; c.over += sub.over
        return y + h
    dk = 深 == '内'; H1, R0, CE, LN, SP = (('#94A3B8', '#FFFFFF', '#E2E8F0', '#475569', '#334155') if dk else (INK3, INK, INK2, LINE, SEP))
    n = len(表头); fr = 列宽 or [0.6] + [1] * (n - 1); tot = sum(fr); ws = [w * f / tot for f in fr]
    xs = [x + sum(ws[:i]) for i in range(n)]
    for i, h in enumerate(表头): c.text(xs[i] + (0 if i == 0 else 8), y + 18, h, 15, 700, H1)
    y += 32; c.line(x, y, x + w, y, LN, 1); y += 12
    for j, r in enumerate(行):
        hh = 26 * max([len(折行(r[0], ws[0] - 8, 18, 700))] + [len(折行(v, ws[i] - 16, 15)) for i, v in enumerate(r[1:], 1)])
        if j == 高亮行: c.rect(x - 8, y - 8, w + 16, hh + 16, 8, '#FFFFFF' if dk else T.P, extra='fill-opacity="0.14"' if dk else '')
        Col(c, xs[0], y + 1, ws[0] - 8).ts(_ls(r[0]), 18, 700, T.TX if j == 高亮行 else R0, lh=26)
        for i, v in enumerate(r[1:], 1):
            Col(c, xs[i] + 8, y + 2, ws[i] - 16).ts(_ls(v), 15, 400, CE, lh=26)
        y += hh + 12; c.line(x, y, x + w, y, SP, 1); y += 12
    return y - 12


def 能力矩阵(c, x, y, w, 列名, 行, T, 名宽=None):
    """列名：[列...]；行：[(行名, [格...])]，格写 True（主色勾）、False（灰叉）、None（—），或者一小段字。
    适合「几个工具、几种方案各支持什么」，一眼看出谁全、谁缺。"""
    nw = 名宽 or min(max(tw飞书(r[0], 18, 700) for r in 行) + 20, w * 0.3); cw = (w - nw) / len(列名)
    for i, h in enumerate(列名): c.text(x + nw + cw * i + cw / 2, y + 18, h, 15, 700, INK3, 'middle', maxw=cw - 8)
    y += 32; c.line(x, y, x + w, y, LINE, 1)
    for name, cells in 行:
        c.text(x, y + 30, name, 18, 700, INK, maxw=nw - 8)
        for i, v in enumerate(cells):
            cx = x + nw + cw * i + cw / 2; cy = y + 24
            if v is True:
                c.dot(cx, cy, 11, T.M); c.path(f'M{cx - 5:.1f} {cy:.1f} L{cx - 1:.1f} {cy + 4:.1f} L{cx + 5:.1f} {cy - 4:.1f}', '#FFFFFF', 2)
            elif v is False:
                c.dot(cx, cy, 11, GRB); c.line(cx - 4, cy - 4, cx + 4, cy + 4, INK3, 2); c.line(cx + 4, cy - 4, cx - 4, cy + 4, INK3, 2)
            elif v is None: c.text(cx, cy + 5, '—', 15, 400, INK3, 'middle')
            else: c.text(cx, cy + 5, v, 15, 500, INK2, 'middle', maxw=cw - 8)
        y += 48; c.line(x, y, x + w, y, SEP, 1)
    return y


def 取舍卡(c, x, y, w, 卡, T, 列=2, 标签=('选了', '放弃')):
    """卡：[(主题, 选了, 放弃, 为什么行)]。选了用主色，放弃的用弱化色。标签：两个胶囊里的字，按原文的说法改（比如「留下」「去掉」）。"""
    g = 16; cw = (w - g * (列 - 1)) / 列
    off = max(pw(标签[0], 15), pw(标签[1], 15)) + 12
    def one(cc, xx, yy, ww, it):
        t, a, b, why = it; k = Col(cc, xx, yy, ww); k.t(t, 18, 700, INK, lh=36)
        cc.pill(xx, k.y, 标签[0], 15, '#FFFFFF', T.TX, 28); cc.text(xx + off, k.y + 20, a, 18, 700, T.TX, maxw=ww - off); k.y += 38
        cc.pill(xx, k.y, 标签[1], 15, INK3, '#FFFFFF', 28); cc.text(xx + off, k.y + 20, b, 15, 400, INK3, maxw=ww - off); k.y += 40
        k.ts(_ls(why), 15, 400, INK2, lh=24); return k.y - 4
    for r0 in range(0, len(卡), 列):
        H = max(measure(lambda cc, xx, yy, ww, it=it: one(cc, xx, yy, ww, it), cw, 20) for it in 卡[r0:r0 + 列])
        for j, it in enumerate(卡[r0:r0 + 列]):
            bx = x + j * (cw + g); c.rect(bx, y, cw, H, 10, GR, GRB, 1)
            sub = Svg(); one(sub, bx + 20, y + 20, cw - 40, it); c.p += sub.p; c.over += sub.over
        y += H + g
    return y - g


def 坑和改法(c, x, y, w, 行, T, 左名=None, 右名=None):
    """行：[(坑, 改法)]，各自可以是几行字。左边强调色浅底，右边主色浅底，中间一个箭头。
    左名、右名：两栏的栏头，用原文的说法（比如「踩过的坑」「后来的改法」），不传就不画。"""
    cw = (w - 56) / 2
    if 左名 or 右名:
        if 左名: c.text(x, y + 16, 左名, 15, 700, T.AT)
        if 右名: c.text(x + cw + 56, y + 16, 右名, 15, 700, T.TX)
        y += 30
    for a, b in 行:
        h = 26 * max(len(折行(a, cw - 32, 15, 500)), len(折行(b, cw - 32, 15, 500))) + 24
        c.rect(x, y, cw, h, 8, T.AP); Col(c, x + 16, y + 12, cw - 32).ts(_ls(a), 15, 500, T.AT, lh=26)
        c.arrow(x + cw + 10, y + h / 2, x + cw + 46, y + h / 2, INK3, 1.5)
        c.rect(x + cw + 56, y, cw, h, 8, T.P); Col(c, x + cw + 72, y + 12, cw - 32).ts(_ls(b), 15, 500, T.TX, lh=26)
        y += h + 10
    return y - 10


def 勾叉清单(c, x, y, w, 行, T):
    """行：[(留下, 名字, 理由行)]，留下=True 画主色勾，False 画灰叉（名字也变灰）。比如候选里排除了哪些、为什么。
    理由放在名字右边，放不下就换到下一行。"""
    for i, (ok, name, why) in enumerate(行):
        if i: c.line(x, y, x + w, y, SEP, 1)
        cy = y + 24
        if ok:
            c.dot(x + 11, cy, 11, T.M); c.path(f'M{x + 6:.1f} {cy:.1f} L{x + 10:.1f} {cy + 4:.1f} L{x + 16:.1f} {cy - 4:.1f}', '#FFFFFF', 2)
        else:
            c.dot(x + 11, cy, 11, GRB); c.line(x + 7, cy - 4, x + 15, cy + 4, INK3, 2); c.line(x + 15, cy - 4, x + 7, cy + 4, INK3, 2)
        c.text(x + 34, cy + 6, name, 18, 700, INK if ok else INK3, maxw=w - 34)
        ws = 折行(why, w - 34, 15); rx = x + 34 + tw飞书(name, 18, 700) + 16
        if ws and len(ws) == 1 and rx + tw飞书(ws[0], 15) < x + w:
            c.text(rx, cy + 5, ws[0], 15, 400, INK2 if ok else INK3, maxw=x + w - rx); y += 48
        else:
            yy = cy + 30
            for t in ws: c.text(x + 34, yy, t, 15, 400, INK2 if ok else INK3, maxw=w - 34); yy += 24
            y = yy - 4
    return y


# ---------------- 数字和清单类 ----------------

def 数字卡(c, x, y, w, 卡, T, 强=None, 列=None, 强调=None):
    """卡：[(数字, 名字, 说明行)]，一排几张（列默认等于张数）。强：深色底（它就是全图最重的那块时才用）；
    强调：强调色浅底、强调色数字，全图最重的已经是别的块时用它点出这张。超过四张就该改成表。栏窄时整排大数字一起退到 24。"""
    n = 列 or len(卡); g = 12; cw = (w - g * (n - 1)) / n
    nd = max(len(折行(k[2], (w - 12 * ((列 or len(卡)) - 1)) / (列 or len(卡)) - 18, 15)) for k in 卡); ch = 100 + (4 + 22 * nd if nd else 0)
    for i, (num, name, d) in enumerate(卡):
        num = str(num); bx = x + (i % n) * (cw + g); by = y + (i // n) * (ch + g); hot = i == 强
        c.rect(bx, by, cw, ch, 10, T.D if hot else T.P)
        nf = 36 if all(tw飞书(str(k[0]), 36, 700) <= cw - 18 for k in 卡) else 24   # 整排统一：有一张放不下就都退到 24
        if i in _集(强调): c.rect(bx, by, cw, ch, 10, T.AP, T.ABD, 1)
        c.text(bx + 18, by + 48, num, nf, 700, T.ABD if hot else (T.AT if i in _集(强调) else T.M), maxw=cw - 18)
        c.text(bx + 18, by + 78, name, 15, 700, '#FFFFFF' if hot else INK, maxw=cw - 18)
        yy = by + 104
        for t in 折行(d, cw - 18, 15): c.text(bx + 18, yy, t, 15, 400, '#CBD5E1' if hot else INK2, maxw=cw - 18); yy += 22
    rows = (len(卡) + n - 1) // n
    return y + rows * ch + (rows - 1) * g


def 编号清单(c, x, y, w, 项, T, 序号=None):
    """项：每项一句话，或 (标题, 说明行)。适合「动笔前回答五件事」这种要逐条照做的。序号：默认 1、2、3，原文叫 A–F 就传 list('ABCDEF')。"""
    k = Col(c, x, y, w); 点 = 序号 is False; 序号 = 序号 or [str(i + 1) for i in range(len(项))]
    for i, it in enumerate(项):
        t, d = (it, None) if isinstance(it, str) else it
        if 点: c.dot(x + 6, k.y + 12, 4, T.M)   # 序号=False：没有先后的清单（函数、文件名一行，说明在下），画圆点
        else: c.num(x + 12, k.y + 11, 序号[i], T.TX, r=12, fs=15)
        k.t(t, 18, 700 if d else 400, INK if d else INK2, dx=32, lh=30 if d else 34)
        ds = _ls(d)
        for j, t2 in enumerate(ds): k.t(t2, 15, 400, INK2, dx=32, lh=30 if j == len(ds) - 1 else 24)
    return k.y - 8


def 索引清单(c, x, y, w, 行, T, 名宽=None):
    """行：[(名字, 看什么行, 弱)]，弱=True 的（过期、待归档）用弱化色。名宽默认按最长的名字。"""
    nw = 名宽 or min(max(tw飞书(r[0], 18, 700) for r in 行) + 24, w * 0.4)
    for i, (n, d, *weak) in enumerate(行):
        wk = bool(weak and weak[0]); ds = 折行(d, w - nw, 15)
        if i: c.line(x, y, x + w, y, SEP, 1)
        c.text(x, y + 30, n, 18, 700, INK3 if wk else T.TX, maxw=nw - 8)
        for j, t in enumerate(ds): c.text(x + nw, y + 30 + 24 * j, t, 15, 400, INK3 if wk else INK2, maxw=w - nw)
        y += 46 + 24 * (max(1, len(ds)) - 1)
    return y


def 分组行(c, x, y, w, 行, T, 名宽=None):
    """行：[(维度名, [胶囊...], 高亮)]，左边维度名，右边一串胶囊（放不下换行）；高亮：要深色的胶囊下标集合，可省。
    适合「每个维度有哪些取值」「每类下面有哪些工具」。"""
    nw = 名宽 or min(max(tw飞书(r[0], 18, 700) for r in 行) + 20, w * 0.3)
    for i, (name, items, *hot) in enumerate(行):
        hot = set(hot[0]) if hot else set()
        if i: c.line(x, y, x + w, y, SEP, 1); y += 1
        c.text(x, y + 32, name, 18, 700, INK, maxw=nw - 8)
        cx = x + nw; cy = y + 12
        for j, t in enumerate(items):
            pw_ = pw(t, 15, 500)
            if cx > x + nw and cx + pw_ > x + w: cx = x + nw; cy += 36
            h = j in hot
            c.pill(cx, cy, t, 15, '#FFFFFF' if h else T.TX, T.D if h else T.P, 28, 500); cx += pw_ + 8
        y = cy + 28 + 12
    return y


def 卡片网格(c, x, y, w, 卡, T, 列=3, 高亮=None):
    """卡：[(标题, 说明行, 属性, 角标)]，属性是 [(键, 值)]（比如「词表：可控」），角标是右上角一个小胶囊；属性、角标可省。
    几样平级的东西（候选、方案、类别、模型）排成网格，每行等高。高亮：选中的那张，主色边、主色浅底。"""
    g = 16; cw = (w - g * (列 - 1)) / 列
    def one(cc, xx, yy, ww, it, hot=False):
        t, d, attrs, tag = (list(it) + [None, None, None])[:4]
        if tag:
            tp = pw(tag, 15, 500); cc.pill(xx + ww - tp, yy - 2, tag, 15, T.TX, '#FFFFFF' if hot else T.P, 26, 500)
        k = Col(cc, xx, yy, ww - (pw(tag, 15, 500) + 8 if tag else 0))
        for tt in _ls(t): k.t(tt, 18, 700, INK, lh=30)
        k.w = ww
        if attrs:
            kw = min(max(tw飞书(a, 15) for a, _ in attrs) + 12, ww * 0.45) if any(a for a, _ in attrs) else 0
            for a, v in attrs:
                if a: cc.text(xx, k.y + 15, a, 15, 400, INK3, maxw=kw - 4)
                for vv in 折行(v, ww - kw, 15, 700) or ['']: cc.text(xx + kw, k.y + 15, vv, 15, 700, INK, maxw=ww - kw); k.y += 24
            k.y += 4
        k.ts(_ls(d), 15, 400, INK2, lh=24)
        return k.y - 4
    for r0 in range(0, len(卡), 列):
        row = 卡[r0:r0 + 列]
        H = max(measure(lambda cc, xx, yy, ww, it=it: one(cc, xx, yy, ww, it), cw, 18) for it in row)
        for j, it in enumerate(row):
            bx = x + j * (cw + g); hot = (r0 + j) in _集(高亮)
            c.rect(bx, y, cw, H, 10, T.P if hot else GR, T.M if hot else GRB, 2 if hot else 1)
            sub = Svg(); one(sub, bx + 18, y + 18, cw - 36, it, hot); c.p += sub.p; c.over += sub.over
        y += H + g
    return y - g


def 问答卡(c, x, y, w, 题, T, 列=2):
    """题：[(问行, 答行)]，问题可以是几行；答案两三行，超过四行就拆题。原文没给答案时答写 None，只画题目。几张卡网格排。"""
    g = 16; cw = (w - g * (列 - 1)) / 列
    def one(cc, xx, yy, ww, it):
        q, a = it; cc.pill(xx, yy, 'Q', 15, '#FFFFFF', T.TX, 28)
        k = Col(cc, xx + 44, yy + 3, ww - 44)
        for t in _ls(q): k.t(t, 18, 700, INK, lh=28)
        if a: k.gap(6); k.ts(_ls(a), 15, 400, INK2, lh=26)
        return max(k.y - 4, yy + 28)
    for r0 in range(0, len(题), 列):
        H = max(measure(lambda cc, xx, yy, ww, it=it: one(cc, xx, yy, ww, it), cw, 20) for it in 题[r0:r0 + 列])
        for j, it in enumerate(题[r0:r0 + 列]):
            bx = x + j * (cw + g); c.rect(bx, y, cw, H, 10, T.P)
            sub = Svg(); one(sub, bx + 20, y + 20, cw - 40, it); c.p += sub.p; c.over += sub.over
        y += H + g
    return y - g


def 现状和下一步(c, x, y, w, 已经, 下一步, T, 版本=None, 栏名=('已经', '下一步')):
    """已经、下一步：各几条；版本：右上角一句（版本号、日期），没有日期的现状过几个月就看不出是哪天的。栏名按原文的说法改。"""
    cw = (w - 32) / 2
    if 版本: c.pill(x + w - pw(版本, 15), y, 版本, 15, T.TX, T.P, 28)
    c.text(x, y + 20, 栏名[0], 18, 700, INK); c.text(x + cw + 32, y + 20, 栏名[1], 18, 700, INK); y += 44
    bottom = y
    for col, items, done in ((x, 已经, True), (x + cw + 32, 下一步, False)):
        yy = y
        for it in items:
            if done:
                c.rect(col, yy + 3, 18, 18, 4, T.M); c.path(f'M{col + 4} {yy + 12} L{col + 8} {yy + 16} L{col + 14} {yy + 8}', '#FFFFFF', 2)
            else:
                c.rect(col, yy + 3, 18, 18, 4, '#FFFFFF', T.M, 1.5)
            for j, t in enumerate(_ls(it)):   # 一条传列表就是几行，后面几行小字、不画勾框
                fs = 18 if j == 0 else 15; segs = 折(t, cw - 30, fs)
                for q, ln in enumerate(segs):
                    c.text(col + 30, yy + 18, ln, fs, 400, (INK2 if done else INK) if j == 0 else INK3, maxw=cw - 30)
                    yy += (28 if q < len(segs) - 1 else 34) if j == 0 else 24
        bottom = max(bottom, yy - (10 if items and isinstance(items[-1], str) else 4))
    return bottom


def 两端轴(c, x, y, w, 左端, 右端, 项, T):
    """一根有方向的轴，两端写维度的两极；项：[(名字, 说明行)] 按轴上的位置从左到右排，挂成下面的卡片。"""
    n = len(项); g = 20; cw = (w - g * (n - 1)) / n; ay = y + 38
    c.text(x, ay - 18, 左端, 15, 700, INK3); c.text(x + w, ay - 18, 右端, 15, 700, INK3, 'end')
    c.line(x, ay, x + w - 4, ay, T.BD, 3); c.arrow(x + w - 24, ay, x + w, ay, T.M, 2)
    fills = [T.P, T.BD, T.M, T.D, T.D2]
    cy0 = ay + 26; H = max(14 + 34 * len(折行(t, cw - 36, 18, 700)) + 26 * len(折行(ls, cw - 36, 15)) for t, ls in 项) + 12
    for i, (t, ls) in enumerate(项):
        bx = x + i * (cw + g); mx = bx + cw / 2
        c.add(f'<circle cx="{mx:.1f}" cy="{ay}" r="8" fill="{fills[min(i, 4)]}" stroke="{T.M}" stroke-width="1.5"/>')
        c.line(mx, ay + 8, mx, cy0, T.BD, 1.5)
        c.rect(bx, cy0, cw, H, 10, GR, GRB, 1)
        k = Col(c, bx + 18, cy0 + 16, cw - 36); k.t(t, 18, 700, INK, lh=34); k.ts(_ls(ls), 15, lh=26)
    return cy0 + H


def 漏斗(c, x, y, w, 层, T, 高亮=None):
    """层：[(名字, 数值文字, 说明行)]，从上往下一层层筛，越来越少，比如「88 个节点 → 14 个 DNS → 3 台入口」。
    左边漏斗（名字和数值写在层里），右边对着每层写说明。默认浅色；高亮：层下标，那一层深色。说明多时那一层自动加高。"""
    n = len(层); fw = w * 0.5; top = fw; bot = fw * 0.5; g = 6
    shades = [T.P, T.BD]
    cx = x + fw / 2
    rhs = [max(56, 22 * len(折行(d, w - fw - 28, 15)) + 16) for _, _, d in 层]
    yy = y
    for i, (name, val, d) in enumerate(层):
        rh = rhs[i]
        w1 = top - (top - bot) * i / n; w2 = top - (top - bot) * (i + 1) / n
        col = T.D if (i) in _集(高亮) else shades[i % 2]; dark = col == T.D
        c.path(f'M{cx - w1 / 2:.1f} {yy:.1f} L{cx + w1 / 2:.1f} {yy:.1f} L{cx + w2 / 2:.1f} {yy + rh:.1f} L{cx - w2 / 2:.1f} {yy + rh:.1f} Z',
               T.BD if not dark else col, 1, col)
        c.mid(cx, yy, rh, f'{name}  {val}', 18, fw=700, fill='#FFFFFF' if dark else T.TX, anchor='middle', maxw=w2 - 16)
        ds = 折行(d, w - fw - 28, 15); ty = yy + rh / 2 - 11 * (len(ds) - 1) + 5
        c.line(cx + w1 / 2 + 8, yy + rh / 2, x + fw + 20, yy + rh / 2, LINE, 1, 'stroke-dasharray="2 3"')
        for t in ds: c.text(x + fw + 28, ty, t, 15, 500 if (i) in _集(高亮) else 400, INK if (i) in _集(高亮) else INK2, maxw=w - fw - 28); ty += 22
        yy += rh + g
    return yy - g


def 要点卡(c, x, y, w, 项, T, 列=2):
    """项：[(标题, 说明行)]，几条平行的原则或要点。自带卡片（左边一道主色竖条），直接画在画布上。每行按最长的那张定高。"""
    g = 20; cw = (w - g * (列 - 1)) / 列
    for r0 in range(0, len(项), 列):
        row = 项[r0:r0 + 列]; H = 100 + 24 * (max(len(折行(d, cw - 84, 15)) for _, d in row) - 1) + 12
        for j, (t, d) in enumerate(row):
            i = r0 + j; bx = x + j * (cw + g)
            c.card(bx, y, cw, H); c.rect(bx, y, 5, H, 2, T.M)
            c.text(bx + 28, y + 44, f'{i + 1}', 24, 700, T.M); c.text(bx + 60, y + 43, t, 18, 700, INK, maxw=cw - 84)
            yy = y + 76
            for tt in 折行(d, cw - 84, 15): c.text(bx + 60, yy, tt, 15, 400, INK2, maxw=cw - 84); yy += 24
        y += H + g
    return y - g


# ---------------- 强调和排版 ----------------

def 结论块(c, x, y, w, 句, T, 小标签=None, 公式=None, 说明=None, 字号=24, 深=False):
    """全图最该记住的一句：主色浅底、左边一道粗主色条、深色大字，公式用强调色一行，说明小字。自带底色，直接画在画布上（也能放进并排的一栏）。
    靠字号和位置压住全图，和横幅的深色区分开；深=True 是深色底白字的老画法，别紧贴在横幅下面用。句、说明可以是几行；字号 24 或 36。"""
    f1, f2, fa = ('#FFFFFF', '#CBD5E1', T.ABD) if 深 else (T.TX, INK2, T.AT)
    def draw(cc, xx, yy, ww):
        k = Col(cc, xx, yy, ww)
        if 小标签: k.t(小标签, 15, 500, f2, lh=30)
        for t in _ls(句): k.t(t, 字号, 700, f1, lh=round(字号 * 1.45))
        if 公式: k.gap(4); k.t(公式, 24, 700, fa, lh=40)
        if 说明: k.gap(4); k.ts(_ls(说明), 15, 400, f2, lh=24)
        return k.y - 6
    sub = Svg(); b = draw(sub, x + 36, y + 26, w - 68); h = b - y + 26
    if 深:
        gid = f'jl{next(_序)}'
        c.add(f'<linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{T.D}"/><stop offset="1" stop-color="{T.D2}"/></linearGradient>')
        c.rect(x, y, w, h, 12, f'url(#{gid})')
    else:
        c.rect(x, y, w, h, 12, T.P, T.BD, 1); c.rect(x, y, 8, h, 4, T.M)
    c.p += sub.p; c.over += sub.over
    return y + h


def 代码块(c, x, y, w, 行, T, 标题=None, 注=None, 深=False):
    """行：代码、命令或配置，一行一个字符串，原样照抄（长了就截成几行）。注：{行下标: 说明}，写在那行右边，放不下就写在下一行。
    浅灰底等宽字，自带底色，直接画在画布上；深=True 是深色底（它就是全图最重那块时才用）。"""
    bg, fg, ft, fn = ('#0F172A', '#E2E8F0', '#94A3B8', T.ABD) if 深 else ('#F3F4F6', INK, INK3, T.AT)
    注 = 注 or {}; fs = 15; lh = 24; cwid = lambda t: max(sum(1.0 if ord(ch) > 0x2E80 else 0.6 for ch in t) * fs, tw飞书(t, fs))
    def draw(cc, xx, yy, ww):
        if 标题: cc.text(xx, yy + 14, 标题, 15, 700, ft); yy += 30
        for i, t in enumerate(行):
            t = t.replace(' ', '\u00a0')   # 空格原样保留（缩进、对齐）
            cc.text(xx, yy + 16, t, fs, 400, fg, fam=等宽, maxw=ww)
            if i in 注:
                nx = xx + cwid(t) + 24
                if nx + tw飞书(注[i], 15) < xx + ww: cc.text(nx, yy + 16, '← ' + 注[i], 15, 500, fn)
                else: yy += lh; cc.text(xx + 24, yy + 16, '↑ ' + 注[i], 15, 500, fn)
            yy += lh
        return yy - 4
    sub = Svg(); b = draw(sub, x + 24, y + 20, w - 48); h = b - y + 20
    c.rect(x, y, w, h, 10, bg, None if 深 else '#E5E7EB', 1); c.p += sub.p; c.over += sub.over
    return y + h


def 命令卡(c, x, y, w, 命令, 参数, T, 名宽=None, 深=False):
    """命令：一行或几行命令（等宽字、浅灰条，深=True 深色条）；参数：[(参数, 说明行)]，在下面对齐成两列。适合「怎么调用」「有哪些开关」。"""
    y = 代码块(c, x, y, w, _ls(命令), T, 深=深) + 14
    nw = 名宽 or min(max(max(sum(0.6 for _ in a) * 15, tw飞书(a, 15, 700)) for a, _ in 参数) + 28, w * 0.4)
    for i, (a, d) in enumerate(参数):
        ds = 折行(d, w - nw, 15)
        if i: c.line(x, y, x + w, y, SEP, 1)
        c.text(x + 4, y + 26, a, 15, 700, T.TX, fam=等宽, maxw=nw)
        for j, t in enumerate(ds): c.text(x + nw, y + 26 + 24 * j, t, 15, 400, INK2, maxw=w - nw)
        y += 40 + 24 * (max(1, len(ds)) - 1)
    return y


def 并排(c, x, y, w, 栏, T=None, 比例=None, 间距=20, 卡片=True, 栏头=None, 等高=True):
    """几块内容左右并排。栏：每栏一个 draw(c, x, y, w) -> 底边，里面放任何组件（组件的 w 就是栏宽）；
    一栏要叠几张卡时传 [draw, draw, …]，各自一张卡、上下间隔 间距。比例：如 (6, 4)，默认等分。
    卡片=True 时套白卡片；False 时直接画（栏里是自带底色的组件时用）。栏头：每栏第一张卡顶上一行小标题（15 粗体主色），不传不画。
    等高=True 时各栏最后一张卡拉到一样高；两栏内容量差得多时传 False，免得矮的那栏空一截。返回最高那栏的底边。"""
    n = len(栏); fr = 比例 or [1] * n; tot = sum(fr); avail = w - 间距 * (n - 1)
    ws = [avail * f / tot for f in fr]; xs = [x + sum(ws[:i]) + 间距 * i for i in range(n)]
    col = T.TX if T else INK3   # 15 号小字用「字」档，主色当字对比不够
    cols = [list(b) if isinstance(b, (list, tuple)) else [b] for b in 栏]
    def wrap(i, j):
        d = cols[i][j]
        if not (j == 0 and 栏头 and 栏头[i]): return d
        return lambda cc, xx, yy, ww: d(cc, xx, (cc.text(xx, yy + 15, 栏头[i], 15, 700, col) or yy + 32), ww)
    pad = 24 if 卡片 else 0
    hs = [[measure(wrap(i, j), ws[i], pad) for j in range(len(cols[i]))] for i in range(n)]
    tot_h = [sum(h) + 间距 * (len(h) - 1) for h in hs]; H = max(tot_h)
    for i, t in enumerate(tot_h):
        if 等高 and 卡片 and H - t > 120:
            c.over.append(f'并排：第 {i + 1} 栏比最高那栏矮 {H - t:.0f}，卡底会空一截；挪内容、传 等高=False 或改用瀑布')
    for i in range(n):
        yy = y
        for j in range(len(cols[i])):
            h = hs[i][j]
            if 等高 and j == len(cols[i]) - 1: h += H - tot_h[i]
            if 卡片: boxed(c, wrap(i, j), xs[i], yy, ws[i], h=h)
            else: wrap(i, j)(c, xs[i], yy, ws[i])
            yy += h + 间距
    return y + H


def 键值行(c, x, y, w, 行, T, 键宽=None, 高亮=None):
    """行：[(键, 值行)]，左边一个短标签（主色粗体），右边一两行字。比如「目标 / 难点 / 产出」「请求方 / 核验 / 结果」「低 0.2–0.4 / 中 / 高」。
    比索引清单紧凑，能放进半栏和卡片里。高亮：行下标，主色浅底。"""
    kw = 键宽 or min(max(tw飞书(k, 15, 700) for k, _ in 行) + 16, w * 0.4)
    for i, (k, v) in enumerate(行):
        vs = 折行(v, w - kw, 15); h = 24 * max(1, len(vs)) + 8
        if (i) in _集(高亮): c.rect(x - 8, y - 2, w + 16, h + 2, 6, T.P)
        c.text(x, y + 17, k, 15, 700, T.TX, maxw=kw - 8)
        for j, t in enumerate(vs): c.text(x + kw, y + 17 + 24 * j, t, 15, 400, INK2, maxw=w - kw)
        y += h + 4
    return y - 6


def 两列清单(c, x, y, w, 左, 右, T, 间距=24):
    """两列各自往下列、行和行不一一对应的清单，比如「别做 / 要做」「该删 / 该留」。
    左、右：(栏名, [项], 记号)，项是一句话或 (名字, 说明行)；记号 '叉' 画灰叉、'勾' 画主色勾、'点' 画小圆点。
    行和行一一对应（同一件事的前后）时用坑和改法或左右对照。"""
    cw = (w - 间距) / 2; bottom = y
    for (name, items, mark), cx in ((左, x), (右, x + cw + 间距)):
        col = INK3 if mark == '叉' else T.M
        c.text(cx, y + 16, name, 15, 700, col); yy = y + 32
        for it in items:
            t, d = (it, None) if isinstance(it, str) else it
            cy = yy + 12
            if mark == '勾':
                c.dot(cx + 9, cy, 9, T.M); c.path(f'M{cx + 5:.1f} {cy:.1f} L{cx + 8:.1f} {cy + 3:.1f} L{cx + 13:.1f} {cy - 3:.1f}', '#FFFFFF', 2)
            elif mark == '叉':
                c.dot(cx + 9, cy, 9, GRB); c.line(cx + 6, cy - 3, cx + 12, cy + 3, INK3, 1.8); c.line(cx + 12, cy - 3, cx + 6, cy + 3, INK3, 1.8)
            else: c.dot(cx + 9, cy, 3.5, T.M)
            tl = 折(t, cw - 28, 18 if d else 15, 700 if d else 400)
            for q, ln in enumerate(tl):
                c.text(cx + 28, cy + 6 + q * 24, ln, 18 if d else 15, 700 if d else 400, INK if mark != '叉' else INK2, maxw=cw - 28)
            yy += (30 if d else 28) + 24 * (len(tl) - 1)
            for dd in 折行(d, cw - 28, 15): c.text(cx + 28, yy + 12, dd, 15, 400, INK3 if mark == '叉' else INK2, maxw=cw - 28); yy += 24
            if d: yy += 6
        bottom = max(bottom, yy)
    return bottom - 4


def 分段流程(c, x, y, w, 段, T, 方向='列', 深=False, 标题=None, 段内箭头=True):
    """分几段、每段几步的流程。段：[(段名, [步])]，步是一个名字或 (名字, 小字)。
    方向='列'：每段一列、段里的步竖着往下，段和段之间横向箭头（比如「想清楚 → 做出来 → 验证收敛」各含几步）。
    方向='行'：每段一行、行首一个段名胶囊、步横着连（比如上一行「目标」一串、下一行「手段」一串），行和行之间向下箭头。
    深=True：自带深色底，当全图最重的那一块用（直接画在画布上）；默认浅色，套 boxed 用。
    段内箭头=False：段里的几项是并列的（比如四个维度），不画先后箭头。"""
    fg_h = '#FFFFFF' if 深 else INK; box_fg = '#FFFFFF' if 深 else T.TX; sub_fg = '#CBD5E1' if 深 else INK3
    ac = '#CBD5E1' if 深 else T.M
    nm = lambda it: (it, None) if isinstance(it, str) else it
    def box(cc, bx, by, bw, it):
        n, sub = nm(it); h = 54 if sub else 34
        if 深: cc.rect(bx, by, bw, h, 8, '#FFFFFF', extra='fill-opacity="0.12"')
        else: cc.rect(bx, by, bw, h, 8, T.P, T.BD, 1)
        if sub: cc.text(bx + 12, by + 22, n, 15, 700, box_fg, maxw=bw - 12); cc.text(bx + 12, by + 44, sub, 15, 400, sub_fg, maxw=bw - 12)
        else: cc.mid(bx + 12, by, h, n, 15, fw=700, fill=box_fg, maxw=bw - 12)
        return h
    def bw_of(it):
        n, sub = nm(it); return max(tw飞书(n, 15, 700), tw飞书(sub or '', 15)) + 28
    def draw(cc, xx, yy, ww):
        if 标题: cc.text(xx, yy + 15, 标题, 15, 500, sub_fg); yy += 30
        if 方向 == '列':
            n = len(段); g = 44; cw = (ww - g * (n - 1)) / n; bottom = yy
            for i, (name, steps) in enumerate(段):
                cx = xx + i * (cw + g); cc.text(cx, yy + 20, name, 18, 700, fg_h, maxw=cw); by = yy + 36
                for j, it in enumerate(steps):
                    h = box(cc, cx, by, cw, it)
                    if j < len(steps) - 1 and 段内箭头: cc.arrow(cx + 22, by + h + 3, cx + 22, by + h + 21, ac, 1.5)
                    by += h + 24
                bottom = max(bottom, by - 24)
                if i < n - 1: cc.arrow(cx + cw + 6, yy + 14, cx + cw + g - 6, yy + 14, ac, 1.5)
            return bottom
        lab = max(pw(name, 15) for name, _ in 段) + 16
        for i, (name, steps) in enumerate(段):
            cc.pill(xx, yy + 3, name, 15, T.D if 深 else '#FFFFFF', T.ABD if 深 else T.M, 28)
            cx = xx + lab; mh = 0
            for j, it in enumerate(steps):
                bw = bw_of(it)
                if j and cx + 28 + bw > xx + ww:
                    yy += mh + 14; mh = 0; cx = xx + lab
                    cc.arrow(cx - 22, yy + 17, cx - 4, yy + 17, ac, 1.5)
                elif j:
                    if 段内箭头: cc.arrow(cx + 3, yy + 17, cx + 24, yy + 17, ac, 1.5)
                    cx += 28
                mh = max(mh, box(cc, cx, yy, bw, it)); cx += bw
            yy += mh
            if i < len(段) - 1: cc.arrow(xx + 20, yy + 4, xx + 20, yy + 24, ac, 1.5); yy += 30
        return yy
    if not 深: return draw(c, x, y, w)
    sub = Svg(); b = draw(sub, x + 28, y + 24, w - 56); h = b - y + 24
    gid = f'fd{next(_序)}'
    c.add(f'<linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{T.D}"/><stop offset="1" stop-color="{T.D2}"/></linearGradient>')
    c.rect(x, y, w, h, 14, f'url(#{gid})'); c.p += sub.p; c.over += sub.over
    return y + h


def 瀑布(c, x, y, w, 卡, T=None, 列=2, 间距=20, 保序=True):
    """几张高矮不一的白卡分成几栏往下排，每张放进当前最矮的那栏，各栏底边自然接近，不用手动挪内容凑高度。
    卡：[draw(c, x, y, w) -> 底边]，大致按先后放（先左后右、从上往下读）。各卡之间没有左右对应关系时用；要左右一一对照用并排。"""
    cw = (w - 间距 * (列 - 1)) / 列; tops = [y] * 列
    hs = [measure(d, cw, 24) for d in 卡]
    order = list(range(len(卡))) if 保序 else sorted(range(len(卡)), key=lambda k: -hs[k])   # 保序=False：先放高的，各栏最平
    for k in order:
        d = 卡[k]; h = hs[k]; i = tops.index(min(tops))
        boxed(c, d, x + i * (cw + 间距), tops[i], cw, h=h); tops[i] += h + 间距
    return max(tops) - 间距


def 判定阶梯(c, x, y, w, 层, T, 终点=None, 深=False, 标题=None):
    """一层层往下判、每层可以从右边出去的流程：评测逐层判定、审批、排查、「依次套，套中就停」的分档，也能画竖排因果链。
    层：[(名字, 说明行, 往下的字, 出口)]，往下的字写在向下箭头旁（「过了」「所以」「但是」，可以 None）；
    出口：这一层出去的去向，一句话或几行（「判不过 → 不满意：归因 X」「套中就停 → 进其他」），None 就不画出口。
    终点：(名字, 说明行)，最后一层往下到哪，可省。深=True 自带深色底，当全图最重的一块用。"""
    fg = '#FFFFFF' if 深 else T.TX; f2 = '#CBD5E1' if 深 else INK2; ac = '#CBD5E1' if 深 else T.M
    has_exit = any(len(l) > 3 and l[3] for l in 层)
    def draw(cc, xx, yy, ww):
        if 标题: cc.text(xx, yy + 15, 标题, 15, 500, f2); yy += 30
        lw = ww * 0.52 if has_exit else ww; ex = xx + lw + 64; ew = xx + ww - ex
        items = [(*(list(l) + [None, None, None])[:4],) for l in 层] + ([(终点[0], 终点[1] if len(终点) > 1 else None, None, None)] if 终点 else [])
        for i, (name, d, down, out) in enumerate(items):
            last_end = 终点 and i == len(items) - 1
            h = measure(lambda c2, x2, y2, w2: _名说(c2, x2, y2, w2, name, d, 18), lw, 16)
            if 深: cc.rect(xx, yy, lw, h, 10, '#FFFFFF', extra='fill-opacity="0.12"')
            elif last_end: cc.rect(xx, yy, lw, h, 10, '#FFFFFF', '#9CA3AF', 1.5)
            else: cc.rect(xx, yy, lw, h, 10, T.P, T.BD, 1)
            _名说(cc, xx + 16, yy + 16, lw - 32, name, d, 18, fg if not last_end or 深 else INK, f2)
            if out:
                ol = 折行(out, ew - 24, 15, 500); ow = min(ew, max(tw飞书(t, 15, 500) for t in ol) + 30)   # 出口框跟着字定宽
                oh = 24 * len(ol) + 22; oy = yy + max(0, (h - oh) / 2)
                cc.arrow(xx + lw + 4, yy + h / 2, ex - 4, yy + h / 2, T.A, 1.5)
                cc.rect(ex, oy, ow, oh, 8, T.AP, T.ABD, 1)
                for q, t in enumerate(ol): cc.text(ex + 12, oy + 12 + 15 + 24 * q, t, 15, 500, T.AT, maxw=ow - 12)
                h = max(h, oh)
            yy += h
            if i < len(items) - 1:
                cc.arrow(xx + 28, yy + 4, xx + 28, yy + 34, ac, 1.5)
                if down: cc.text(xx + 42, yy + 24, down, 15, 700, ac)
                yy += 38
        return yy
    if not 深: return draw(c, x, y, w)
    sub = Svg(); b = draw(sub, x + 28, y + 24, w - 56); h = b - y + 24
    gid = f'pd{next(_序)}'
    c.add(f'<linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{T.D}"/><stop offset="1" stop-color="{T.D2}"/></linearGradient>')
    c.rect(x, y, w, h, 14, f'url(#{gid})'); c.p += sub.p; c.over += sub.over
    return y + h
