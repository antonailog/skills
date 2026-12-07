#!/usr/bin/env python3
"""扫描磁盘构成 + 跟上次比 + 汇总能优化的地方，出一张报告页。只读。
用法：python3 -I report.py [<本轮目录>] [--baseline <上次的快照.json>]（不给目录就用配置里今天的那一轮）
本轮目录里要已经有 快查.json 和 mole/ 下的三份预览。
不给 --baseline 时，自动拿同级目录里最近一份 快照.json 当上次；没有就不比。
"""
import html, json, os, re, subprocess, sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import config  # noqa: E402
from quick_check import keep_paths, kept as _kept  # noqa: E402

H = str(Path.home())
GB = 1024 ** 3
NAMES = {  # 常见目录的大白话
    "/Users": "用户文件", "/Applications": "应用", "/Library": "系统资源库", "/opt": "Homebrew 等工具", "/usr": "系统命令",
    H: "你的个人目录", f"{H}/Library": "应用数据（资源库）",
    f"{H}/Library/Application Support": "应用的数据", f"{H}/Library/Containers": "沙盒应用的数据",
    f"{H}/Library/Caches": "应用缓存", f"{H}/Library/Group Containers": "应用共享数据", f"{H}/Library/Metadata": "聚焦搜索索引",
    f"{H}/.cache": "开发工具缓存", f"{H}/.codex": "Codex", f"{H}/.claude": "Claude Code", f"{H}/Desktop": "桌面",
    f"{H}/Downloads": "下载", f"{H}/Pictures": "图片", f"{H}/Movies": "影片", f"{H}/.npm": "npm 缓存", f"{H}/.gemini": "Gemini",
    f"{H}/.vscode": "VS Code 插件", f"{H}/Documents": "文稿", f"{H}/.codex/sessions": "Codex 会话记录",
    f"{H}/.claude/projects": "Claude 会话记录",
}
_ws = str(config.load()["workspace"])
if _ws != H:  # 平时放项目的目录
    NAMES.update({_ws: "工作区", f"{_ws}/.git": "工作区版本记录", f"{_ws}/.git/objects": "工作区版本记录"})
EXPAND_MIN = 4 * GB   # 大于这个的目录再往下看一层
SHOW_MIN = 1 * GB     # 环形图里单独画出来的最小块
MAX_DEPTH = 4


def analyze(path):
    r = subprocess.run(["mo", "analyze", "--json", path], capture_output=True, text=True)
    return json.loads(r.stdout)


def scan():
    """从 / 开始，大目录逐层往下，得到 {路径: 大小} 和父子关系。"""
    sizes, kids = {}, {}
    def walk(path, depth):
        d = analyze(path)
        sizes[path] = d["total_size"]
        kids[path] = []
        for e in sorted(d["entries"], key=lambda e: -e["size"]):
            if not e.get("is_dir") or e["size"] < SHOW_MIN:
                continue
            p = e["path"]
            kids[path].append(p)
            sizes[p] = e["size"]
            if e["size"] >= EXPAND_MIN and depth < MAX_DEPTH and not p.startswith(("/System", "/Volumes")):
                walk(p, depth + 1)
    walk("/", 0)
    st = os.statvfs("/")
    used = (st.f_blocks - st.f_bfree) * st.f_frsize
    return dict(date=date.today().isoformat(), total=st.f_blocks * st.f_frsize, free=st.f_bavail * st.f_frsize,
                used=used, sizes=sizes, kids=kids)


def name(p):
    if os.path.dirname(p) in (f"{H}/.claude/projects", f"{H}/.codex/sessions"):  # 会话记录按项目分的子目录
        return NAMES[os.path.dirname(p)] + "（一个项目）"
    return NAMES.get(p, os.path.basename(p) or p)


def g(b):
    return f"{b / GB:.1f}G"


# ---------- 环形图（手写 SVG，不依赖外部库） ----------
def collapse(p, sizes, kids):
    """只有一个大子目录、且几乎占满的（/Users → 你的个人目录），直接用子目录。"""
    while len(kids.get(p, [])) == 1 and sizes[kids[p][0]] >= 0.9 * sizes[p]:
        p = kids[p][0]
    return p


def sunburst(snap):
    import math
    sizes, kids, used = snap["sizes"], snap["kids"], snap["used"]
    cx = cy = 250; ring = 58; hole = 66
    palette = ["#4C78A8", "#F58518", "#54A24B", "#B279A2", "#E45756", "#72B7B2", "#EECA3B", "#9D755D"]
    out = []
    def arc(depth, a0, a1, color, label, size, path):
        r0, r1 = hole + depth * ring, hole + (depth + 1) * ring - 2
        if a1 - a0 < 0.012:
            return False
        large = 1 if a1 - a0 > math.pi else 0
        p = lambda r, a: (cx + r * math.sin(a), cy - r * math.cos(a))
        x0, y0 = p(r1, a0); x1, y1 = p(r1, a1); x2, y2 = p(r0, a1); x3, y3 = p(r0, a0)
        d = f"M{x0:.1f},{y0:.1f} A{r1},{r1} 0 {large} 1 {x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f} A{r0},{r0} 0 {large} 0 {x3:.1f},{y3:.1f}Z"
        out.append(f'<path d="{d}" fill="{color}" fill-opacity="{1 - depth * 0.22:.2f}" stroke="#fff" stroke-width="1">'
                   f'<title>{html.escape(label)}　{g(size)}（占已用 {size / used * 100:.0f}%）&#10;{html.escape(path)}</title></path>')
        # 横排文字能占多宽：顺着弧走受弧长限制，横穿圈受圈的厚度限制，按方向取两者的小值
        rm = (r0 + r1) / 2; am = (a0 + a1) / 2
        w = min(rm * (a1 - a0) / max(abs(math.cos(am)), 0.01), (r1 - r0 - 4) / max(abs(math.sin(am)), 0.01))
        n = int(w / 12)
        if n >= 2:
            tx, ty = p(rm, (a0 + a1) / 2)
            out.append(f'<text x="{tx:.1f}" y="{ty:.1f}" text-anchor="middle" dominant-baseline="middle" font-size="11" fill="#fff" pointer-events="none">{html.escape(label if len(label) <= n else label[:n - 1] + "…")}</text>')
        return True
    def children(path, a0, a1, depth, color):
        total = sizes[path]; a = a0
        for k in kids.get(path, []):
            k2 = collapse(k, sizes, kids)
            span = (a1 - a0) * sizes[k] / total if total else 0
            if arc(depth, a, a + span, color, name(k2), sizes[k2], k2) and depth < 2:
                children(k2, a, a + span, depth + 1, color)
            a += span
        if kids.get(path) and a1 - a > 0.012:
            rest = total - sum(sizes[k] for k in kids.get(path, []))
            arc(depth, a, a1, "#d9d9d9", "其他小目录", rest, f"{path} 下每个都不到 1G 的")
    a = 0.0
    for i, k in enumerate(kids["/"] + ["__other"]):
        if k == "__other":
            sz = max(used - sizes["/"], 0)
            span = 2 * math.pi * sz / used
            arc(0, a, a + span, "#9a9a9a", "系统和扫不到的", sz, "交换空间、系统卷、/private 等：整盘已用 − 扫到的")
            continue
        k2 = collapse(k, sizes, kids)
        span = 2 * math.pi * sizes[k] / used
        if arc(0, a, a + span, palette[i % len(palette)], name(k2), sizes[k2], k2):
            children(k2, a, a + span, 1, palette[i % len(palette)])
        a += span
    out.append(f'<text x="{cx}" y="{cy - 8}" text-anchor="middle" font-size="22" font-weight="600">{g(used)}</text>'
               f'<text x="{cx}" y="{cy + 16}" text-anchor="middle" font-size="12" fill="#666">已用 · 悬停看明细</text>')
    return f'<svg viewBox="0 0 500 500" width="500" height="500" role="img" aria-label="磁盘构成环形图">{"".join(out)}</svg>'


def biggest_table(snap):
    sizes, kids = snap["sizes"], snap["kids"]
    leaves = [p for p in sizes if p != "/" and not kids.get(p)]
    rows = sorted(leaves, key=lambda p: -sizes[p])[:15]
    return "".join(f"<tr><td>{html.escape(name(p))}</td><td class=p>{html.escape(p.replace(H, '~'))}</td><td class=n>{g(sizes[p])}</td></tr>" for p in rows)


# ---------- 跟上次比 ----------
def load_baseline(path):
    d = json.loads(Path(path).read_text())
    if "sizes" in d:
        return d.get("date", Path(path).parent.name), d["sizes"]
    raise SystemExit("认不出上次快照的格式")


def find_baseline(run):
    for name in ("快照.json",):
        old = sorted(p for p in run.parent.glob(f"*/{name}") if p.parent != run)
        if old:
            return old[-1]
    return None


def growth(snap, base):
    rows = []
    for p, old in base.items():
        if p in snap["sizes"]:
            rows.append((p, old, snap["sizes"][p], snap["sizes"][p] - old))
    # 只留最细的一层：父目录的变化已经能被子目录解释时，不重复列
    big = [r for r in rows if abs(r[3]) >= GB]
    paths = {r[0] for r in big}
    big = [r for r in big if not any(q != r[0] and q.startswith(r[0] + "/") for q in paths)]
    return sorted([r for r in big if r[3] > 0], key=lambda r: -r[3]), sorted([r for r in big if r[3] < 0], key=lambda r: r[3])


# ---------- 能优化的地方 ----------
def parse_size(s):
    m = re.match(r"([\d.]+)\s*(KB|MB|GB|B)", s)
    if not m:
        return 0
    return float(m.group(1)) * {"B": 1, "KB": 1024, "MB": 1024 ** 2, "GB": GB}[m.group(2)]


def mole_clean(f):
    sec, out = None, {}
    if not Path(f).exists():
        return out
    for line in Path(f).read_text().splitlines():
        if line.startswith("=== "):
            sec = line.strip("= ").strip(); continue
        if line.startswith("/") and "  # " in line:
            p, _, s = line.rpartition("  # ")
            if "counted under" in s:  # 大小已经算进上级目录了，不重复列
                continue
            out.setdefault(sec, []).append((p.strip(), parse_size(s.strip())))
    return out


def readable(p):
    """路径里第一个不像哈希的名字，往上找。"""
    parts = Path(p).parts
    for x in reversed(parts):
        if not re.fullmatch(r"[0-9a-f_-]{16,}", x, re.I):
            return x
    return parts[-1]


def strip_ansi(t):
    return re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", t)


def mole_purge(f):
    out = []
    if not Path(f).exists():
        return out
    for line in strip_ansi(Path(f).read_text()).splitlines():
        m = re.search(r"\[DRY RUN\] (.+), ([\d.]+\s*[KMG]?B)$", line.strip())
        if m:
            out.append((os.path.expanduser(m.group(1)), parse_size(m.group(2))))
    return out


def mole_installer(f):
    out = []
    if not Path(f).exists():
        return out
    for line in strip_ansi(Path(f).read_text()).splitlines():
        m = re.match(r"\s+(\S.*?)\s{2,}([\d.]+\s*[KMG]B)\s*\|\s*(\S+)", line)
        if m:
            out.append((m.group(1), parse_size(m.group(2)), m.group(3)))
    return out


SEC_PLAIN = {"User essentials": "应用缓存、日志、废纸篓", "App caches": "系统自带应用的缓存", "Browsers": "浏览器缓存",
             "Developer tools": "开发工具缓存（npm、pnpm、pip、uv、Docker……）", "Apps & utilities": "各应用的缓存",
             "Application Support": "应用数据里的日志和缓存", "App leftovers": "卸载软件的残留"}


def main():
    run = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else config.load()["rundir"]
    snap = scan()
    (run / "快照.json").write_text(json.dumps(snap, ensure_ascii=False))
    quick = json.loads((run / "快查.json").read_text())
    up, down, base_date = [], [], None
    bpath = sys.argv[sys.argv.index("--baseline") + 1] if "--baseline" in sys.argv else find_baseline(run)
    if bpath:
        base_date, base = load_baseline(bpath)
        up, down = growth(snap, base)
    keep = keep_paths()
    kept = lambda p: _kept(p, keep)

    clean = {sec: [x for x in items if not kept(x[0])] for sec, items in mole_clean(run / "mole/clean-list.txt").items()}
    purge = [x for x in mole_purge(run / "mole/purge-dry.txt") if not kept(x[0])]
    inst = mole_installer(run / "mole/installer-dry.txt")

    # 可优化清单（报告里只是一览；每项的安全检查和你的确认在选择页）
    opt = []
    qpaths = [it["path"] for it in quick["items"]]
    for sec, items in clean.items():
        items = [x for x in items if not any(x[0].startswith(q) for q in qpaths)]
        s = sum(x[1] for x in items)
        if s >= 50 * 1024 ** 2:
            top = sorted(items, key=lambda x: -x[1])[:3]
            opt.append(("缓存", SEC_PLAIN.get(sec, sec), s, "、".join(f"{readable(p)} {g(sz)}" for p, sz in top)))
    for it in quick["items"]:
        if not it["keep"] and it["action"] != "只报告" and it["real"] != 0:
            opt.append(("要你自己做" if it["action"] == "你自己做" else "缓存", it["name"], it["real"] or 0, it["plain"]))
    ps = sum(x[1] for x in purge)
    if ps:
        top = sorted(purge, key=lambda x: -x[1])[:3]
        opt.append(("项目构建产物", f"{len(purge)} 个 node_modules、.next、dist 等", ps, "、".join(f"{p.replace(H, '~')} {g(s)}" for p, s in top)))
    for n_, s, where in inst:
        opt.append(("安装包", n_, s, f"在 {where}，装好了就用不上"))
    opt = [o for o in opt if o[2] >= 0.05 * GB or o[0] != "安装包"]
    opt.sort(key=lambda o: -o[2])

    def gr(rows, sign):
        return "".join(f"<tr><td>{html.escape(name(p))}</td><td class=p>{html.escape(p.replace(H, '~'))}</td><td class=n>{g(o)}</td><td class=n>{g(n_)}</td><td class='n {sign}'>{'+' if d > 0 else '−'}{g(abs(d))}</td></tr>" for p, o, n_, d in rows) or "<tr><td colspan=5>无</td></tr>"

    page = f"""<!doctype html><html lang=zh><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>磁盘报告 {snap['date']}</title><style>
body{{font:14px/1.6 -apple-system,"PingFang SC",sans-serif;color:#222;max-width:1100px;margin:32px auto;padding:0 24px}}
h1{{font-size:22px;margin:0 0 4px}} h2{{font-size:17px;margin:36px 0 10px}} .sub{{color:#666}}
.top{{display:flex;gap:32px;align-items:flex-start;flex-wrap:wrap}} table{{border-collapse:collapse;width:100%}}
td,th{{padding:5px 8px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}} th{{color:#666;font-weight:500}}
.n{{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}} .p{{color:#888;font-size:12px;word-break:break-all}}
.up{{color:#c0392b}} .down{{color:#2e7d32}} .go{{display:inline-block;margin-top:12px;padding:8px 16px;background:#222;color:#fff;border-radius:6px;text-decoration:none}}
.k{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}} .k div{{background:#f6f6f4;border-radius:8px;padding:12px}} .k b{{font-size:20px;display:block}}
</style></head><body>
<h1>磁盘报告 · {snap['date']}</h1>
<div class=k><div><b>{g(snap['free'])}</b>可用（共 {g(snap['total'])}）</div>
<div><b>{g(sum(o[2] for o in opt))}</b>能优化的合计（按路径算，确认时再按实际能腾估）</div>
<div><b>{len(up)}</b>个目录比上次（{base_date or '无'}）涨了 1G 以上</div></div>
<a class=go href="选择页.html">去确认清哪些 →</a>
<h2>文件构成</h2><div class=top>{sunburst(snap)}
<div style="flex:1;min-width:340px"><table><tr><th>最大的 15 块</th><th></th><th class=n>大小</th></tr>{biggest_table(snap)}</table></div></div>
<h2>比上次（{base_date or '无'}）变大的</h2><table><tr><th>目录</th><th></th><th class=n>上次</th><th class=n>这次</th><th class=n>变化</th></tr>{gr(up, 'up')}</table>
<p class=sub>只列最细的那一层：父目录的变化由下面的子目录构成时，父目录不重复列。</p>
<h2>比上次变小的</h2><table><tr><th>目录</th><th></th><th class=n>上次</th><th class=n>这次</th><th class=n>变化</th></tr>{gr(down, 'down')}</table>
<h2>可以优化的地方</h2><table><tr><th>类型</th><th>什么</th><th class=n>大小</th><th>明细</th></tr>
{''.join(f"<tr><td>{html.escape(a)}</td><td>{html.escape(b)}</td><td class=n>{g(c)}</td><td class=p>{html.escape(d)}</td></tr>" for a, b, c, d in opt)}</table>
</body></html>"""
    (run / "报告.html").write_text(page)
    print(run / "报告.html")


if __name__ == "__main__":
    main()
