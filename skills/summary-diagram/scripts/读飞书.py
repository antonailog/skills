#!/usr/bin/env python3
"""把一篇飞书文档（wiki 或 docx 链接）读成画总结图要用的材料：正文、docx token、文里的图片 / 白板 / 电子表格清单。
用法：python3 读飞书.py <文档链接或 token> [--outdir 原文]
产出（默认在当前目录的 原文/ 下）：
  正文.md   正文，标题、列表、表格大致还原；图片写成〔图片 n：alt〕，白板写成〔白板 n〕，表格写成〔电子表格 n〕
  素材.json  docx token、每张图片的 token 和 alt、白板 token、电子表格 token，以及下载 / 导出它们的命令
alt 是别人写的转述，只当线索；要画进图的字，按 素材.json 里的命令下载原图看过再用。
lark-cli 不在 PATH 里时自动去 ~/.nvm/versions/node/*/bin 找；需要已用 user 身份登录。"""
import argparse, glob, html, json, os, pathlib, re, shutil, subprocess, sys

ENV = {**os.environ, 'LARKSUITE_CLI_NO_UPDATE_NOTIFIER': '1', 'LARKSUITE_CLI_NO_SKILLS_NOTIFIER': '1'}
_NVM = sorted(glob.glob(os.path.expanduser('~/.nvm/versions/node/*/bin/lark-cli')))   # 用 nvm 装的 lark-cli 常不在默认 PATH 里
_NVM = os.path.dirname(_NVM[-1]) if _NVM else ''
if not shutil.which('lark-cli', path=ENV.get('PATH')) and _NVM:
    ENV['PATH'] = _NVM + os.pathsep + ENV.get('PATH', '')


def 抓(doc):
    r = subprocess.run(['lark-cli', 'docs', '+fetch', '--as', 'user', '--doc', doc, '--detail', 'with-ids'], capture_output=True, text=True, env=ENV)
    try:
        d = json.loads(r.stdout[r.stdout.find('{'):])
        return d['data']['document']
    except Exception:
        sys.exit(f'读不到文档：{(r.stderr or r.stdout).strip()[:400]}')


def 转正文(c, 素材):
    n = {'图片': 0, '白板': 0, '电子表格': 0}
    def img(m):
        n['图片'] += 1; a = dict(re.findall(r'(\w+)="([^"]*)"', m.group(0)))
        素材['图片'].append({'序号': n['图片'], 'token': a.get('src', ''), 'alt': html.unescape(a.get('alt', '')),
                          '下载': f"lark-cli docs +media-download --as user --token {a.get('src', '')} --output 原图-{n['图片']}"})
        return f"\n〔图片 {n['图片']}：{html.unescape(a.get('alt', '')) or '没有 alt'}〕\n"
    def wb(m):
        n['白板'] += 1; tok = re.search(r'token="([^"]+)"', m.group(0)); tok = tok.group(1) if tok else ''
        素材['白板'].append({'序号': n['白板'], 'token': tok,
                          '导出': f"lark-cli whiteboard +export --as user --whiteboard-token {tok} --output-type preview --output 白板-{n['白板']}.jpg"})
        return f"\n〔白板 {n['白板']}〕\n"
    def sheet(m):
        n['电子表格'] += 1; a = dict(re.findall(r'([\w-]+)="([^"]*)"', m.group(0)))
        tok = a.get('token', ''); sid = a.get('sheet-id', '')
        素材['电子表格'].append({'序号': n['电子表格'], 'token': tok, 'sheet_id': sid,
                            '读取': f"lark-cli sheets +csv-get --as user --spreadsheet-token {tok} --sheet-id {sid}"})
        return f"\n〔电子表格 {n['电子表格']}〕\n"
    c = re.sub(r'<img\b[^>]*/>', img, c)
    c = re.sub(r'<whiteboard\b[^>]*>(</whiteboard>)?', wb, c)
    c = re.sub(r'<sheet\b[^>]*>(</sheet>)?', sheet, c)
    for k, v in (('h1', '# '), ('h2', '## '), ('h3', '### '), ('h4', '#### '), ('li', '- ')):
        c = re.sub(rf'<{k}\b[^>]*>', '\n' + v, c)
    c = re.sub(r'<(td|th)\b[^>]*>', ' | ', c)
    c = re.sub(r'</(p|h\d|li|tr|callout|quote|code)>|<br\s*/?>', '\n', c)
    c = re.sub(r'<title\b[^>]*>(.*?)</title>', r'# \1\n', c)
    c = re.sub(r'<[^>]+>', '', c)
    c = html.unescape(c)
    return re.sub(r'\n{3,}', '\n\n', c).strip() + '\n'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('doc'); ap.add_argument('--outdir', default='原文')
    a = ap.parse_args()
    d = 抓(a.doc); c = d.get('content', '')
    m = re.search(r'<title id="([^"]+)"[^>]*>(.*?)</title>', c)
    素材 = {'docx_token': d.get('document_id') or (m.group(1) if m else ''), '标题': html.unescape(m.group(2)) if m else '',
          '图片': [], '白板': [], '电子表格': []}
    out = pathlib.Path(a.outdir); out.mkdir(parents=True, exist_ok=True)
    (out / '正文.md').write_text(转正文(c, 素材), encoding='utf-8')
    (out / '素材.json').write_text(json.dumps(素材, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f"《{素材['标题']}》docx token {素材['docx_token']}：图片 {len(素材['图片'])}、白板 {len(素材['白板'])}、电子表格 {len(素材['电子表格'])} → {out}/")


if __name__ == '__main__':
    main()
