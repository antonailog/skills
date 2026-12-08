"""用飞书官方的 whiteboard-cli 检查 SVG 转成画板后有没有问题：错误数、警告数和每一处问题（文字出框、节点重叠）。
用法：python3 检查.py a.svg b.svg ...    有错误、文件读不了或转出来是空的，都算失败，退出码 1；一个文件出问题不影响检查后面的。"""
import json, subprocess, sys

bad = 0
for f in sys.argv[1:]:
    out = subprocess.run(['npx', '-y', '@larksuite/whiteboard-cli@^0.2.13', '-i', f, '-f', 'svg', '--check'],
                         capture_output=True, text=True)
    try:
        res = json.loads(out.stdout[out.stdout.find('{'):])
    except ValueError:
        print(f'{f}：检查没跑起来：{(out.stderr or out.stdout).strip()[:300]}'); bad += 1; continue
    data = res.get('data') or {}
    c = data.get('check')
    if not c:
        print(f'{f}：检查没跑起来：{json.dumps(res.get("error") or res, ensure_ascii=False)[:300]}'); bad += 1; continue
    nodes = (data.get('metadata') or {}).get('nodeCount', 0)
    if not nodes:
        print(f'{f}：转出来 0 个节点，多半不是有效的 SVG'); bad += 1; continue
    print(f'{f}：错误 {c["errors"]}，警告 {c["warnings"]}（{nodes} 个节点）')
    for i in c.get('issues', []):
        print('  ', i.get('type'), json.dumps({k: v for k, v in i.items() if k != 'type'}, ensure_ascii=False)[:200])
    bad += c['errors']
sys.exit(1 if bad else 0)
