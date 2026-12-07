"""每种字体方案画同一小段内容（横幅、模块名、数字卡、编号清单），出 assets/字体样例/<方案>.png，用来挑字体。"""
import pathlib, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent; TOOLS = HERE
sys.path.insert(0, str(TOOLS))
import 画图工具
from 组件 import Svg, L, CW, boxed, 配色, 数字卡, 编号清单

OUT = HERE.parent / 'assets' / '字体样例'; OUT.mkdir(exist_ok=True); svgs = []
for 名 in 画图工具.字体方案:
    画图工具.设字体(名); T = 配色('靛紫')
    s = Svg()
    bb = s.banner(32, 200, T.D, T.D2, f'字体方案 · {名}', ['OpenClaw 上下文压缩 Context'], ['三层把每轮 token 砍掉七到八成：10,000+ → 2,000–3,000。'])
    y0 = s.head(bb + 40, '01', '效果 Effect：四个数', T.M)
    y0 += boxed(s, lambda c, x, y, w: 数字卡(c, x, y, w, [('-93%', 'MEMORY.md 瘦身', '23.8KB → 1.6KB'), ('75–88%', 'QMD 按需检索', '5,500 → 约 1,200'),
                                                        ('60–80%', '对话历史压缩', 'Compaction'), ('70–80%', '每轮输入总降幅', 'Total')], T, 强=3), L, y0, CW) + 48
    y0 = s.head(y0, '02', '动笔前回答五件事', T.M)
    y0 += boxed(s, lambda c, x, y, w: 编号清单(c, x, y, w, ['谁在说，他凭什么知道 Who is speaking', '手里能托住文章的东西：动作、数字、时间、原话',
                                                          '读者读完上一段会追问什么'], T), L, y0, CW)
    f = OUT / f'{名}.svg'; f.write_text(s.render(int(y0 + 32)), encoding='utf-8'); svgs.append(str(f))
subprocess.run([sys.executable, str(TOOLS / '渲染.py'), *svgs], check=True, stdout=subprocess.DEVNULL)
print(len(svgs), '张')
