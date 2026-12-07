#!/bin/zsh
# 扫一轮：快查 + Mole 三个预览（同时跑）→ 报告页 → 选择页。只看不删。约 3 分钟。
# 用法：scan.sh
# 产出都在配置里的 <记录目录>/<runs>/<今天>/：快查.json、mole/、快照.json、报告.html、选择页.html、候选.json
# Mole 只跑带 --dry-run 的命令：不带的 mo clean 会立刻删、清空废纸篓，不问。
# 没装 Mole 时只出快查和选择页（少了应用缓存、构建产物、安装包三类候选），没有报告页。
set -u
D=${0:A:h}
[ -f ~/.config/disk-cleanup/config.json ] || { echo "还没配置：先问用户记录放哪、有没有备份盘，再跑 python3 -I $D/config.py init [<记录目录>]"; exit 2; }
R=$(python3 -I "$D/config.py" get rundir); mkdir -p "$R/mole"
s=$SECONDS
python3 -I "$D/quick_check.py" "$R" > "$R/快查.txt" 2>&1 &
if command -v mo >/dev/null; then
  { mo clean --dry-run > "$R/mole/clean-dry.txt" 2>&1; cp ~/.config/mole/clean-list.txt "$R/mole/" 2>/dev/null; } &
  mo purge --dry-run > "$R/mole/purge-dry.txt" 2>&1 &
  mo installer --dry-run > "$R/mole/installer-dry.txt" 2>&1 &
else
  echo "没装 Mole（brew install mole）：这轮只有快查的候选，没有报告页"
fi
wait
[ -s "$R/快查.json" ] || { echo "快查失败："; cat "$R/快查.txt"; exit 1; }
command -v mo >/dev/null && { [ -s "$R/mole/clean-list.txt" ] || echo "Mole 清理预览没出清单，这轮少了应用缓存那部分"; }
echo "扫描 $((SECONDS - s)) 秒"
command -v mo >/dev/null && { python3 -I "$D/report.py" "$R" || exit 1; }
python3 -I "$D/choice_page.py" "$R" || exit 1
cat "$R/快查.txt"
echo "用时 $((SECONDS - s)) 秒"
