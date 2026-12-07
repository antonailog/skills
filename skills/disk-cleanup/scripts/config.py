#!/usr/bin/env python3
"""本机配置：记录放哪、备份盘挂在哪。配置文件在 ~/.config/disk-cleanup/config.json，不进 skill 目录。
用法：
  python3 -I config.py init [<记录目录>]   第一次用：写配置，建好记录目录和空的清理手册（已有的不覆盖）
  python3 -I config.py show                看当前配置和各文件在哪
  python3 -I config.py get <键>            打印一项（给 shell 脚本用），比如 backup_mount、rundir
  python3 -I config.py set <键> <值>       改一项，比如 set backup_mount /Volumes/NAS、set backup_name 群晖
配置里的相对路径都相对 home（记录目录）。
"""
import json, sys
from datetime import date
from pathlib import Path

CONF = Path.home() / ".config/disk-cleanup/config.json"
SKILL = Path(__file__).resolve().parent.parent
DEFAULT = {
    "home": "~/.disk-cleanup",           # 记录目录：清理手册、备份记录、每一轮的文件
    "handbook": "清理手册.md",            # 怎么清、不动清单（带路径）、要你自己做的
    "backup_log": "备份记录.md",          # 传到备份盘的总账
    "runs": "历次",                       # 每一轮一个 <日期> 子目录
    "backup_mount": "",                  # 备份盘（NAS、外接盘）挂载后的路径，比如 /Volumes/NAS；空表示没有
    "backup_name": "备份盘",              # 页面上怎么称呼它，比如「NAS」「群晖」「移动硬盘」
    "workspace": "~",                    # 平时放项目的目录，深查和报告里的叫法用
}


def load():
    c = dict(DEFAULT)
    if CONF.exists():
        c.update(json.loads(CONF.read_text()))
    home = Path(c["home"]).expanduser()
    p = lambda k: (home / Path(c[k]).expanduser()) if not str(c[k]).startswith(("/", "~")) else Path(c[k]).expanduser()
    c.update(home=home, handbook=p("handbook"), backup_log=p("backup_log"), runs=p("runs"),
             workspace=Path(c["workspace"]).expanduser(), rundir=p("runs") / date.today().isoformat(),
             configured=CONF.exists())
    return c


def init(home=None):
    raw = json.loads(CONF.read_text()) if CONF.exists() else {}
    if home:
        raw["home"] = str(Path(home).expanduser().resolve())
    CONF.parent.mkdir(parents=True, exist_ok=True)
    CONF.write_text(json.dumps({**{k: v for k, v in DEFAULT.items() if k not in raw}, **raw}, ensure_ascii=False, indent=1))
    c = load()
    c["runs"].mkdir(parents=True, exist_ok=True)
    if not c["handbook"].exists():
        c["handbook"].parent.mkdir(parents=True, exist_ok=True)
        c["handbook"].write_text((SKILL / "assets/handbook-template.md").read_text())
    if not c["backup_log"].exists():
        c["backup_log"].parent.mkdir(parents=True, exist_ok=True)
        c["backup_log"].write_text("# 备份记录\n\n传到备份盘的每一批记在这里：日期、什么、多大、文件数、本机原路径、备份盘路径。\n\n| 日期 | 什么 | 大小 | 文件数 | 本机原路径 | 备份盘路径 |\n| --- | --- | --- | --- | --- | --- |\n")
    show()


def show():
    c = load()
    print(f"配置文件：{CONF}（{'有' if c['configured'] else '还没有，跑 init 建'}）")
    for k in ("home", "handbook", "backup_log", "runs", "workspace", "backup_mount", "backup_name"):
        print(f"  {k}: {c[k]}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "show"
    if cmd == "init":
        init(sys.argv[2] if len(sys.argv) > 2 else None)
    elif cmd == "get":
        print(load()[sys.argv[2]])
    elif cmd == "set":
        k, v = sys.argv[2], sys.argv[3]
        if k not in DEFAULT:
            raise SystemExit(f"没有这一项：{k}（可选：{'、'.join(DEFAULT)}）")
        raw = json.loads(CONF.read_text()) if CONF.exists() else dict(DEFAULT)
        raw[k] = v
        CONF.parent.mkdir(parents=True, exist_ok=True)
        CONF.write_text(json.dumps(raw, ensure_ascii=False, indent=1))
        show()
    else:
        show()
