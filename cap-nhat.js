/* Nguyên Đạo Apps · mô-đun Cập nhật dùng chung (đặt ở gốc web, mọi app gọi cùng một tệp).
   Gắn: <script src="../cap-nhat.js" data-ver="1.1.0" defer></script> ; chỗ hiện nút: <span data-cap-nhat="btn"></span> (giá trị là lớp CSS nút của app, bỏ trống thì dùng kiểu mặc định)
   Đọc version.json của app {version,date,note,raSoat:"yyyy-mm-dd",vb:["TT 38/2026/TT-BXD",...]} và ../van-ban.json (mục "tt").
   Chỉ báo, không tự đổi số liệu tính toán trong app. */
(function(){
'use strict';
if(window.__dpCapNhat)return;window.__dpCapNhat=1;
var me=document.currentScript,VER=(me&&me.getAttribute('data-ver'))||'',HAN=3,V=null,B=null,off=false,nut=null,lan=0;
function el(t,a,k){var n=document.createElement(t);for(var i in a||{}){if(i==='text')n.textContent=a[i];else if(i==='onclick')n.onclick=a[i];else n.setAttribute(i,a[i])}(k||[]).forEach(function(x){if(x)n.appendChild(x)});return n}
function hom(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function vn(d){return /^\d{4}-\d\d-\d\d$/.test(d||'')?d.split('-').reverse().join('/'):String(d||'')}
function link(u){return /^https:\/\//.test(u||'')?u:''}
function moiHon(a,b){a=String(a).split('.');b=String(b).split('.');for(var i=0;i<4;i++){var x=(+a[i]||0)-(+b[i]||0);if(x)return x>0}return false}
function get(u){return fetch(u+'?t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function coMoi(){return !!(V&&VER&&V.version&&moiHon(V.version,VER))}
/* Soát từng văn bản app dùng: hết hiệu lực, có bản sửa đổi mà app chưa cập nhật */
function soat(){
  var r=[],tt=(B&&B.tt)||{},vb=(V&&Array.isArray(V.vb))?V.vb:[],nay=hom();
  vb.forEach(function(so){var x=tt[so];if(!x){r.push({so:so,m:1,t:'Chưa có trong danh mục theo dõi, cần đối chiếu.'});return}
    if(x.het&&x.het<=nay){r.push({so:so,m:2,t:'Hết hiệu lực từ '+vn(x.het)+(x.thay?', thay bằng '+x.thay:'')+'.',u:x.u});return}
    var s=(x.sua||[]).filter(function(q){return vb.indexOf(q)<0})[0],y=s&&tt[s];
    if(s){var h=y&&y.hl;r.push({so:so,m:h&&h<=nay?2:1,t:'Được sửa đổi bởi '+s+(h?', hiệu lực '+vn(h):'')+'. App chưa cập nhật phần sửa đổi.',u:y&&y.u});return}
    r.push({so:so,m:0,t:x.hl&&x.hl>nay?'Có hiệu lực từ '+vn(x.hl)+', app đã cập nhật.':'Còn hiệu lực.',u:x.u})});
  return r}
function quaHan(){if(!V||!V.raSoat)return false;var d=new Date(V.raSoat+'T00:00:00');d.setMonth(d.getMonth()+HAN);return Date.now()>d.getTime()}
function capNhat(b){
  b.disabled=true;b.textContent='Đang cập nhật…';
  var p=[];
  if(navigator.serviceWorker)p.push(navigator.serviceWorker.getRegistration().then(function(r){return r&&r.update()}));
  Promise.race([Promise.all(p).catch(function(){}),new Promise(function(k){setTimeout(k,4000)})]).then(function(){location.reload()})}
var CSS='#dpcn-o{position:fixed;inset:0;z-index:99990;background:rgba(10,28,52,.55);display:flex;align-items:flex-end;justify-content:center;font:15px/1.5 system-ui,sans-serif;color:#0f1b2d}#dpcn-o *{box-sizing:border-box}'+
'#dpcn-o .s{background:#fff;width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px 22px}@media(min-width:600px){#dpcn-o{align-items:center;padding:16px}#dpcn-o .s{border-radius:18px}}'+
'#dpcn-o h3{margin:0 0 4px;font-size:19px;color:#0A1C34}#dpcn-o h3:focus{outline:0}#dpcn-o li a{color:#1B4B85;display:inline-block;padding:6px 0}#dpcn-o h4{margin:16px 0 6px;font-size:15px;color:#0A1C34}#dpcn-o p{margin:0 0 8px}#dpcn-o .m{color:#4a5a70;font-size:14px}'+
'#dpcn-o ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}#dpcn-o li{border:1px solid #d6dde8;border-left:5px solid #0F8A5F;border-radius:10px;padding:8px 10px;overflow-wrap:anywhere}#dpcn-o li.v1{border-left-color:#D97706;background:#FFF9EC}#dpcn-o li.v2{border-left-color:#B91C1C;background:#FEF2F2}'+
'#dpcn-o .w{background:#FFF9EC;border:1px solid #F5B700;border-radius:10px;padding:10px;margin:8px 0}#dpcn-o button,#dpcn-o a.b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #c5cfdd;background:#fff;color:#0A1C34;font:600 15px system-ui,sans-serif;cursor:pointer;text-decoration:none}#dpcn-o button.p{background:#0A1C34;color:#fff;border-color:#0A1C34}#dpcn-o .r{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}'+
'.dpcn-n{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid currentColor;background:transparent;color:inherit;font:600 14px system-ui,sans-serif;cursor:pointer}.dpcn-n b{color:#B45309}'+
'#dpcn-t{position:fixed;left:12px;right:12px;bottom:12px;max-width:460px;margin:auto;z-index:99980;background:#0A1C34;color:#fff;border-radius:14px;padding:12px 14px;display:flex;gap:10px;align-items:center;font:15px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}#dpcn-t span{flex:1}#dpcn-t button{min-height:44px;border:0;border-radius:10px;padding:0 14px;background:#F5B700;color:#0A1C34;font:700 14px system-ui,sans-serif;cursor:pointer}#dpcn-t button.x{background:transparent;color:#fff;padding:0 8px}@media print{#dpcn-t,#dpcn-o,[data-cap-nhat]{display:none!important}}';
function mo(){
  if(document.getElementById('dpcn-o'))return;
  var truoc=document.activeElement,o=el('div',{id:'dpcn-o',role:'dialog','aria-modal':'true','aria-label':'Cập nhật ứng dụng'}),s=el('div',{'class':'s'});
  function dong(){o.remove();document.removeEventListener('keydown',ph);if(truoc&&truoc.focus)truoc.focus()}
  function ph(e){if(e.key==='Escape')dong();if(e.key==='Tab'){var f=s.querySelectorAll('button,a[href]'),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}
  var h=el('h3',{tabindex:'-1',text:'Cập nhật ứng dụng'});s.appendChild(h);
  s.appendChild(el('p',{'class':'m',text:'Bản đang dùng: '+(VER||(V&&V.version)||'chưa rõ')+(V&&!coMoi()&&V.date?' · '+V.date:'')}));
  if(coMoi())s.appendChild(el('div',{'class':'w'},[el('b',{text:'Có bản mới '+V.version}),el('p',{text:V.note||''}),el('button',{'class':'p',type:'button',text:'Cập nhật ngay',onclick:function(){capNhat(this)}})]));
  else if(off)s.appendChild(el('div',{'class':'w',text:'Chưa kiểm tra được bản mới. Kiểm tra mạng rồi bấm Kiểm tra lại.'}));
  else if(V)s.appendChild(el('p',{text:'Đây là bản mới nhất. '+(V.note||'')}));
  if(V&&Array.isArray(V.vb)&&V.vb.length){
    s.appendChild(el('h4',{text:'Văn bản app đang áp dụng'}));
    s.appendChild(el('p',{'class':'m',text:'Đối chiếu ngày '+vn(V.raSoat)+'.'}));
    if(quaHan())s.appendChild(el('div',{'class':'w',text:'Đã quá '+HAN+' tháng chưa đối chiếu lại. Tra lại hiệu lực trước khi dùng cho hồ sơ thật.'}));
    if(B)s.appendChild(el('ul',{},soat().map(function(x){var u=link(x.u);return el('li',{'class':'v'+x.m},[el('b',{text:(x.m===2?'⛔ ':x.m===1?'⚠️ ':'✓ ')+x.so}),el('div',{text:x.t}),u?el('a',{href:u,target:'_blank',rel:'noopener noreferrer',text:'Xem văn bản'}):null])})));
    else s.appendChild(el('p',{text:V.vb.join('; ')+'. Chưa tải được tình trạng hiệu lực.'}));
  }
  var x=el('button',{type:'button',text:'Đóng',onclick:dong});
  s.appendChild(el('div',{'class':'r'},[el('button',{type:'button',text:'Kiểm tra lại',onclick:function(){this.disabled=true;tai(true).then(function(){dong();mo()})}}),x]));
  o.appendChild(s);o.onclick=function(e){if(e.target===o)dong()};document.addEventListener('keydown',ph);document.body.appendChild(o);h.focus()}
function ve(){
  var cho=document.querySelectorAll('[data-cap-nhat]'),xau=B?soat().filter(function(x){return x.m}).length:0,t=coMoi()?'Có bản mới '+V.version:(xau||quaHan())?'Văn bản cần xem lại':'Cập nhật';
  Array.prototype.forEach.call(cho,function(c){if(!c.firstChild)c.appendChild(el('button',{'class':c.getAttribute('data-cap-nhat')||'dpcn-n',type:'button',onclick:mo}));c.firstChild.textContent=(coMoi()?'🔔 ':xau||quaHan()?'⚠️ ':'🔄 ')+t});
  if(coMoi()&&!document.getElementById('dpcn-t')){var bo='';try{bo=sessionStorage.getItem('dpcn_bo')||''}catch(e){}
    if(bo!==V.version){var d=el('div',{id:'dpcn-t',role:'status'},[el('span',{text:'Có bản mới '+V.version+'.'}),el('button',{type:'button',text:'Cập nhật',onclick:function(){capNhat(this)}}),el('button',{'class':'x',type:'button','aria-label':'Để sau',text:'✕',onclick:function(){try{sessionStorage.setItem('dpcn_bo',V.version)}catch(e){}d.remove()}})]);document.body.appendChild(d)}}}
function tai(ep){if(!ep&&Date.now()-lan<6e5)return Promise.resolve();lan=Date.now();
  return Promise.all([get('version.json').then(function(j){V=j;off=false}).catch(function(){off=true}),get('../van-ban.json').then(function(j){B=j}).catch(function(){})]).then(ve)}
function chay(){document.head.appendChild(el('style',{text:CSS}));ve();tai(true);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)tai()});
  /* app dựng lại giao diện thì gắn lại nút */
  if(window.MutationObserver){var h=0;new MutationObserver(function(){if(h)return;h=setTimeout(function(){h=0;var c=document.querySelectorAll('[data-cap-nhat]');for(var i=0;i<c.length;i++)if(!c[i].firstChild){ve();break}},150)}).observe(document.body,{childList:true,subtree:true})}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',chay);else chay();
})();
