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


def norm(p):
    """展开 ~、解开符号链接（/tmp → /private/tmp），去掉末尾的 /。"""
    return os.path.realpath(os.path.expanduser(str(p))).rstrip("/") or "/"


def kept(p, keep):
    """p 在不动清单里：就是它、在它下面，或者 p 是它的上级（删上级会把它一起删掉）。"""
    p = norm(p)
    return any(p == k or p.startswith(k + "/") or k.startswith(p + "/") for k in keep)


def claude_logs():
    base = Path(os.environ.get("CLAUDE_CONFIG_DIR", H / ".claude")) / "projects"
    return {j.stem: j.stat().st_mtime for j in base.glob("*/*.jsonl")}


def session_active(path, logs=None, hours=24):
    """Claude 会话临时目录 /private/tmp/claude-<uid>/<项目>/<会话>/…：会话记录找不到、或 24 小时内还在更新，都算还在用。"""
    parts = Path(norm(path)).parts
    if len(parts) < 6 or not parts[3].startswith("claude-"):
        return False
    logs = claude_logs() if logs is None else logs
    return logs.get(parts[5], time.time()) > time.time() - hours * 3600


def keep_paths(handbook=None):
    """清理手册「你定了不动的」表里反引号括起来的路径（已规范化）。"""
    handbook = Path(handbook or config.load()["handbook"])
    if not handbook.exists():
        return []
    md = handbook.read_text()
    if "## 你定了不动的" not in md:
        return []
    sec = md.split("## 你定了不动的", 1)[1].split("\n## ", 1)[0]
    return [norm(m) for m in re.findall(r"`([~/][^`]+)`", sec)]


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


def playwright_in_use(p):
    """Playwright 在 .links 里登记着装过它的包，这些包的 browsers.json 写着要哪一版，都得留。"""
    keep = set()
    for f in (p / ".links").glob("*"):
        try:
            d = json.loads((Path(f.read_text().strip()) / "browsers.json").read_text())
            for b in d.get("browsers", []):
                name = b["name"].replace("-", "_")
                keep.add(f"{name}-{b['revision']}")
                for plat, rev in (b.get("revisionOverrides") or {}).items():   # 老系统上用的特殊版本，目录名带平台
                    keep.add(f"{name}_{plat.replace('-', '_')}_special-{rev}")
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            continue
    return keep


def old_versions(p):
    """测试浏览器：同一类只留编号最大的那版，其余是要删的；Playwright 还有包在用的版本也留。"""
    p = Path(p)
    groups = {}
    for d in p.iterdir() if p.exists() else []:
        if not d.is_dir() or d.name.startswith((".", "mcp-")):  # .links 记着哪些项目在用；mcp-chrome-xxx 是浏览器的登录资料，都不动
            continue
        if p.name == "puppeteer":  # puppeteer：chrome/mac_arm-xxx 这种多一层
            for v in d.iterdir():
                if v.is_dir() and re.search(r"\d", v.name):
                    groups.setdefault(d.name, []).append(v)
        else:
            kind, _, ver = d.name.rpartition("-")
            if kind and re.fullmatch(r"\d+(\.\d+)*", ver):  # 只认「名字-版本号」，别的目录不动
                groups.setdefault(kind, []).append(d)
    key = lambda d: [int(x) if x.isdigit() else x for x in re.split(r"[.-]", d.name)]
    in_use = playwright_in_use(p) if p.name == "ms-playwright" else set()
    return [d for ds in groups.values() for d in sorted(ds, key=key)[:-1] if d.name not in in_use]


def finished_sessions(p):
    """Claude 会话临时目录：找得到会话记录、且 24 小时内没更新的才算做完。"""
    p, logs = Path(p), claude_logs()
    return [s for proj in (p.iterdir() if p.exists() else []) if proj.is_dir()
            for s in proj.iterdir() if s.is_dir() and not session_active(s, logs)]


def webstorage(p):
    """VS Code 图片缓存：只算命令真会删的 */CacheStorage。"""
    return list(Path(p).glob("*/CacheStorage"))


def old_logs(p):
    """VS Code 日志：今天的不删。"""
    today = time.strftime("%Y%m%d")
    return [d for d in Path(p).iterdir() if not d.name.startswith(today)] if Path(p).exists() else []


# 名字、路径、大白话、默认动作（删 / 你自己做）、是否常规缓存、怎么算要删的（函数 / 命令 / None=整个删）
KNOWN = [
    ("uv 缓存", H / ".cache/uv", "Python 装包时下载的安装包副本，删了下次装包会重新下载", "删", True, "uv cache clean"),
    ("pnpm 仓库里没人用的包", H / "Library/pnpm/store", "前端项目共用的依赖仓库，只清没有项目在用的包", "删", True, "pnpm store prune"),
    ("npm 下载缓存", H / ".npm/_cacache", "npm 装包时的下载副本，删了下次重新下载", "删", True, None),
    ("自动化测试浏览器", H / "Library/Caches/ms-playwright", "截图、测试用的浏览器，每类留最新一版和还有项目在用的版本", "删", True, old_versions),
    ("puppeteer 浏览器", H / ".cache/puppeteer", "另一套截图工具用的浏览器，每类留最新一版", "删", True, old_versions),
    ("VS Code 插件安装包", H / "Library/Application Support/Code/CachedExtensionVSIXs", "插件装好后留下的安装包", "删", True, None),
    ("VS Code 日志", H / "Library/Application Support/Code/logs", "VS Code 的运行日志，当天的不删", "删", True, old_logs),
    ("VS Code 图片缓存", H / "Library/Application Support/Code/WebStorage", "插件显示图片存的临时副本；要先退出 VS Code，只能你自己跑命令", "你自己做", False, webstorage),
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
        it["keep"] = kept(it["path"], keep)

    data = dict(date=date.today().isoformat(), disk=disk, swap=swap, items=items)
    (run / "快查.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    g = lambda b: "清完才知道" if b is None else f"{b / 1024 ** 3:.1f}G"
    print(f"可用 {g(disk['free'])}；" + "；".join(f"{i['name']} {g(i['real'])}" for i in items if not i["keep"]))


if __name__ == "__main__":
    main()
