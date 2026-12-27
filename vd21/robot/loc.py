"""VD-21 · Xếp phim vào kênh theo tên, so đúng dấu tiếng Việt. Mỗi kênh một luật, kênh rộng chỉ nhận phim kênh hẹp không nhận."""
import re, unicodedata


def chu(s):
    s = unicodedata.normalize('NFC', s or '').lower()
    s = re.sub(r'(?<=[a-zà-ỹ])[+_](?=[a-zà-ỹ])', ' ', s)
    for a, b in (('oà', 'òa'), ('oá', 'óa'), ('uỷ', 'ủy'), ('hoả', 'hỏa'), ('thuỷ', 'thủy'), ('huỷ', 'hủy'), ('luỵ', 'lụy'), ('kỳ hoá', 'kỳ hóa')):
        s = s.replace(a, b)
    return re.sub(r'\s+', ' ', s)


def R(*a):
    return re.compile(r'(?<![\wà-ỹ])(?:' + '|'.join(a) + r')(?![\wà-ỹ])')


def N(*a):  # như R nhưng không ràng buộc đuôi
    return re.compile(r'(?<![\wà-ỹ])(?:' + '|'.join(a) + r')')


# --- Quốc gia và loại hình, dùng chung
VIET = R(r'phim (truyện |bộ |lẻ |hay |tết |ngắn |hài |xưa |cũ |truyền hình |hình sự |tâm lý |xã hội |tình cảm |gia đình |ma |kinh dị |hành động |cổ trang |học đường )*(việt nam|việt)', r'thvl\d?', r'vtv\d?( go| films)?', r'htvc?\d?', 'sctv', 'phim miền tây', 'miền tây', 'phim nam bộ', 'hài tết', 'hài việt', 'hoài linh', 'chí tài', 'trường giang', 'trấn thành', 'quang tèo', 'xuân bắc', 'phim hai lúa', 'phim giờ vàng', 'vfc', 'hài dân gian', 'cổ tích việt nam', 'phim truyện')
TRUNG = R('trung quốc', 'hoa ngữ', 'phim trung', 'cdrama', 'đại lục', 'trung hoa', 'bắc kinh', 'thượng hải', 'kháng nhật', 'wetv', 'iqiyi', 'youku', r'mango ?tv', 'croton')
HAN = R('hàn quốc', 'phim hàn', 'k-?drama', 'drama hàn', 'hàn xẻng', 'joseon')
THAI = R('thái lan', 'phim thái', 'lakorn', 'drama thái', 'thailand')
KHAC = R('tvb', 'hồng kông', 'hong kong', 'hongkong', 'hồng công', 'hk', 'ấn độ', 'đài loan', 'phim mỹ', 'âu mỹ', r'(hành động|kinh dị|viễn tưởng|tình cảm) mỹ', 'hollywood', 'philippines', 'philippin', 'nhật bản', 'phim nhật', 'thổ nhĩ kỳ', 'phim nga', 'phim pháp', 'châu âu', 'tây ban nha', 'mexico', 'brazil', 'indonesia', 'phim anh quốc')
NGOAI = R('thuyết minh', 'lồng tiếng', r'viet ?sub', 'phụ đề', 'uslt')
TIENG = R('thuyết minh', 'lồng tiếng', 'uslt')
HH = R('hoạt hình', 'anime', 'hoạt họa', r'hh ?3d', 'donghua', 'manhwa', 'manhua', 'cartoon', 'doraemon', 'conan', 'naruto', 'one piece', 'pokemon', 'dragon ball', 'truyện tranh', 'manga', 'hoạt hoạ', r'moving ?toon', 'animation', 'ova', 'gotoubun', 'fan ?made', 'đấu la đại lục', 'đại lục đấu la', 'vũ động càn khôn', 'doreamon', 'shin cậu bé bút chì', 'one punch man', 'toàn chức pháp sư', 'siêu nhân', 'ultraman', 'thần đồng đất việt', 'cổ tích', 'phàm nhân tu tiên')
NGAN = R('phim ngắn', 'phimngan', 'short drama', 'drama ngắn', 'phim dọc', 'phim mì tôm', 'minidrama', 'mini drama')
CO = R('cổ trang', 'cung đấu', 'gia đấu', 'hoàng hậu', 'phi tần', r'\w+ phi truyện', 'vương phi', 'quý phi', 'ái phi', 'hoàng đế', 'hậu cung', 'công chúa', 'vương gia', 'thái tử', 'nữ đế', 'hoàng thượng', 'hoàng cung', 'đích nữ', 'nhiếp chính vương', 'thái giám', 'quận chúa', 'hầu phủ', 'tướng quân', 'hoàng tử', 'thái hậu')
TIEN = R('tiên hiệp', 'huyền huyễn', 'thần tiên', 'tiên giới', 'thượng thần', 'thần thoại', 'tiên nữ', 'yêu tộc', 'ma tôn', 'tam sinh', 'tiên kiếm', 'tây du ký', 'tây du', 'bạch xà', 'thanh xà', 'liêu trai', 'hồ ly', 'yêu hồ', 'phong thần', 'thiên giới', 'tiên tôn', 'hoa thiên cốt', 'thần nữ', 'ma đạo', 'na tra', 'tôn ngộ không', 'bao thanh thiên xử yêu', 'tiên ma', 'cửu vĩ', 'thần ma')
TT = R('tổng tài', 'hào môn', 'bá tổng', 'tổng giám đốc', 'tỷ phú', 'thiếu gia')
XK = R('xuyên không', 'xuyên việt', 'xuyên thư', 'xuyên về', 'xuyên sách')
TS = R('trọng sinh', 'báo thù', 'phục thù')
MA_THOI = R('hiện đại')

KENH = {
    'chien-than': R('chiến thần', 'ở rể', 'con rể', 'chàng rể', 'long vương', 'long soái', 'rể quý', 'rể phế', 'chiến long', 'điện chủ', 'binh vương', 'long chủ', 'chiến vương', 'long tôn', 'thiên vương điện', 'rể hiền', 'cựu binh', 'lính đặc chủng', 'đại soái'),
    'co-trang': CO,
    'phim-ngan': NGAN,
    'tien-hiep': TIEN,
    'ngon-tinh': R('ngôn tình', 'ngọt sủng', 'sủng ngọt', 'cưới trước yêu sau', 'lãng mạn', 'tình yêu công sở', 'phim tình cảm', 'tình cảm trung quốc', 'tình cảm lãng mạn', 'thanh mai trúc mã', 'kết hôn', 'sủng vợ', 'cưng chiều'),
    'nguoc-tam': R('ngược tâm', 'ngược luyến', 'ngược nữ', 'ngược nam', 'ngược thê', 'ngược thân', 'truy thê', 'hối hận', 'ly hôn', 'đau lòng', 'lấy nước mắt', 'lấy đi nước mắt', 'rơi nước mắt', 'đẫm nước mắt', 'phản bội', 'ngoại tình', 'tiểu tam', 'phụ bạc', 'bị chồng', 'quỳ xin', 'bị ruồng bỏ', 'chồng cũ', 'vợ cũ'),
    'than-y': R('thần y', 'thần đồng', 'y thuật', 'thiên tài nhí', 'thiên tài y', 'bé thiên tài', 'con thiên tài', 'bác sĩ', 'quỷ y', 'tiểu y', 'độc y', 'châm cứu', 'bảo bối', 'cục cưng', 'đại phu', 'y nữ', 'y tiên', 'y thánh', 'em bé', 'cậu bé', 'cô bé', 'bé gái', 'bé trai', 'nhóc tỳ', 'đông y', 'danh y', 'nữ y', 'y sinh', 'bệnh viện', 'ngự y', 'manh bảo', 'con trai thiên tài', 'xuống núi'),
    'he-thong': R('hệ thống', 'tu tiên', 'tu luyện', 'tu chân', r'trò chơi(?! (tình|hôn|tội|ngoại|quyền|vương))', 'game', 'đấu la', 'đấu phá', 'võng du', 'toàn chức', 'siêu năng lực', 'tiên đế', 'dị năng', 'độ kiếp', 'phàm nhân', 'tiên nhân', 'kiếm tiên', 'tông môn', 'siêu phàm', 'thần hào', 'tiên vương', 'thấu thị'),
    'mat-the': R('mạt thế', 'zombie', 'thây ma', 'tận thế', 'xác sống', 'sinh tồn', 'thảm họa', 'virus', 'đại dịch', 'quái vật', 'quái thú', 'ngày tận', 'động đất', 'sóng thần', 'siêu bão', 'cá sấu khổng lồ', 'rắn khổng lồ', 'cá mập'),
    'hai-huoc': R(r'(phim|hài) hài', 'phim hài', 'hài tết', 'hài hước', 'hài việt', 'hài hoài linh', 'hài dân gian', 'phim gia đình', 'châu tinh trì', 'vui nhộn', 'cười bể bụng', 'cười vỡ bụng', 'mẹ chồng', 'nàng dâu', 'hài kịch', 'hài miền tây', 'tâm lý gia đình', 'tình cảm gia đình', 'gia đình việt', 'cười té ghế', 'phim hai lúa', 'gia đình'),
    'hoc-duong': R('học đường', 'thanh xuân', 'vườn trường', 'học sinh', 'trường học', 'sinh viên', 'học bá', 'học trưởng', 'lớp học', 'đại học', 'cấp ba', 'cấp 3', 'tuổi trẻ', 'nam sinh', 'nữ sinh', 'học viện', 'tuổi học trò', 'thầy giáo', 'cô giáo'),
    'hanh-dong': R('phim hành động', 'hành động võ thuật', 'võ thuật', 'kiếm hiệp', 'võ lâm', 'giang hồ', 'kim dung', 'cao thủ', 'võ hiệp', 'thiếu lâm', 'võ công', 'xã hội đen', 'xhđ', 'cổ long', 'sát thủ', 'thích khách', 'lý tiểu long', 'lý liên kiệt', 'thành long', 'chân tử đan', 'diệp vấn', 'ỷ thiên', 'thiên long bát bộ', 'tiếu ngạo', 'xạ điêu', 'thần điêu', 'lộc đỉnh ký', 'hồng kim bảo', 'ngô kinh', 'biệt kích', 'đặc nhiệm', 'võ sĩ', 'quyền vương', 'kungfu', 'kung fu'),
    'trinh-tham': R('trinh thám', 'hình sự', 'phá án', 'cảnh sát', 'điều tra', 'vụ án', 'thám tử', 'kỳ án', 'tội phạm', 'án mạng', 'truy bắt', 'pháp y', 'bao thanh thiên', 'bao công', 'địch nhân kiệt', 'ma túy', 'truy án', 'chuyên án', 'hồ sơ', 'cảnh khuyển', 'nằm vùng', 'phá án', 'kỳ án', 'công an', 'sát nhân', 'trọng án', 'bí án', 'truy hung', 'buôn lậu', 'bằng chứng thép', 'đại lý tự', 'thẩm án', 'suy luận'),
    'kinh-di': R('kinh dị', 'linh dị', 'ma quỷ', 'phim ma', 'hồn ma', 'trừ tà', 'cương thi', 'lâm chánh anh', 'trộm mộ', 'đạo mộ', 'oan hồn', 'quỷ ám', 'tâm linh', 'ma cà rồng', 'bùa ngải', 'bắt ma', 'trừ ma', 'quỷ dị', 'lời nguyền', 'ma ám', 'quỷ', 'thầy pháp', 'âm hôn', 'mao sơn', 'rùng rợn', 'huyết ngải', 'cổ mộ', 'lăng mộ', 'ma lai', 'ngải'),
}
RAC = R(r'(chị|em|vợ|mẹ).* sàm s[ơờởỡ]\w*', r's[àa]m s[ởỡ]', 'làm nhục', 'cưỡng bức', 'quyến rũ cha dượng', 'phim đào thái lan', 'gợi cảm', 'bốc lửa', r'boys? ?love', 'boyslove', 'lgbt', 'thượng ẩn', 'cặp đôi hài hước', 'tiểu phẩm', 'hài kịch', 'chuyển âm', 'rút gọn', 'tổng hợp những', 'phân đoạn', 'ăn khách tại', 'antv', r'ed staff?ord', r'thử thách (\w+ ){0,4}sinh tồn', r'sinh tồn (nơi|giữa) hoang dã', 'phần cuối', 'tập cuối', 'review', 'riview', 'rì viu', 'tóm tắt', 'tom tat', 'reaction', r'trailers?', 'recap', r'18\+', 'cảnh nóng', 'shorts', 'tiktok', 'mv', 'ost', 'nhạc phim', 'hậu trường', 'behind', r'teasers?', r'highlights?', 'cut', 'bestcut', r'(ngắn )?cắt', 'truyện audio', 'audio', 'truyện', r'(kể|đọc|nghe) (chuyện|truyện)', 'giải thích phim', 'gameshow', 'trực tiếp', 'livestream', 'live', 'karaoke', 'cải lương', 'liên khúc', 'ca nhạc', r'bản tin', 'podcast', 'bình luận', 'phân cảnh', 'trích đoạn', 'phim hay mỗi ngày', 'đam mỹ', 'đam mĩ', 'cấm chiếu', 'bom tấn điện ảnh .* tổng hợp', 'hội viên', 'bách hợp', 'boy ?love', 'bl', 'giới thiệu phim', 'vua phim', r'eng ?sub', r'english sub', r'indo ?sub', r'multi ?sub', 'gameplay', 'let\'s play', 'minecraft', 'free fire', 'liên quân', 'roblox', 'hướng dẫn', 'bản tin', 'tin tức', 'phóng sự', 'talkshow', 'phỏng vấn', 'show', 'ký ức vui vẻ', 'phim tài liệu', 'bóng đá', 'tấu hài', 'liveshow', 'nhạc', 'lồng tiếng hài', 'chế', 'parody', 'hot ?clip', 'fanmeeting', 'preview', 'gow', r'\(p\.? ?[2-9]\)', 'clip', 'khoảnh khắc', 'cảnh hot', 'họp báo', 'lịch chiếu')
THAN_Y = R('thần y', 'thần đồng', 'y thuật', 'quỷ y', 'tiểu y', 'độc y', 'châm cứu', 'đại phu', 'y nữ', 'y tiên', 'y thánh', 'đông y', 'danh y', 'nữ y', 'bác sĩ', 'bảo bối', 'cục cưng', 'em bé', 'cậu bé', 'cô bé', 'bé gái', 'bé trai', 'nhóc tỳ', 'manh bảo', 'ngự y', 'thiên tài nhí', 'thầy thuốc', r'\d+ (đứa )?(con )?thiên tài')
RAC_K = R('.*sinh tồn.*', 'tus neeng.*', 'đạt 09', 'toga tv', 'chang doran', r'review\w*', r'\w*ri?e?i?view\w*', r'.* rv', 'reivew.*', 'lô đề.*', 'kinh nhiệm.*', 'anime 3d.*',  'truyện', 'audio', 'reaction', 'tóm tắt', 'podcast', 'radio', 'bình luận', 'link kênh.*', 'kể chuyện', 'reup', 'reupload', r'\w*review\w*', 'recap', 'story', 'comic', 'manhua', 'truyen', 'chuyện xưa.*', 'gaming', 'game')
VN_RE = re.compile(r'[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáèéìíòóùúý]', re.I)
TAP_LE = re.compile(r'(?<![\wà-ỹ])(tập|tap|ep\.?|episode)\s*\.?#?\s*0*\d+(?!\s*(?:-|–|~|đến|tới|&|\+|,)\s*\d)(?!\d)', re.I)
CA_BO = R('trọn bộ', 'full bộ', 'toàn tập', 'full tập', 'trọn vẹn', 'bản full', r'\d+ tập', r'\d+/\d+')
CHUNG = set('''phim hay nhất mới trọn bộ full thuyết minh lồng tiếng vietsub việt nam trung quốc bản đẹp hd 4k tập the and của và là một những các với cho cực siêu phẩm hot cổ trang ngôn tình hiện đại tình cảm hành động
kinh dị võ thuật kiếm hiệp chiếu rạp lẻ bộ dài ngắn vietnam youku iqiyi wetv mangotv mango tv app tải ngay get thvl vtv htv htvc official drama series season phần truyền hình truyện miền tây thái lan hàn hài gia đình lãng mạn đặc sắc hấp dẫn xem cùng nhà năm
2018 2019 2020 2021 2022 2023 2024 2025 2026 2027 sub viet vsub kho kênh tổng hợp tuyển chọn đang đã sẽ không có người em anh cô ai nào ngờ tiên hiệp huyền huyễn huyễn ảo hoạt anime 3d thanh xuân học đường'''.split())


def rac(t, k):
    x, y = chu(t), chu(k)
    return bool(RAC.search(x) or RAC_K.search(y) or re.search(r'(^|\s)(phần mềm|bài hát)', x))


def le_hop(it):
    """Video lẻ: phải là phim trọn vẹn, không phải một tập tách ra, không dài kiểu gộp truyện."""
    t = it['t']
    if it.get('dur', 0) > 5 * 3600 or it.get('dur', 0) < 45 * 60:
        return False
    return not TAP_LE.search(t) and not re.search(r'(?<!\d)\d{1,2}/\d{2,}(?!\d)|(?<!\w)[pP]\.? ?[2-9](?!\w)', t)


def ten_loi(t):
    """Phần tên riêng của phim, để nhận ra cùng một phim ở nhiều kênh YouTube."""
    x = chu(re.sub(r'\([^)]*\)', ' ', t))
    for doan in re.split(r'[|\[\]【】\-–—:•/!]+|\s{2,}', x):
        w = [c for c in re.findall(r'[\wà-ỹ]+', doan) if c not in CHUNG]
        if len(w) >= 2:
            return ' '.join(w[:7])
    return ' '.join(re.findall(r'[\wà-ỹ]+', x)[:8])


def xep(it):
    """Trả về các kênh phim này thuộc về."""
    x = chu(it['t'])
    kn = chu(it.get('k', ''))
    # Kênh "… Vietsub" chưa xác minh phần lớn kể truyện tranh, không phải phim người đóng
    if not it.get('ok') and re.search(r'sub\.?( và .*)?$', kn) and not re.search(r'television|phim', kn):
        return []
    if not VN_RE.search(x) or rac(it['t'], it.get('k', '')):
        return []
    pl = it['kind'] == 'pl'
    # Đấu La có hai bản: bản người đóng xếp vào kênh tu tiên, bản 3D vào hoạt hình
    if re.search(r'tiêu chiến|ngô tuyên nghi|ch[âu]u dực nhiên', x):
        x = x.replace('đấu la đại lục', 'đấu la')
    if HH.search(x) or (not pl and 'đấu phá' in x):
        return ['hoat-hinh']
    ra = []
    han, thai, khac = bool(HAN.search(x)), bool(THAI.search(x)), bool(KHAC.search(x))
    # Phim ta: có dấu hiệu phim Việt và không có dấu hiệu phim ngoại
    if khac and not re.search(r'phim (tình cảm |ma |hài |kinh dị |bộ |lẻ )*thái', x):
        thai = False
    ngoai = han or thai or khac or bool(TT.search(x) and 'việt nam' not in x) or bool(TRUNG.search(x)) or bool(NGOAI.search(x)) or bool(re.search(r'youku|iqiyi|wetv|mango|croton|vietsub|lồng tiếng|thuyết minh|ấn độ', kn))
    viet = not ngoai and (bool(VIET.search(x)) or (bool(re.search(r'thvl|vtv|htv|sctv|hplus|vie channel|vieon|phim hài|cười|phim việt (cuối tuần|trên thvl|giờ vàng|đỉnh|độc quyền)|kem xôi|trấn thành|nhật cường', kn)) and bool(re.search(r'phim|trọn bộ|full', x))))
    g = {i for i, r in KENH.items() if r.search(x)}
    if not pl and re.search(r'phim ngắn|phim ngan', kn):
        g.add('phim-ngan')
    co = 'co-trang' in g or 'tien-hiep' in g
    if viet:
        ra.append('phim-viet')
        g &= {'hai-huoc', 'trinh-tham', 'kinh-di', 'hoc-duong', 'phim-ngan'}
        if 'hai-huoc' in g and not re.search(r'hài|cười|hai lúa|châu tinh trì|mẹ chồng|nàng dâu|phim gia đình', x):
            g.discard('hai-huoc')
        return ra + sorted(g)
    if han:
        ra.append('phim-han')
    if thai:
        ra.append('phim-thai')
    if han or thai:
        g &= {'kinh-di', 'mat-the', 'trinh-tham', 'hoc-duong', 'hanh-dong'}
        return ra + sorted(g)
    if 'hanh-dong' in g and (co or 'ngon-tinh' in g or 'game' in x or 'hồng lâu' in x) and ('hồng lâu' in x or not re.search(r'hành động|võ thuật|kiếm hiệp|võ lâm|giang hồ|kim dung|võ hiệp|cổ long|thiếu lâm|ỷ thiên|thiên long|tiếu ngạo|xạ điêu|thần điêu|lộc đỉnh', x)):
        g.discard('hanh-dong')
    if TIEN.search(x):
        g.discard('co-trang')
    if co:
        g -= {'ngon-tinh', 'hoc-duong', 'hai-huoc'}
    if 'ngon-tinh' in g and (TT.search(x) or XK.search(x) or TS.search(x)):
        g.discard('ngon-tinh')
    if 'hai-huoc' in g and not re.search(r'hài|cười|châu tinh trì|mẹ chồng|nàng dâu|phim gia đình|tâm lý gia đình|tình cảm gia đình', x):
        g.discard('hai-huoc')
    if 'than-y' in g and not THAN_Y.search(re.sub(r'như (em|cô) bé', '', x)):
        g.discard('than-y')
    # Truyện tranh kể bằng ngôi "tôi" hay lẫn vào hai kênh này
    if g & {'he-thong', 'mat-the'} and not pl and re.search(r'(?<![\wà-ỹ])tôi(?![\wà-ỹ])', x):
        g -= {'he-thong', 'mat-the'}
    if khac and TIENG.search(x) and not TRUNG.search(x) and not re.search(r'youku|iqiyi|wetv|mango|croton', kn):
        ra.append('thuyet-minh')
    hep = g - {'phim-ngan'}
    if pl and it.get('n', 0) >= 16 and not co and not khac and not (hep - {'ngon-tinh', 'hai-huoc'}) and not NGAN.search(x) and not TT.search(x) and not XK.search(x) \
            and (TRUNG.search(x) or re.search(r'youku|iqiyi|wetv|mango|croton', kn)) and 'ngon-tinh' not in g:
        ra.append('phim-trung')
    # Mỗi phim tối đa ba kênh, giữ kênh hẹp nhất
    uu = ['mat-the', 'kinh-di', 'trinh-tham', 'than-y', 'chien-than', 'he-thong', 'hoc-duong', 'tien-hiep', 'hanh-dong', 'nguoc-tam', 'co-trang', 'hai-huoc', 'ngon-tinh']
    ra += [i for i in uu if i in g][:2]
    if 'phim-ngan' in g:
        ra.append('phim-ngan')
    return ra


def mot_phim(eps):
    """Danh sách phát là các tập của một phim (True) hay gom nhiều phim khác nhau (False)."""
    ds = [set(re.findall(r'[\wà-ỹ]+', chu(e[1]))) - CHUNG for e in eps[:40]]
    ds = [d for d in ds if d]
    if len(ds) < 3:
        return True
    dem = {}
    for d in ds:
        for w in d:
            if not w.isdigit():
                dem[w] = dem.get(w, 0) + 1
    return sum(1 for c in dem.values() if c >= .7 * len(ds)) >= 2
