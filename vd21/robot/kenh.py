#!/usr/bin/env python3
"""VD-21 · Robot lấy phim cho 20 kênh theo thể loại (GitHub Actions, không cần khóa API). Dùng lại hàm đọc YouTube của VD-16 (phim.py).

Mỗi lượt chỉ tìm cho một nhóm kênh và đọc có giới hạn số trang, YouTube không chặn. Bốn lượt là đủ một vòng.
Ghi vào --ra:
  <kênh>/phim.json   phim của từng kênh      kenh.json    số phim, ảnh bìa từng kênh
  tap/<id>.json      danh sách tập           tat-ca.json  danh sách gọn để tìm trong mọi kênh
  so.json            sổ mọi phim đã gặp      bao-cao.txt  số phim, kênh YouTube, lỗi
"""
import argparse, collections, concurrent.futures as cf, itertools, json, os, re, sys, time, urllib.error, urllib.request, zlib
from datetime import datetime, timezone, timedelta
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(1, os.path.join(HERE, '../../vd16/robot'))
import phim as P
import loc

log = P.log
TEN_TAP = re.compile(r'(?:tập|tap|ep\.?|episode)\s*\.?#?\s*0*(\d+)', re.I)


def ma(i):
    return re.sub(r'[^A-Za-z0-9_-]', '_', i)


def ghi(p, o):
    json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


def doc(p, mac=None):
    try:
        return json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        return mac


def ngay_uoc(pub, nay):
    m = re.search(r'(\d+)\s*(phut|gio|ngay|tuan|thang|nam)', P.norm(pub))
    if not m:
        return ''
    return (nay - timedelta(days={'phut': 0, 'gio': 0, 'ngay': 1, 'tuan': 7, 'thang': 30, 'nam': 365}[m.group(2)] * int(m.group(1)))).strftime('%Y-%m-%d')


def nhung(vid):
    """Video có cho phát ngoài YouTube không. 1 được, 0 không, -1 chưa rõ."""
    for lan in range(2):
        try:
            P.http('https://www.youtube.com/oembed?format=json&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3D' + vid)
            return 1
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404):
                return 0
            time.sleep(2)
        except Exception:
            time.sleep(1)
    return -1


def tap_cua(ydl, pid):
    info = ydl.extract_info('https://www.youtube.com/playlist?list=' + pid, download=False)
    eps, bo = [], 0
    for e in info.get('entries') or []:
        t = (e or {}).get('title') or ''
        if not e or not e.get('id') or re.match(r'\[(Private|Deleted|Video riêng tư|Video đã bị xóa)', t):
            continue
        if e.get('availability') in ('subscriber_only', 'premium_only', 'needs_auth') or re.search(r'hội viên|members? only', t, re.I):
            bo += 1
            continue
        eps.append([e['id'], t, int(e.get('duration') or 0), int(e.get('view_count') or 0)])
    so = [int(m.group(1)) for m in (TEN_TAP.search(e[1]) for e in eps) if m]
    if len(so) >= 4 and len(so) >= .8 * len(eps) and sum(1 for a, b in zip(so, so[1:]) if a > b) > .8 * (len(so) - 1):
        eps.reverse()   # danh sách xếp tập mới nhất trước
    return info, eps, bo


def con_anh(vid):
    """Video đã gỡ thì ảnh bìa trả về 404. True còn, False đã gỡ, None chưa rõ."""
    for _ in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request('https://i.ytimg.com/vi/%s/mqdefault.jpg' % vid, method='HEAD', headers={'User-Agent': 'Mozilla/5.0'}), timeout=15):
                return True
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return False
        except Exception:
            pass
        time.sleep(.5)
    return None


def soat_dau(ra, i, r):
    """Bỏ các tập đầu đã gỡ để bấm Xem là phát được ngay. Trả về lý do nếu phải bỏ cả phim."""
    p = os.path.join(ra, 'tap', ma(i) + '.json')
    eps = (doc(p, {}) or {}).get('e', [])
    bo = 0
    while eps and bo < 6:
        c = con_anh(eps[0][0])
        if c is None:
            return ''
        if c:
            break
        eps.pop(0)
        bo += 1
    if bo >= 6 or not eps or (r['kind'] == 'pl' and len(eps) < 2):
        return 'tập đầu đã gỡ'
    r['anh'] = eps[0][0]
    if bo:
        r.update(th=eps[0][0], sotap=len(eps), n=len(eps))
        ghi(p, {'id': i, 'e': eps})
    return ''


def du_tap(n, mx):
    """Dưới 6 tập thì phải là phim lẻ chia vài phần (có phần từ 60 phút), nếu không là phim bộ đăng dở."""
    return n >= 6 or mx >= 3600


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ra', default='du-lieu')
    ap.add_argument('--trang', type=int, default=330, help='số trang YouTube đọc tối đa mỗi lượt')
    ap.add_argument('--nhom', type=int, default=-1, help='0..3; bỏ trống thì theo giờ')
    ap.add_argument('--mam', default='', help='tệp kết quả khảo sát để nạp vào sổ lần đầu')
    ap.add_argument('--phan', default='', help='k/n: chỉ xét một phần, để chạy n máy cùng lúc rồi gộp bằng gop.py')
    a = ap.parse_args()
    cfg = json.load(open(os.path.join(HERE, 'nguon.json'), encoding='utf-8'))
    now = datetime.now(timezone.utc)
    nay = now.strftime('%Y-%m-%d')
    truoc = lambda n: (now - timedelta(days=n)).strftime('%Y-%m-%d')
    os.makedirs(os.path.join(a.ra, 'tap'), exist_ok=True)
    so = doc(os.path.join(a.ra, 'so.json'), {})
    nhom = a.nhom if a.nhom >= 0 else int(time.time() // 21600) % 4
    kenh = cfg['kenh']
    con = [a.trang]
    chan = [0]

    def them(it):
        i = it['id'] if it['kind'] == 'pl' else 'v:' + it['id']
        r = so.setdefault(i, {'kind': it['kind'], 'f': nay})
        for k in ('t', 'k', 'kid', 'dur', 'v', 'pub'):
            if it.get(k):
                r[k] = it[k]
        if it['kind'] == 'v' and 'ng' not in r:
            r['ng'] = ngay_uoc(it.get('pub', ''), now)
        r['n'] = max(it.get('n') or 0, r.get('n') or 0) if it['kind'] == 'pl' else 1
        r['ok'] = 1 if it.get('ok') or r.get('ok') else 0
        r['gap'] = nay

    if a.mam and os.path.exists(a.mam):
        for it in doc(a.mam, {}).values():
            if loc.xep(it):
                them(it)
        log('Nạp sổ từ khảo sát:', len(so))

    # 1. Tìm cho nhóm kênh của lượt này
    ydl = P.ytdl()
    if nhom == 0:
        for ch in cfg['kenh_chinh_thuc']:
            info, ents = P.channel_playlists(ydl, ch['url'])
            con[0] -= 5
            for e in ents:
                them({'kind': 'pl', 'id': e['id'], 't': e.get('title') or '', 'k': (info or {}).get('channel') or ch['ten'],
                      'kid': (info or {}).get('channel_id') or '', 'n': int(e.get('playlist_count') or 0), 'ok': 1})
            log('Kênh chính thức', ch['ten'], len(ents))
    for kb in kenh[nhom::4]:
        dem = 0
        for q in kb['tim']:
            for sp in (P.SP_PLAYLIST, P.SP_LONG_VIDEO):
                if con[0] <= a.trang * .55 or chan[0] >= 6:
                    break
                ls = P.search(q, sp)
                con[0] -= 1
                chan[0] = 0 if ls else chan[0] + 1
                dem += len(ls)
                for it in ls:
                    if loc.xep(it):
                        them(it)
                time.sleep(1.2)
        log('Tìm', kb['id'], dem)

    for i, r in so.items():
        if r.get('dat') and r['kind'] == 'pl' and 'mx' not in r:
            r['mx'] = max([e[2] for e in (doc(os.path.join(a.ra, 'tap', ma(i) + '.json'), {}) or {}).get('e', [])] or [0])
        if r.get('dat') and r['kind'] == 'pl' and not du_tap(r.get('sotap') or 0, r['mx']):
            r.update(dat=0, hong=nay, ly='quá ít tập')

    # 2. Xếp kênh, bỏ phim trùng tên, không để một kênh YouTube chiếm hết chỗ
    uv = collections.defaultdict(list)
    for i, r in so.items():
        it = dict(r, id=i)
        if r.get('hong', '') > truoc(20):
            continue
        if r['kind'] == 'v' and not loc.le_hop(it):
            continue
        if r['kind'] == 'pl' and 0 < r.get('n', 0) < 2:
            continue
        for g in loc.xep(it):
            uv[g].append(i)
    TD = cfg['toi_da']

    def diem(i):
        r = so[i]
        return (r.get('ok', 0), 1 if r.get('xet') else 0, min(r.get('n') or 20, 60) if r['kind'] == 'pl' else 0, r.get('v') or 0)

    def chon(g, du):
        """du: chỉ lấy phim đã xét xong. Trả về tối đa TD phim, bộ và lẻ xen nhau theo tỉ lệ có sẵn."""
        ten, moi, bo, le = set(), collections.Counter(), [], []
        for i in sorted(uv[g], key=diem, reverse=True):
            r = so[i]
            if du and not r.get('dat'):
                continue
            tl = loc.ten_loi(r.get('ten') or r['t'])
            if tl in ten or moi[r.get('kid') or r.get('k')] >= max(8, TD // 4):
                continue
            ten.add(tl)
            moi[r.get('kid') or r.get('k')] += 1
            (bo if r['kind'] == 'pl' else le).append(i)
        le.sort(key=lambda i: (so[i].get('ok', 0) * 3e5 + (so[i].get('v') or 0)), reverse=True)
        mot = int(TD * .7)
        lay = bo[:max(mot, TD - len(le))] + le[:max(TD - len(bo), TD - mot)]
        return lay[:TD] if du else lay + [i for i in bo + le if i not in lay][:40]

    # 3. Đọc tập và xem phim có cho phát ngoài YouTube không, xen kẽ giữa các kênh
    hang = []
    for g in [k['id'] for k in kenh]:
        dat = len(chon(g, True))
        can = [i for i in chon(g, False) if not so[i].get('xet') or so[i]['xet'] < truoc(6)]
        # Xen phim bộ với phim lẻ: phim lẻ xét nhanh hơn nhiều, kênh nào cũng có đủ hai loại
        b_, l_ = [i for i in can if so[i]['kind'] == 'pl'], [i for i in can if so[i]['kind'] == 'v']
        can = [i for c in itertools.zip_longest(b_, l_) for i in c if i]
        can.sort(key=lambda i: 1 if so[i].get('xet') else 0)
        hang.append(can if dat < TD else [i for i in can if so[i].get('xet') or so[i].get('ok')][:12])
    viec, thay = [], set()
    for bo_ in itertools.zip_longest(*hang):
        for i in bo_:
            if i and i not in thay:
                thay.add(i)
                viec.append(i)
    if a.phan:
        k_, n_ = map(int, a.phan.split('/'))
        viec = [i for i in viec if zlib.crc32(i.encode()) % n_ == k_]
    log('Cần xét %d phim, còn %d trang' % (len(viec), con[0]))
    loi = 0
    kiem = 0
    for i in viec:
        if con[0] <= 0 or loi >= 8:
            break
        r = so[i]
        try:
            if r['kind'] == 'pl':
                info, eps, hv = tap_cua(ydl, i)
                con[0] -= 1 + len(eps) // 100
                eps = P.clean_eps(eps)
                r.update(xet=nay, dat=0, k=info.get('channel') or info.get('uploader') or r.get('k'), kid=info.get('channel_id') or r.get('kid'), ten=info.get('title') or r['t'])
                md = info.get('modified_date') or ''
                ly = ''
                if len(eps) < 2 or sum(e[2] for e in eps) < 1500 or not du_tap(len(eps), max(e[2] for e in eps)):
                    ly = 'quá ít tập'
                elif hv > len(eps):
                    ly = 'chỉ hội viên xem được'
                elif not P.vn_ok(eps):
                    ly = 'tập không có tiếng Việt'
                elif not loc.mot_phim(eps):
                    ly = 'gom nhiều phim'
                elif nhung(eps[0][0]) == 0:
                    ly = 'không cho phát ngoài YouTube'
                if ly:
                    r.update(hong=nay, ly=ly)
                else:
                    if r.get('sotap') and r['sotap'] != len(eps):
                        r['moi'] = nay
                    r.update(dat=1, sotap=len(eps), n=len(eps), mx=max(e[2] for e in eps), th=eps[0][0], v=sum(e[3] for e in eps), dur=sum(e[2] for e in eps))
                    r['ng'] = '%s-%s-%s' % (md[:4], md[4:6], md[6:8]) if len(md) == 8 else r.get('ng') or r['f']
                    r.pop('hong', None)
                    p = os.path.join(a.ra, 'tap', ma(i) + '.json')
                    if [e[0] for e in (doc(p, {}) or {}).get('e', [])] != [e[0] for e in eps]:
                        ghi(p, {'id': i, 'e': eps})
                time.sleep(.7)
            else:
                n = nhung(i[2:])
                kiem += 1
                con[0] -= .25
                if n < 0:
                    loi += 1
                    continue
                r.update(xet=nay, dat=n)
                if n:
                    p = os.path.join(a.ra, 'tap', ma(i) + '.json')
                    if not os.path.exists(p):
                        ghi(p, {'id': i, 'e': [[i[2:], r['t'], r.get('dur', 0), r.get('v', 0)]]})
                    r.pop('hong', None)
                else:
                    r.update(hong=nay, ly='không cho phát ngoài YouTube')
                time.sleep(.25)
            loi = 0
        except Exception as e:
            loi += 1
            log('  !', i, str(e)[:130])
            if re.search(r'does not exist|unavailable|not found|private', str(e), re.I):
                r.update(xet=nay, dat=0, hong=nay, ly='đã gỡ')
                loi = 0
            time.sleep(2)
    if loi >= 8:
        log('YouTube giới hạn nên dừng sớm')

    # Bỏ tập đầu đã gỡ. Lặp lại vì phim bị bỏ thì phim khác thế chỗ
    if con_anh('jNQXAC9IVRw'):
        for _ in range(3):
            can = [i for i in {i for k in kenh for i in chon(k['id'], True)} if not so[i].get('anh') or so[i]['anh'] != (so[i].get('th') or i[2:])]
            if not can:
                break
            with cf.ThreadPoolExecutor(12) as ex:
                for i, ly in zip(can, ex.map(lambda i: soat_dau(a.ra, i, so[i]), can)):
                    if ly:
                        so[i].update(dat=0, hong=nay, ly=ly)
            log('Soát tập đầu %d phim, bỏ %d' % (len(can), sum(1 for i in can if so[i].get('ly') == 'tập đầu đã gỡ')))

    # 4. Ghi từng kênh
    tom, het, tong, rep = [], {}, set(), []
    for kb in kenh:
        g = kb['id']
        ids = chon(g, True)
        cu = (doc(os.path.join(a.ra, g, 'phim.json'), {}) or {}).get('phim', [])
        if len(cu) >= 10 and len(ids) < len(cu) * .5:
            log('!! %s tụt từ %d còn %d phim, giữ dữ liệu cũ' % (g, len(cu), len(ids)))
            films = cu
        else:
            films = []
            for i in ids:
                r = so[i]
                films.append({'id': i, 't': r.get('ten') or r['t'], 'k': re.sub(r' và \d+ người khác$', '', P.clean_k(re.sub(r'\s*[-–]\s*Tải APP.*$', '', r.get('k') or '', flags=re.I))).strip() or 'YouTube',
                              'kid': r.get('kid') or '', 'ok': r.get('ok', 0), 'n': r.get('sotap') or 1, 'th': r.get('th') or i[2:], 'v': r.get('v') or 0, 'dur': r.get('dur') or 0,
                              'u': r.get('moi') or r.get('ng') or r['f'], 'f': r['f'], 'tl': [g], 'pl': 1 if r['kind'] == 'pl' else 0})
            films.sort(key=lambda f: (f['u'], f['v']), reverse=True)
        os.makedirs(os.path.join(a.ra, g), exist_ok=True)
        luc = now.strftime('%Y-%m-%dT%H:%M:%SZ')
        if films != cu:
            ghi(os.path.join(a.ra, g, 'phim.json'), {'ver': now.strftime('%Y%m%d%H%M'), 'luc': luc, 'phim': films})
        top = sorted(films, key=lambda f: f['v'], reverse=True)
        tom.append({'id': g, 'ten': kb['ten'], 'n': len(films), 'th': top[0]['th'] if top else ''})
        for f in films:
            het.setdefault(f['id'], [f['id'], f['t'], f['th'], g, f['n'], f['ok'], f['v']])
        tong |= {f['id'] for f in films}
        c = collections.Counter(f['k'] + (' ✓' if f['ok'] else '') for f in films)
        rep.append('%s: %d phim (%d bộ, %d lẻ), %d kênh YouTube, %d phim kênh đã xác minh · %s' % (kb['ten'], len(films), sum(f['pl'] for f in films), sum(1 - f['pl'] for f in films), len(c), sum(f['ok'] for f in films), '; '.join('%s ×%d' % x for x in c.most_common(5))))
    # Ảnh bìa mỗi kênh một phim khác nhau
    dung = set()
    for t in tom:
        for f in sorted((doc(os.path.join(a.ra, t['id'], 'phim.json'), {}) or {}).get('phim', []), key=lambda f: f['v'], reverse=True):
            if f['th'] not in dung:
                t['th'] = f['th']
                dung.add(f['th'])
                break
    ghi(os.path.join(a.ra, 'kenh.json'), {'luc': now.strftime('%Y-%m-%dT%H:%M:%SZ'), 'tong': len(tong), 'kenh': tom})
    ghi(os.path.join(a.ra, 'tat-ca.json'), {'phim': list(het.values())})
    giu = {ma(i) + '.json' for i in tong}
    con_dung = {ma(i) + '.json' for i, r in so.items() if r.get('dat')}
    for fn in os.listdir(os.path.join(a.ra, 'tap')):
        if fn not in giu and fn not in con_dung:
            os.remove(os.path.join(a.ra, 'tap', fn))
    so = {i: r for i, r in so.items() if i in tong or r.get('gap', '') >= truoc(45)}
    ghi(os.path.join(a.ra, 'so.json'), so)
    ly = collections.Counter(r['ly'] for r in so.values() if r.get('hong') and r.get('ly'))
    rep = ['VD-21 · ' + now.strftime('%Y-%m-%d %H:%M') + ' · nhóm %d · %d phim khác nhau' % (nhom, len(tong))] + rep + ['Đã loại: ' + ', '.join('%s %d' % x for x in ly.most_common())]
    open(os.path.join(a.ra, 'bao-cao.txt'), 'w', encoding='utf-8').write('\n'.join(rep + ['', 'Nhật ký:'] + P.LOG))
    print('\n'.join(rep))
    return 0


if __name__ == '__main__':
    sys.exit(main())
