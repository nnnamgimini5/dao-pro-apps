// Cau hinh rieng khoa revit: chay sau data/cert-config.js. Tao tu dong bang tools/build-khoa-mcp.py.
// buyOpen=false cho toi khi anh Dao them khoa "revit" vao Apps Script va them ung dung "mcprv" vao trang cap ma XD-00.
(function (B) {
  var D = Object.assign({}, B.donate || {}, {buyOpen: false, qrImg: "", fee: "", buyTag: "REVIT", buyName: "Revit + Claude",
    buyNote: "Khóa đang ở bản nháp. Trong lúc chờ mở bán, anh/chị học thử miễn phí Bài 1 và Bài 2."});
  window.CERT_CFG = Object.assign({}, B, {course: "revit", licApp: "mcprv", codePrefix: "DPRV", freeLessons: ["rv-m1-0", "rv-1", "rv-2"], freeQuizzes: [], donate: D});
})(window.CERT_CFG || {});
