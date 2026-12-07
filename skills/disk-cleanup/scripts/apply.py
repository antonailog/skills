#!/usr/bin/env python3
"""执行：按你在选择页「复制我的决定」贴回来的结果，逐项检查再动手。
用法：python3 -I apply.py <本轮目录> <决定.txt> [--go]
不加 --go 只列计划（会删什么、跳过什么、为什么）；加了才真删，结果写进 执行记录.json。

每一处删之前都查：在不动清单里、有程序打开着、是 git 跟踪的、在 .forge/active.md 登记着的 worktree 里，就跳过这一处。
要先退出的应用（比如 Arc）还开着，整项跳过。
「先传备份盘」的项不在这里传，列出来交给 backup_copy.sh；「你自己做」的项列出命令。
"""
import bisect, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import config  # noqa: E402
from quick_check import du, keep_paths  # noqa: E402

GB = 1024 ** 3


def open_files():
    """全系统打开着的文件，排好序，按前缀查。"""
    r = subprocess.run(["lsof", "-Fcn", "-w", "-n"], capture_output=True, text=True)
    out, cmd = [], "?"
    for line in r.stdout.splitlines():
        if line.startswith("c"):
            cmd = line[1:]
        elif line.startswith("n/"):
            out.append((line[1:], cmd))
    out.sort()
    return out


def who_uses(p, files):
    names = set()
    for key in (p, p + "/"):  # 本身，和目录底下的（「p.x」「p-x」会排在两者之间，分开查）
        i = bisect.bisect_left(files, (key,))
        while i < len(files) and (files[i][0] == p if key == p else files[i][0].startswith(key)):
            names.add(files[i][1])
            i += 1
    return sorted(names)


def git_tracked(p):
    """路径在哪个 git 仓库里、里面有没有被跟踪的文件。"""
    d = Path(p).parent
    while d != d.parent:
        if (d / ".git").exists():
            r = subprocess.run(["git", "-C", str(d), "ls-files", "--", os.path.relpath(p, d)], capture_output=True, text=True)
            return bool(r.stdout.strip())
        d = d.parent
    return False


def active_worktree(p):
    m = re.match(r"(.+?)/\.worktrees/([^/]+)", p)
    if not m:
        return False
    f = Path(m.group(1)) / ".forge/active.md"
    return f.exists() and m.group(2) in f.read_text()


def parse(text, cand):
    """「3. Arc 缓存：选 A（退出 Arc 后删）」→ [(候选, 选项值, 备注)]。"""
    by_short = {c["short"]: c for c in cand}
    picks, unknown = [], []
    for line in text.splitlines():
        m = re.match(r"\s*\d+\.\s*(.+?)：选 (\w)（(.+?)）(?:；备注：(.*))?", line)
        if not m:
            continue
        c = by_short.get(m.group(1))
        v = next((k for k, n in (c or {}).get("options", {}).items() if n == m.group(3)), None)
        if m.group(2) == "Z":
            picks.append((c, "Z", m.group(4) or ""))
        elif c and v:
            picks.append((c, v, m.group(4) or ""))
        else:
            unknown.append(line.strip())
    return picks, unknown


def main():
    run, go = Path(sys.argv[1]).resolve(), "--go" in sys.argv
    cand = json.loads((run / "候选.json").read_text())
    picks, unknown = parse(Path(sys.argv[2]).read_text(), cand)
    keep = keep_paths()
    files = open_files()
    st = os.statvfs("/")
    free0 = st.f_bavail * st.f_frsize
    log = dict(date=time.strftime("%F %T"), go=go, free_before=free0, items=[], nas=[], self=[], unclear=unknown)

    for c, v, note in picks:
        act = c["actions"].get(v)
        rec = dict(id=c["id"], short=c["short"], choice=c["options"].get(v, "都不对"), note=note,
                   deleted=[], freed=0, skipped=[], cmds=[])
        log["items"].append(rec)
        if v == "Z" or not act:
            if v == "Z":
                rec["skipped"].append(["整项", "你选了都不对：" + note])
            continue
        if act.get("self_cmd"):
            log["self"].append(dict(short=c["short"], cmd=act["self_cmd"]))
            continue
        if act.get("nas"):
            log["nas"].append(dict(short=c["short"], dest=act["nas"], paths=act["paths"]))
            continue
        app = act.get("quit")
        if app and subprocess.run(["pgrep", "-x", app], capture_output=True).returncode == 0:
            rec["skipped"].append(["整项", f"{app} 还开着，要先退出"])
            continue
        for cmd in act.get("cmds", []):
            if not shutil.which(cmd.split()[0]):
                rec["skipped"].append([cmd, "本机没有这个命令"])
                continue
            rec["cmds"].append(cmd)
            if go:
                r = subprocess.run(cmd.split(), capture_output=True, text=True)
                rec["cmds"][-1] += f"  → {(r.stdout + r.stderr).strip().splitlines()[-1:] or ['完成']}"
        for p in act.get("paths", []):
            why = None
            if not os.path.lexists(p):
                why = "已经没了"
            elif any(p.startswith(k) for k in keep):
                why = "在不动清单里"
            elif who_uses(p, files):
                why = "正在被打开：" + "、".join(who_uses(p, files))
            elif active_worktree(p):
                why = ".forge/active.md 里登记着"
            elif git_tracked(p):
                why = "里面有 git 跟踪的文件"
            if why:
                rec["skipped"].append([p, why])
                continue
            s = du(p)
            if go:
                try:
                    shutil.rmtree(p) if os.path.isdir(p) and not os.path.islink(p) else os.unlink(p)
                except OSError as e:
                    rec["skipped"].append([p, f"删不掉：{e.strerror}"])
                    continue
            rec["deleted"].append(p)
            rec["freed"] += s

    st = os.statvfs("/")
    log["free_after"] = st.f_bavail * st.f_frsize
    if go:
        (run / "执行记录.json").write_text(json.dumps(log, ensure_ascii=False, indent=1))

    g = lambda b: f"{b / GB:.1f}G"
    print(("已执行" if go else "计划（加 --go 才真删）") + f"：可用 {g(free0)}" + (f" → {g(log['free_after'])}" if go else ""))
    for r in log["items"]:
        line = f"- {r['short']}：{r['choice']}"
        if r["deleted"] or r["cmds"]:
            line += f"，{'删了' if go else '要删'} {len(r['deleted'])} 处 {g(r['freed'])}" + (f"，命令 {'；'.join(r['cmds'])}" if r["cmds"] else "")
        if r["skipped"]:
            reasons = {}  # 按原因归类；「正在被打开」的列前几个程序名
            for _, why in r["skipped"]:
                kind, _, who = why.partition("：")
                n, names = reasons.get(kind, (0, []))
                reasons[kind] = (n + 1, names + [x for x in who.split("、") if x and x not in names])
            line += "；跳过 " + "、".join(f"{n} 处（{k}" + (f"：{'、'.join(ws[:4])}{' 等' if len(ws) > 4 else ''}" if ws else "") + "）"
                                       for k, (n, ws) in reasons.items())
        print(line)
    for x in log["nas"]:
        print(f"- 要传{config.load()['backup_name']}：{x['short']} {len(x['paths'])} 处 → {x['dest']}")
    for x in log["self"]:
        print(f"- 要你自己做：{x['short']}：{x['cmd']}")
    for x in unknown:
        print(f"- 认不出：{x}")


if __name__ == "__main__":
    main()
