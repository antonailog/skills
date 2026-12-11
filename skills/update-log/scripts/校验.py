"""校验一个产品的 更新日志.json，发版前后都跑一遍。

用法：python3 校验.py <更新日志.json> [--图片目录 <images 相对的目录>] [--发版]
查：status 只有 draft/published；draft 最多一个；每版正好一条 head（写 true，不是字符串）；id 必填、只用字母数字 - _、全文件不重复；
    版本号写成 "0.5" 这样的字符串、不带 v、不重复、已发布的按版本号从新到旧排；日期 YYYY-MM-DD；
    images 最多 4 张（给了图片目录就查文件在不在）；try 只能是 path 或 rule。
--发版：另外要求 draft 不再存在（刚改成 published 之后跑）。
有问题打印每一条并以 1 退出；没问题打印各版概况。"""
import json, re, sys
from pathlib import Path


def check(data, img_dir=None, release=False):
    if not isinstance(data, dict):
        return ['顶层要是 {"说明": …, "versions": […]}']
    bad, vs = [], data.get('versions')
    if not isinstance(vs, list) or not vs or not all(isinstance(v, dict) for v in vs):
        return ['versions 要是非空列表，每一版是一个 {…}']
    order = []
    ids, nums = set(), set()
    drafts = [v for v in vs if v.get('status') == 'draft']
    if len(drafts) > 1:
        bad.append(f'draft 有 {len(drafts)} 个，最多一个')
    if release and drafts:
        bad.append('--发版：还有 draft 没改成 published')
    for i, v in enumerate(vs):
        tag = f"v{v.get('v') or '?'}（第 {i + 1} 版）"
        if v.get('status') not in ('draft', 'published'):
            bad.append(f'{tag} status 是 {v.get("status")!r}，只能是 draft 或 published')
        num = v.get('v')
        if num not in (None, '') and not (isinstance(num, str) and re.fullmatch(r'\d+(\.\d+)*', num)):
            bad.append(f'{tag} 版本号要写成 "0.5" 这样的字符串，不带 v：{num!r}')
        elif num:
            if num in nums:
                bad.append(f'{tag} 版本号重复')
            nums.add(num)
        if v.get('status') == 'published':
            if not num:
                bad.append(f'{tag} 已发布但没有版本号')
            elif re.fullmatch(r'\d+(\.\d+)*', str(num)):
                order.append(tuple(int(x) for x in num.split('.')))
            if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(v.get('date', ''))):
                bad.append(f'{tag} 已发布但日期不是 YYYY-MM-DD')
        items = v.get('items') or []
        if not isinstance(items, list) or not items or not all(isinstance(it, dict) for it in items):
            bad.append(f'{tag} 没有条目，或条目不是 {{…}}'); continue
        bad += [f'{tag} 条目 {it.get("id")} 的 head 要写 true/false，不是 {it["head"]!r}' for it in items if 'head' in it and not isinstance(it['head'], bool)]
        heads = sum(1 for it in items if it.get('head') is True)
        if heads != 1:
            bad.append(f'{tag} 头条有 {heads} 条，要正好 1 条')
        for it in items:
            iid = it.get('id', '')
            if not re.fullmatch(r'[A-Za-z0-9_-]+', str(iid)):
                bad.append(f'{tag} 条目「{it.get("title", "?")}」id 为空或含非法字符：{iid!r}')
            elif iid in ids:
                bad.append(f'{tag} id 重复：{iid}')
            ids.add(iid)
            for k in ('title', 'use'):
                if not it.get(k):
                    bad.append(f'{tag} 条目 {iid} 缺 {k}')
            imgs = it.get('images') or []
            if len(imgs) > 4:
                bad.append(f'{tag} 条目 {iid} 有 {len(imgs)} 张图，最多 4 张')
            if img_dir:
                bad += [f'{tag} 条目 {iid} 的图不存在：{p}' for p in imgs if not (Path(img_dir) / p).exists()]
            t = it.get('try')
            if t is not None and (not isinstance(t, dict) or len(t) != 1 or next(iter(t)) not in ('path', 'rule')):
                bad.append(f'{tag} 条目 {iid} 的 try 只能是 {{"path": …}} 或 {{"rule": …}}')
    if order != sorted(order, reverse=True):
        bad.append('已发布的版本没按版本号从新到旧排（新版本插在最前面）')
    return bad


if __name__ == '__main__':
    a = sys.argv[1:]; img = None
    if '--图片目录' in a:
        i = a.index('--图片目录')
        if i + 1 >= len(a):
            sys.exit('--图片目录 后面要跟一个目录')
        img = a.pop(i + 1); a.pop(i)
    files = [x for x in a if not x.startswith('--')]
    if len(files) != 1:
        sys.exit(__doc__)
    try:
        data = json.loads(Path(files[0]).read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError) as e:
        sys.exit(f'读不了 {files[0]}：{e}')
    bad = check(data, img, '--发版' in a)
    if bad:
        print('\n'.join(bad)); sys.exit(1)
    for v in data['versions']:
        head = next(it['title'] for it in v['items'] if it.get('head') is True)
        print(f"v{v.get('v') or '（未定）'}  {v['status']:9}  {v.get('date') or '—':10}  {len(v['items'])} 条  头条：{head}")
    print('校验通过')
