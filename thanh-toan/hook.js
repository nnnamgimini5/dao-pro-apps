/* KD-13 · Nối trang chủ với trang thanh toán tự động. Trang chủ nạp file này bằng một thẻ script trong phần head. */
(function () {
  'use strict';
  var PAY = 'thanh-toan/';
  /* Link kích hoạt gửi về trang chủ (#kh=mã) thì chuyển sang đúng app ghi trong mã */
  var kh = location.hash.match(/kh=([A-Za-z0-9_-]{20,})\.([A-Za-z0-9_-]{40,})/);
  if (kh) { try { var b = kh[1].replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; var pl = JSON.parse(decodeURIComponent(escape(atob(b)))); if (pl && /^[a-z]{2}\d{2}$/.test(pl.a)) { location.replace(pl.a + '/#kh=' + kh[1] + '.' + kh[2]); return; } } catch (x) {} }
  var m = location.hash.match(/mua=([A-Za-z]{2}-\d{2})/);
  if (m) { location.replace(PAY + '#app-' + m[1].toUpperCase()); return; }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-buy]');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    location.href = PAY + '#app-' + encodeURIComponent(b.getAttribute('data-buy'));
  }, true);
  /* Đổi giá hiển thị trong thẻ ứng dụng theo bảng giá mới */
  var G = null;
  function vnd(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fix(root) {
    if (!G) return;
    (root.querySelectorAll ? root.querySelectorAll('[data-buy]') : []).forEach(function (b) {
      if (b.dataset.kd13) return;
      var a = G[b.getAttribute('data-buy')]; if (!a) return;
      b.dataset.kd13 = '1';
      var sheet = b.closest('.sheet') || b.parentNode.parentNode, pr = sheet && sheet.querySelector('.prices');
      if (a.t === 'dn') {
        b.lastChild && (b.lastChild.textContent = 'Đặt lịch tư vấn');
        if (pr) pr.innerHTML = '<span>Gói Doanh nghiệp<b>30 – 100 triệu đồng</b></span>';
      } else if (pr && a.pr.length) {
        pr.innerHTML = a.pr.map(function (x) { return '<span>' + esc(x[0]) + '<b>' + vnd(x[1]) + ' đồng</b></span>'; }).join('');
      }
    });
  }
  fetch(PAY + 'gia.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (g) {
    G = {}; g.apps.forEach(function (a) { G[a.k] = a; });
    fix(document);
    new MutationObserver(function (ms) { ms.forEach(function (x) { x.addedNodes.forEach(function (n) { if (n.nodeType === 1) fix(n); }); }); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }).catch(function () {});
})();
