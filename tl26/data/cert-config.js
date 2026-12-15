// Cấu hình chứng chỉ và thẻ đăng ký học — anh Đạo sửa các dòng dưới đây, không cần đụng vào index.html
window.CERT_CFG = {
  // Đơn vị cấp (in ở đầu chứng chỉ). Để trống thì in "ĐẠO PRO · Học Quản lý BIM".
  issuer: 'ĐẠO PRO · NGÔ NGUYỄN ĐẠO',   // cá nhân anh Đạo tổ chức, không phải công ty
  // Người ký: họ tên và chức danh. Để trống thì in dòng kẻ để ký tay.
  signerName: 'Ngô Nguyễn Đạo',
  signerTitle: 'Giảng viên khóa học',
  // Ảnh chữ ký (PNG nền trong), đặt trong thư mục img/. Để trống nếu ký tay.
  signatureImg: '',
  // Tiền tố mã chứng chỉ (chữ in hoa, số, tối đa 8 ký tự)
  codePrefix: 'DPBIM',
  // Đường dẫn Apps Script /exec: đăng nhập học viên, trợ giảng AI, sổ chứng chỉ (xem HUONG-DAN-DANG-NHAP.md).
  // Bắt buộc có thì học viên mới đăng nhập được.
  scriptUrl: 'https://script.google.com/macros/s/AKfycbxBetowBHKP-YPCzCAD-o5M6QGDuuK5EZ6JSK1lhDk59sAqxOcMEjY8KBFawSXdVWqF/exec',

  // true = chỉ học viên đã đóng học phí (có trong Sheet học viên) mới vào học; false = mở cho mọi người
  requireLogin: true,
  // Tài khoản chủ khóa học (mã băm SHA-256 của email anh Đạo, không lộ email): đăng nhập là mở mọi khóa.
  ownerHash: '4e953b8e51ee4a2979187106dc2a3538bd676ce0cace3d6a745b08c8e706527b',
  ownerKey: {"s":"MSOKbIsYUMw0bxOKVk4tsg==","i":"IDbGwRpKUQaikofd","c":"Wvk3UjMUQEjsM0FTeSfysrQ7ehu82GIXOFsMd77HU+rmD9hXqKXLDtxANqp5ArdcVCc="},   // mã chủ khóa đã mã hóa (mã nằm trong MA_CHU_KHOA.txt, không đưa lên web)
  ownerHashes: ['022ea0bdd14714d7d6bb300093eb0e22d444226fd2eb6430997629392e84df1b', '5fdab0b03f4d654c35ccf982cda37f0060fbee342834fc71f0d731e28b502943'],   // email phụ của chủ khóa (băm)
  ownerKeys: {'022ea0bdd14714d7d6bb300093eb0e22d444226fd2eb6430997629392e84df1b': {"s":"EDsXox0QXgMot4bj5g6VOg==","i":"bVnjX/9t68MSQjFH","c":"IXcNMrP9uWcRi9uG7WE5Bh0ZD5mkoHgHigRNK/gleFD3asw1sBQejoFDD+a8mYudumA="}, '5fdab0b03f4d654c35ccf982cda37f0060fbee342834fc71f0d731e28b502943': {"s":"0+afMAa1adgJoFOiWGSrig==","i":"4E1CNqqQjr0Jiyqv","c":"CNBieGQbGbVCXhGKFyn0E7feC1M2sAo6AeAKlsXZPAO4Ilqp26T0MNXaNzsk+VrEJmQ="}},
  // Mã kích hoạt ký số (giống các app Đạo Pro Apps): cấp ở trang riêng XD-00. Ở đây chỉ có khóa công khai để kiểm chữ ký;
  // đường dẫn tài liệu trả phí được mã hóa bằng khóa nội dung nằm trong chính mã kích hoạt.
  lic: {app: 'bm09', admin: 'ADMIN2', pub: {x: 'ErL7Q6LH9JXS49MONzas7XUv2JIPsjD7SjOKN_j-sog', y: 'FbSq9-yueSYK2e6HQT869KBT5G2oiBwwy9vCNVANJVQ'}, key: {"i":"vkHxLlJ-fyJUFjPu","c":"WyHR6ijLRAcAt_tz777xyFs3hJppFKqj7x5IAiZ0KQeUH6YKhBD0qE40W-kNPaHOwyo"}},
  // Bài học thử miễn phí (mã bài trong data/course.js)
  freeLessons: ['intro-1'],

  // Thẻ "Đăng ký học chính thức" (không còn mời cà phê)
  donate: {
    buyOpen: true,        // true = hiện nút "Mua gói"
    buyMode: 'manual',    // 'manual' = khách quét QR cố định, nhắn Zalo, anh Đạo kiểm tra rồi gửi mã; bỏ dòng này khi SePay tự động đã chạy
    buyEta: 'trong ngày', // thời gian anh Đạo hẹn gửi mã sau khi nhận tiền
    buyNote: 'Mở bán gói tự học từ ngày 08/12/2026. Trong lúc chờ, anh/chị học thử miễn phí Bài 1, xem đề cương và quy trình mẫu.',
    appFee: '300.000 đ',  // gói tự học trên ứng dụng (mã học viên, 1 máy tính + 1 điện thoại); để trống thì ẩn
    fee: '4.000.000 đ',   // học phí khóa 6 buổi; để trống thì ghi "Liên hệ để nhận học phí"
    qrImg: 'img/qr-ung-ho.png',   // mã QR chuyển khoản (TPBank, Ngô Nguyễn Đạo); để trống thì chỉ hiện Zalo
    zalo: '0946 384 126'
  }
};
