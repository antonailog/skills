#!/usr/bin/env python3
"""执行：按你在选择页「复制我的决定」贴回来的结果，逐项检查再动手。
用法：python3 -I apply.py <本轮目录> <决定.txt> [--go]
不加 --go 只列计划（会删什么、跳过什么、为什么）；加了才真删，每处理完一项就写一次 执行记录.json。

贴回的文字按题号对到 候选.json，再核对短名；第一行的标题和这一轮对不上就不执行。
每一处删之前都查：在不动清单里（包括它是不动路径的上级）、有程序打开着、Claude 会话还在用、
是 git 仓库或里面套着仓库、有 git 跟踪的文件、git 查不了、在 .forge/active.md 登记着的 worktree 里，就跳过这一处。
要先退出的应用（比如 Arc）还开着，整项跳过。
「先传备份盘」的项：--go 时先用 backup_copy.sh 传、逐个核对，全部一致才按上面的检查删本机。
「你自己做」的项列出命令。
"""
import bisect, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import config  # noqa: E402
from quick_check import du, keep_paths, kept, norm, session_active, claude_logs  # noqa: E402

GB = 1024 ** 3
HERE = Path(__file__).resolve().parent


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


def git_problem(p):
    """有 git 的问题就返回原因：自己是仓库、里面套着仓库、在仓库里且有跟踪的文件、git 查不了。"""
    if os.path.isdir(p):
        r = subprocess.run(["find", p, "-maxdepth", "8", "-name", ".git", "-print", "-quit"], capture_output=True, text=True)
        if r.stdout.strip():
            return "是 git 仓库或里面套着仓库"
    d = Path(p).parent
    while d != d.parent:
        if (d / ".git").exists():
            r = subprocess.run(["git", "-C", str(d), "--literal-pathspecs", "ls-files", "--", os.path.relpath(p, d)],
                               capture_output=True, text=True)
            if r.returncode != 0:
                return "git 查不了：" + (r.stderr.strip().splitlines() or ["未知错误"])[-1][:60]
            return "里面有 git 跟踪的文件" if r.stdout.strip() else None
        d = d.parent
    return None


def active_worktree(p):
    """用 forge 工作流的仓库：.forge/active.md 里登记着的 worktree 不碰。"""
    m = re.match(r"(.+?)/\.worktrees/([^/]+)", p)
    if not m:
        return False
    f = Path(m.group(1)) / ".forge/active.md"
    return f.exists() and m.group(2) in f.read_text()


def parse(text, run_title, cand):
    """「3. Arc 缓存：选 A（退出 Arc 后删）」→ [(候选, 选项值, 备注)]。按题号对，再核对短名。"""
    first = next((l.strip() for l in text.splitlines() if l.strip()), "")
    if not first.startswith("【"):
        raise SystemExit("贴回的文字第一行要是【标题】，确认是这一轮的选择页复制出来的，不执行")
    if first.strip("【】") != run_title:
        raise SystemExit(f"贴回的是「{first.strip('【】')}」，这一轮是「{run_title}」，对不上，不执行")
    by_n = {c["n"]: c for c in cand}
    by_short = {}
    for c in cand:
        by_short.setdefault(c["short"], []).append(c)
    picks, unknown = [], []
    for line in text.splitlines():
        m = re.match(r"\s*(\d+)\.\s*(.+?)：选 (\w)（(.+?)）(?:；备注：(.*?))?(?:；图：.*)?$", line)
        if not m:
            if re.match(r"\s*\d+\s*[.、)）]", line):   # 像一条决定、却对不上格式的，报出来，不悄悄丢掉
                unknown.append(line.strip())
            continue
        n, sh, letter, name, note = int(m.group(1)), m.group(2), m.group(3), m.group(4), m.group(5) or ""
        c = by_n.get(n)
        if not c or c["short"] != sh:
            same = by_short.get(sh, [])
            c = same[0] if len(same) == 1 else None
        if not c:
            unknown.append(line.strip())
            continue
        if letter == "Z":
            picks.append((c, "Z", note, line.strip()))
            continue
        v = next((k for k, nm in c["options"].items() if nm == name), None)
        if v:
            picks.append((c, v, note, line.strip()))
        else:
            unknown.append(line.strip())
    count = {}
    for c, *_ in picks:
        count[c["id"]] = count.get(c["id"], 0) + 1
    unknown += [p[3] + "（这一题贴了不止一次）" for p in picks if count[p[0]["id"]] > 1]
    picks = [p[:3] for p in picks if count[p[0]["id"]] == 1]
    missing = [c["short"] for c in cand if c.get("options") and c["id"] not in count]
    return picks, unknown, missing


def check(p, keep, files, logs):
    """这一处能不能删；能删返回 None，不能删返回原因。"""
    if not os.path.lexists(p):
        return "已经没了"
    if kept(p, keep):
        return "在不动清单里"
    if session_active(p, logs):
        return "Claude 会话还在用"
    users = who_uses(norm(p), files)
    if users:
        return "正在被打开：" + "、".join(users)
    if active_worktree(p):
        return ".forge/active.md 里登记着"
    return git_problem(p)


def remove(p):
    shutil.rmtree(p) if os.path.isdir(p) and not os.path.islink(p) else os.unlink(p)


def main():
    run, go = Path(sys.argv[1]).resolve(), "--go" in sys.argv
    data = json.loads((run / "候选.json").read_text())
    if not isinstance(data, dict):
        raise SystemExit("这一轮的 候选.json 是旧格式，先用 choice_page.py 重新生成选择页")
    picks, unknown, missing = parse(Path(sys.argv[2]).read_text(), data["title"], data["items"])
    keep, files, logs = keep_paths(), open_files(), claude_logs()
    conf = config.load()
    st = os.statvfs("/")
    free0 = st.f_bavail * st.f_frsize
    log = dict(date=time.strftime("%F %T"), go=go, free_before=free0, items=[], self=[], unclear=unknown, missing=missing)

    def save():
        if go:
            st = os.statvfs("/")
            log["free_after"] = st.f_bavail * st.f_frsize
            (run / "执行记录.json").write_text(json.dumps(log, ensure_ascii=False, indent=1))

    later = []
    for c, v, note in picks:
        act = c["actions"].get(v)
        rec = dict(id=c["id"], short=c["short"], choice=c["options"].get(v, "都不对"), note=note,
                   deleted=[], freed=0, skipped=[], cmds=[], backup=[])
        log["items"].append(rec)
        if v == "Z":
            rec["skipped"].append(["整项", "你选了都不对：" + (note or "没写备注")])
        elif act and act.get("self_cmd"):
            log["self"].append(dict(short=c["short"], cmd=act["self_cmd"]))
        elif act:
            app = act.get("quit")
            if app and subprocess.run(["pgrep", "-x", app], capture_output=True).returncode == 0:
                rec["skipped"].append(["整项", f"{app} 还开着，要先退出"])
                save()
                continue
            for cmd in act.get("cmds", []):   # 命令留到所有删除做完再跑：pnpm store prune 要等没用的 node_modules 删掉才清得动
                if not shutil.which(cmd.split()[0]):
                    rec["skipped"].append([cmd, "本机没有这个命令"])
                    continue
                rec["cmds"].append(cmd + ("  （等删除做完再跑）" if go else ""))
                later.append((rec, len(rec["cmds"]) - 1, cmd))
            for p in act.get("paths", []):
                why = check(p, keep, files, logs)
                if why:
                    rec["skipped"].append([p, why])
                    continue
                if act.get("nas"):   # 先传备份盘，逐个核对一致才删
                    dest = f"{act['nas']}/{os.path.basename(p.rstrip('/'))}" if os.path.isdir(p) else act["nas"]
                    target = Path(conf["backup_mount"], dest) if os.path.isdir(p) else Path(conf["backup_mount"], dest, os.path.basename(p))
                    if target.exists():   # 同名的已经在备份盘上：可能是别的东西的备份，不覆盖
                        rec["skipped"].append([p, f"备份盘上已经有同名的 {target}，不覆盖"])
                        continue
                    if not go:
                        rec["backup"].append([p, dest, "计划：先传再删"])
                        rec["deleted"].append(p); rec["freed"] += du(p)
                        continue
                    r = subprocess.run(["zsh", str(HERE / "backup_copy.sh"), p, dest], capture_output=True, text=True)
                    tail = (r.stdout.strip().splitlines() or [""])[-1]
                    rec["backup"].append([p, f"{conf['backup_mount']}/{dest}", tail])
                    if r.returncode != 0:
                        rec["skipped"].append([p, "传备份盘没核对通过：" + tail])
                        continue
                s = du(p)
                if go:
                    try:
                        remove(p)
                    except OSError as e:
                        rec["skipped"].append([p, f"删不掉：{e.strerror}"])
                        continue
                rec["deleted"].append(p)
                rec["freed"] += s
        save()

    if go:
        for rec, i, cmd in later:
            try:
                r = subprocess.run(cmd.split(), capture_output=True, text=True, timeout=900)
                tail = ((r.stdout + r.stderr).strip().splitlines() or ["完成"])[-1]
                if r.returncode != 0:
                    rec["skipped"].append([cmd, "命令没跑成：" + tail])
            except subprocess.TimeoutExpired:   # uv 之类碰上别的进程占着锁会一直等
                tail = "15 分钟没跑完，停了"
                rec["skipped"].append([cmd, "命令没跑成：" + tail])
            rec["cmds"][i] = f"{cmd}  → {tail}"
            save()
    save()
    g = lambda b: f"{b / GB:.1f}G"
    print(("已执行" if go else "计划（加 --go 才真删）") + f"：可用 {g(free0)}" + (f" → {g(log['free_after'])}" if go else ""))
    for r in log["items"]:
        line = f"- {r['short']}：{r['choice']}" + (f"（备注：{r['note']}）" if r["note"] else "")
        if r["deleted"] or r["cmds"]:
            line += f"，{'删了' if go else '要删'} {len(r['deleted'])} 处 {g(r['freed'])}" + (f"，命令 {'；'.join(r['cmds'])}" if r["cmds"] else "")
        if r["backup"]:
            line += f"，其中 {len(r['backup'])} 处先传{conf['backup_name']}"
        if r["skipped"]:
            reasons = {}  # 按原因归类；「正在被打开」的列前几个程序名
            for _, why in r["skipped"]:
                kind, _, who = why.partition("：")
                n, names = reasons.get(kind, (0, []))
                reasons[kind] = (n + 1, names + [x for x in who.split("、") if x and x not in names])
            line += "；跳过 " + "、".join(f"{n} 处（{k}" + (f"：{'、'.join(ws[:4])}{' 等' if len(ws) > 4 else ''}" if ws else "") + "）"
                                       for k, (n, ws) in reasons.items())
        print(line)
    for x in log["self"]:
        print(f"- 要你自己做：{x['short']}：{x['cmd']}")
    for x in unknown:
        print(f"- 认不出，没执行：{x}")
    if missing:
        print(f"- 贴回的文字里没有这几题，没执行：{'、'.join(missing)}")


if __name__ == "__main__":
    main()
