#!/usr/bin/env python3
"""扫描磁盘构成 + 跟上次比 + 汇总能优化的地方，出一张报告页。只读。
用法：python3 -I report.py [<本轮目录>] [--baseline <上次的快照.json>]（不给目录就用配置里今天的那一轮）
本轮目录里要已经有 快查.json 和 mole/ 下的三份预览。
不给 --baseline 时，自动拿同级目录里最近一份 快照.json 当上次；没有就不比。
"""
import json, os, re, subprocess, sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import config  # noqa: E402
from quick_check import keep_paths, kept as _kept  # noqa: E402

H = str(Path.home())
GB = 1024 ** 3
NAMES = {  # 常见目录的大白话
    "/": "整个磁盘",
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
            opt.append(("要你自己做" if it["action"] == "你自己做" else "缓存", it["name"], it["real"], it["plain"]))   # real 为 None：清完才知道
    ps = sum(x[1] for x in purge)
    if ps:
        top = sorted(purge, key=lambda x: -x[1])[:3]
        opt.append(("项目构建产物", f"{len(purge)} 个 node_modules、.next、dist 等", ps, "、".join(f"{p.replace(H, '~')} {g(s)}" for p, s in top)))
    for n_, s, where in inst:
        opt.append(("安装包", n_, s, f"在 {where}，装好了就用不上"))
    opt = [o for o in opt if o[0] != "安装包" or o[2] >= 0.05 * GB]
    opt.sort(key=lambda o: -(o[2] or 0))

    # ---------- 填进页面模板 ----------
    used, free, total = snap["used"], snap["free"], snap["total"]
    prev = json.loads(Path(bpath).read_text()) if bpath else {}
    def swap_used(q):
        m = re.search(r"used = ([\d.]+)M", (q or {}).get("swap", ""))
        return float(m.group(1)) * 1024 ** 2 if m else None
    prev_quick = Path(bpath).parent / "快查.json" if bpath else None
    sw, sw0 = swap_used(quick), swap_used(json.loads(prev_quick.read_text()) if prev_quick and prev_quick.exists() else None)
    def delta(d, good_up):
        if d is None:
            return None
        if abs(d) < 0.05 * GB:
            return ["flat", "持平"]
        return ["up" if (d > 0) == good_up else "down", ("+" if d > 0 else "−") + g(abs(d))]
    since = f"比上次（{base_date}）" if base_date else "第一轮"
    kpis = [
        dict(label="可用空间", value=g(free), icon="drive", tone="blue", caption=since,
             delta=delta(free - prev["free"], True) if "free" in prev else None, hint=f"共 {g(total)}，已用 {g(used)}"),
        dict(label="能优化的", value=g(sum(o[2] or 0 for o in opt)), icon="spark", tone="violet", caption="按路径加起来",
             hint="按路径相加的合计；实际能腾多少在选择页里按版本、会话去重后再算"),
        dict(label="涨了 1G 以上", value=f"{len(up)} 处", icon="trend", tone="amber",
             caption=f"合计 +{g(sum(r[3] for r in up))}" if up else ("没有" if base_date else "没有可比的上一轮"),
             hint="只列最细的那一层：父目录的增长已经由子目录说明时，父目录不重复列"),
        dict(label="交换空间", value=g(sw) if sw else "—", icon="swap", tone="rose", caption="重启能还回来",
             delta=delta(sw - sw0, False) if sw and sw0 else None, hint="内存不够时写到磁盘上的临时数据，只有重启才会清掉"),
    ]
    sizes, kids = snap["sizes"], snap["kids"]
    leaves = [p for p in sizes if p != "/" and not kids.get(p)]
    data = dict(date=snap["date"], base_date=base_date, home=H, used=used, free=free, total=total, kpis=kpis,
                tree={p: dict(n=name(p), s=s, k=[k for k in kids.get(p, []) if k in sizes]) for p, s in sizes.items()},
                biggest=[dict(p=p, name=name(p), size=sizes[p]) for p in sorted(leaves, key=lambda p: -sizes[p])[:15]],
                up=[dict(p=p, name=name(p), old=o, now=n_, d=d) for p, o, n_, d in up],
                down=[dict(p=p, name=name(p), old=o, now=n_, d=d) for p, o, n_, d in down],
                opt=[dict(type=a, name=b, size=c, detail=d) for a, b, c, d in opt])
    tpl = (Path(__file__).resolve().parent.parent / "assets/report.html").read_text()
    if "const D = __DATA__;" not in tpl:
        raise SystemExit("报告页模板里找不到 const D = __DATA__; 这一行，模板改过了？")
    page = tpl.replace("const D = __DATA__;", "const D = " + json.dumps(data, ensure_ascii=False).replace("<", "\\u003c") + ";", 1)
    (run / "报告.html").write_text(page)
    print(run / "报告.html")


if __name__ == "__main__":
    main()
