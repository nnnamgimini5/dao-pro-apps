#!/usr/bin/env python3
"""VD-20 · Robot gom video ca nhạc AI trên YouTube theo thể loại (GitHub Actions, không cần khóa API).

Chỉ nhận video có nhãn "Nội dung được tạo bằng AI" của YouTube, hoặc người đăng tự ghi là AI.
Ghi vào thư mục --ra:
  kenh.json        danh sách thể loại, số bài, bài tiêu biểu, danh sách phát cho ti vi
  <the-loai>.json  các bài của từng thể loại
  so.json          sổ các video đã xét, lần sau khỏi đọc lại
  bao-cao.txt      số bài, kênh, lỗi
"""
import argparse, collections, itertools, concurrent.futures as cf, json, os, re, sys, time, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from chung import *

# Chữ AI viết hoa trong tiếng Việt có thể là "ai" (người nào), nên chỉ nhận các cụm chắc chắn
_AI1 = re.compile(r'\bsuno\b|\budio\b|\bai[\s\-_]*(cover|music|remake|remix|version|song|vocal|singer|generated)\b|\bcover[\s\-_]*(bằng\s*)?ai\b(?!\s+(cũng|đã|đó|là|mà|còn))|\ba\.i\b|trí tuệ nhân tạo|#nhacai|#aicover|#aimusic|#nhacdoai', re.I)
_AI2 = re.compile(r'(?i:\b(giọng ca|giọng hát|giọng|ca sĩ|ca sỹ|ca khúc|nhạc|bản phối|phối mới|mv|m/v|công nghệ|sử dụng|tạo bằng|bằng|do|music|remix)) (của )?AI\b(?!\s+(HAY|ĐÓ|ĐÂY|CŨNG|HƠN|NGHE|ĐÃ|MÀ|NGỜ|CÓ))|\bAI (hát|HÁT|phối|PHỐI|hiện đại|Hiện Đại)\b')


class AI_CHAC:
    @staticmethod
    def search(t):
        return _AI1.search(t) or _AI2.search(t)


KENH_AI = re.compile(r'(?<![A-Za-zÀ-ỹ])(AI|A\.I|Ai|Suno)(?![A-Za-zÀ-ỹ])')
MO_TA_AI = re.compile(r'\bsuno\b|\budio\b|trí tuệ nhân tạo|công nghệ ai\b|(tạo|hát|phối|thực hiện|sản xuất|trình bày) (bằng|bởi|từ) (công nghệ )?a\.?i\b|(?<!#)\bai cover\b|\bcover ai\b|giọng (hát |ca )?ai\b|(ai[- ]generated|generated (with|by) ai)', re.I)
EMO = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200d\u20e3\u2190-\u21ff\u25a0-\u25ff]+')
BO_CUOI = re.compile(r'\s*[\(\[]?\s*(bản\s+)?(a\.?i\.?\s*[-_]?\s*cover|cover\s*[-_]?\s*a\.?i\.?|cover by ai|nhạc ai|ai music|suno ai|official|mv ai|ai mv|mv 4k|mv|cover|lyrics?( video)?|official (mv|music video|audio)|4k|hd|full)\s*[\)\]]?\s*$', re.I)
RAC = re.compile(r'nghe là|nổi da gà|quá hay|mới nhất|hay nhất|cực (hay|ngọt|gắt|kỳ|phiêu)|hot (nhất|tiktok)|tuyển (chọn|tập)|càng nghe|đừng (nghe|bỏ)|chết lặng|(nghe|muốn|bật|phải|cũng|triệu người|hết) .{0,12}khóc|khóc (lịm|nấc|hết|cạn|sưng)|ghiền|nghiện|triệu|gây bão|chưa từng|độc lạ|trình bày|phiên bản|bản phối|phong cách|sáng tác|\bst\b|\bns\b', re.I)


GIU = {'AI', 'LK', 'MV', 'EDM', 'DJ', 'II', 'III', 'IV', 'R&B', 'VN'}
DUOI = re.compile(r'\s+(nghe (nổi|là|hay|một|mà|cực|lạ|đi)\b.*|hay (nhất|chưa từng có|đến)\b.*|chưa từng có\b.*|bị cấm.*|quá (đỉnh|hay)\b.*|cực (hay|chất|cháy|kỳ)\b.*|khiến .*|làm con tim.*|tưởng chừng.*|đi vào quên lãng.*|được sống lại.*|mà nghe.*|chất lượng cao.*|gây nghiện.*|mới nhất$)', re.I)


def viet_gon(t):
    """Đổi chữ in hoa cả từ thành chữ thường có hoa đầu, bỏ đuôi câu khách."""
    t = DUOI.sub('', t).strip(' -–,.!') or t
    chu = [c for c in t if c.isalpha()]
    ca = chu and sum(c.isupper() for c in chu) > .55 * len(chu)
    ra = []
    for w in t.split(' '):
        loi = ''.join(c for c in w if c.isalpha() or c == '&')
        if loi in GIU or (not ca and not (len(loi) > 1 and loi.isupper())):
            ra.append(w)
        else:
            w = w.lower()
            ra.append(re.sub(r'(^[^\wÀ-ỹ]*|[-–/(])([a-zà-ỹđ])', lambda m: m.group(1) + m.group(2).upper(), w))
    return re.sub(r'\bA\.i\b', 'A.I', ' '.join(ra))


def tach(t):
    """Tách tiêu đề YouTube thành các đoạn, bỏ biểu tượng, thẻ, phần trong ngoặc."""
    g = re.sub(r'#\S+', ' ', EMO.sub(' ', t))
    g = re.sub(r'\s*[\(\[【][^\)\]】]*[\)\]】]', ' ', g)
    g = re.sub(r'\s+', ' ', g).strip() or t
    ra = []
    for x in re.split(r'\s*[|/•║♫"“”]+\s*|\s+[-–—]+\s*|\s*[-–—]+\s+|!{2,}', g):
        x = x.strip(' -–—:.,;"“”\'!?')
        for _ in range(4):
            y = BO_CUOI.sub('', x).strip(' -–—:.,;"“”')
            if y == x or len(y) < 3:
                break
            x = y
        if len(x) >= 3:
            ra.append(x)
    return ra or [g]


def dung_bai(t, bai_list):
    """Tên bài có trong danh sách, chỉ khi cả đoạn đúng bằng tên bài."""
    ds = {norm(b): b for b in bai_list}
    for x in tach(t):
        n = re.sub(r'^(st|lk|mv|nhac phim|bai|ca khuc)\s*[:.]?\s*', '', norm(x)).strip()
        if n in ds:
            return ds[n]
    return ''


BO_TAC = re.compile(r'(\s*[,.]?\s*\b(tg|st|sáng tác|tác giả|nhạc)\s*[:.].*|\s+(phạm duy|trịnh công sơn)|\s+nhạc remix.*|\s+nhạc đỏ mà ai.*|\s+phiên bản \d+)$', re.I)


def ten_gon(t, bai_list, dai=False, kenh=''):
    """Rút tên bài cho dễ đọc từ tiêu đề dài của YouTube."""
    tn = norm(t)
    doan = tach(t)
    nk = norm(kenh)
    doan = [x for x in doan if not nk or not nk.startswith(norm(x)) or len(norm(x)) < 6] or doan
    if dai or re.search(r'\b(lk|lien khuc|album|tuyen (tap|chon)|top|playlist|\d+ (bai|ca khuc|tinh khuc|bai hat))\b', tn):
        dd = [x for x in doan if len(x) >= 6] or doan
        hop = [x for x in dd if re.search(r'\b(lk|lien khuc|album|tuyen|top|playlist|\d+ (bai|ca khuc|tinh khuc|ban)|nhac|tinh ca|bolero|rumba)\b', norm(x)) and not re.search(r'(?i)^(đỉnh cao|đừng nghe|mở |nghe |chỉ cần|phiên bản|bản phối)|nghe là|nổi da gà|khóc|chết lặng', x)]
        s = viet_gon((hop or dd)[0])
        return s if len(s) <= 72 else s[:70].rsplit(' ', 1)[0] + '…'
    b = dung_bai(t, bai_list)
    if b:
        return b
    tot = [x for x in doan if not RAC.search(x) and not re.fullmatch(r'(?i)(ai|cover|mv|lk|\d+)', x)] or doan
    s = viet_gon(tot[0])
    g = BO_TAC.sub('', s).strip(' ,.-')
    s = g if len(g) >= 4 else s
    s = re.sub(r'\b[Aa]i\b(?= (cover|album|hát|remix))', 'AI', s, flags=re.I)
    return s if len(s) <= 64 else s[:62].rsplit(' ', 1)[0] + '…'


def la_ai(t, k, mt):
    return bool(AI_CHAC.search(t) or KENH_AI.search(k) or MO_TA_AI.search(mt or ''))


def phan_loai(v, cfg):
    """Mỗi bài vào đúng một thể loại, thể loại hẹp xét trước."""
    tn, full = norm(v['t']), v['t'].lower()
    mt = v.get('mt', '')
    mtn = norm(mt[:700])
    dai = v['dur'] > 1200
    for kb in cfg['kenh']:
        kid = kb['id']
        if any(x in full for x in kb.get('tru', [])):
            continue
        trong_ten = any(has_word(tn, w) if norm(w) == w.lower() else w in full for w in kb['tu'])
        bai = 0 if dai else 1 if dung_bai(v['t'], kb['bai']) else 0
        if kid in ('trinh', 'pham-duy'):
            tac = {'trinh': r'(trinh cong son|nhac trinh(?! (duong dai|tan thoi)))', 'pham-duy': r'pham duy(?! (tan|khanh|hung|quang))'}[kid]
            if re.search(tac, tn):
                return kid
            sang = re.search(r'(sang tac|nhac si|\bst\b|\bns\b|nhac va loi|tac gia|\bnhac\s*[:\-–])\s*[:\-–.]*\s*(cua )?(ns\.?|nhac si|co nhac si)?\s*' + tac, mtn[:350])
            if dai:
                # Tuyển tập: hơn nửa số bài trong mô tả là của nhạc sĩ này
                dong = re.findall(r'\d{1,2}:\d{2}[^\n]*', mt)
                co = sum(1 for d in dong if any(b.lower() in d.lower() for b in kb['bai']))
                if len(dong) >= 4 and co * 2 >= len(dong):
                    return kid
            elif sang or (bai and not re.search(r'\b(lk|lien khuc|album|tuyen|top)\b', tn)):
                khac = kid == 'trinh' and re.search(r'(sang tac|\bst\b)\s*[:\-–.]*\s*(?!.{0,12}trinh)\w+', tn)
                if not khac:
                    return kid
            continue
        if kid == 'xuan':
            if trong_ten or bai:
                return kid
            continue
        if kid == 'nhac-do' and dai and not trong_ten:
            continue
        if trong_ten or bai:
            return kid
    return 'tinh-ca' if la_ai(v['t'], v['k'], mt) and not re.search(r'thieu nhi|cho be|hoat hinh', tn) else ''


def nhung_duoc(vid):
    u = 'https://www.youtube.com/oembed?format=json&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3D' + vid
    for lan in range(2):
        try:
            http(u)
            return 1
        except urllib.error.HTTPError as e:
            if e.code in (401, 403, 404, 400):
                return 0
            time.sleep(2)
        except Exception:
            time.sleep(1)
    return 1


def ngay_dang(h):
    m = re.search(r'"dateText":\{"simpleText":"[^"]*?(\d{1,2}) thg (\d{1,2}), (\d{4})"', h)
    return '%s-%02d-%02d' % (m.group(3), int(m.group(2)), int(m.group(1))) if m else ''


def ngay_uoc(pub, nay):
    m = re.search(r'(\d+)\s*(phut|gio|ngay|tuan|thang|nam)', norm(pub))
    if not m:
        return ''
    so_ngay = {'phut': 0, 'gio': 0, 'ngay': 1, 'tuan': 7, 'thang': 30, 'nam': 365}[m.group(2)] * int(m.group(1))
    return (nay - timedelta(days=so_ngay)).strftime('%Y-%m-%d')


def xet(v):
    """Đọc trang xem một lần: nhãn AI, mô tả, ngày đăng, cho nhúng hay không."""
    r = {'n': nhung_duoc(v['id'])}
    if not r['n']:
        return r
    time.sleep(.5)
    try:
        h = http('https://www.youtube.com/watch?v=%s&hl=vi&gl=VN' % v['id'])
    except urllib.error.HTTPError as e:
        return {'loi': str(e.code)}
    except Exception as e:
        return {'loi': str(e)[:80]}
    d = bien(h, 'ytInitialData')
    if not d:
        return {'loi': 'trang trống'}
    s = json.dumps(d, ensure_ascii=False)
    r['ai'] = 1 if re.search(r'Nội dung được tạo bằng AI|được chỉnh sửa hoặc tạo bằng kỹ thuật số|Âm thanh hoặc hình ảnh[^"]{0,60}(tạo|chỉnh sửa)', s) else 0
    mt = ''
    for x in walk(d, 'attributedDescription'):
        mt = txt(x)
        break
    r['mt'] = mt[:2500]
    r['ngay'] = ngay_dang(h)
    return r


def con_song(ma):
    try:
        d = bien(http('https://www.youtube.com/playlist?list=%s&hl=vi&gl=VN' % ma), 'ytInitialData')
        return 'có' if d and next(walk(d, 'playlistVideoRenderer'), None) or 'lockupViewModel' in json.dumps(d) else 'không'
    except Exception as e:
        return 'lỗi ' + str(e)


def tam(ids):
    """Danh sách phát tạm của YouTube, dùng để đưa cả kênh lên ti vi bằng một lần bấm."""
    if not ids:
        return ''
    time.sleep(.6)
    try:
        req = urllib.request.Request('https://www.youtube.com/watch_videos?video_ids=' + ','.join(ids[:50]), headers=HD)
        with urllib.request.urlopen(req, timeout=30) as r:
            m = re.search(r'[?&]list=([\w-]+)', r.geturl())
            return m.group(1) if m else ''
    except Exception as e:
        log('  ! danh sách tạm', e)
        return ''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ra', default='du-lieu')
    ap.add_argument('--phut', type=float, default=15)
    ap.add_argument('--phan', type=int, default=1, help='chia lượt tìm thành mấy phần, mỗi lần chạy làm một phần')
    ap.add_argument('--doc', type=int, default=350, help='số trang xem đọc tối đa mỗi lần')
    ap.add_argument('--thu-ds', default='', help='mã danh sách tạm cũ, thử xem còn mở được không')
    ap.add_argument('--so', default='', help='sổ ghi các trang đã đọc; không đưa lên web')
    a = ap.parse_args()
    t0 = time.time()
    het = lambda p: time.time() - t0 > a.phut * 60 * p
    cfg = json.load(open(os.path.join(HERE, 'nguon.json'), encoding='utf-8'))
    os.makedirs(a.ra, exist_ok=True)
    so_p = a.so or os.path.join(a.ra, 'so.json')
    so = json.load(open(so_p, encoding='utf-8')) if os.path.exists(so_p) else {}
    now = datetime.now(timezone.utc)
    nay = now.strftime('%Y-%m-%d')
    bad, bok = cfg['loai_bo'], set(cfg['bo_kenh'])
    uv = {}

    def them(ls):
        for v in ls:
            tn = norm(v['t'])
            if v['dur'] < 90 or v['dur'] > 6 * 3600 or v['kid'] in bok or any(has_word(tn, b) for b in bad):
                continue
            if v['v'] < cfg['it_xem']:
                continue
            if not re.search(r'[à-ỹđ]', v['t'].lower()):
                continue
            o = uv.setdefault(v['id'], v)
            o['v'] = max(o['v'], v['v'])
            o['ok'] = max(o.get('ok', 0), v.get('ok', 0))

    # Giữ các bài đã có từ lần trước
    for kb in cfg['kenh']:
        p = os.path.join(a.ra, kb['id'] + '.json')
        if os.path.exists(p):
            for x in json.load(open(p, encoding='utf-8'))['bai']:
                uv[x[0]] = {'id': x[0], 't': x[2], 'k': x[3], 'kid': x[4], 'ok': x[5], 'dur': x[6], 'v': x[7], 'ngay': x[8], 'pub': '', 'mt': ''}
                # Mất sổ thì vẫn giữ bài cũ cùng thể loại, mức xác nhận AI; trang của bài sẽ được đọc lại dần
                if x[0] not in so:
                    so[x[0]] = {'n': 1, 'ai': 1 if x[9] == 2 else 0, 'mt': '', 'ngay': x[8], 'f': x[10], 'g': kb['id'], 'muc': x[9]}

    # 1. Tìm theo thể loại và theo tên bài
    viec = []
    for kb in cfg['kenh']:
        for q in kb['tim']:
            viec += [(q, 'EgIQAQ%3D%3D'), (q, 'CAISAhAB'), (q, 'EgQQARgC')]
        for b in kb['bai'][:kb['tim_bai']]:
            viec.append((b + ' AI cover', 'EgIQAQ%3D%3D'))
    if a.phan > 1:
        viec = viec[int(time.time() // 21600) % a.phan::a.phan]
    with cf.ThreadPoolExecutor(2) as ex:
        for ls in ex.map(lambda x: tim(*x), viec):
            them(ls)
    log('Tìm %d lượt, %d ứng viên, %.0f giây' % (len(viec), len(uv), time.time() - t0))

    # 2. Kênh chuyên nhạc AI: bài nào của họ cũng đáng xem kỹ
    dem = collections.Counter(v['kid'] for v in uv.values() if v['kid'] and la_ai(v['t'], v['k'], ''))
    chuyen = {k for k, n in dem.items() if n >= 2}

    # 3. Xếp thử vào thể loại, chọn bài đáng đọc trang xem
    nhom = collections.defaultdict(list)
    for v in uv.values():
        cu = so.get(v['id'], {})
        if cu.get('mt'):
            v['mt'] = cu['mt']
        g = cu.get('g') or phan_loai(v, cfg)
        if g:
            nhom[g].append(v)
    can, xep = [], []
    for g, ls in nhom.items():
        ls.sort(key=lambda v: v['v'], reverse=True)
        chac = [v for v in ls if la_ai(v['t'], v['k'], v.get('mt')) or v['kid'] in chuyen or so.get(v['id'], {}).get('ai') or so.get(v['id'], {}).get('muc')][:cfg['toi_da'] * 2]
        ngo = [v for v in ls if v not in chac and v['v'] > 20000][:cfg['toi_da']]
        can += chac + ngo
        xep.append([v for v in chac if not so.get(v['id'], {}).get('xet')] + [v for v in ngo if not so.get(v['id'], {}).get('xet')])
    # 4. Chọn bài. Gọi hai lần: trước khi đọc trang (để kịp tạo danh sách ti vi) và sau khi đọc trang
    def chon_bai():
        ra = {kb['id']: [] for kb in cfg['kenh']}
        for v in can:
            r = so.get(v['id']) or {'n': 1, 'f': nay}
            if not r.get('n'):
                continue
            v['mt'] = r.get('mt', '')
            muc = 2 if r.get('ai') else 1 if la_ai(v['t'], v['k'], v['mt']) or r.get('muc') else 0
            if not muc:
                continue
            g = r.get('g') or phan_loai(v, cfg)
            if g:
                ra[g].append((v, r, muc))
        kq = {}
        for kb in cfg['kenh']:
            ls = sorted(ra[kb['id']], key=lambda x: x[0]['v'], reverse=True)
            tran = max(6, int(cfg['toi_da'] * cfg['toi_da_mot_kenh']))
            dk, chon, tt = collections.Counter(), [], set()
            for v, r, muc in ls:
                g = ten_gon(v['t'], kb['bai'], v['dur'] > 1200, v['k'])
                khoa = (norm(g), v['kid'])
                if dk[v['kid']] >= tran or khoa in tt:
                    continue
                tt.add(khoa)
                dk[v['kid']] += 1
                chon.append([v['id'], g, v['t'], re.sub(r'\s+', ' ', re.sub(r' và \d+ người khác$', '', v['k'])).strip(), v['kid'], v['ok'], v['dur'], v['v'], r.get('ngay') or v.get('ngay') or ngay_uoc(v.get('pub'), now), muc, r['f']])
                if len(chon) >= cfg['toi_da']:
                    break
            kq[kb['id']] = chon
        return kq

    if a.thu_ds:
        log('Danh sách tạm cũ còn mở được:', con_song(a.thu_ds))
    danh_sach = {}
    for g, chon in chon_bai().items():
        danh_sach[g] = {'bai': tam([x[0] for x in chon if x[6] <= 1200]), 'dai': tam([x[0] for x in chon if x[6] > 1200])}
    log('Danh sách ti vi: %d/%d' % (sum(1 for d in danh_sach.values() for x in d.values() if x), len(danh_sach) * 2))

    # 5. Đọc xen kẽ giữa các thể loại, thể loại nào cũng được phần
    moi = [v for hang in itertools.zip_longest(*xep) for v in hang if v]
    log('Chưa đọc trang', len(moi), 'trên', len(can))
    loi = dung = doc = 0
    with cf.ThreadPoolExecutor(3) as ex:
        for i in range(0, min(len(moi), a.doc), 15):
            if het(.85) or dung >= 2:
                break
            lo = moi[i:i + 15]
            hong = 0
            for v, r in zip(lo, ex.map(xet, lo)):
                if 'loi' in r:
                    loi += 1
                    hong += 1
                    continue
                doc += 1
                r['xet'] = nay
                r['f'] = so.get(v['id'], {}).get('f') or nay
                so[v['id']] = r
            dung = dung + 1 if hong > 10 else 0
    log('Đọc được %d trang, lỗi %d, %.0f giây' % (doc, loi, time.time() - t0) + (', YouTube giới hạn nên dừng sớm' if dung >= 2 else ''))

    kq = chon_bai()
    kenh = []
    tong = 0
    for kb in cfg['kenh']:
        chon = kq[kb['id']]
        tong += len(chon)
        dai = [x for x in chon if x[6] > 1200]
        ds = danh_sach.get(kb['id'], {})
        kenh.append({'id': kb['id'], 'ten': kb['ten'], 'n': len(chon), 'dai': len(dai), 'nguoi': len({x[4] for x in chon}), 'th': [x[0] for x in chon[:4]], 'ds': ds})
        json.dump({'ver': now.strftime('%Y%m%d%H%M'), 'luc': now.strftime('%Y-%m-%dT%H:%M:%SZ'), 'id': kb['id'], 'ds': ds, 'bai': chon},
                  open(os.path.join(a.ra, kb['id'] + '.json.moi'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    rep = ['VD-20 · ' + now.strftime('%Y-%m-%d %H:%M') + ' · %d bài' % tong]
    for kb, k in zip(cfg['kenh'], kenh):
        c = collections.Counter(x[3] for x in kq[kb['id']])
        rep.append('%s: %d bài (%d tuyển tập dài), %d kênh, nhãn YouTube %d · %s' % (k['ten'], k['n'], k['dai'], k['nguoi'], sum(1 for x in kq[kb['id']] if x[9] == 2), '; '.join('%s ×%d' % x for x in c.most_common(6))))
    # Sổ gọn lại: bỏ video lâu không gặp
    so = {i: r for i, r in so.items() if i in uv or r.get('xet', '') >= (now - timedelta(days=45)).strftime('%Y-%m-%d')}
    json.dump(so, open(so_p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    cu = os.path.join(a.ra, 'kenh.json')
    tong_cu = json.load(open(cu, encoding='utf-8')).get('tong', 0) if os.path.exists(cu) else 0
    it = tong < max(60, tong_cu * .5)
    for kb in cfg['kenh']:
        p = os.path.join(a.ra, kb['id'] + '.json')
        if it and os.path.exists(p):
            os.remove(p + '.moi')
        else:
            os.replace(p + '.moi', p)
    if it and tong_cu:
        rep.append('!! Quá ít bài (%d, lần trước %d), giữ dữ liệu cũ' % (tong, tong_cu))
    else:
        thu = ['xuan', 'tinh-ca', 'trinh', 'pham-duy', 'bolero', 'que-huong', 'nhac-tre', 'nhac-do']
        kenh.sort(key=lambda k: thu.index(k['id']) if k['id'] in thu else 99)
        json.dump({'ver': now.strftime('%Y%m%d%H%M'), 'luc': now.strftime('%Y-%m-%dT%H:%M:%SZ'), 'tong': tong, 'kenh': kenh}, open(cu, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(a.ra, 'bao-cao.txt'), 'w', encoding='utf-8').write('\n'.join(rep + ['', 'Nhật ký:'] + LOG))
    print('\n'.join(rep))
    return 0


if __name__ == '__main__':
    sys.exit(main())
