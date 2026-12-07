#!/usr/bin/env python3
"""快查：量这台 Mac 上常见的大头，算实际能腾多少，写出 快查.json。只读，不删任何东西。
用法：python3 -I quick_check.py [<本轮目录>]（不给就用配置里今天的那一轮）
每一项记下：targets（执行时真要删的路径）或 cmd（执行时跑的命令），按路径算的 size，实际能腾的 real。
"""
import glob, json, os, plistlib, re, subprocess, sys, time
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import config  # noqa: E402

H = Path.home()


def du(p):
    """按路径算的大小（字节）；不存在返回 0。APFS 克隆会被重复计算。"""
    if not Path(p).exists():
        return 0
    r = subprocess.run(["du", "-sk", str(p)], capture_output=True, text=True)
    try:
        return int(r.stdout.split()[0]) * 1024
    except (IndexError, ValueError):
        return 0


def busy(p):
    """有没有进程打开着里面的文件，返回进程名。"""
    r = subprocess.run(["lsof", "+D", str(p)], capture_output=True, text=True)
    return sorted({l.split()[0] for l in r.stdout.splitlines()[1:]})


def keep_paths(handbook=None):
    """清理手册「你定了不动的」表里反引号括起来的路径。"""
    handbook = Path(handbook or config.load()["handbook"])
    if not handbook.exists():
        return []
    md = handbook.read_text()
    if "## 你定了不动的" not in md:
        return []
    sec = md.split("## 你定了不动的", 1)[1].split("\n## ", 1)[0]
    return [os.path.expanduser(m) for m in re.findall(r"`([~/][^`]+)`", sec)]


def chrome_clones():
    """Chrome 签名副本：现用版本和被占用的不删，同版本只算一份。"""
    roots = glob.glob("/private/var/folders/*/*/X/com.google.Chrome.code_sign_clone")
    if not roots:
        return None
    try:
        cur = plistlib.load(open("/Applications/Google Chrome.app/Contents/Info.plist", "rb"))["CFBundleShortVersionString"]
    except (OSError, KeyError):
        cur = None
    total, targets, seen, inuse = 0, [], {}, 0
    for d in Path(roots[0]).iterdir():
        ver = "?"
        for plist in d.glob("*/Contents/Info.plist"):
            try:
                ver = plistlib.load(open(plist, "rb"))["CFBundleShortVersionString"]
            except (OSError, KeyError):
                pass
        s = du(d)
        total += s
        if busy(d):
            inuse += 1
        elif ver != cur:
            targets.append(str(d))
            seen.setdefault(ver, s)
    return dict(name="Chrome 旧签名副本", path=roots[0], size=total, real=sum(seen.values()), targets=targets,
                plain="Chrome 每次更新留下的旧版本副本，现用版本不动", action="删", routine=True,
                note=f"{inuse} 份正在用，现用版本 {cur}")


def old_versions(p):
    """测试浏览器：同一类只留编号最大的那版，其余是要删的。"""
    p = Path(p)
    groups = {}
    for d in p.iterdir() if p.exists() else []:
        if d.is_dir() and "-" in d.name:
            groups.setdefault(d.name.rpartition("-")[0], []).append(d)
        elif d.is_dir():  # puppeteer：chrome/mac_arm-xxx 这种多一层
            for v in d.iterdir():
                groups.setdefault(d.name, []).append(v)
    key = lambda d: [int(x) if x.isdigit() else x for x in re.split(r"[.-]", d.name)]
    return [d for ds in groups.values() for d in sorted(ds, key=key)[:-1]]


def finished_sessions(p, hours=24):
    """Claude 会话临时目录：会话记录 24 小时内没更新的才算做完。"""
    p = Path(p)
    logs = {j.stem: j.stat().st_mtime for j in (H / ".claude/projects").glob("*/*.jsonl")}
    cut = time.time() - hours * 3600
    return [s for proj in (p.iterdir() if p.exists() else []) if proj.is_dir()
            for s in proj.iterdir() if s.is_dir() and logs.get(s.name, 0) < cut]


def old_logs(p):
    """VS Code 日志：今天的不删。"""
    today = time.strftime("%Y%m%d")
    return [d for d in Path(p).iterdir() if not d.name.startswith(today)] if Path(p).exists() else []


# 名字、路径、大白话、默认动作（删 / 你自己做）、是否常规缓存、怎么算要删的（函数 / 命令 / None=整个删）
KNOWN = [
    ("uv 缓存", H / ".cache/uv", "Python 装包时下载的安装包副本，删了下次装包会重新下载", "删", True, "uv cache clean"),
    ("pnpm 仓库里没人用的包", H / "Library/pnpm/store", "前端项目共用的依赖仓库，只清没有项目在用的包", "删", True, "pnpm store prune"),
    ("npm 下载缓存", H / ".npm/_cacache", "npm 装包时的下载副本，删了下次重新下载", "删", True, None),
    ("自动化测试浏览器", H / "Library/Caches/ms-playwright", "截图、测试用的浏览器，每类留最新一版", "删", True, old_versions),
    ("puppeteer 浏览器", H / ".cache/puppeteer", "另一套截图工具用的浏览器，每类留最新一版", "删", True, old_versions),
    ("VS Code 插件安装包", H / "Library/Application Support/Code/CachedExtensionVSIXs", "插件装好后留下的安装包", "删", True, None),
    ("VS Code 日志", H / "Library/Application Support/Code/logs", "VS Code 的运行日志，当天的不删", "删", True, old_logs),
    ("VS Code 图片缓存", H / "Library/Application Support/Code/WebStorage", "插件显示图片存的临时副本；要先退出 VS Code，只能你自己跑命令", "你自己做", False, None),
    ("Arc 网页缓存", H / "Library/Application Support/Arc/User Data/Default/Service Worker/CacheStorage", "Arc 里网站存的离线缓存；要先退出 Arc", "删", False, None),
    ("Claude 会话临时目录", Path(f"/private/tmp/claude-{os.getuid()}"), "Claude Code 每个会话的临时文件，做完的会话可删", "删", False, finished_sessions),
]
CMD_REAL = {"pnpm store prune": None}  # 清完才知道


def main():
    run = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else config.load()["rundir"]
    run.mkdir(parents=True, exist_ok=True)
    keep = keep_paths()
    st = os.statvfs("/")
    disk = dict(total=st.f_blocks * st.f_frsize, free=st.f_bavail * st.f_frsize)
    swap = subprocess.run(["sysctl", "-n", "vm.swapusage"], capture_output=True, text=True).stdout.strip()

    items = []
    c = chrome_clones()
    if c and c["real"] >= 20 * 1024 ** 2:
        items.append(c)
    for name, p, plain, action, routine, how in KNOWN:
        s = du(p)
        if s < 100 * 1024 ** 2:
            continue
        it = dict(name=name, path=str(p), size=s, plain=plain, action=action, routine=routine)
        if isinstance(how, str):
            it.update(cmd=how, real=CMD_REAL.get(how, s))
        elif how:
            t = how(p)
            it.update(targets=[str(x) for x in t], real=sum(du(x) for x in t))
        else:
            it.update(targets=[str(p)], real=s)
        if it["real"] is None or it["real"] >= 20 * 1024 ** 2:  # 实际能腾的不到 20M 不列
            items.append(it)
    for it in items:
        it["keep"] = any(it["path"].startswith(k) for k in keep)

    data = dict(date=date.today().isoformat(), disk=disk, swap=swap, items=items)
    (run / "快查.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    g = lambda b: "清完才知道" if b is None else f"{b / 1024 ** 3:.1f}G"
    print(f"可用 {g(disk['free'])}；" + "；".join(f"{i['name']} {g(i['real'])}" for i in items if not i["keep"]))


if __name__ == "__main__":
    main()
