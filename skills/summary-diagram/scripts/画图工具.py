"""总结图的画布：按总结图指南的基调出 SVG 元素，顺手检查文字有没有超宽。只用飞书能转的元素。"""
import re, unicodedata
from xml.sax.saxutils import escape

# 字体方案：(标题字体, 正文字体)。字号 24 及以上（横幅标题、模块名、大数字）用标题字体，其余用正文字体。
# 字体文件在 assets/字体，渲染.py 出 PNG 时加载；放进飞书时字体不生效，飞书一律用默认字体。
字体方案 = {
    '思源黑体': ('Noto Sans SC', 'Noto Sans SC'),                                        # 默认，放飞书只能用它
    '思源宋体': ("'Noto Serif SC Variable', 'Songti SC'", "'Noto Serif SC Variable', 'Songti SC'"),
    '霞鹜文楷': ("'LXGW WenKai'", "'LXGW WenKai'"),
    '朱雀仿宋': ("'Zhuque Fangsong (technical preview)'", "'Zhuque Fangsong (technical preview)'"),
    '得意黑标题': ("'Smiley Sans Oblique', 'Noto Sans SC'", "'Noto Sans SC'"),
    '毛笔标题': ("'Ma Shan Zheng'", "'Noto Serif SC Variable', 'Songti SC'"),
    '英文手写': ("'Caveat Variable', 'LXGW WenKai'", "'LXGW WenKai'"),
    '英文衬线标题': ("'Instrument Serif', 'Noto Serif SC Variable'", "'Noto Sans SC'"),
}
# 各方案标题字（24 及以上）实际宽度和 tw 估算的比：(中文, 其他)。2026-12-06 用 Playwright 量的。
标题字宽比 = {'思源黑体': (0.96, 0.96), '思源宋体': (0.96, 1.12), '霞鹜文楷': (0.96, 1.03), '朱雀仿宋': (0.96, 0.91),
          '得意黑标题': (0.77, 0.77), '毛笔标题': (0.96, 0.66), '英文手写': (0.96, 0.75), '英文衬线标题': (0.96, 0.75)}
_字体 = 字体方案['思源黑体']; _比 = 标题字宽比['思源黑体']
等宽 = "'SF Mono', Menlo, Consolas, monospace"   # 代码、命令用；飞书里换成默认字体


def 设字体(名):
    """整张图换字体方案，在画任何东西之前调一次。"""
    global _字体, _比
    _字体 = 字体方案[名]; _比 = 标题字宽比[名]
INK, INK2, INK3 = '#111827', '#4B5563', '#6B7280'
LINE, SEP, CANVAS = '#D1D5DB', '#E5E7EB', '#F5F7FA'
W = 1080; L = 32; CW = W - 2 * L   # 画布宽、左右边距、内容宽

# 六个色：深（横幅、深色块）、渐（横幅渐变的另一头）、主（线、序号、标签）、浅（浅底块）、边（浅底块的边）、字（浅底上的深字）
色板 = {
    '海蓝': ('#0F2942', '#1E3A8A', '#2563EB', '#EFF6FF', '#BFDBFE', '#1E3A8A'),
    '青绿': ('#0B3B3C', '#115E59', '#0D9488', '#F0FDFA', '#99F6E4', '#115E59'),
    '靛紫': ('#1E1B4B', '#312E81', '#6366F1', '#EEF2FF', '#C7D2FE', '#3730A3'),
    '墨绿': ('#14301F', '#1F5133', '#16A34A', '#F0FDF4', '#BBF7D0', '#166534'),
    '琥珀': ('#422006', '#78350F', '#D97706', '#FFFBEB', '#FDE68A', '#92400E'),
    '玫红': ('#4C0519', '#881337', '#E11D48', '#FFF1F2', '#FECDD3', '#9F1239'),
}


class 配色:
    """一张图的主色和强调色。D 深、D2 渐、M 主、P 浅、BD 边、TX 字；强调色同名加 A 前缀：A 主、AP 浅、ABD 边、AT 字。"""
    def __init__(self, 主色, 强调='琥珀'):
        self.D, self.D2, self.M, self.P, self.BD, self.TX = 色板[主色]
        _, _, self.A, self.AP, self.ABD, self.AT = 色板[强调]
        self.主色, self.强调 = 主色, 强调


# 字宽表：飞书转换检查（whiteboard-cli）按 400 字重量出来的每个字占几个字号，2026-12-06 标定。
# 没列的英文小写 0.55、大写 0.68；全角字 1.05。粗体飞书每个字再加 0.2 个字号。
_窄 = {**dict.fromkeys('ijl', 0.26), **dict.fromkeys('ftr', 0.36), 'I': 0.3, 'J': 0.4, ' ': 0.26,
      **dict.fromkeys('.,:;\'|!', 0.24), **dict.fromkeys('()[]{}', 0.33), '-': 0.43, '/': 0.42, '\\': 0.42,
      '_': 0.44, '?': 0.48, '"': 0.4, '`': 0.3, '*': 0.5, '#': 0.6, '&': 0.68, '@': 0.95,
      **dict.fromkeys('=~+<>^', 0.73), '%': 0.87, '·': 0.6, '—': 0.94, '…': 0.94,
      'm': 0.91, 'w': 0.78, 'M': 0.95, 'W': 0.98}


def _em(c):
    if c in _窄: return _窄[c]
    if unicodedata.east_asian_width(c) in ('W', 'F', 'A') and ord(c) > 0x2000: return 1.05
    if c.isdigit(): return 0.57
    if c.isupper(): return 0.68
    return 0.55


def tw(t, fs, fw=400):
    """浏览器里大约多宽（思源黑体）。排版用它。"""
    return sum(_em(c) for c in t) / 1.05 * fs * (1.04 if fw >= 600 else 1)


def tw标题(t, fs, fw=700):
    """标题字（字号 24 及以上）在当前字体方案下大约多宽。换了字体方案后，标题后面接线、接字时用它定位。"""
    cn = ''.join(c for c in t if _em(c) == 1.05); other = ''.join(c for c in t if _em(c) != 1.05)
    return tw(cn, fs, fw) * _比[0] / 0.96 + tw(other, fs, fw) * _比[1] / 0.96


def tw飞书(t, fs, fw=400):
    """飞书转换检查认为多宽，比浏览器宽，粗体尤其宽。框要装得下这个宽度才不报出框。"""
    return sum(_em(c) + (0.2 if fw >= 600 else 0) for c in t) * fs


def _箭头色(extra, stroke):
    """箭头头部跟线同色：marker-end="url(#ar)" 换成这根线颜色的那个 marker，render 时按用到的颜色生成。"""
    if 'url(#ar)' in extra and isinstance(stroke, str) and re.fullmatch(r'#[0-9A-Fa-f]{6}', stroke):
        return extra.replace('url(#ar)', f'url(#ar{stroke[1:]})')
    return extra


def pill宽(t, fs=15, fw=700):
    """胶囊宽：浏览器里左右各留 12，同时装得下飞书的字宽。"""
    return max(tw(t, fs, fw) + 24, tw飞书(t, fs, fw) + 6)


class Svg:
    def __init__(self):
        self.p = []; self.over = []

    def add(self, s): self.p.append(s)

    def text(self, x, y, t, fs=18, fw=400, fill=INK, anchor='start', maxw=None, fam=None):
        """maxw：这行字所在的框还剩多宽。按飞书的字宽查，超了记进 over；没给 maxw 也查有没有出画布。"""
        if maxw is not None and tw飞书(t, fs, fw) > maxw:
            self.over.append(f'{t}（飞书宽 {tw飞书(t, fs, fw):.0f} > {maxw:.0f}）')
        w = tw(t, fs, fw); x0 = x - (w / 2 if anchor == 'middle' else w if anchor == 'end' else 0)
        if x0 < 0 or x0 + w > W:
            self.over.append(f'{t}（出画布）')
        fam = fam or (_字体[0] if fs >= 24 else _字体[1])
        if t[:1] == ' ': t = '\u00a0' * (len(t) - len(t.lstrip(' '))) + t.lstrip(' ')   # 行首空格保留，续行能缩进
        self.add(f'<text x="{x:.1f}" y="{y:.1f}" font-family="{fam}" font-size="{fs}" font-weight="{fw}" '
                 f'fill="{fill}" text-anchor="{anchor}">{escape(t)}</text>')

    def mid(self, x, top, h, t, fs=18, **k):
        """单行字放在高 h 的条里，基线按字心居中。"""
        self.text(x, top + h / 2 + fs * 0.35, t, fs, **k)

    def rect(self, x, y, w, h, rx=12, fill='#FFFFFF', stroke=None, sw=1, extra=''):
        s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
        self.add(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{fill}"{s} {extra}/>')

    def card(self, x, y, w, h, shadow=True):
        self.rect(x, y, w, h, 12, '#FFFFFF', '#E3E8EF', 1, 'filter="url(#sh)"' if shadow else '')

    def line(self, x1, y1, x2, y2, stroke=LINE, sw=1.5, extra=''):
        extra = _箭头色(extra, stroke)
        self.add(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')

    def path(self, d, stroke=LINE, sw=1.5, fill='none', extra=''):
        extra = _箭头色(extra, stroke)
        self.add(f'<path d="{d}" stroke="{stroke}" stroke-width="{sw}" fill="{fill}" {extra}/>')

    def head(self, y, no, name, color, 结论=None):
        """模块头：主色序号 + 模块名 + 一根细分隔线；结论：模块名下面一行（这块最该记住的一句），可以是几行。返回内容起点 y。"""
        self.text(L, y + 26, no, 18, 700, color)
        self.text(L + 36, y + 26, name, 24, 700, INK)
        self.line(min(L + 36 + tw标题(name, 24) + 20, L + CW - 40), y + 18, L + CW, y + 18, SEP, 1)
        y += 52
        for t in ([结论] if isinstance(结论, str) else 结论 or []):
            self.text(L + 36, y + 4, t, 18, 500, INK2, maxw=CW - 36); y += 30
        return y + (8 if 结论 else 0)

    def banner(self, y, h, c1, c2, tag, titles, concl):
        """标题横幅。h 是最小高度，内容多了自动加高，最后一行下面至少留 40。返回横幅底边。"""
        titles = [titles] if isinstance(titles, str) else list(titles)   # 传一句话或几行都行
        concl = [concl] if isinstance(concl, str) else list(concl)
        h = max(h, 110 + 48 * len(titles) + 6 + 30 * (len(concl) - 1) + 40)
        gid = f'bn{len(self.p)}'
        self.add(f'<linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>')
        self.rect(L, y, CW, h, 16, f'url(#{gid})')
        tx = L + 40; ty = y + 32
        pw = tw(tag, 15) + 28
        self.rect(tx, ty, pw, 28, 14, '#FFFFFF', extra='fill-opacity="0.12"')
        self.mid(tx + 14, ty, 28, tag, 15, fw=500, fill='#E5E7EB')
        ty += 28 + 50
        for t in titles:
            self.text(tx, ty, t, 36, 700, '#FFFFFF', maxw=CW - 240); ty += 48
        ty += 6
        for t in concl:
            self.text(tx, ty, t, 18, 400, '#CBD5E1', maxw=CW - 240); ty += 30
        return y + h

    def lines(self, x, y, ls, fs=18, fw=400, fill=INK2, gap=None, maxw=None, anchor='start'):
        """几行字从基线 y 往下排，返回下一行基线。"""
        gap = gap or round(fs * 1.6)
        for t in ls:
            self.text(x, y, t, fs, fw, fill, anchor, maxw); y += gap
        return y

    def pill(self, x, y, t, fs, fg, bg, h=28, fw=700, stroke=None):
        """胶囊标签，返回宽度。stroke：浅底胶囊放在白卡上时加一圈边。"""
        w = pill宽(t, fs, fw)
        self.rect(x, y, w, h, h / 2, bg, stroke, 1); self.mid(x + w / 2, y, h, t, fs, fw=fw, fill=fg, anchor='middle')
        return w

    def dot(self, cx, cy, r, fill):
        self.add(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="{fill}"/>')

    def num(self, cx, cy, n, fill, r=17, fs=18, fg='#FFFFFF'):
        """实心圆里一个序号（数字、字母、「附录」都行）；放不下就变成横向的圆角块。"""
        n = str(n); w = tw飞书(n, fs, 700) + 10
        if w <= 2 * r: self.dot(cx, cy, r, fill)
        else: self.rect(cx - w / 2, cy - r, w, 2 * r, r, fill)
        self.text(cx, cy + fs * 0.35, n, fs, 700, fg, 'middle')

    def arrow(self, x1, y1, x2, y2, color='#6B7280', sw=1.5):
        self.line(x1, y1, x2, y2, color, sw, 'marker-end="url(#ar)"')

    def render(self, height):
        head = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{height}" viewBox="0 0 {W} {height}">\n'
                '<defs>\n<filter id="sh" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="2" stdDeviation="6" flood-color="#0F172A" flood-opacity="0.06"/></filter>\n'
                '<marker id="ar" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0.5 L6 3 L0 5.5 Z" fill="#6B7280"/></marker>\n</defs>\n'
                f'<rect x="0" y="0" width="{W}" height="{height}" fill="{CANVAS}"/>\n')
        # 渐变定义挪进 defs
        grads = [s for s in self.p if s.startswith('<linearGradient')]
        body = [s for s in self.p if not s.startswith('<linearGradient')]
        cols = sorted(set(re.findall(r'url\(#ar([0-9A-Fa-f]{6})\)', '\n'.join(body))))
        mks = [f'<marker id="ar{c}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0.5 L6 3 L0 5.5 Z" fill="#{c}"/></marker>' for c in cols]
        head = head.replace('</defs>', '\n'.join(grads + mks) + '\n</defs>')
        return head + '\n'.join(body) + '\n</svg>\n'
