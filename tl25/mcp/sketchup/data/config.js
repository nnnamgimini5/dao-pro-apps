// Cau hinh rieng khoa sketchup: chay sau data/cert-config.js. Tao tu dong bang tools/build-khoa-mcp.py.
// buyOpen=false cho toi khi anh Dao them khoa "sketchup" vao Apps Script va them ung dung "mcpsu" vao trang cap ma XD-00.
(function (B) {
  var D = Object.assign({}, B.donate || {}, {buyOpen: false, qrImg: "", fee: "", buyTag: "SKETCHUP", buyName: "SketchUp + Claude",
    buyNote: "Khóa đang ở bản nháp. Trong lúc chờ mở bán, anh/chị học thử miễn phí Bài 1 và Bài 2."});
  window.CERT_CFG = Object.assign({}, B, {course: "sketchup", licApp: "mcpsu", codePrefix: "DPSU", freeLessons: ["su-m1-0", "su-1", "su-2"], freeQuizzes: [], donate: D});
})(window.CERT_CFG || {});
