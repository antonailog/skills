#!/usr/bin/env python3
"""选择页：把这一轮快查、Mole 预览（和深查）的候选做成一页，你点选确认。只读，不删任何东西。
用法：python3 -I choice_page.py [<本轮目录>] [--extra <深查.json>]（不给目录就用配置里今天的那一轮）
本轮目录里要有 快查.json 和 mole/ 下的三份预览。
写出 选择页.html，和 候选.json（每题每个选项要删哪些路径、跑什么命令、要先退出什么应用；apply.py 照它做）。
深查.json 的格式见 references/deep-scan.md。
"""
import hashlib, json, os, plistlib, re, subprocess, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import config  # noqa: E402
from quick_check import du, busy, kept as _kept, norm  # noqa: E402
from report import mole_clean, mole_purge, mole_installer  # noqa: E402

H = str(Path.home())
GB, MB = 1024 ** 3, 1024 ** 2
CONF = config.load()
WS = CONF["workspace"]
BN = CONF["backup_name"]  # 备份盘的叫法
HAS_BACKUP = bool(CONF["backup_mount"])
TEMPLATE = Path(__file__).resolve().parent.parent / "assets/choice-page.html"


def fmt(b):
    if b is None:
        return "清完才知道"
    return f"{b / GB:.1f}G" if b >= GB else f"{max(b / MB, 1):.0f}M"


def short(p):
    return str(p).replace(str(WS) + "/", "").replace(H, "~") if str(WS) != H else str(p).replace(H, "~")


def keep_rows():
    """不动清单：[(什么, [路径], 定的时间)]。"""
    md = CONF["handbook"].read_text() if CONF["handbook"].exists() else ""
    if "## 你定了不动的" not in md:
        return []
    sec = md.split("## 你定了不动的", 1)[1].split("\n## ", 1)[0]
    rows = []
    for line in sec.splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 3 and cells[0] not in ("什么", "---"):
            rows.append((cells[0], [os.path.expanduser(m) for m in re.findall(r"`([~/][^`]+)`", cells[1])], cells[2]))
    return rows


def last_change(proj):
    """项目里除了依赖和构建产物以外，最近一次改文件的时间。"""
    skip = {"node_modules", ".next", ".git", "venv", ".venv", "dist", "build", ".worktrees", "__pycache__"}
    newest = 0
    for root, dirs, files in os.walk(proj):
        dirs[:] = [d for d in dirs if d not in skip]
        for f in files:
            try:
                newest = max(newest, os.stat(os.path.join(root, f)).st_mtime)
            except OSError:
                pass
    return newest


def card(what, size, impact, back, where, used=None, extra=None):
    """选择页左边的说明卡。used 为 None 表示这项没查占用（执行前会查）。"""
    L = [f"**是什么**：{what}", f"**多大**：{size}", f"**删了会怎样**：{impact}", f"**怎么找回**：{back}"]
    L += extra or []
    if used is not None:
        L.append(f"**现在有没有程序在用**：{'、'.join(used) if used else '没有'}")
    if len(where) > 8:  # 太多处时往上合并，直到不超过 8 个目录，标处数
        parts = [Path(w).parts for w in where]
        depth = max(map(len, parts))
        while depth > 1 and len({p[:depth] for p in parts}) > 8:
            depth -= 1
        n = {}
        for p in parts:
            k = str(Path(*p[:depth]))
            n[k] = n.get(k, 0) + 1
        where = [w + (f"（{c} 处）" if c > 1 else "") for w, c in sorted(n.items(), key=lambda x: -x[1])]
    L.append("**在哪**：\n\n" + "\n".join(f"- `{short(w)}`" for w in where[:8]) + (f"\n- ……共 {len(where)} 处" if len(where) > 8 else ""))
    return "\n\n".join(L)


def opt(v, name, gist, rec=False):
    return dict(v=v, name=name, gist=gist, **({"rec": 1} if rec else {}))


# Mole 清理预览里的缓存，按来源起个人能看懂的名字
CACHE_LABEL = [("GeoServices", "地图缓存"), ("Adobe", "Adobe 的缓存和日志"), ("CreativeCloud", "Adobe 的缓存和日志"),
               ("yuque", "语雀"), ("baidunetdisk", "百度网盘"), ("obsidian", "Obsidian"), ("讯飞", "讯飞听见"),
               ("Code/CachedData", "VS Code 旧版本留下的缓存"), ("GoogleUpdater", "Chrome 更新包缓存"),
               ("TickTick", "滴答清单日志"), ("CleanMyMac", "CleanMyMac 日志"), ("prisma", "prisma 引擎下载"),
               ("tenvideo", "腾讯视频"), ("/Library/Logs/", "各应用的日志"), ("com.apple.", "系统自带应用的缓存")]
MEDIA = (".m4a", ".mp3", ".wav", ".mov", ".mp4", ".jpg", ".jpeg", ".png", ".heic", ".pdf", ".docx", ".md")


def hid(prefix, s):
    """题目编号：同名的两道题也不会撞。"""
    return prefix + hashlib.sha1(str(s).encode()).hexdigest()[:8]


# 构建产物的种类：叫法、删了会怎样、能不能自动生成回来
ARTIFACT = {
    "node_modules": ("依赖包", "要再开发时先装一次依赖（npm install，一两分钟）", True),
    ".next": ("构建缓存", "下次启动开发服务慢一两分钟", True),
    "dist": ("构建出来的页面", "要看页面时重新构建一次", True),
    "build": ("构建出来的文件", "要用时重新构建一次", True),
    "target": ("编译产物", "要用时重新编译", True),
    ".astro": ("构建缓存", "自动生成", True),
    "__pycache__": ("Python 缓存", "自动生成", True),
    ".pytest_cache": ("测试缓存", "自动生成", True),
    ".venv": ("Python 虚拟环境", "要重建虚拟环境、重装依赖；当初手工装的包可能装不回来", False),
    "venv": ("Python 虚拟环境", "要重建虚拟环境、重装依赖；当初手工装的包可能装不回来", False),
    "vendor": ("第三方依赖", "要重新拉依赖", False),
    "Pods": ("iOS 第三方依赖", "要重新 pod install", False),
}
# 这些地方的构建产物一律不碰：云盘里删了会同步到别的设备，agent 的 worktree 可能正在用
NO_TOUCH = [norm(p) for p in ("~/Library/CloudStorage", "~/.claude/worktrees", "~/.codex/worktrees", "~/.t3/worktrees")]
INSTALLER_OK = (".dmg", ".pkg")   # 只有这两种才可能是「装好了就没用」的安装包；zip、iso 可能是导出或备份


PLATFORM = ("macos", "osx", "mac", "arm64", "aarch64", "universal", "intel", "x64", "x8664", "darwin")


def app_key(s, installer=False):
    """整个名字去掉空格和符号比，不只比第一个词（Google-Photos-backup 不会配上 Google Chrome）。
    安装包文件名去掉版本号和平台词：WeChatMac-4.1.13.8.dmg → wechat，tracememo-2.7.1-arm64.dmg → tracememo。"""
    s = s.lower()
    if installer:
        s = re.sub(r"\.(dmg|pkg|zip|iso|xip)$", "", s)
        s = "".join(w for w in re.split(r"[-_ .]", s) if w and not re.search(r"\d", w) and w not in PLATFORM)
        for w in PLATFORM:
            if s.endswith(w) and len(s) > len(w):
                s = s[: -len(w)]
    return re.sub(r"[^a-z0-9]", "", s)


def find_file(name, roots):
    hits = []
    for r in roots:
        for root, dirs, files in os.walk(r):
            dirs[:] = [d for d in dirs if not d.startswith(".")]
            if name in files:
                hits.append(os.path.join(root, name))
    return hits


def main():
    run = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else CONF["rundir"]
    quick = json.loads((run / "快查.json").read_text())
    date = quick["date"]
    rows = keep_rows()
    keep = [norm(p) for _, ps, _ in rows for p in ps]
    kept = lambda p: _kept(p, keep)
    qi = {i["name"]: i for i in quick["items"] if not i["keep"]}
    ps_out = subprocess.run(["ps", "-axo", "command"], capture_output=True, text=True).stdout
    skipped, notes, Q, cand, items = [], [], [], [], []

    def warn_for(word):
        """不动清单里写到这个应用名的行（按整词比，Arc 不会配上 Archive）。"""
        pat = re.compile(rf"(?<![A-Za-z]){re.escape(word)}(?![A-Za-z])")
        return [{"warn": f"你 {d} 定过不动：{w}"} for w, _, d in rows if pat.search(w)]

    def add(q, size, actions):
        assert q["id"] not in {x["id"] for x in Q}, "题目编号重复：" + q["id"]
        shorts = {x["short"] for x in Q}
        base, n = q["short"], 2
        while q["short"] in shorts:   # 短名撞了就加序号，贴回来时才对得上
            q["short"] = f"{base}（{n}）"; n += 1
        q["last"] = next(o["v"] for o in q["options"] if o.get("rec"))
        q["size"] = size   # 列表里显示「能腾多少」
        Q.append(q)
        cand.append(dict(n=len(Q), id=q["id"], short=q["short"], size=size, default=q["last"],
                         options={o["v"]: o["name"] for o in q["options"]}, actions=actions))

    raw = mole_clean(run / "mole/clean-list.txt")
    clean = [(p, s, sec) for sec, xs in raw.items() for p, s in xs]
    skipped += [f"{short(p)}（{fmt(s)}）" for p, s, _ in clean if kept(p) and s >= 50 * MB]
    clean = [(p, s, sec) for p, s, sec in clean if s > 0 and not kept(p)]

    # ---------- 一 · 常规缓存：合成一题（不含卸载残留） ----------
    routine, paths, cmds = [], [], []
    for i in qi.values():
        if i["routine"] and i["action"] == "删":
            routine.append((i["name"], i["real"], i["plain"]))
            if i.get("cmd"):
                cmds.append(i["cmd"])
            paths += i.get("targets", [])
    special = ("/Arc/", "Caches/Arc", "/.Trash/", "/.vscode/extensions/", "/.next/")
    covered = [norm(i["path"]) for i in quick["items"]]
    groups = {}
    for p, s, sec in clean:
        if sec == "App leftovers" or any(k in p for k in special) or _kept(p, covered):
            continue
        label = next((lab for k, lab in CACHE_LABEL if k in p), "其他应用的小缓存")
        groups.setdefault(label, [0, []])
        groups[label][0] += s
        groups[label][1].append(p)
    for label, (s, ps) in groups.items():
        routine.append((label, s, "应用自己的缓存和日志"))
        paths += ps
    if routine:
        total = sum(s or 0 for _, s, _ in routine)
        table = "\n".join(f"| {n} | {fmt(s)} | {t} |" for n, s, t in sorted(routine, key=lambda r: -(r[1] or 0)))
        add(dict(id="routine", group=0, short="常规缓存", title=f"常规缓存 {len(routine)} 样，合计约 {fmt(total)}，清不清？",
                 tip="大小是实际能腾的：旧版本只算不是现用的，pnpm 只清没有项目在用的包；正在用的文件执行时跳过。",
                 md=f"删了都会自动重新生成，不影响任何项目和资料；代价是下次用到时重新下载、第一次打开慢一点。\n\n| 什么 | 能腾 | 是什么 |\n| --- | --- | --- |\n{table}",
                 options=[opt("del", "全清", f"腾约 {fmt(total)}；下次用到时重新下载", True), opt("keep", "这次都不清", "一点不腾")]),
            total, {"del": dict(how="先跑命令，再删其余路径；被占用的跳过", cmds=cmds, paths=paths)})

    # ---------- 二 · 逐项定 ----------
    left = [(p, s) for p, s, sec in clean if sec == "App leftovers"]
    if sum(s for _, s in left) >= 50 * MB:
        s = sum(x for _, x in left)
        items.append((s, dict(id="leftover", group=1, short="卸载残留", title=f"已经卸载的软件留下的数据 {len(left)} 处，{fmt(s)}，删不删？",
            md=card("软件卸载以后留在资源库里的数据目录（Mole 按「应用已经不在 /Applications 里」判断）", fmt(s),
                    "这些软件的设置和本地数据没了；要是软件装在别处、或者以后还要重装，里面可能有只此一份的东西",
                    "找不回", [p for p, _ in sorted(left, key=lambda x: -x[1])]),
            options=[opt("del", "删", f"腾约 {fmt(s)}；确定这些软件不用了再选"), opt("keep", "不动", "一点不腾", True)]),
            {"del": dict(how="直接删；被占用的跳过", paths=[p for p, _ in left])}))

    i = qi.get("VS Code 图片缓存")
    if i:
        cmd = "rm -rf ~/Library/Application\\ Support/Code/WebStorage/*/CacheStorage"
        items.append((i["real"], dict(id="vscode", group=1, short="VS Code 图片缓存",
            title=f"VS Code 图片缓存 {fmt(i['real'])}，要你退出 VS Code 后自己跑一行命令",
            md=card("VS Code 里插件显示图片时存的临时副本", fmt(i["real"]), "设置、插件、登录都不受影响；插件里的图第一次显示慢一点",
                    "不用找回，用到时自己会重新存", i.get("targets") or [i["path"]], extra=[f"**要你做**：完全退出 VS Code（菜单 Code → 退出），打开「终端」粘贴：\n\n```\n{cmd}\n```"]),
            options=[opt("self", "我自己跑", f"腾约 {fmt(i['real'])}；要先退出 VS Code，这个会话也会断", True), opt("keep", "这次不管", "一点不腾")]),
            {"self": dict(how="收尾时把命令给你", self_cmd=cmd)}))

    arc = [(p, s) for p, s, _ in clean if "/Arc/" in p or "Caches/Arc" in p]
    a = qi.get("Arc 网页缓存")
    if a and not any(_kept(p, [norm(a["path"])]) for p, _ in arc):
        arc.append((a["path"], a["real"]))
    if arc:
        s = sum(x for _, x in arc)
        w = warn_for("Arc")
        items.append((s, dict(id="arc", group=1, short="Arc 缓存", title=f"Arc 浏览器的网页缓存 {fmt(s)}，退出 Arc 后删不删？",
            hist=w,
            md=card("Arc 打开网页时存下的图片、脚本、离线数据", fmt(s), "登录、书签、标签页都在；网页第一次打开慢一点，个别网站的离线数据要重新下",
                    "不用找回，打开网页会重新存", [p for p, _ in sorted(arc, key=lambda x: -x[1])], ["Arc 正开着"] if "Arc.app/" in ps_out else []),
            options=[opt("del", "退出 Arc 后删", f"腾约 {fmt(s)}；要你先退出 Arc", not w),
                     opt("keep", "不动", "照你以前定的" if w else "一点不腾", bool(w))]),
            {"del": dict(how="等你退出 Arc 再删", quit="Arc", paths=[p for p, _ in arc])}))

    ext = Path(H) / ".vscode/extensions"
    try:   # VS Code 自己记着装的是哪一版；有这份清单就以它为准
        current = {e["relativeLocation"] for e in json.loads((ext / "extensions.json").read_text()) if e.get("relativeLocation")}
    except (OSError, ValueError, KeyError, TypeError):
        current = None
    if not current:   # 清单是空的或者是老格式：退回「每个插件留编号最大的那版」
        current = None
    vers = {}
    for d in ext.iterdir() if ext.exists() else []:
        m = re.match(r"(.+?)-(\d+(?:\.\d+)+)(-.*)?$", d.name)
        if m and d.is_dir():
            vers.setdefault(m.group(1) + (m.group(3) or ""), []).append((tuple(int(x) for x in m.group(2).split(".")), d))
    old, running = [], []
    for vs in vers.values():
        vs.sort()
        for _, d in vs if current is not None else vs[:-1]:
            if current is not None and d.name in current:
                continue
            (running if d.name in ps_out else old).append(d)
    if old:
        s = sum(du(d) for d in old)
        items.append((s, dict(id="ext", group=1, short="VS Code 旧版插件", title=f"VS Code 插件的旧版本 {len(old)} 个，{fmt(s)}，删不删？",
            md=card("插件自动升级后留下的旧版本（Claude Code 插件每版约 400M）", fmt(s), "没有影响，VS Code 用的是它清单里记着的那一版",
                    "不用找回；真要退回旧版，在 VS Code 插件页「安装其他版本」", [str(d) for d in old], [],
                    extra=[f"**留着的**：VS Code 现在用的每个插件，和还有会话在用的旧版（{'、'.join(d.name for d in running) or '无'}），等那些会话关了下次再清"]),
            options=[opt("del", "删", f"腾约 {fmt(s)}", True), opt("keep", "不动", "一点不腾")]),
            {"del": dict(how="删之前再看一次有没有会话在用", paths=[str(d) for d in old])}))

    c = qi.get("Claude 会话临时目录")
    if c:
        items.append((c["real"], dict(id="ctmp", group=1, short="Claude 会话临时文件", title=f"做完的 Claude 会话留下的临时文件 {fmt(c['real'])}，删不删？",
            md=card("Claude Code 每个会话的草稿区：截图、下载的参考文件、中间结果", f"{fmt(c['real'])}（整个目录 {fmt(c['size'])}，24 小时内还在动的、找不到会话记录的都不算）",
                    "做完的会话里的截图和中间文件没了；要留的东西本来就该放进项目里", "找不回", c["targets"]),
            options=[opt("del", "删做完的", f"腾约 {fmt(c['real'])}", True), opt("keep", "不动", "一点不腾")]),
            {"del": dict(how="只删 24 小时没动过的会话，执行时再核对一次", paths=c["targets"])}))

    apps = {app_key(x.stem): x for x in Path("/Applications").glob("*.app")}
    for k_, (name, s, where) in enumerate(mole_installer(run / "mole/installer-dry.txt")):
        hits = find_file(name, [Path(H, where)] if Path(H, where).is_dir() else [Path(H, "Downloads")])
        k = app_key(name, installer=True)
        app = apps.get(k) if k else None
        # 文件名里要有版本号，才像下载来的安装包；自己做的 .dmg 备份通常没有
        ok = name.lower().endswith(INSTALLER_OK) and app is not None and len(hits) == 1 and bool(re.search(r"\d", name))
        ver = ""
        if app:
            try:
                ver = plistlib.load(open(app / "Contents/Info.plist", "rb")).get("CFBundleShortVersionString", "")
            except (OSError, ValueError):
                pass
        what = (f"{app.stem} 的安装包，已经装好了（{app.stem} {ver}）" if ok else
                f"安装包或压缩包，{'本机找到同名的应用 ' + app.stem + '，但它不是 .dmg/.pkg，可能是导出或备份' if app else '本机没找到对应的应用'}")
        items.append((s, dict(id=hid("dmg-", f"{name}|{where}|{k_}"), group=1, short=f"安装包 {name}",
            title=f"下载里的 {name}，{fmt(s)}，删不删？",
            md=card(what, fmt(s), "已经装好的应用不受影响" if ok else "要是里面是导出或备份，就没了", "官网重新下载" if ok else "找不回",
                    hits or [name]),
            options=[opt("del", "删", f"腾约 {fmt(s)}", ok), opt("keep", "不动", "一点不腾", not ok)]),
            {"del": dict(how="直接删", paths=hits[:1] if len(hits) == 1 else [])}))

    trash = Path(H) / ".Trash"
    try:
        files = [f for f in trash.iterdir() if f.name != ".DS_Store"] if trash.exists() else []
    except OSError:
        files = []
        notes.append("读不了废纸篓：终端或编辑器要在「系统设置 → 隐私与安全性 → 完全磁盘访问权限」里打开")
    if files:
        s = du(trash)
        media = any(f.suffix.lower() in MEDIA or f.is_dir() for f in files)
        when = time.strftime("%m-%d", time.localtime(max(f.lstat().st_mtime for f in files)))
        fs = [str(f) for f in files]
        items.append((s, dict(id="trash", group=1, short="废纸篓", title=f"废纸篓里 {len(files)} 个文件，{fmt(s)}，清不清？",
            md=card(f"你扔进废纸篓的东西，最近一次是 {when}", fmt(s), "彻底没了", f"清空后找不回；传了{BN}的从{BN}拷回" if HAS_BACKUP else "清空后找不回", fs),
            options=[opt("del", "清空", f"腾约 {fmt(s)}；彻底删", not media)]
                    + ([opt("nas", f"先传{BN}再清", f"本机腾出来，{BN}留一份")] if HAS_BACKUP else [])
                    + [opt("keep", "不动", "一点不腾", media)]),
            {"del": dict(how="清空废纸篓", paths=fs), "nas": dict(how=f"传{BN}，核对一致再删", nas=f"文件备份/废纸篓-{date}", paths=fs)}))

    # ---------- 三 · 项目构建产物 ----------
    builds = [(os.path.expanduser(p), s) for p, s in mole_purge(run / "mole/purge-dry.txt")]
    builds += [(p, s) for p, s, _ in clean if "/.next/" in p]
    skipped += [f"{short(p)}（{fmt(s)}）" for p, s in builds if kept(p) and s >= 50 * MB]
    nt = [(p, s) for p, s in builds if not kept(p) and _kept(p, NO_TOUCH)]
    if nt:
        notes.append(f"云盘和 agent worktree 里的构建产物 {len(nt)} 处、{fmt(sum(s for _, s in nt))}：这些地方不碰")
    builds = [(p, s) for p, s in builds if not kept(p) and not _kept(p, NO_TOUCH)]
    changed = {}

    def recent(projdir):
        if norm(projdir) in (norm(H), "/") or len(Path(projdir).parts) <= 3:   # 认不出项目在哪，当成最近还在改，不默认删
            return time.time()
        if projdir not in changed:
            changed[projdir] = last_change(projdir)
        return changed[projdir]

    small, fresh = [], []
    for p, s in builds:
        parts = Path(p).parts
        idx = max((k for k, x in enumerate(parts) if x in ARTIFACT), default=None)
        kind = parts[idx] if idx is not None else Path(p).name
        label, impact, regen = ARTIFACT.get(kind, ("构建产物", "要用时重新生成", True))
        projdir = Path(*parts[:idx]) if idx else Path(p).parent
        t = recent(projdir)
        days = (time.time() - t) / 86400
        if regen and s < 100 * MB:
            (small if days > 14 else fresh).append((p, s))
            continue
        if not regen and s < 20 * MB:
            continue
        used = busy(p)
        rec_del = regen and days > 14 and not used
        items.append((s, dict(id=hid("b-", p), group=2, short=f"{short(projdir)} 的 {kind}",
            title=f"「{short(projdir)}」的{label} {fmt(s)}，删不删？",
            md=card(f"项目「{short(projdir)}」的{label}（{kind}）", fmt(s), impact, "重新安装或构建" if regen else "重新安装，未必装得回原样", [p], used,
                    extra=[f"**项目最近一次改动**：{time.strftime('%m-%d', time.localtime(t))}（{days:.0f} 天前）"]),
            options=[opt("del", "删", f"腾约 {fmt(s)}；{impact}", rec_del),
                     opt("keep", "不动", "一点不腾" if rec_del else ("最近还在改，留着" if regen else "装不回来的风险，留着"), not rec_del)]),
            {"del": dict(how="没被占用、不是 git 跟踪的才删", paths=[p])}))
    if fresh:
        notes.append(f"最近两周还在改的项目里的零碎构建产物 {len(fresh)} 处、{fmt(sum(s for _, s in fresh))}：这次不列")
    if small:
        s = sum(x for _, x in small)
        sp = [p for p, _ in sorted(small, key=lambda x: -x[1])]
        items.append((s, dict(id="b-small", group=2, short="零碎构建产物", title=f"两周没动的项目里零碎的构建产物 {len(small)} 处，合计 {fmt(s)}，删不删？",
            md=card("Python 缓存（__pycache__）、测试缓存、构建出来的页面（dist）、小的依赖目录，每处都不到 100M，所在项目两周没改过", fmt(s),
                    "没有影响，用到时重新生成、重新构建或重装依赖", "重新生成", sp),
            options=[opt("del", "删", f"腾约 {fmt(s)}", True), opt("keep", "不动", "一点不腾")]),
            {"del": dict(how="git 跟踪的不删，其余直接删", paths=sp)}))

    # ---------- 深查的结果（按需） ----------
    if "--extra" in sys.argv:
        for x in json.loads(Path(sys.argv[sys.argv.index("--extra") + 1]).read_text()):
            x["paths"] = [p for p in x["paths"] if not kept(p)]
            if not x["paths"]:
                continue
            s = x.get("size") or sum(du(p) for p in x["paths"])
            if x.get("default") == "nas" and not (x.get("only_copy") and HAS_BACKUP):
                x["default"] = "keep"
            ops = [opt("del", "删", f"腾约 {fmt(s)}", x["default"] == "del")]
            acts = {"del": dict(how="直接删", paths=x["paths"])}
            if x.get("only_copy") and HAS_BACKUP:
                ops.append(opt("nas", f"先传{BN}再删", f"本机腾出来，{BN}留一份", x["default"] == "nas"))
                acts["nas"] = dict(how=f"传{BN}，核对一致再删", nas=x.get("nas_dest", f"文件备份/{x['name']}"), paths=x["paths"])
            ops.append(opt("keep", "不动", "一点不腾", x["default"] not in ("del", "nas")))
            items.append((s, dict(id=hid("x", x["name"] + "|".join(x["paths"])), group=1, short=x["name"], title=f"{x['name']} {fmt(s)}，怎么处理？",
                md=card(x["what"], fmt(s), x["impact"], x["back"], x["paths"], extra=[f"**最近一次改动**：{x['last']}"] if x.get("last") else None),
                options=ops), acts))

    for s, q, act in sorted(items, key=lambda x: (x[1]["group"], -x[0])):
        add(q, s, act)

    # 没有选项的「知道就行」放在最后：复制出来的题号要和 候选.json 的 n 对得上
    m = re.search(r"used = ([\d.]+)M", quick["swap"])
    if m and float(m.group(1)) > 4096:
        Q.append(dict(id="swap", group=3, short="交换空间", title=f"交换空间占着 {float(m.group(1)) / 1024:.0f}G，重启电脑能还回来",
                      stage=False, body=["内存不够时系统写到磁盘上的临时数据，只有重启才会清掉。", "不急的话，哪天顺手重启一次就行；不用在这页选。"]))

    done = [f"你定了不动、这次跳过的：{x}" for x in skipped] + notes
    title = f"磁盘清理 {date}｜确认清哪些"
    PAGE = dict(id=f"disk-cleanup-{date}", title=title, sub="默认做法都选好了，只改不同意的；点行首的箭头看说明",
                cols=["哪一项", "能腾", "怎么做"], unit="bytes", total=dict(text="照现在的选择能腾约", on=["del", "nas"]),
                tally={"del": "删", "nas": f"先传{BN}", "self": "你自己跑", "keep": "不动"},   # 不在里面的做法算进最后一个「不动」
                groups=["一 · 常规缓存", "二 · 逐项定", "三 · 项目构建产物", "四 · 知道就行"], done=done, questions=Q)
    tpl = TEMPLATE.read_text()
    a0 = tpl.find("const PAGE = {")
    b0 = tpl.find("\n};\n", a0) + 3 if a0 >= 0 else 2
    if a0 < 0 or b0 < 3:   # 模板里整段替换的边界：从 const PAGE = { 到第一个单独一行的 };
        sys.exit(f"{TEMPLATE} 里找不到 const PAGE = {{ … 单独一行的 }}; 这一段，模板被改坏了")
    page = tpl[:a0] + "const PAGE = " + json.dumps(PAGE, ensure_ascii=False, indent=1).replace("<", "\\u003c") + ";" + tpl[b0:]
    (run / "选择页.html").write_text(page)
    (run / "候选.json").write_text(json.dumps(dict(title=title, date=date, items=cand), ensure_ascii=False, indent=1))
    print(run / "选择页.html", f"{len(Q)} 题，跳过不动清单里的 {len(skipped)} 处")


if __name__ == "__main__":
    main()
