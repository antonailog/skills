#!/bin/zsh
# 把本机文件或文件夹传到备份盘（NAS、外接盘），传完逐个比 SHA-256。只传不删：全部一致才输出「可以删本机」。
# 用法：backup_copy.sh <本机文件或文件夹> <备份盘里的目标文件夹，相对备份盘根目录>
#       backup_copy.sh --list <清单文件>     清单一行一项：本机路径<Tab>目标文件夹；逐项传、逐项核对，最后汇总
# 例子：backup_copy.sh ~/Movies/某工程 "文件备份/某工程"
# 备份盘的挂载路径读环境变量 BACKUP_MOUNT，没有就读配置（config.py 的 backup_mount）。
# 网络盘要先在 Finder 里挂上；Claude Code 里跑要关沙箱。传完把这批记进备份记录。
set -u
D=${0:A:h}
N=${BACKUP_MOUNT:-$(python3 -I "$D/config.py" get backup_mount)}
if [ "${1:-}" = "--list" ] && [ $# -eq 2 ]; then
  okn=0; badn=0
  while IFS=$'\t' read -r src dst; do
    [ -z "$src" ] && continue
    echo "== $src"
    if "$0" "${src/#\~/$HOME}" "$dst"; then okn=$((okn+1)); else badn=$((badn+1)); echo "!! 失败：$src"; fi
  done < "$2"
  echo "清单汇总：$okn 项全部一致，$badn 项失败"; [ $badn -eq 0 ]; exit
fi
[ $# -eq 2 ] || { echo "用法：$0 <本机路径> <备份盘目标文件夹>  或  $0 --list <清单文件>"; exit 2; }
[ -n "$N" ] || { echo "没配备份盘：在 ~/.config/disk-cleanup/config.json 里写 backup_mount，或设环境变量 BACKUP_MOUNT"; exit 1; }
SRC=${1%/}; DST="$N/$2"
[ -d "$N" ] || { echo "备份盘没挂载：$N 不存在"; exit 1; }
[ -e "$SRC" ] || { echo "本机路径不存在：$SRC"; exit 1; }
# 目标已经有同名的就不传：可能是别的东西的备份，覆盖了而本机原件已删，两边都没了。中断后续传设 BACKUP_RESUME=1
if [ "${BACKUP_RESUME:-}" != 1 ]; then
  if [ -d "$SRC" ]; then [ -n "$(ls -A "$DST" 2>/dev/null)" ] && { echo "备份盘上 $DST 已经有东西，不覆盖"; exit 1; }
  else [ -e "$DST/$(basename "$SRC")" ] && { echo "备份盘上 $DST/$(basename "$SRC") 已经存在，不覆盖"; exit 1; }; fi
fi
mkdir -p "$DST"
# 往 SMB 网络盘拷，cp 常报 fcopyfile Operation not permitted；不加 --inplace 时 rsync 的 ._ 临时文件可能被拒收
if [ -d "$SRC" ]; then
  rsync -rt --inplace --exclude .DS_Store "$SRC/" "$DST/" || { echo "rsync 失败"; exit 1; }
  BASE="$SRC"; LIST=$(cd "$SRC" && find . -type f ! -name .DS_Store)
else
  rsync -rt --inplace "$SRC" "$DST/" || { echo "rsync 失败"; exit 1; }
  BASE=$(dirname "$SRC"); LIST="./$(basename "$SRC")"
fi
ok=0; bad=0
while IFS= read -r f; do
  a=$(shasum -a 256 "$BASE/$f" | cut -d' ' -f1)
  b=$(shasum -a 256 "$DST/$f" 2>/dev/null | cut -d' ' -f1)
  if [ "$a" = "$b" ]; then ok=$((ok+1)); else bad=$((bad+1)); echo "不一致：$f"; fi
done <<< "$LIST"
echo "文件 $ok 个一致，$bad 个不一致；大小 $(du -sh "$SRC" | cut -f1)；目标 $DST"
[ $bad -eq 0 ] && echo "可以删本机" || { echo "有不一致，不要删本机"; exit 1; }
