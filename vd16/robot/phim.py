#!/usr/bin/env python3
"""VD-16 · Robot lấy phim trọn bộ từ YouTube (chạy trên GitHub Actions, không cần khóa API).

Đọc nguon.json, tìm danh sách phát (playlist) và phim trọn bộ dài cho từng thể loại,
ưu tiên kênh chính thức, rồi ghi:
  <ra>/phim.json          danh mục phim (không kèm tập)
  <ra>/tap/<id>.json      danh sách tập của từng phim
  <ra>/trang-thai.json    ngày thấy lần đầu, ngày có tập mới (để sắp xếp "Mới cập nhật")
  <ra>/bao-cao.txt        kênh dùng cho từng tab, lỗi gặp phải
"""
import argparse, json, os, re, sys, time, unicodedata, urllib.parse, urllib.request
from datetime import datetime, timezone, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
SP_PLAYLIST = 'EgIQAw%3D%3D'          # bộ lọc: danh sách phát
SP_LONG_VIDEO = 'EgQQARgC'            # bộ lọc: video, dài trên 20 phút
MAX_PER_TAB = 90
MIN_EP = 2
LOG = []


def log(*a):
    s = ' '.join(str(x) for x in a)
    print(s, flush=True)
    LOG.append(s)


def norm(s):
    s = unicodedata.normalize('NFD', (s or '').lower()).replace('đ', 'd')
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def has_word(text_n, kw):
    k = norm(kw).strip()
    if not k:
        return False
    return re.search(r'(?<![a-z0-9])' + re.escape(k) + r'(?![a-z0-9])', text_n) is not None


def http(url):
    req = urllib.request.Request(url, headers={
        'User-Agent': UA, 'Accept-Language': 'vi-VN,vi;q=0.9',
        'Cookie': 'SOCS=CAI; CONSENT=YES+cb; PREF=hl=vi&gl=VN'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode('utf-8', 'replace')


def initial_data(html):
    m = re.search(r'var ytInitialData\s*=\s*(\{.*?\});\s*</script>', html, re.S) or \
        re.search(r'ytInitialData"\]\s*=\s*(\{.*?\});', html, re.S)
    return json.loads(m.group(1)) if m else {}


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
    if 'content' in o:
        return o['content']
    return ''


def first_channel(o):
    for be in walk(o, 'browseEndpoint'):
        bid = be.get('browseId', '')
        if bid.startswith('UC'):
            return bid
    return ''


def is_verified(o):
    s = json.dumps(o, ensure_ascii=False)
    return 'BADGE_STYLE_TYPE_VERIFIED' in s or 'CHECK_CIRCLE' in s or 'OFFICIAL_ARTIST' in s


def parse_count(s):
    m = re.search(r'([\d.,]+)\s*(video|tập|videos)', s or '', re.I)
    return int(re.sub(r'[.,]', '', m.group(1))) if m else 0


def parse_views(s):
    s = norm(s)
    m = re.search(r'([\d.,]+)\s*(n|tr|ty|k|m|b)?', s)
    if not m:
        return 0
    num = m.group(1)
    unit = m.group(2) or ''
    if unit:
        num = float(num.replace(',', '.'))
        return int(num * {'n': 1e3, 'k': 1e3, 'tr': 1e6, 'm': 1e6, 'ty': 1e9, 'b': 1e9}[unit])
    return int(re.sub(r'[.,]', '', num) or 0)


def parse_len(s):
    p = [int(x) for x in re.findall(r'\d+', s or '')]
    sec = 0
    for x in p:
        sec = sec * 60 + x
    return sec


def search(q, sp):
    url = 'https://www.youtube.com/results?search_query=%s&sp=%s&hl=vi&gl=VN' % (urllib.parse.quote(q), sp)
    try:
        data = initial_data(http(url))
    except Exception as e:
        log('  ! lỗi tìm', q, e)
        return []
    out = []
    for r in walk(data, 'playlistRenderer'):
        out.append({'kind': 'pl', 'id': r.get('playlistId'), 't': txt(r.get('title')),
                    'k': txt(r.get('shortBylineText') or r.get('longBylineText')), 'kid': first_channel(r.get('shortBylineText') or r),
                    'n': int(re.sub(r'\D', '', str(r.get('videoCount', '0'))) or 0), 'ok': is_verified(r.get('ownerBadges', []))})
    for r in walk(data, 'lockupViewModel'):
        if 'PLAYLIST' not in str(r.get('contentType', '')):
            continue
        meta = r.get('metadata', {}).get('lockupMetadataViewModel', {})
        rows = json.dumps(meta, ensure_ascii=False)
        names = [p.get('text', {}).get('content', '') for parts in walk(meta, 'metadataParts') if isinstance(parts, list)
                 for p in parts if isinstance(p, dict)]
        badge = ' '.join(t.get('text', '') for t in walk(r.get('contentImage', {}), 'thumbnailBadgeViewModel') if isinstance(t, dict))
        out.append({'kind': 'pl', 'id': r.get('contentId'), 't': txt(meta.get('title')), 'k': names[0] if names else '',
                    'kid': first_channel(meta), 'n': parse_count(badge), 'ok': ('CHECK_CIRCLE' in rows or 'VERIFIED' in rows)})
    for r in walk(data, 'videoRenderer'):
        sec = parse_len(txt(r.get('lengthText')))
        if sec < 40 * 60:
            continue
        out.append({'kind': 'v', 'id': r.get('videoId'), 't': txt(r.get('title')), 'k': txt(r.get('ownerText')),
                    'kid': first_channel(r.get('ownerText') or {}), 'n': 1, 'ok': is_verified(r.get('ownerBadges', [])),
                    'dur': sec, 'v': parse_views(txt(r.get('viewCountText'))), 'pub': txt(r.get('publishedTimeText'))})
    return [x for x in out if x.get('id')]


def ytdl():
    import yt_dlp
    return yt_dlp.YoutubeDL({'extract_flat': 'in_playlist', 'quiet': True, 'no_warnings': True, 'skip_download': True,
                             'playlistend': 400, 'ignoreerrors': False, 'socket_timeout': 30,
                             'extractor_args': {'youtube': {'lang': ['vi']}}, 'http_headers': {'Accept-Language': 'vi-VN,vi;q=0.9'}})


def channel_playlists(ydl, url):
    try:
        info = ydl.extract_info(url.rstrip('/') + '/playlists', download=False)
    except Exception as e:
        log('  ! không đọc được kênh', url, str(e)[:160])
        return None, []
    ents = [e for e in (info.get('entries') or []) if e and e.get('id')]
    return info, ents


def expand(ydl, pid):
    info = ydl.extract_info('https://www.youtube.com/playlist?list=' + pid, download=False)
    eps = []
    for e in info.get('entries') or []:
        if not e or not e.get('id'):
            continue
        t = e.get('title') or ''
        if t in ('[Private video]', '[Deleted video]', '[Video riêng tư]', '[Video đã bị xóa]'):
            continue
        eps.append([e['id'], t, int(e.get('duration') or 0), int(e.get('view_count') or 0)])
    return info, eps


VN_RE = re.compile(r'[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáèéìíòóùúý]', re.I)
ENG_RE = re.compile(r'eng\s*sub|english\s*sub', re.I)


def clean_eps(eps):
    # Bỏ đoạn nhạc phim, hậu trường, trailer lẫn trong danh sách tập (ngắn hơn 40% tập thường)
    d = sorted(e[2] for e in eps if e[2])
    if not d:
        return eps
    med = d[len(d) // 2]
    if med < 600:
        return eps
    return [e for e in eps if not (e[2] and e[2] < 0.4 * med)]


def vn_ok(eps):
    # Ít nhất nửa số tập có tên tiếng Việt và không phải bản phụ đề tiếng Anh
    if not eps:
        return False
    good = sum(1 for e in eps if VN_RE.search(e[1]) and not ENG_RE.search(e[1]))
    return good * 2 >= len(eps)


def ok_title(t, bad, k=''):
    if 'truyện' in (t or '').lower():
        return False
    tn = norm(t)
    if any(has_word(tn, b) for b in bad):
        return False
    kn = norm(k)
    return not any(has_word(kn, b) for b in ('review', 'truyen', 'audio', 'reaction', 'tom tat', 'podcast', 'radio', 'binh luan', 'link kenh', 'ke chuyen', 'reup', 'reupload'))


def clean_k(k):
    k = re.sub(r'\s*[-–|]\s*Get the .*?APP\s*$', '', k or '', flags=re.I).strip()
    return '' if k.lower().startswith('của ') else k


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ra', default='du-lieu')
    ap.add_argument('che_do', nargs='?', default='day-du')
    a = ap.parse_args()
    cfg = json.load(open(os.path.join(HERE, 'nguon.json'), encoding='utf-8'))
    out = a.ra
    os.makedirs(os.path.join(out, 'tap'), exist_ok=True)
    st_path = os.path.join(out, 'trang-thai.json')
    state = json.load(open(st_path, encoding='utf-8')) if os.path.exists(st_path) else {}
    now = datetime.now(timezone.utc)
    today = now.strftime('%Y-%m-%d')
    tabs = [t for t in cfg['the_loai'] if t.get('bat', True)]
    bad = cfg.get('loai_bo', [])
    quick = a.che_do == 'thu'

    cand = {}       # id -> item
    tab_of = {}     # id -> set(tab)
    official = set()

    def add(item, tab):
        iid = item['id'] if item['kind'] == 'pl' else 'v:' + item['id']
        if iid not in cand:
            cand[iid] = item
        else:
            for k in ('ok', 'n', 'kid', 'k'):
                if item.get(k) and not cand[iid].get(k):
                    cand[iid][k] = item[k]
        tab_of.setdefault(iid, set()).add(tab)

    ydl = ytdl()
    # 1. Kênh chính thức
    for ch in cfg.get('kenh_uu_tien', [])[: 2 if quick else None]:
        info, ents = channel_playlists(ydl, ch['url'])
        if info is None:
            continue
        kid = info.get('channel_id') or info.get('id') or ''
        official.add(kid)
        log('Kênh', ch['ten'], kid, len(ents), 'danh sách phát')
        for e in ents[:80]:
            t = e.get('title') or ''
            if not ok_title(t, bad):
                continue
            item = {'kind': 'pl', 'id': e['id'], 't': t, 'k': info.get('channel') or ch['ten'], 'kid': kid,
                    'n': int(e.get('playlist_count') or 0), 'ok': True}
            tn = norm(t)
            hit = [tb['id'] for tb in tabs if any(has_word(tn, w) for w in tb['tu'])]
            for tid in hit:
                add(item, tid)

    # 2. Tìm theo thể loại
    for tb in tabs[: 2 if quick else None]:
        got = 0
        for q in tb['tim'][: 1 if quick else None]:
            for sp in (SP_PLAYLIST, SP_LONG_VIDEO):
                res = search(q, sp)
                got += len(res)
                for it in res:
                    if not ok_title(it['t'], bad, it.get('k')):
                        continue
                    if it['kind'] == 'pl' and 0 < it['n'] < MIN_EP:
                        continue
                    tn = norm(it['t'])
                    if not any(has_word(tn, w) for w in tb['tu']):
                        continue
                    add(it, tb['id'])
                time.sleep(1.2)
        log('Tab', tb['id'], 'tìm thấy', got)

    # 3. Gắn thêm tab theo từ khóa tên phim
    for iid, it in cand.items():
        tn = norm(it['t'])
        for tb in tabs:
            if any(has_word(tn, w) for w in tb['tu']):
                tab_of[iid].add(tb['id'])
        if it.get('kid') in official:
            it['ok'] = True

    # 4. Chọn phim cho từng tab: chính thức trước, rồi nhiều tập
    def score(iid):
        it = cand[iid]
        return (1 if it.get('ok') else 0, 1 if it['kind'] == 'pl' else 0, min(it.get('n') or 0, 80), it.get('v') or 0)

    chosen = set()
    for tb in tabs:
        ids = sorted([i for i in cand if tb['id'] in tab_of[i]], key=score, reverse=True)
        chosen.update(ids[: (6 if quick else MAX_PER_TAB)])
    log('Tổng ứng viên', len(cand), 'chọn', len(chosen))

    # 5. Lấy danh sách tập
    films = []
    for iid in sorted(chosen):
        it = cand[iid]
        rec = state.get(iid, {})
        tap_path = os.path.join(out, 'tap', re.sub(r'[^A-Za-z0-9_-]', '_', iid) + '.json')
        try:
            if it['kind'] == 'pl':
                fresh = rec.get('raw', rec.get('n')) == it.get('n') and rec.get('checked', '') >= (now - timedelta(days=3)).strftime('%Y-%m-%d') \
                    and os.path.exists(tap_path)
                if fresh:
                    eps = json.load(open(tap_path, encoding='utf-8'))['e']
                    meta = rec.get('meta', {})
                else:
                    info, eps = expand(ydl, it['id'])
                    meta = {'k': info.get('channel') or info.get('uploader') or it.get('k'), 'kid': info.get('channel_id') or it.get('kid'),
                            'md': info.get('modified_date') or '', 't': info.get('title') or it['t']}
                    rec['checked'] = today
                    rec['raw'] = len(eps)
                    time.sleep(0.6)
                eps = clean_eps(eps)
                if not vn_ok(eps):
                    log('  - bỏ phim không có tiếng Việt:', (meta.get('t') or it['t'])[:70])
                    continue
                if len(eps) < MIN_EP:
                    continue
                th = eps[0][0]
                views = sum(e[3] for e in eps)
                dur = sum(e[2] for e in eps)
            else:
                if not VN_RE.search(it['t']) or ENG_RE.search(it['t']):
                    continue
                eps = [[it['id'], it['t'], it.get('dur', 0), it.get('v', 0)]]
                meta = {'k': it.get('k'), 'kid': it.get('kid'), 'md': '', 't': it['t']}
                th = it['id']
                views = it.get('v', 0)
                dur = it.get('dur', 0)
        except Exception as e:
            log('  ! bỏ', iid, str(e)[:140])
            continue
        n = len(eps)
        if rec.get('n') != n:
            rec['changed'] = today
        rec.setdefault('first', today)
        rec['n'] = n
        rec['meta'] = meta
        state[iid] = rec
        md = meta.get('md') or ''
        upd = max(rec.get('changed', today), (md[:4] + '-' + md[4:6] + '-' + md[6:8]) if len(md) == 8 else '')
        json.dump({'id': iid, 'e': eps}, open(tap_path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        kname = clean_k(meta.get('k')) or clean_k(it.get('k'))
        if not ok_title(meta.get('t') or it['t'], bad, kname):
            continue
        films.append({'id': iid, 't': meta.get('t') or it['t'], 'k': kname, 'kid': meta.get('kid') or it.get('kid') or '',
                      'ok': 1 if (it.get('ok') or meta.get('kid') in official) else 0, 'n': n, 'th': th, 'v': views, 'dur': dur,
                      'u': upd, 'f': rec['first'], 'tl': sorted(tab_of[iid]), 'pl': 1 if it['kind'] == 'pl' else 0})

    if len(films) < (5 if quick else 30):
        log('!! Quá ít phim (%d), giữ dữ liệu cũ' % len(films))
        open(os.path.join(out, 'bao-cao.txt'), 'w', encoding='utf-8').write('\n'.join(LOG))
        return 1

    keep = {re.sub(r'[^A-Za-z0-9_-]', '_', f['id']) + '.json' for f in films}
    for fn in os.listdir(os.path.join(out, 'tap')):
        if fn not in keep:
            os.remove(os.path.join(out, 'tap', fn))
    state = {k: v for k, v in state.items() if any(f['id'] == k for f in films) or v.get('checked', '') >= (now - timedelta(days=30)).strftime('%Y-%m-%d')}

    films.sort(key=lambda f: (f['u'], f['v']), reverse=True)
    doc = {'ver': now.strftime('%Y%m%d%H%M'), 'luc': now.strftime('%Y-%m-%dT%H:%M:%SZ'),
           'tab': [{'id': t['id'], 'ten': t['ten']} for t in tabs], 'phim': films}
    json.dump(doc, open(os.path.join(out, 'phim.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(state, open(st_path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

    rep = ['VD-16 · Báo cáo lấy phim ' + doc['luc'], 'Tổng phim: %d' % len(films), '']
    for t in tabs:
        fs = [f for f in films if t['id'] in f['tl']]
        ks = {}
        for f in fs:
            ks.setdefault((f['k'], f['ok']), 0)
            ks[(f['k'], f['ok'])] += 1
        top = sorted(ks.items(), key=lambda x: (-x[0][1], -x[1]))[:8]
        rep.append('%s (%d phim): %s' % (t['ten'], len(fs), '; '.join('%s%s ×%d' % (k, ' ✓' if ok else '', c) for (k, ok), c in top)))
    rep += ['', 'Nhật ký:'] + LOG
    open(os.path.join(out, 'bao-cao.txt'), 'w', encoding='utf-8').write('\n'.join(rep))
    print('\n'.join(rep[:30]))
    return 0


if __name__ == '__main__':
    sys.exit(main())
