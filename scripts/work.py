# /// script
# requires-python = ">=3.10"
# dependencies = ["pyyaml", "pillow", "fonttools", "brotli"]
# ///
"""首页作品清单的小工具（清单在 _data/works.yml）

  uv run scripts/work.py add --string 用 --name 名字 --line 一句话 --url https://…
      加一件作品：自动配图（B 站取封面，GitHub 取仓库卡片，其他网址截屏）、写进清单、检查一遍。
      可选 --name-en --line-en（不写就不上英文首页） --short --short-en（谱子下面的小字） --tag --fact --date --img 本地图片 --no-img
  uv run scripts/work.py check [--offline]
      检查必填项、图片、短名长度、标题字体、链接通不通。
  uv run scripts/work.py font
      改了首页标题类文字以后，重新裁一份字体。
"""
import argparse, base64, concurrent.futures as cf, datetime, glob, io, json, os, re, subprocess, sys, tempfile, urllib.request
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
WORKS, HOME, IMGS = ROOT / '_data/works.yml', ROOT / '_data/home.yml', ROOT / 'img/works'
FONT = ROOT / '_includes/home/font.b64'
FONT_SRC = Path.home() / 'Library/Fonts/SmileySans-Oblique.ttf'  # 得意黑，OFL 授权，https://atelier-anchor.com/typefaces/smiley-sans
STRINGS = '学用看听'
UA = {'User-Agent': 'Mozilla/5.0'}


def load():
    return yaml.safe_load(WORKS.read_text(encoding='utf-8'))


def get(url, **kw):
    return urllib.request.urlopen(urllib.request.Request(url, headers={**UA, **kw}), timeout=20).read()


def chrome():
    for p in ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
              *sorted(glob.glob(str(Path.home() / 'Library/Caches/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell')), reverse=True)]:
        if os.path.exists(p):
            return p
    sys.exit('没找到 Chrome，用 --img 指一张图，或加 --no-img')


def picture(url):
    """按网址找一张合适的图，返回 PIL 图片"""
    from PIL import Image
    if m := re.search(r'bilibili\.com/video/(BV\w+)', url):
        pic = json.loads(get(f'https://api.bilibili.com/x/web-interface/view?bvid={m[1]}'))['data']['pic']
        return Image.open(io.BytesIO(get(pic.replace('http:', 'https:'), Referer='https://www.bilibili.com/')))
    if m := re.search(r'github\.com/([\w.-]+/[\w.-]+)', url):
        return Image.open(io.BytesIO(get(f'https://opengraph.githubassets.com/1/{m[1]}')))
    for _ in range(3):  # 网络偶尔抖一下，多试两次
        with tempfile.TemporaryDirectory() as d:
            shot = f'{d}/s.png'
            r = subprocess.run([chrome(), '--headless', '--hide-scrollbars', '--window-size=1280,800', '--force-device-scale-factor=2',
                                '--virtual-time-budget=8000', f'--user-data-dir={d}/p', f'--screenshot={shot}', url], timeout=60, stderr=subprocess.DEVNULL)
            if r.returncode == 0 and os.path.exists(shot):
                im = Image.open(shot); im.load()
                return im
    sys.exit('截图没成功。过一会儿再试，或者用 --img 指一张图、加 --no-img 不要图')


def add(a):
    from PIL import Image, ImageOps
    if any(w['name'] == a.name for w in load()):
        sys.exit(f'清单里已经有「{a.name}」了，直接改 _data/works.yml 就行')
    slug = re.sub(r'[^a-z0-9]+', '-', (a.name_en or re.sub(r'^https?://(www\.)?', '', a.url)).lower()).strip('-')[:40]
    rec = {'name': a.name, 'name_en': a.name_en, 'short': a.short, 'short_en': a.short_en, 'string': a.string, 'date': a.date}
    if not a.no_img:
        im = Image.open(a.img) if a.img else picture(a.url)
        size = (640, 400) if a.string == '听' else (1200, 750)
        IMGS.mkdir(parents=True, exist_ok=True)
        ImageOps.fit(im.convert('RGB'), size, Image.LANCZOS, centering=(.5, .3)).save(IMGS / f'{slug}.webp', 'WEBP', quality=82, method=6)
        rec['img'] = f'{slug}.webp'
    rec |= {'tag': a.tag, 'line': a.line, 'line_en': a.line_en, 'fact': a.fact, 'url': a.url}
    block = '\n'.join(('- ' if i == 0 else '  ') + f'{k}: {v if k == "date" else json.dumps(v, ensure_ascii=False)}'
                      for i, (k, v) in enumerate((k, v) for k, v in rec.items() if v))
    text = WORKS.read_text(encoding='utf-8')
    head = re.search(rf'(?m)^# ── {a.string}：.*$', text)   # 插在这一组的最前面
    WORKS.write_text(text[:head.end()] + '\n\n' + block + text[head.end():], encoding='utf-8')
    print(block, '\n\n已写进 _data/works.yml。看一眼图：', IMGS / rec['img'] if 'img' in rec else '（没有图，会排成一行小字）')
    check(a)


def title_text():
    """首页上用到标题字体的那些字"""
    h = yaml.safe_load(HOME.read_text(encoding='utf-8'))
    out = [STRINGS]
    for t in (h['zh'], h['en']):
        out += t['h1'] + [t['brand'], t['hi']['title'], t['all']] + [g['title'] + g['key'] + g.get('mark', '') for g in t['groups']]
    return ''.join(out)


def font(_=None):
    from fontTools import subset
    from fontTools.ttLib import TTFont
    if not FONT_SRC.exists():
        sys.exit(f'没找到字体 {FONT_SRC}')
    o = subset.Options(); o.layout_features = ['kern', 'liga', 'palt', 'halt']; o.name_IDs = [0, 13, 14]; o.hinting = False
    f = TTFont(FONT_SRC); s = subset.Subsetter(o)
    s.populate(text=title_text() + ''.join(map(chr, range(32, 127))) + '’“”—'); s.subset(f)
    for i in (1, 4, 6):
        f['name'].setName('UuliliDisplay', i, 3, 1, 0x409)  # 授权要求：改过的字体不能沿用原名，版权说明保留
    f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); FONT.write_text(base64.b64encode(b.getvalue()).decode())
    print(f'字体已更新，{len(b.getvalue()) / 1024:.1f} KB')


def check(a):
    from fontTools.ttLib import TTFont
    bad, tips, works = [], [], load()
    for w in works:
        n = w.get('name', '（没写名字）')
        bad += [f'{n}：缺 {k}' for k in ('name', 'string', 'date', 'line', 'url') if not w.get(k)]
        if w.get('string') not in tuple(STRINGS):
            bad.append(f'{n}：string 要写 学 / 用 / 看 / 听 里的一个')
        if not isinstance(w.get('date'), datetime.date):
            bad.append(f'{n}：date 要写成 2027-01-02 这样')
        bad += [f'{n}：找不到图 img/works/{w[k]}' for k in ('img', 'thumb', 'qr') if w.get(k) and not (IMGS / w[k]).exists()]
        if w.get('song') is not False:
            for s in {str(w.get('short') or n), str(w.get('short_en') or w.get('name_en') or w.get('short') or n) if w.get('line_en') else ''}:
                if sum(2 if ord(c) > 0x2e80 else 1 for c in s) > 6:
                    tips.append(f'{n}：谱子下面的小字「{s}」在手机上会被截断，加一个 short / short_en 更好看（3 个汉字或 6 个字母以内）')
    for g in STRINGS:
        if sum(bool(w.get('big')) for w in works if w.get('string') == g) > 1:
            bad.append(f'「{g}」这一组有两件写了 big，只留一件')
    have = set(TTFont(io.BytesIO(base64.b64decode(FONT.read_text()))).getBestCmap())
    if miss := ''.join(sorted({c for c in title_text() if ord(c) not in have and not c.isspace()})):
        bad.append(f'标题字体里缺「{miss}」，跑一次 uv run scripts/work.py font')
    if not a.offline:
        home = yaml.safe_load(HOME.read_text(encoding='utf-8'))
        urls = {w[k] for w in works for k in ('url', 'url_en', 'video') if str(w.get(k, '')).startswith('http')}
        urls |= {i[k] for g in home['links'] for i in g['items'] for k in ('u', 'ue') if str(i.get(k, '')).startswith('http')}

        def ping(u):
            for _ in range(3):
                try:
                    with urllib.request.urlopen(urllib.request.Request(urllib.request.quote(u, safe=':/?&=#@%+,'), headers={**UA, 'Range': 'bytes=0-99'}), timeout=12) as r:
                        return u, r.status
                except urllib.error.HTTPError as e:
                    return u, e.code
                except Exception as e:
                    err = type(e).__name__
            return u, err
        with cf.ThreadPoolExecutor(16) as ex:
            for u, st in ex.map(ping, sorted(urls)):
                if st in (404, 410) or isinstance(st, str):
                    bad.append(f'打不开（{st}）：{u}')
                elif st not in (200, 206):
                    print(f'  留意：{u} 返回 {st}，多半是对方不让脚本访问，用浏览器点一下确认')
    for t in tips:
        print('  可以更好：' + t)
    print('\n'.join('✗ ' + b for b in bad) if bad else f'✓ {len(works)} 件作品都没问题')
    return bad


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    x = sub.add_parser('add')
    x.add_argument('--string', required=True, choices=list(STRINGS))
    for k in ('name', 'line', 'url'):
        x.add_argument('--' + k, required=True)
    for k in ('name-en', 'line-en', 'short', 'short-en', 'tag', 'fact', 'img'):
        x.add_argument('--' + k)
    x.add_argument('--date', default=str(datetime.date.today()))
    x.add_argument('--no-img', action='store_true')
    for q in (x, sub.add_parser('check')):
        q.add_argument('--offline', action='store_true', help='不查链接')
    sub.add_parser('font')
    a = p.parse_args()
    if {'add': add, 'check': check, 'font': font}[a.cmd](a) and a.cmd == 'check':
        sys.exit(1)
