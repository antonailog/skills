"""画板排版小工具：先画到草稿上量高度、再垫卡片；胶囊换行；竖排光标。"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from 画图工具 import Svg, L, CW, INK, INK2, INK3, LINE, SEP, tw, tw飞书, tw标题, pill宽  # noqa: F401


def pw(t, fs=15, fw=700):
    return pill宽(t, fs, fw)


def chips(s, x, y, labels, fg, bg, fs=15, h=28, gap=8, maxw=10 ** 6, fw=500):
    """一排胶囊，放不下就换行，返回底边。"""
    cx = x
    for t in labels:
        w = pw(t, fs, fw)
        if cx > x and cx + w > x + maxw:
            cx = x; y += h + gap
        s.pill(cx, y, t, fs, fg, bg, h, fw)
        cx += w + gap
    return y + h


_不放行首 = set('，。、；：？！）」』》〉】,.;:?!)]%…—·')
_不放行尾 = set('（「『《〈【([')


def 折(t, w, fs=15, fw=400):
    """按飞书的字宽把一句话折成几行，每行不超过 w。标点不放行首，英文单词和数字不从中间断。
    数据里已经手动拆好的行原样保留；组件会自动对每一行再调一次，所以一般不用自己调。"""
    if t is None: return []
    if '\n' in t: return [ln for part in t.split('\n') for ln in 折(part, w, fs, fw)]
    if not t or tw飞书(t, fs, fw) <= w: return [t]
    toks = []   # 拆成不可分的小段：英文单词、数字串（含千分位逗号）、单个汉字
    for i, ch in enumerate(t):
        prev = toks[-1][-1] if toks else ''
        word = lambda c_: c_.isascii() and (c_.isalnum() or c_ in '_-./:%')
        thousands = ch == ',' and prev.isdigit() and t[i + 1:i + 2].isdigit()
        if toks and ch.isascii() and ch != ' ' and ((word(ch) and word(prev)) or thousands or (prev == ',' and ch.isdigit() and len(toks[-1]) > 1 and toks[-1][-2].isdigit())):
            toks[-1] += ch
        else:
            toks.append(ch)
    lines, cur = [], []   # cur 是当前行的小段列表，挪到下一行时整段挪，英文单词不会被拆开
    for tk in toks:
        line = ''.join(cur)
        if cur and tw飞书(line + tk, fs, fw) > w and tk != ' ':
            if (tk[0] in _不放行首 or cur[-1][-1:] in _不放行尾) and len(cur) > 1:   # 标点不放行首、开括号不放行尾：把前面的字一起带下去
                k = len(cur) - 1
                while k > 1 and cur[k][0] in _不放行首: k -= 1   # 连着几个收尾标点（。」）时，往回找到第一个不是标点的字
                lines.append(''.join(cur[:k]).rstrip()); cur = cur[k:] + [tk]; continue
            lines.append(line.rstrip()); cur = [tk] if tk != ' ' else []
        else:
            cur.append(tk)
    if ''.join(cur).strip(): lines.append(''.join(cur).lstrip())
    if len(lines) > 1 and sum(1 for ch in lines[-1] if not ch.isspace()) <= 2:   # 最后一行只剩一两个字：从上一行挪几个字下来
        prev = lines[-2]
        for k in (2, 3, 4):
            if len(prev) >= k + 2 and prev[-k] not in _不放行首 and tw飞书(prev[-k:] + lines[-1], fs, fw) <= w:
                lines[-2], lines[-1] = prev[:-k], prev[-k:] + lines[-1]; break
    return lines


def 折行(ls, w, fs=15, fw=400):
    """一组行（字符串或列表）逐行折好，返回折完的所有行。"""
    out = []
    for t in ([ls] if isinstance(ls, str) else list(ls or [])): out += 折(t, w, fs, fw)
    return out


class Col:
    """往下排字的光标：y 是当前顶边。一行放不下会按飞书字宽自动折行。"""
    def __init__(self, s, x, y, w):
        self.s, self.x, self.y, self.w = s, x, y, w

    def t(self, t, fs=18, fw=400, fill=INK2, dx=0, lh=None):
        for ln in 折(t, self.w - dx, fs, fw):
            self.s.text(self.x + dx, self.y + fs, ln, fs, fw, fill, maxw=self.w - dx)
            self.y += lh or round(fs * 1.6)

    def ts(self, ls, fs=15, fw=400, fill=INK2, dx=0, lh=None):
        for t in ls:
            self.t(t, fs, fw, fill, dx, lh)

    def b(self, t, color, fs=18, fill=INK2, lh=None):
        self.s.dot(self.x + 5, self.y + fs * 0.62, 3.5, color)
        self.t(t, fs, 400, fill, 18, lh)

    def gap(self, g):
        self.y += g


def boxed(s, draw, x, y, w, pad=24, kind='card', fill=None, stroke=None, minh=0, h=None):
    """先在草稿上画内容量出高度，再画底框，最后把内容贴上。draw(sub, x, y, w) 返回内容底边。返回框高。"""
    sub = Svg()
    bottom = draw(sub, x + pad, y + pad, w - 2 * pad)
    hh = h or max(minh, bottom - y + pad)
    if kind == 'card':
        s.card(x, y, w, hh)
    elif kind == 'rect':
        s.rect(x, y, w, hh, 10, fill, stroke, 1 if stroke else 1)
    s.p += sub.p; s.over += sub.over
    return hh


def measure(draw, w, pad=24):
    sub = Svg()
    return draw(sub, pad, pad, w - 2 * pad) + pad
