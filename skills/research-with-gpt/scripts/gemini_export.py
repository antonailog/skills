"""把 Gemini 网页版 Deep Research 的分享链接导出为 Markdown：引用编号转成可点链接，文末附来源表，报告里的交互图表另存成 HTML。

为什么不读页面文字：分享页的 HTML 里没有来源网址。报告正文、来源和图表都在页面加载时的 batchexecute 请求（rpcids=ujx1Bf）里，
这里用 Playwright 打开分享页，截下这个请求的响应来解析。Gemini 自己标成 unknown_url 的来源在来源表里如实注明。

依赖：playwright 装进 python3 -I 看得到的环境（-I 不读用户级 site-packages，pip install --user 装的会找不到），再 playwright install chromium
用法：python3 -I gemini_export.py <分享链接> <输出.md> [原始数据.json]
      输出文件已存在就停，不覆盖（重导换个文件名）。
      Chromium 只走系统代理；只在环境变量里配了代理的，脚本会把 HTTPS_PROXY / https_proxy 传给浏览器。
      短链 share.gemini.google/... 偶尔连不上时，改用浏览器跳转后的 gemini.google.com/share/... 地址。
"""
import sys, asyncio, html, json, os, re
from playwright.async_api import async_playwright

PLACEHOLDER = re.compile(r'http://googleusercontent\.com/visual_element_(\d+)\b')


async def fetch(url):
    async with async_playwright() as p:
        proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
        b = await p.chromium.launch(**({'proxy': {'server': proxy}} if proxy else {}))
        pg = await b.new_page(locale='zh-CN')
        got, errs = [], []
        async def onresp(r):
            if 'rpcids=ujx1Bf' in r.url:
                try: got.append(await r.text())
                except Exception as e: errs.append(repr(e))
        pg.on('response', lambda r: asyncio.ensure_future(onresp(r)))
        for attempt in range(4):
            try:
                await pg.goto(url, wait_until='networkidle', timeout=90000)
            except Exception as e:   # 有长连接时可能等不到 networkidle，数据往往已经截到了
                errs.append(repr(e))
            for _ in range(10):
                if got: break
                await pg.wait_for_timeout(1000)
            if got: break
        await b.close()
        if not got:
            raise SystemExit(f'没抓到报告数据请求（ujx1Bf）。最近的错误：{errs[-3:]}（连不上 Google 时先查代理）')
        return got[0]


def parse(raw):
    for line in raw.split('\n'):
        line = line.strip()
        if not line.startswith('[['): continue
        try: arr = json.loads(line)
        except Exception: continue
        for x in arr:
            if isinstance(x, list) and len(x) > 2 and x[0] == 'wrb.fr' and isinstance(x[2], str):
                return json.loads(x[2])
    raise SystemExit('解析失败')


def find_report(d):
    # 找同时带 markdown 正文(含 [cite:)和引用组列表的节点
    res = []
    def walk(o):
        if isinstance(o, list):
            if len(o) > 5 and isinstance(o[4], str) and '[cite:' in o[4] and isinstance(o[5], list):
                res.append(o)
            for v in o: walk(v)
        elif isinstance(o, dict):
            for v in o.values(): walk(v)
    walk(d)
    if not res: raise SystemExit('没找到报告正文')
    return max(res, key=lambda n: (len(sources(n)[0]), len(n[4])))


def sources(node):
    m = {}; conflicts = []
    def walk(o):
        if isinstance(o, list):
            if len(o) > 1 and isinstance(o[0], list) and len(o[0]) > 2 and isinstance(o[0][1], str) \
               and (o[0][1].startswith('http') or o[0][1] == 'unknown_url') and isinstance(o[1], int) and not isinstance(o[1], bool):
                n, u = o[1], (o[0][1] if o[0][1] != 'unknown_url' else None)
                t = o[0][2] or o[0][1]
                if n in m and m[n][1] != u: conflicts.append((n, m[n][1], u))
                if n not in m or (m[n][1] is None and u):   # 同一编号先见到无网址、后见到有网址的，用有网址的
                    m[n] = (t, u)
            for v in o: walk(v)
        elif isinstance(o, dict):
            for v in o.values(): walk(v)
    walk(node[5])
    return m, conflicts


def main():
    if len(sys.argv) < 3: raise SystemExit(__doc__)
    url, out = sys.argv[1], sys.argv[2]
    raw_out = sys.argv[3] if len(sys.argv) > 3 else None
    stem = os.path.splitext(os.path.basename(out))[0]
    cdir = os.path.join(os.path.dirname(out), stem + '-图表')
    exists = [p for p in (out, raw_out, cdir) if p and os.path.exists(p)]
    if exists: raise SystemExit(f'已存在，不覆盖：{exists}（重导换个文件名）')
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    d = parse(asyncio.run(fetch(url)))
    if raw_out: json.dump(d, open(raw_out, 'w', encoding='utf-8'), ensure_ascii=False)
    node = find_report(d)
    md, (src, conflicts) = node[4], sources(node)
    used = sorted({int(x) for g in re.findall(r'\[cite: ?([0-9, ]+)\]', md) for x in g.split(',') if x.strip()})
    missing = [n for n in used if n not in src]
    nourl = [n for n in used if n in src and not src[n][1]]
    def rep(mo):
        nums = [int(x) for x in mo.group(1).split(',') if x.strip()]
        return ''.join(f'[[{n}]](<{src[n][1]}>)' if n in src and src[n][1] else f'[{n}]' for n in nums)
    body = re.sub(r' ?\[cite: ?([0-9, ]+)\]', rep, md)
    body = re.sub(r'\[cite_start\]', '', body)
    # 报告里嵌的交互图表：数据里是 [[占位网址, None, 图注, ...], html, ...]，另存成 HTML 再把占位换成链接
    charts = {}
    def walkc(o):
        if isinstance(o, list):
            if len(o) > 1 and isinstance(o[0], list) and o[0] and isinstance(o[0][0], str) \
               and PLACEHOLDER.fullmatch(o[0][0]) \
               and isinstance(o[1], str) and o[1].lstrip().startswith('<!DOCTYPE'):
                charts.setdefault(PLACEHOLDER.fullmatch(o[0][0]).group(1), (o[0][2] if len(o[0]) > 2 and o[0][2] else '', o[1]))
            for v in o: walkc(v)
        elif isinstance(o, dict):
            for v in o.values(): walkc(v)
    walkc(d)
    links = {}
    for k, (cap, page) in charts.items():
        t = re.search(r'<title>(.*?)</title>', page, re.S)
        title = html.unescape(t.group(1)).strip() if t else ''
        name = f'图{k}-' + re.sub(r'[\\/:*?"<>|#%()\[\]\s]+', '', title or cap)[:40] + '.html'
        os.makedirs(cdir, exist_ok=True)
        open(os.path.join(cdir, name), 'w', encoding='utf-8').write(page)
        links[k] = f'> **图 {k}：** {cap}\n>\n> [打开交互图表](<{stem}-图表/{name}>)'
    body = PLACEHOLDER.sub(lambda mo: links.get(mo.group(1), mo.group(0)), body)   # 按编号换，免得 _1 吃掉 _10
    left = re.findall(r'http://googleusercontent\.com/\S+', body)
    print(f'图表 {len(charts)} 张；未替换占位 {left}')
    lines = [body.rstrip(), '', '---', '', '## 来源', '']
    for n in sorted(src):
        t, u = src[n]
        lines.append(f'{n}. [{t.strip()}](<{u}>)' if u else f'{n}. （Gemini 原数据里这一条没有来源网址，标为 unknown_url）')
    lines += ['', f'<!-- 导出自 {url}；正文引用 {len(used)} 个编号，来源表 {len(src)} 条，缺 {missing}，冲突 {len(conflicts)} -->', '']
    open(out, 'w', encoding='utf-8').write('\n'.join(lines))
    print(f'标题: {md.splitlines()[0]}')
    print(f'正文 {len(md)} 字符；引用编号 {len(used)} 个；来源 {len(src)} 条；缺失 {missing}；无网址 {nourl}；冲突 {conflicts[:3]}')


if __name__ == '__main__':
    main()
