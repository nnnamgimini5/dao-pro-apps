/* Nguyên Đạo Apps · khóa bảo trì chung. Đọc trang-thai.json; nếu cả web hoặc app đang mở bị khóa thì thay trang bằng thông báo liên hệ.
   Người đã được cấp mã kích hoạt (mã ký số thật, kể cả mã đã hết hạn) thì khóa không có tác dụng: khóa một app chừa người có mã của app đó, khóa cả web chừa mọi người có mã.
   Bật/tắt tại /dao-pro-apps/quan-tri-khoa/ . Đặt thẻ script này đầu <head> của mọi trang. */
(function(){
'use strict';
var BASE='/dao-pro-apps/',ADMIN='quan-tri-khoa';
var p=location.pathname,id='';
if(p.indexOf(BASE)===0){id=p.slice(BASE.length).split('/')[0];if(id.indexOf('.')>=0)id='';}
if(id===ADMIN)return;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
/* Mã đã cấp: đọc trên link kích hoạt (#kh=) và trong bộ nhớ của trình duyệt, kiểm chữ ký bằng khóa công khai */
var PUB={kty:'EC',x:'ErL7Q6LH9JXS49MONzas7XUv2JIPsjD7SjOKN_j-sog',y:'FbSq9-yueSYK2e6HQT869KBT5G2oiBwwy9vCNVANJVQ',crv:'P-256'};
var RX=/([A-Za-z0-9_-]{20,})\.([A-Za-z0-9_-]{80,90})/,MA={'xd12-947b78':'xd12',tl25:'mcpsu',tl26:'mcprv'};
function ub64(t){t=String(t).replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';var b=atob(t),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function parse(t){var m=String(t||'').replace(/\s/g,'').match(RX),pl;if(!m)return null;
 try{pl=JSON.parse(new TextDecoder().decode(ub64(m[1])))}catch(e){return null}
 if(!pl||typeof pl.a!=='string'||!pl.a||(pl.a==='*'&&pl.n!=='ADMIN2'))return null;
 return {code:m[0],b:m[1],s:m[2],pl:pl,ok:false}}
function check(c){if(!window.crypto||!crypto.subtle)return Promise.resolve(c);
 return crypto.subtle.importKey('jwk',PUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']).then(function(k){return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,ub64(c.s),ub64(c.b))}).then(function(v){c.ok=!!v;return c}).catch(function(){return c})}
function keep(c){ls(c.pl.a==='*'?'dp_lic_all':'dp_lic_'+c.pl.a,c.code)}
function fits(a,dir,one){return a==='*'||(one?a===(MA[dir]||dir):true)}
var CODES=[],hm=parse(location.hash);
if(hm){hm.hash=true;CODES.push(hm)}
try{for(var i=0;i<localStorage.length;i++){var v=localStorage.getItem(localStorage.key(i));if(!v||v.length>6000||!RX.test(v))continue;var c=parse(v);if(c&&!CODES.some(function(x){return x.code===c.code}))CODES.push(c)}}catch(e){}
var READY=Promise.all(CODES.map(check)).then(function(L){L.forEach(function(c){if(c.ok&&c.hash)keep(c)});return L});
/* Trang chủ hỏi: người này có mã của app trong thư mục dir không */
window.dpCoMa=function(dir){return CODES.some(function(c){return c.ok&&fits(c.pl.a,dir,true)})};
window.dpCoMaReady=READY;
/* Trang XD-12 cũ chỉ còn thông báo hết hạn dùng thử: người có mã thì đưa thẳng sang bản đang chạy */
if(id==='xd12')READY.then(function(L){var c=L.filter(function(c){return c.ok&&c.pl.a==='xd12'})[0];if(c)location.replace(BASE+'xd12-947b78/#kh='+c.code)});
var st=null;
try{var x=new XMLHttpRequest();x.open('GET',BASE+'trang-thai.json?t='+Date.now(),false);x.send(null);
 if(x.status===200){st=JSON.parse(x.responseText);ls('dp_tt',x.responseText)}}catch(e){}
if(!st){try{st=JSON.parse(ls('dp_tt')||'null')}catch(e){}}
if(!st)return;
var key=id||'trang-chu',all=!!st.site,one=!!(st.apps&&st.apps[key]);
if(!all&&!one)return;
var msg=(st.msg&&String(st.msg).trim())||(all?'Các ứng dụng tạm ngưng để bảo trì, nâng cấp hệ thống.':'Ứng dụng này tạm ngưng để bảo trì, nâng cấp.');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var css='*{box-sizing:border-box;margin:0;padding:0}html{background:#0A1C34}body{min-height:100vh;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px 16px;background:radial-gradient(900px 600px at 85% 0%,#21579a 0%,transparent 60%),linear-gradient(170deg,#0A1C34,#12335f 55%,#0A1C34)}'+
'.card{width:100%;max-width:460px;background:rgba(255,255,255,.07);border:1.5px solid rgba(245,183,0,.55);border-radius:24px;padding:28px 22px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.45)}'+
'.brand{font-weight:900;font-size:22px;letter-spacing:.5px}.brand b{color:#F5B700}.ico{font-size:46px;margin:16px 0 6px;display:inline-block;animation:sp 3s ease-in-out infinite}@keyframes sp{50%{transform:rotate(25deg)}}'+
'h1{font-size:23px;line-height:1.3;color:#FFE08A;margin-bottom:10px}p{font-size:15.5px;line-height:1.55;color:#dbe8f8}'+
'.btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:20px 0 16px}.btns a{display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 10px;border-radius:14px;font-weight:800;font-size:15px;text-decoration:none;color:#0A1C34;background:#fff}'+
'.btns a.z{background:linear-gradient(135deg,#FFE08A,#F5B700 55%,#B9831F);grid-column:1/-1;font-size:17px}.btns a.m{grid-column:1/-1}'+
'.ma{text-align:left;margin:16px 0 0;border-top:1px solid rgba(255,255,255,.15);padding-top:12px}.ma summary{cursor:pointer;font-weight:800;font-size:15px;color:#FFE08A;padding:10px 0;text-align:center}.ma textarea{display:block;width:100%;min-height:76px;border:1.5px solid rgba(255,224,138,.5);border-radius:12px;background:rgba(0,0,0,.25);color:#fff;padding:10px 12px;font:16px/1.4 system-ui,sans-serif;resize:vertical}.ma button{width:100%;min-height:46px;margin-top:8px;border:0;border-radius:12px;background:#fff;color:#0A1C34;font:800 15px system-ui,sans-serif;cursor:pointer}.ma .er{min-height:20px;font-size:13.5px;color:#ffb4a9;margin-top:6px}'+
'.qrbox{background:#fff;border-radius:16px;padding:10px;width:176px;margin:4px auto 6px}.qr{width:156px;height:156px;display:block}.small{font-size:13px;color:#a9bfdc;margin-top:6px}.tel{font-size:20px;font-weight:900;margin-top:4px}';
var body='<main class="card"><div class="brand">NGUYÊN <b>ĐẠO</b> APPS</div><div class="ico">⚙️</div>'+
'<h1>'+(all?'Hệ thống ứng dụng đang bảo trì':'Ứng dụng đang bảo trì')+'</h1><p>'+esc(msg)+' Anh chị cần trợ giúp hoặc cần dùng ứng dụng, vui lòng liên hệ trực tiếp:</p>'+
'<details class="ma"><summary>Đã được cấp mã? Mở tại đây</summary><textarea id="dpMa" aria-label="Mã kích hoạt" placeholder="Dán mã hoặc link kích hoạt" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button type="button" id="dpMo">Mở ứng dụng</button><div class="er" id="dpEr" role="alert"></div></details>'+
'<div class="btns"><a class="z" href="https://zalo.me/0946384126" target="_blank" rel="noopener">💬 Nhắn Zalo</a><a href="tel:0946384126">📞 Gọi điện</a>'+
'<a href="https://t.me/+84946384126" target="_blank" rel="noopener">✈️ Telegram</a><a class="m" href="mailto:nnnamgimini5@gmail.com?subject=C%E1%BA%A7n%20tr%E1%BB%A3%20gi%C3%BAp%20Nguy%C3%AAn%20%C4%90%E1%BA%A1o%20Apps">✉️ nnnamgimini5@gmail.com</a></div>'+
'<div class="qrbox"><svg class="qr" width="29mm" height="29mm" version="1.1" viewBox="0 0 29 29" xmlns="http://www.w3.org/2000/svg"><path d="M2,2H3V3H2zM3,2H4V3H3zM4,2H5V3H4zM5,2H6V3H5zM6,2H7V3H6zM7,2H8V3H7zM8,2H9V3H8zM12,2H13V3H12zM14,2H15V3H14zM15,2H16V3H15zM16,2H17V3H16zM20,2H21V3H20zM21,2H22V3H21zM22,2H23V3H22zM23,2H24V3H23zM24,2H25V3H24zM25,2H26V3H25zM26,2H27V3H26zM2,3H3V4H2zM8,3H9V4H8zM11,3H12V4H11zM12,3H13V4H12zM14,3H15V4H14zM17,3H18V4H17zM20,3H21V4H20zM26,3H27V4H26zM2,4H3V5H2zM4,4H5V5H4zM5,4H6V5H5zM6,4H7V5H6zM8,4H9V5H8zM10,4H11V5H10zM11,4H12V5H11zM13,4H14V5H13zM14,4H15V5H14zM16,4H17V5H16zM17,4H18V5H17zM20,4H21V5H20zM22,4H23V5H22zM23,4H24V5H23zM24,4H25V5H24zM26,4H27V5H26zM2,5H3V6H2zM4,5H5V6H4zM5,5H6V6H5zM6,5H7V6H6zM8,5H9V6H8zM10,5H11V6H10zM11,5H12V6H11zM12,5H13V6H12zM14,5H15V6H14zM15,5H16V6H15zM17,5H18V6H17zM18,5H19V6H18zM20,5H21V6H20zM22,5H23V6H22zM23,5H24V6H23zM24,5H25V6H24zM26,5H27V6H26zM2,6H3V7H2zM4,6H5V7H4zM5,6H6V7H5zM6,6H7V7H6zM8,6H9V7H8zM10,6H11V7H10zM13,6H14V7H13zM14,6H15V7H14zM16,6H17V7H16zM20,6H21V7H20zM22,6H23V7H22zM23,6H24V7H23zM24,6H25V7H24zM26,6H27V7H26zM2,7H3V8H2zM8,7H9V8H8zM10,7H11V8H10zM11,7H12V8H11zM12,7H13V8H12zM16,7H17V8H16zM17,7H18V8H17zM18,7H19V8H18zM20,7H21V8H20zM26,7H27V8H26zM2,8H3V9H2zM3,8H4V9H3zM4,8H5V9H4zM5,8H6V9H5zM6,8H7V9H6zM7,8H8V9H7zM8,8H9V9H8zM10,8H11V9H10zM12,8H13V9H12zM14,8H15V9H14zM16,8H17V9H16zM18,8H19V9H18zM20,8H21V9H20zM21,8H22V9H21zM22,8H23V9H22zM23,8H24V9H23zM24,8H25V9H24zM25,8H26V9H25zM26,8H27V9H26zM10,9H11V10H10zM11,9H12V10H11zM12,9H13V10H12zM13,9H14V10H13zM18,9H19V10H18zM2,10H3V11H2zM4,10H5V11H4zM5,10H6V11H5zM6,10H7V11H6zM7,10H8V11H7zM8,10H9V11H8zM11,10H12V11H11zM13,10H14V11H13zM15,10H16V11H15zM20,10H21V11H20zM21,10H22V11H21zM22,10H23V11H22zM23,10H24V11H23zM24,10H25V11H24zM3,11H4V12H3zM4,11H5V12H4zM6,11H7V12H6zM7,11H8V12H7zM10,11H11V12H10zM12,11H13V12H12zM14,11H15V12H14zM16,11H17V12H16zM21,11H22V12H21zM25,11H26V12H25zM2,12H3V13H2zM3,12H4V13H3zM5,12H6V13H5zM8,12H9V13H8zM9,12H10V13H9zM10,12H11V13H10zM11,12H12V13H11zM12,12H13V13H12zM14,12H15V13H14zM15,12H16V13H15zM16,12H17V13H16zM17,12H18V13H17zM18,12H19V13H18zM20,12H21V13H20zM22,12H23V13H22zM23,12H24V13H23zM25,12H26V13H25zM26,12H27V13H26zM2,13H3V14H2zM4,13H5V14H4zM5,13H6V14H5zM6,13H7V14H6zM7,13H8V14H7zM13,13H14V14H13zM17,13H18V14H17zM18,13H19V14H18zM19,13H20V14H19zM20,13H21V14H20zM22,13H23V14H22zM26,13H27V14H26zM2,14H3V15H2zM3,14H4V15H3zM4,14H5V15H4zM7,14H8V15H7zM8,14H9V15H8zM11,14H12V15H11zM12,14H13V15H12zM13,14H14V15H13zM14,14H15V15H14zM15,14H16V15H15zM17,14H18V15H17zM19,14H20V15H19zM20,14H21V15H20zM21,14H22V15H21zM22,14H23V15H22zM24,14H25V15H24zM25,14H26V15H25zM26,14H27V15H26zM2,15H3V16H2zM3,15H4V16H3zM4,15H5V16H4zM5,15H6V16H5zM6,15H7V16H6zM7,15H8V16H7zM9,15H10V16H9zM10,15H11V16H10zM11,15H12V16H11zM12,15H13V16H12zM14,15H15V16H14zM16,15H17V16H16zM18,15H19V16H18zM21,15H22V16H21zM23,15H24V16H23zM25,15H26V16H25zM2,16H3V17H2zM4,16H5V17H4zM6,16H7V17H6zM7,16H8V17H7zM8,16H9V17H8zM10,16H11V17H10zM12,16H13V17H12zM14,16H15V17H14zM15,16H16V17H15zM17,16H18V17H17zM18,16H19V17H18zM19,16H20V17H19zM21,16H22V17H21zM22,16H23V17H22zM23,16H24V17H23zM25,16H26V17H25zM26,16H27V17H26zM2,17H3V18H2zM7,17H8V18H7zM10,17H11V18H10zM13,17H14V18H13zM16,17H17V18H16zM17,17H18V18H17zM18,17H19V18H18zM20,17H21V18H20zM21,17H22V18H21zM22,17H23V18H22zM26,17H27V18H26zM2,18H3V19H2zM4,18H5V19H4zM7,18H8V19H7zM8,18H9V19H8zM12,18H13V19H12zM15,18H16V19H15zM18,18H19V19H18zM19,18H20V19H19zM20,18H21V19H20zM21,18H22V19H21zM22,18H23V19H22zM24,18H25V19H24zM10,19H11V20H10zM11,19H12V20H11zM13,19H14V20H13zM14,19H15V20H14zM15,19H16V20H15zM16,19H17V20H16zM17,19H18V20H17zM18,19H19V20H18zM22,19H23V20H22zM23,19H24V20H23zM2,20H3V21H2zM3,20H4V21H3zM4,20H5V21H4zM5,20H6V21H5zM6,20H7V21H6zM7,20H8V21H7zM8,20H9V21H8zM11,20H12V21H11zM12,20H13V21H12zM14,20H15V21H14zM18,20H19V21H18zM20,20H21V21H20zM22,20H23V21H22zM24,20H25V21H24zM25,20H26V21H25zM26,20H27V21H26zM2,21H3V22H2zM8,21H9V22H8zM10,21H11V22H10zM13,21H14V22H13zM14,21H15V22H14zM18,21H19V22H18zM22,21H23V22H22zM23,21H24V22H23zM2,22H3V23H2zM4,22H5V23H4zM5,22H6V23H5zM6,22H7V23H6zM8,22H9V23H8zM10,22H11V23H10zM15,22H16V23H15zM17,22H18V23H17zM18,22H19V23H18zM19,22H20V23H19zM20,22H21V23H20zM21,22H22V23H21zM22,22H23V23H22zM24,22H25V23H24zM2,23H3V24H2zM4,23H5V24H4zM5,23H6V24H5zM6,23H7V24H6zM8,23H9V24H8zM10,23H11V24H10zM12,23H13V24H12zM13,23H14V24H13zM14,23H15V24H14zM16,23H17V24H16zM17,23H18V24H17zM18,23H19V24H18zM19,23H20V24H19zM20,23H21V24H20zM22,23H23V24H22zM23,23H24V24H23zM24,23H25V24H24zM25,23H26V24H25zM26,23H27V24H26zM2,24H3V25H2zM4,24H5V25H4zM5,24H6V25H5zM6,24H7V25H6zM8,24H9V25H8zM10,24H11V25H10zM16,24H17V25H16zM18,24H19V25H18zM23,24H24V25H23zM24,24H25V25H24zM26,24H27V25H26zM2,25H3V26H2zM8,25H9V26H8zM11,25H12V26H11zM14,25H15V26H14zM17,25H18V26H17zM18,25H19V26H18zM19,25H20V26H19zM21,25H22V26H21zM22,25H23V26H22zM23,25H24V26H23zM26,25H27V26H26zM2,26H3V27H2zM3,26H4V27H3zM4,26H5V27H4zM5,26H6V27H5zM6,26H7V27H6zM7,26H8V27H7zM8,26H9V27H8zM10,26H11V27H10zM11,26H12V27H11zM15,26H16V27H15zM17,26H18V27H17zM19,26H20V27H19zM21,26H22V27H21zM22,26H23V27H22zM23,26H24V27H23zM24,26H25V27H24zM25,26H26V27H25zM26,26H27V27H26z" fill="#000000" fill-opacity="1" fill-rule="nonzero" stroke="none"/></svg></div><div class="small">Quét mã để nhắn Zalo</div><div class="tel">Ngô Nguyên Đạo<br>0946 384 126</div>'+
'<p class="small" style="margin-top:14px">Xin lỗi vì sự bất tiện. Cảm ơn anh chị đã thông cảm.</p></main>';
function show(){var d=document.documentElement;
 d.innerHTML='<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Nguyên Đạo Apps – Đang bảo trì</title><style>'+css+'</style></head><body>'+body+'</body>';
 d.setAttribute('lang','vi');
 var b=document.getElementById('dpMo');if(b)b.onclick=open;}
function open(){var er=document.getElementById('dpEr'),c=parse(document.getElementById('dpMa').value);
 function bad(t){er.textContent=t}
 if(!c)return bad('Mã chưa đúng. Dán nguyên văn mã hoặc link trong tin nhắn.');
 check(c).then(function(){
  if(!c.ok)return bad('Mã không hợp lệ. Nhắn Zalo 0946 384 126 để được hỗ trợ.');
  if(!fits(c.pl.a,id,one))return bad('Mã này của ứng dụng khác ('+c.pl.a.toUpperCase()+').');
  keep(c);try{history.replaceState(null,'',location.pathname+location.search+'#kh='+c.code)}catch(e){}location.reload()})}
/* Quản trị vào được kèm dải báo đang khóa; khách đã có mã thì dùng bình thường, không thấy gì khác */
function pass(v){
 if(v.a!=='*')return;
 window.__dpBaoTriAdmin=true;
 function bar(){if(document.getElementById('dpBtBar')||!document.body)return;var d=document.createElement('div');d.id='dpBtBar';
  d.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:2147483646;background:#c0392b;color:#fff;font:700 13px/1.35 system-ui,sans-serif;padding:8px 12px calc(8px + env(safe-area-inset-bottom));text-align:center;box-shadow:0 -4px 14px rgba(0,0,0,.3)';
  d.innerHTML='🔒 '+(all?'Web':'App này')+' đang KHÓA với khách chưa có mã · anh đang xem bằng quyền quản trị · <a href="'+BASE+ADMIN+'/" style="color:#FFE08A">Bật/tắt khóa</a> · <a href="#" style="color:#fff;opacity:.8">ẩn</a>';
  d.lastChild.onclick=function(e){e.preventDefault();d.remove()};document.body.appendChild(d)}
 if(document.body)bar();else document.addEventListener('DOMContentLoaded',bar);
}
var cand=CODES.filter(function(c){return fits(c.pl.a,id,one)});
if(cand.length&&window.crypto&&crypto.subtle){
 if(cand.some(function(c){return c.pl.a==='*'}))window.__dpBaoTriAdmin=true;
 READY.then(function(){
  var ok=cand.filter(function(c){return c.ok}).sort(function(x,y){return (y.pl.a==='*')-(x.pl.a==='*')})[0];
  if(ok)pass(ok.pl);else{window.__dpBaoTriAdmin=false;stopShow()}
 });
 return;
}
function stopShow(){try{window.stop()}catch(e){}show()}
try{window.stop()}catch(e){try{document.execCommand('Stop')}catch(_){}}
show();
document.addEventListener('DOMContentLoaded',function(){if(!document.querySelector('.card .qr'))show()});
window.__dpBaoTri=true;
})();
