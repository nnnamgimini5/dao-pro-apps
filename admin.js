/* Nguyên Đạo Apps · nút Quản trị chung cho mọi app.
   Chỉ hiện khi trình duyệt đã mở link quản trị (mã ADMIN2 ký số). Nút không cấp thêm quyền gì:
   nó giúp anh Đạo gửi yêu cầu nâng cấp app đang mở cho Tèo (Claude) và mở nhanh các trang quản trị. */
(function(){
'use strict';
if(window.__dpAdmin)return;window.__dpAdmin=1;
var PUB={kty:'EC',x:'ErL7Q6LH9JXS49MONzas7XUv2JIPsjD7SjOKN_j-sog',y:'FbSq9-yueSYK2e6HQT869KBT5G2oiBwwy9vCNVANJVQ',crv:'P-256'};
var HOME='https://nnnamgimini5.github.io/dao-pro-apps/';
var REPO='nnnamgimini5/dao-pro-apps-src';
var XD00='https://claude.ai/artifact/RsPQMEEoN56rAQdfoa4kYD';
var KH12='https://claude.ai/artifact/3j3xuKamrx38JyYmZngiVS';
var HIDE='dp_admin_hide',HIST='dp_admin_req';

function ub64(s){s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function verify(code){
  var m=String(code||'').replace(/\s/g,'').match(/([A-Za-z0-9_-]{20,})\.([A-Za-z0-9_-]{80,90})/);
  if(!m||!window.crypto||!crypto.subtle)return Promise.resolve(null);
  var body,pl;try{body=ub64(m[1]);pl=JSON.parse(new TextDecoder().decode(body))}catch(e){return Promise.resolve(null)}
  if(!pl||pl.a!=='*'||pl.n!=='ADMIN2')return Promise.resolve(null);
  return crypto.subtle.importKey('jwk',PUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
    .then(function(k){return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,ub64(m[2]),body)})
    .then(function(ok){return ok?{pl:pl,code:m[0]}:null}).catch(function(){return null});
}

/* Mã app từ đường dẫn: /dao-pro-apps/xd19/ -> XD-19 */
var seg=(location.pathname.replace(/\/index\.html$/,'').split('/').filter(Boolean).pop()||'');
var dir=/^dao-pro-apps$/i.test(seg)?'':seg;
var m=dir.match(/^([a-z]+)(\d+)/i);
var CODE=m?(m[1].toUpperCase()+'-'+m[2]):'KD-07';
var NAME=(document.title||'').replace(/^[A-Z]{2,3}-\d+\s*·\s*/,'').trim()||'Nguyên Đạo Apps';
var URL0=location.origin+location.pathname;

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

function prompt(text,ver){
  return 'Tèo đọc file BAT-DAU-O-DAY.md trong kho dao-pro-apps-src và trang KH-12 trước.\n'+
    'Nâng cấp app '+CODE+' · '+NAME+'\n'+
    'Link đang chạy: '+URL0+'\n'+(ver?'Phiên bản đang chạy: '+ver+'\n':'')+
    '\nYêu cầu của anh:\n'+text.trim()+'\n\n'+
    'Cách làm: lấy đúng bản nguồn mới nhất, sửa, tự kiểm thử trên điện thoại và máy tính, build, đẩy lên web, cập nhật Sheet KH-03, rồi báo lại anh ngắn gọn. '+
    'Nhân lần cập nhật này gỡ luôn chữ "Đạo Pro", câu khoe kinh nghiệm, ảnh nền và dòng ghi nguồn ảnh nếu app còn.';
}

var CSS='#dpa-pill{position:fixed;left:12px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:99990;display:flex;align-items:center;gap:6px;height:40px;padding:0 14px 0 10px;border:0;border-radius:999px;background:#0B2545;color:#fff;font:700 13.5px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 6px 18px rgba(11,37,69,.35);cursor:pointer}'+
'#dpa-pill svg{width:18px;height:18px}'+
'#dpa-ov{position:fixed;inset:0;z-index:99995;background:rgba(10,20,36,.5);display:flex;align-items:flex-end;justify-content:center;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0E1A2B}'+
'#dpa-ov .s{width:min(560px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:22px 22px 0 0;padding:16px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.25)}'+
'@media(min-width:700px){#dpa-ov{align-items:center}#dpa-ov .s{border-radius:22px}}'+
'#dpa-ov h3{margin:0;font-size:18px;color:#0B2545}#dpa-ov .sub{margin:2px 0 12px;color:#5E6B7E;font-size:13.5px}'+
'#dpa-ov .hd{display:flex;align-items:center;gap:10px}#dpa-ov .hd .x{margin-left:auto;width:40px;height:40px;border-radius:12px;border:1px solid #E3E8F0;background:#fff;font-size:20px;cursor:pointer}'+
'#dpa-ov .tag{display:inline-block;padding:3px 10px;border-radius:999px;background:#E3F6EE;color:#0F8A5F;font-weight:700;font-size:12px}'+
'#dpa-ov label{display:block;font-weight:700;margin:6px 0 6px}'+
'#dpa-ov textarea{width:100%;box-sizing:border-box;min-height:110px;padding:12px;border:1px solid #CFD8E5;border-radius:14px;font:15px/1.45 system-ui,sans-serif;resize:vertical}'+
'#dpa-ov .chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}#dpa-ov .chips button{height:34px;padding:0 12px;border-radius:999px;border:1px solid #E3E8F0;background:#F5F7FB;font:600 13px system-ui,sans-serif;color:#334155;cursor:pointer}'+
'#dpa-ov .b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;margin:0 0 8px;border-radius:14px;border:1px solid #E3E8F0;background:#fff;font:700 15px system-ui,sans-serif;color:#0B2545;cursor:pointer;text-decoration:none;box-sizing:border-box}'+
'#dpa-ov .b.p{background:#0B2545;border-color:#0B2545;color:#fff}#dpa-ov .b.a{background:#F5A300;border-color:#F5A300;color:#2B1A00}'+
'#dpa-ov .row{display:grid;grid-template-columns:1fr 1fr;gap:8px}#dpa-ov .row .b{margin:0 0 8px}'+
'#dpa-ov h4{margin:14px 0 6px;font-size:13px;letter-spacing:.03em;text-transform:uppercase;color:#5E6B7E}'+
'#dpa-ov ul{margin:0;padding:0;list-style:none;display:grid;gap:6px}#dpa-ov li{padding:9px 12px;border-radius:12px;background:#F5F7FB;font-size:13.5px;color:#334155}#dpa-ov li b{color:#0B2545}'+
'#dpa-ov .msg{min-height:20px;font-weight:600;font-size:13.5px;color:#0F8A5F;margin:-2px 0 6px}'+
'#dpa-ov .foot{display:flex;justify-content:space-between;gap:10px;margin-top:10px;font-size:13px}#dpa-ov .foot button{border:0;background:none;color:#1E5FD6;font:600 13px system-ui,sans-serif;cursor:pointer;padding:6px 0}';

var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

var ver='';
function loadVer(){if(!dir)return;try{fetch('version.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&(j.version||j.v))ver=j.version||j.v}).catch(function(){})}catch(e){}}

function hist(){try{return JSON.parse(ls(HIST)||'[]')}catch(e){return []}}
function addHist(t){var h=hist();var d=new Date();h.unshift({c:CODE,t:t.trim().slice(0,300),d:('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)});ls(HIST,JSON.stringify(h.slice(0,20)))}

function open(){
  if(document.getElementById('dpa-ov'))return;
  var o=document.createElement('div');o.id='dpa-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  var mine=hist().filter(function(x){return x.c===CODE}).slice(0,5);
  o.innerHTML='<div class="s"><div class="hd"><div><h3>Quản trị · '+esc(CODE)+'</h3></div><span class="tag">Quyền quản trị</span><button class="x" type="button" data-x aria-label="Đóng">×</button></div>'+
   '<p class="sub">'+esc(NAME)+(ver?' · bản '+esc(ver):'')+'</p>'+
   '<label for="dpa-t">Anh muốn nâng cấp gì cho app này?</label>'+
   '<textarea id="dpa-t" placeholder="Ví dụ: thêm nút in bảng tổng hợp; sửa lỗi xuất Excel bị lệch cột…"></textarea>'+
   '<div class="chips"><button type="button" data-c="Sửa lỗi: ">Sửa lỗi</button><button type="button" data-c="Thêm tính năng: ">Thêm tính năng</button><button type="button" data-c="Làm đẹp giao diện: ">Giao diện</button><button type="button" data-c="Cập nhật số liệu, văn bản pháp lý: ">Số liệu, văn bản</button><button type="button" data-c="Đổi giá, gói bán: ">Giá bán</button></div>'+
   '<div class="msg" id="dpa-m"></div>'+
   '<button class="b p" type="button" data-go="code">Gửi Tèo làm ngay (Claude Code)</button>'+
   '<div class="row"><button class="b" type="button" data-go="chat">Mở chat Claude</button><button class="b" type="button" data-go="copy">Chép yêu cầu</button></div>'+
   (mine.length?'<h4>Yêu cầu đã gửi cho app này</h4><ul>'+mine.map(function(x){return '<li><b>'+esc(x.d)+'</b> · '+esc(x.t)+'</li>'}).join('')+'</ul>':'')+
   '<h4>Trang quản trị</h4>'+
   '<div class="row"><a class="b a" href="'+XD00+'" target="_blank" rel="noopener">Cấp mã cho khách</a><a class="b" href="'+KH12+'" target="_blank" rel="noopener">Việc cần làm KH-12</a></div>'+
   '<a class="b" href="'+HOME+'" target="_blank" rel="noopener">Kho ứng dụng Nguyên Đạo Apps</a>'+
   '<div class="foot"><span style="color:#5E6B7E">Chỉ trình duyệt đã mở link quản trị mới thấy nút này.</span><button type="button" data-hide>Ẩn nút ở app này</button></div></div>';
  document.body.appendChild(o);
  var t=o.querySelector('#dpa-t'),msg=o.querySelector('#dpa-m');
  function need(){var v=t.value.trim();if(v.length<4){msg.style.color='#B91C1C';msg.textContent='Anh ghi vài chữ yêu cầu trước nhé.';t.focus();return ''}return v}
  o.addEventListener('click',function(e){
    var el=e.target.closest('button,a');if(e.target===o||(el&&el.hasAttribute('data-x'))){o.remove();return}
    if(!el)return;
    if(el.hasAttribute('data-c')){t.value=el.getAttribute('data-c')+t.value.replace(/^(Sửa lỗi|Thêm tính năng|Làm đẹp giao diện|Cập nhật số liệu, văn bản pháp lý|Đổi giá, gói bán): /,'');t.focus();return}
    if(el.hasAttribute('data-hide')){ls(HIDE+'_'+CODE,'1');o.remove();var p=document.getElementById('dpa-pill');if(p)p.remove();return}
    var go=el.getAttribute('data-go');if(!go)return;
    var v=need();if(!v)return;var q=prompt(v,ver);addHist(v);
    if(go==='copy'){(navigator.clipboard?navigator.clipboard.writeText(q):Promise.reject()).then(function(){msg.style.color='#0F8A5F';msg.textContent='Đã chép. Anh dán vào chat với Tèo.'}).catch(function(){t.value=q;t.select();msg.style.color='#0F8A5F';msg.textContent='Anh bấm giữ ô trên, chọn Sao chép.'});return}
    var u=go==='code'?'https://claude.ai/code/new?q='+encodeURIComponent(q)+'&repo='+encodeURIComponent(REPO):'https://claude.ai/new?q='+encodeURIComponent(q);
    window.open(u,'_blank','noopener');msg.style.color='#0F8A5F';msg.textContent='Đã mở Claude với yêu cầu điền sẵn. Anh xem lại rồi bấm gửi.';
  });
  document.addEventListener('keydown',function k(e){if(e.key==='Escape'){o.remove();document.removeEventListener('keydown',k)}});
  setTimeout(function(){t.focus()},60);
}

function pill(){
  if(document.getElementById('dpa-pill'))return;
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  var b=document.createElement('button');b.id='dpa-pill';b.type='button';b.setAttribute('aria-label','Quản trị: gửi yêu cầu nâng cấp app này');
  b.innerHTML=ICON+'Quản trị';b.onclick=open;document.body.appendChild(b);loadVer();
}

function start(){
  var h=location.hash.match(/kh=([A-Za-z0-9_.-]+)/);
  var saved=ls('dp_lic_all');
  var show=/[#&]admin\b/.test(location.hash);
  if(show)ls(HIDE+'_'+CODE,null);
  /* Trang không có module bản quyền (trang chủ, app miễn phí): tự lưu mã quản trị khi mở link quản trị */
  var p=h?verify(h[1]).then(function(r){if(r){ls('dp_lic_all',r.code);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}return r||(saved?verify(saved):null)}):(saved?verify(saved):Promise.resolve(null));
  p.then(function(r){if(!r)return;
    /* Trang đã đóng với khách (ví dụ địa chỉ XD-12 cũ): quản trị thì tự chuyển sang địa chỉ đang chạy */
    var go=document.querySelector('meta[name="dp-admin-go"]');if(go&&go.content){location.replace(go.content);return}
    if(ls(HIDE+'_'+CODE)==='1')return;
    if(document.body)pill();else document.addEventListener('DOMContentLoaded',pill)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
