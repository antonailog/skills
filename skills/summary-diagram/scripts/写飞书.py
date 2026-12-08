#!/usr/bin/env python3
"""把本地 SVG 写成飞书原生画板。两种用法：

插入：在文档里插画板，每张下面跟「设计思路」「标签」两段，可顺手删掉旧块。
  python3 写飞书.py 插入 --doc <docx token> 规格.json [--after <block id>] [--delete id,id,...] [--dry-run]
  规格.json：[{"svg": "图一.svg", "思路": "……", "标签": ["纵向流程配解释", ["流程线", "左右对照"], "密"]}, ...]，svg 路径相对规格文件。
  标签三段：构图、组件（列表）、密度，写成「构图 · 组件、组件 · 密度」；也可以直接写成这样的一个字符串。
  --after 不写就插在标题下面（docx token 就是标题块的 id）。

重写：画板已经在文档里，只换内容（同一个 token 覆盖写）。
  python3 写飞书.py 重写 图一.svg:<board token> 图二.svg:<board token> ...

两种都会：whiteboard-cli 转成画板节点 → 每个节点显式 z_index → 文本框按飞书字宽放宽 → 文字垂直居中 → 覆盖写入 →
等 15 秒导出云端预览和节点数，存进 --outdir（默认规格文件旁边的 飞书/）。写完用 Read 看一眼预览图。
插入时会自动切到规格文件所在目录运行（lark-cli 只认当前目录下的文件）；重写时 SVG 和 --outdir 都要在当前目录下。
--dry-run 不碰线上，只在 飞书/ 下生成要插入的 XML，并列出会删的块。
有任何一张没写成功：不删旧块，退出码 1，并打印已经插进文档的块，方便手动收拾。
lark-cli 不在 PATH 里时自动去 ~/.nvm/versions/node/*/bin 找；需要已用 user 身份登录。
写入那一步改自同仓库 podcast-summary 的 scripts/write_boards.py。"""
import argparse, glob, json, os, pathlib, shutil, subprocess, sys, time, unicodedata
from xml.sax.saxutils import escape, quoteattr

ENV = {**os.environ, 'LARKSUITE_CLI_NO_UPDATE_NOTIFIER': '1', 'LARKSUITE_CLI_NO_SKILLS_NOTIFIER': '1'}
_NVM = sorted(glob.glob(os.path.expanduser('~/.nvm/versions/node/*/bin/lark-cli')))   # 用 nvm 装的 lark-cli 常不在默认 PATH 里
_NVM = os.path.dirname(_NVM[-1]) if _NVM else ''
if not shutil.which('lark-cli', path=ENV.get('PATH')) and _NVM:
    ENV['PATH'] = _NVM + os.pathsep + ENV.get('PATH', '')   # lark-cli 装在这个 node 版本下，默认 PATH 里找不到



def 标签文字(t):
    """标签三段：构图 · 组件、组件 · 密度。老格式（一串平铺的列表）照旧用 · 连起来。"""
    if isinstance(t, str): return t
    if len(t) == 3 and isinstance(t[1], (list, tuple)): return f'{t[0]} · {"、".join(t[1])} · {t[2]}'
    return ' · '.join(t)

def run(args):
    r = subprocess.run(args, capture_output=True, text=True, env=ENV); t = r.stdout
    try:
        return json.loads(t[t.find('{'):])
    except Exception:
        return {'ok': False, 'raw': (t + r.stderr)[:400]}


def est(t, fs):
    """飞书排字比浏览器宽，按这个估宽放宽文本框。"""
    return sum(1.0 if unicodedata.east_asian_width(c) in ('W', 'F') else 0.65 for c in t) * fs * 1.08 + 10


def center_text(nodes):
    """SVG 的 text 转过来是框高≈字号、顶端对齐的文本框，飞书按约 1.5 倍行高排字，字会往下掉。
    改成垂直居中：文字独占的矮色块（高 ≤ 3.2 倍字号）就撑满色块，其余按原字心撑到 1.5 倍字号。"""
    shapes = [n for n in nodes if n['type'] == 'composite_shape' and n.get('height')]
    texts = [n for n in nodes if n['type'] == 'text_shape' and n.get('text', {}).get('text')]
    def inside(s, cx, cy): return s['x'] <= cx <= s['x'] + s['width'] and s['y'] <= cy <= s['y'] + s['height']
    owner = {}
    for t in texts:
        cx, cy = t['x'] + t.get('width', 0) / 2, t['y'] + t.get('height', 0) / 2
        hits = [s for s in shapes if inside(s, cx, cy)]
        if hits: owner[id(t)] = min(hits, key=lambda s: s['width'] * s['height'])
    count = {}
    for s in owner.values(): count[id(s)] = count.get(id(s), 0) + 1
    for t in texts:
        fs = t['text'].get('font_size', 16); s = owner.get(id(t))
        if s is not None and count[id(s)] == 1 and s['height'] <= fs * 3.2:
            t['y'], t['height'] = s['y'], s['height']
        else:
            cy = t['y'] + t.get('height', fs) / 2; t['y'], t['height'] = cy - fs * 0.75, fs * 1.5
        t['text']['vertical_align'] = 'mid'


def 在当前目录下(p):
    try: pathlib.Path(p).resolve().relative_to(pathlib.Path.cwd().resolve()); return True
    except ValueError: return False


def prepare(svg, outdir):
    r = subprocess.run(['npx', '-y', '@larksuite/whiteboard-cli@^0.2.13', '-i', str(svg), '-f', 'svg', '--to', 'openapi', '--format', 'json'],
                       capture_output=True, text=True, env=ENV)
    try:
        nodes = json.loads(r.stdout[r.stdout.find('{'):])['data']['result']['nodes']
    except Exception:
        raise RuntimeError(f'{svg} 转画板节点失败：{(r.stderr or r.stdout).strip()[:300]}')
    for i, n in enumerate(nodes):
        n['z_index'] = i; t = n.get('text', {}).get('text', '')
        if n['type'] == 'text_shape' and t:
            ow = n.get('width', 0); nw = max(ow, est(t, n['text'].get('font_size', 20)))
            if nw > ow:
                al = n['text'].get('horizontal_align', 'left')
                if al == 'center': n['x'] = n.get('x', 0) - (nw - ow) / 2
                elif al == 'right': n['x'] = n.get('x', 0) - (nw - ow)
                n['width'] = nw
    center_text(nodes)
    out = outdir / f'{svg.stem}.画板.json'
    out.write_text(json.dumps({'nodes': nodes}, ensure_ascii=False), encoding='utf-8')
    return out, len(nodes)


def write(pairs, outdir):
    """pairs: [(svg 路径, board token)]，覆盖写入后导出预览。"""
    report = []
    for k, (svg, tok) in enumerate(pairs):
        try:
            z, n = prepare(svg, outdir)
        except RuntimeError as e:
            report.append({'svg': str(svg), 'token': tok, 'written': False, 'error': str(e)}); continue
        r = run(['lark-cli', 'whiteboard', '+update', '--whiteboard-token', tok, '--input_format', 'raw', '--source', '@' + os.path.relpath(z),
                 '--overwrite', '--idempotent-token', f'{tok[:8]}-{k}-{int(time.time() * 1000)}', '--as', 'user', '--json'])
        report.append({'svg': str(svg), 'token': tok, 'nodes': n, 'written': bool(r.get('ok')), **({} if r.get('ok') else {'error': r})})
    time.sleep(15)
    for item in report:
        if not item['written']: continue
        prev = outdir / f"{pathlib.Path(item['svg']).stem}.预览.jpg"
        r = run(['lark-cli', 'whiteboard', '+export', '--whiteboard-token', item['token'], '--output-type', 'preview',
                 '--output', os.path.relpath(prev), '--overwrite', '--as', 'user', '--json'])
        item['preview'] = str(prev) if r.get('ok') else r
        raw = run(['lark-cli', 'whiteboard', '+export', '--whiteboard-token', item['token'], '--output-type', 'raw', '--as', 'user', '--json'])
        item['cloud_nodes'] = len(raw.get('data', {}).get('nodes', []))
    return report


def insert(a):
    spec_path = pathlib.Path(a.spec).resolve(); spec = json.loads(spec_path.read_text(encoding='utf-8'))
    os.chdir(spec_path.parent)   # lark-cli 只认当前目录下的文件，所以到规格文件那里去跑
    outdir = pathlib.Path(a.outdir); outdir.mkdir(parents=True, exist_ok=True)
    svgs = [(spec_path.parent / it['svg']).resolve() for it in spec]
    for p in svgs + [outdir]:
        if not 在当前目录下(p): sys.exit(f'{p} 不在规格文件所在的目录下，lark-cli 读不到；把 SVG 和输出目录放到规格文件旁边')
    dels = [d for d in (a.delete or '').split(',') if d]
    if a.doc in dels or (a.after and a.after in dels): sys.exit('--delete 里不能有文档 token 或 --after 的块')
    xml = []
    for it, svg in zip(spec, svgs):
        xml += [f'<whiteboard type="svg" path={quoteattr("@" + os.path.relpath(svg))}></whiteboard>',
                f'<p><b>设计思路：</b>{escape(it["思路"])}</p>',
                f'<p><b>标签：</b>{escape(标签文字(it["标签"]))}</p>', '<p></p>']
    xf = outdir / f'插入-{a.doc}.xml'; xf.write_text('\n'.join(xml) + '\n', encoding='utf-8')
    if a.dry_run:
        print(xf.read_text(encoding='utf-8'))
        print(f'（预演：没碰线上。插在 {a.after or "标题"} 后面，{len(svgs)} 张图；会删的块：{", ".join(dels) or "无"}）'); return
    r = run(['lark-cli', 'docs', '+update', '--doc', a.doc, '--command', 'block_insert_after', '--block-id', a.after or a.doc,
             '--content', '@' + os.path.relpath(xf), '--as', 'user'])
    boards = [b for b in r.get('data', {}).get('document', {}).get('new_blocks', []) if b.get('block_type') == 'whiteboard']
    new = r.get('data', {}).get('document', {}).get('new_blocks', [])
    if not r.get('ok') or len(boards) != len(svgs):
        sys.exit(f'插入失败，没有删旧块。已经插进文档的块（要手动删）：{[b.get("block_id") for b in new]}\n{json.dumps(r, ensure_ascii=False)[:600]}')
    report = write([(svg, b['block_token']) for svg, b in zip(svgs, boards)], outdir)
    for item, b in zip(report, boards): item['block_id'] = b['block_id']
    print(json.dumps(report, ensure_ascii=False, indent=1))
    if not all(i['written'] for i in report):   # 有一张没写成功就不删旧块：新画板只有飞书自己转的那一版，还没修好
        sys.exit('有画板没写成功，没有删旧块。用「重写 图.svg:<token>」按上面的 token 补写，写好再删旧块。')
    if dels:
        d = run(['lark-cli', 'docs', '+update', '--doc', a.doc, '--command', 'block_delete', '--block-id', ','.join(dels), '--as', 'user'])
        print('删旧块：', '成功' if d.get('ok') else json.dumps(d, ensure_ascii=False)[:400])
        if not d.get('ok'): sys.exit(1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('插入'); p.add_argument('spec'); p.add_argument('--doc', required=True); p.add_argument('--after')
    p.add_argument('--delete'); p.add_argument('--dry-run', action='store_true'); p.add_argument('--outdir', default='飞书')
    q = sub.add_parser('重写'); q.add_argument('pairs', nargs='+'); q.add_argument('--outdir', default='飞书')
    a = ap.parse_args()
    if not shutil.which('lark-cli', path=ENV.get('PATH')): sys.exit('找不到 lark-cli（PATH 和 ~/.nvm/versions/node/*/bin 下都没有）')
    if a.cmd == '插入':
        insert(a)
    else:
        bad = [x for x in a.pairs if ':' not in x]
        if bad: sys.exit(f'重写的参数要写成 图.svg:<画板 token>，这几个不对：{bad}')
        pairs = [(pathlib.Path(s), t) for s, t in (x.rsplit(':', 1) for x in a.pairs)]
        outdir = pathlib.Path(a.outdir); outdir.mkdir(parents=True, exist_ok=True)
        for p in [s for s, _ in pairs] + [outdir]:
            if not 在当前目录下(p): sys.exit(f'{p} 不在当前目录下，lark-cli 读不到；cd 到 SVG 所在目录再跑')
        report = write(pairs, outdir)
        print(json.dumps(report, ensure_ascii=False, indent=1))
        if not all(i['written'] for i in report): sys.exit(1)


if __name__ == '__main__':
    main()
