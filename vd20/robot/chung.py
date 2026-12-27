"""VD-20 · Hàm dùng chung cho robot nhạc: đọc trang YouTube, không cần khóa API."""
import json, re, unicodedata, urllib.parse, urllib.request
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36'
HD = {'User-Agent': UA, 'Accept-Language': 'vi-VN,vi;q=0.9', 'Cookie': 'SOCS=CAI; CONSENT=YES+cb; PREF=hl=vi&gl=VN'}
LOG = []


def log(*a):
    s = ' '.join(str(x) for x in a)
    print(s, flush=True)
    LOG.append(s)


def norm(s):
    s = unicodedata.normalize('NFD', (s or '').lower()).replace('đ', 'd')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def has_word(tn, kw):
    k = norm(kw).strip()
    return bool(k) and re.search(r'(?<![a-z0-9])' + re.escape(k) + r'(?![a-z0-9])', tn) is not None


def http(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HD), timeout=30) as r:
        return r.read().decode('utf-8', 'replace')


def bien(html, ten):
    m = re.search(r'(?:var\s+)?' + ten + r'\s*=\s*(\{.*?\});\s*(?:</script>|var )', html, re.S)
    try:
        return json.loads(m.group(1)) if m else {}
    except ValueError:
        return {}


def walk(o, key):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == key:
                yield v
            yield from walk(v, key)
    elif isinstance(o, list):
        for v in o:
            yield from walk(v, key)


def txt(o):
    if not o:
        return ''
    if isinstance(o, str):
        return o
    if 'simpleText' in o:
        return o['simpleText']
    if 'runs' in o:
        return ''.join(r.get('text', '') for r in o['runs'])
    return o.get('content', '')


def kenh_id(o):
    for be in walk(o, 'browseEndpoint'):
        if be.get('browseId', '').startswith('UC'):
            return be['browseId']
    return ''


def xac_minh(o):
    s = json.dumps(o, ensure_ascii=False)
    return any(x in s for x in ('BADGE_STYLE_TYPE_VERIFIED', 'CHECK_CIRCLE', 'OFFICIAL_ARTIST'))


def luot(s):
    s = norm(s)
    m = re.search(r'([\d.,]+)\s*(n|tr|ty|k|m|b)?', s)
    if not m:
        return 0
    if m.group(2):
        return int(float(m.group(1).replace(',', '.')) * {'n': 1e3, 'k': 1e3, 'tr': 1e6, 'm': 1e6, 'ty': 1e9, 'b': 1e9}[m.group(2)])
    return int(re.sub(r'[.,]', '', m.group(1)) or 0)


def giay(s):
    t = 0
    for x in re.findall(r'\d+', s or ''):
        t = t * 60 + int(x)
    return t


def tim(q, sp):
    url = 'https://www.youtube.com/results?search_query=%s&sp=%s&hl=vi&gl=VN' % (urllib.parse.quote(q), sp)
    try:
        d = bien(http(url), 'ytInitialData')
    except Exception as e:
        log('  ! lỗi tìm', q, e)
        return []
    out = []
    for r in walk(d, 'videoRenderer'):
        if r.get('videoId'):
            out.append({'id': r['videoId'], 't': txt(r.get('title')), 'k': txt(r.get('ownerText')), 'kid': kenh_id(r.get('ownerText') or {}),
                        'ok': int(xac_minh(r.get('ownerBadges', []))), 'dur': giay(txt(r.get('lengthText'))),
                        'v': luot(txt(r.get('viewCountText'))), 'pub': txt(r.get('publishedTimeText')),
                        'mt': ' '.join(txt(x.get('snippetText')) for x in r.get('detailedMetadataSnippets', []) if isinstance(x, dict))})
    return out
