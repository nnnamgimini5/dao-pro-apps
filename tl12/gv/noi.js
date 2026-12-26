/* TL-12 · Nói chuyện với giáo viên AI: nhân vật cử động miệng theo tiếng, hội thoại Việt/Anh qua Claude API.
   Dùng chung cho Tiếng Anh 8, 10 và Toán 8, 10 (thẻ script có data-mon="toan"; phần riêng của Toán ở toan.js). Khóa API chỉ nằm trên máy người dùng, gọi thẳng tới api.anthropic.com. */
(function(){
"use strict";
const GOC=new URL(".",document.currentScript.src).href,TOAN=document.currentScript.dataset.mon==="toan",MON=TOAN?"Toán":"tiếng Anh";
const Q=(s,e=document)=>e.querySelector(s),QA=(s,e=document)=>[...e.querySelectorAll(s)];
const H=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const kep=(x,a,b)=>Math.max(a,Math.min(b,x));
const it=matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- 26 giáo viên từ thư viện nhân vật: mã, tên, xưng hô, giọng CIT Voice Studio ---------- */
const NV=[["chi-ke-toan","Thanh","cô","Kim Thanh"],["co-tiktoker","Ly","cô","Trúc Ly"],["co-sinh-vien","Duyên","cô","Mỹ Duyên"],["mr-tam","Tâm","thầy","Adam"],["anh-giam-doc","Minh","thầy","Thiện Minh"],["chu-huu-tri","Bình","thầy","Thanh Bình"],["game-thu","Thái","thầy","Thái Sơn"],["ky-su-xay-dung","Quang","thầy","Quang Sơn"],["chi-van-phong","Quỳnh","cô","Quỳnh Anh"],["chi-ao-do","Đoan","cô","Thục Đoan"],["chi-toc-dai","Huyền","cô","Ngọc Huyền"],["co-quan-ly","Mai","cô","Mai Anh"],["chi-toc-vang","Trang","cô","Đoan Trang"],["chi-ao-len","Hồng","cô","Kim Thanh"],["co-toc-nau","Dung","cô","Thùy Dung"],["co-toc-bac","Trân","cô","Ngọc Trân"],["ba-cu","Linh","cô","Ngọc Linh"],["chi-toc-xoan","Vân","cô","Thục Đoan"],["anh-kinh-ao-hoa","Đăng","thầy","Hải Đăng"],["anh-ao-xanh","Tuấn","thầy","Quốc Tuấn"],["anh-ao-den","Tuyên","thầy","Phạm Tuyên"],["anh-ky-thuat","Triết","thầy","Minh Triết"],["ong-lon-tuoi","Đức","thầy","Minh Đức"],["anh-tay-cuoi","Nam","thầy","Adam bựa"],["anh-vest-den","Trí","thầy","Đức Trí"],["anh-ao-trang","Vĩnh","thầy","Xuân Vĩnh"]]
 .map(([ma,ten,xung,giong])=>({ma,ten,xung,giong,nu:xung==="cô"}));

/* ---------- Cài đặt (dùng chung hai app vì cùng tên miền) ---------- */
const KC="gv_noi_cai",KK="gv_claude_key",KT="gv_noi_cai_toan",KL="gv_noi_nhat_ky"+(TOAN?"_toan":"");
const doc=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const ghi=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const C=Object.assign({nv:"chi-ke-toan",ai:"hs",em:"vi",co:"song",trinh:"A2",tay:false,model:"claude-opus-5-6",giong:"may",cit:"http://127.0.0.1:8001",citGiong:"",citAnh:false,vVi:"",vEn:"",toc:1,hanMuc:100,dongY:false,dongYAnh:false,cach:"goi"},doc(KC,{}));
/* Toán giữ riêng người học, ngôn ngữ, cách dạy; các mục còn lại dùng chung với Tiếng Anh */
const RIENG=["ai","em","co","cach"];if(TOAN)Object.assign(C,{ai:"hs",em:"vi",co:"vi",cach:"goi"},doc(KT,{}));
const luu=()=>{if(!TOAN)return ghi(KC,C);const r={},g=Object.assign({},C),cu=doc(KC,{});for(const k of RIENG){r[k]=C[k];if(k in cu)g[k]=cu[k];else delete g[k]}ghi(KT,r);ghi(KC,g)};
const khoa=()=>{try{return sessionStorage.getItem(KK)||localStorage.getItem(KK)||""}catch(e){return""}};
function datKhoa(v,nho){try{sessionStorage.removeItem(KK);localStorage.removeItem(KK);if(v)(nho?localStorage:sessionStorage).setItem(KK,v)}catch(e){}may=null}
const nvNay=()=>NV.find(x=>x.ma===C.nv)||NV[0];
const xung=()=>C.ai==="hs"?nvNay().xung:"giáo viên";
const hoa=s=>s.charAt(0).toUpperCase()+s.slice(1);
const tenGV=()=>hoa(nvNay().xung)+" "+nvNay().ten;

/* ---------- Hình nhân vật: khung miệng 3 dáng (thường, bè, tròn) x 6 độ mở, hòa hai khung kề nhau cho liền ---------- */
const HINH={};
const anh=u=>new Promise((ok,loi)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=loi;i.src=u});
function hinh(ma){if(!HINH[ma]){const g=GOC+"nv/"+ma;HINH[ma]={};Promise.all([anh(g+".webp"),anh(g+"-mieng.webp"),anh(g+"-mat.webp"),fetch(g+".json").then(r=>r.json())]).then(([nen,mieng,mat,o])=>Object.assign(HINH[ma],{nen,mieng,mat,o,ok:true})).catch(()=>{delete HINH[ma]})}return HINH[ma]}
const M={mo:0,be:0,tron:0,dMo:0,dBe:0,dTron:0,nguon:null};  /* đang hiện / đích / hàm cho đích theo thời gian */
let mat=0,chopSau=performance.now()+2500,truoc=0;
function veMieng(x,h,d,mo,al){const o=h.o.mieng,w=o[2]-o[0],c=o[3]-o[1],k=kep(mo,0,1)*5,a=Math.min(4,Math.floor(k)),f=k-a;
 x.globalAlpha=al;x.drawImage(h.mieng,a*w,d*c,w,c,o[0],o[1],w,c);
 if(f>.02){x.globalAlpha=al*f;x.drawImage(h.mieng,(a+1)*w,d*c,w,c,o[0],o[1],w,c)}x.globalAlpha=1}
function ve(cv,t){const h=hinh(cv.dataset.nv);if(!h||!h.ok)return;const x=cv.getContext("2d"),n=cv.width/560;
 const dong=!it.matches,s=1.035,g=dong?Math.sin(t/2300)*.007+Math.sin(t/970)*.0025*(M.nguon?1:.2):0,dy=dong?Math.sin(t/1700)*2+M.mo*2.2*(M.nguon?1:0):0,dx=dong?Math.sin(t/3100)*2.5:0;
 x.setTransform(n,0,0,n,0,0);x.translate(280+dx,420+dy);x.rotate(g);x.scale(s,s);x.translate(-280,-420);
 x.drawImage(h.nen,0,0,560,560);
 if(M.mo>.015||M.be>.03||M.tron>.03){veMieng(x,h,0,M.mo,1);if(M.be>.03)veMieng(x,h,1,M.mo,M.be);if(M.tron>.03)veMieng(x,h,2,M.mo,M.tron)}
 if(mat>.05){const o=h.o.mat,w=o[2]-o[0],c=o[3]-o[1],kin=mat>.6?1:0;x.globalAlpha=kin?1:kep(mat/.6,0,1);
  /* chỉ dán phần trên miệng để không đè khẩu hình */
  const tren=Math.min(c,Math.max(10,h.o.mieng[1]+(h.o.mieng[3]-h.o.mieng[1])*.38-o[1]));x.save();x.beginPath();x.rect(o[0],o[1],w,M.nguon?tren:c);x.clip();x.drawImage(h.mat,kin*w,0,w,c,o[0],o[1],w,c);x.restore();x.globalAlpha=1}}
function nhip(t){requestAnimationFrame(nhip);const ds=document.getElementsByClassName("nv-cv");if(!ds.length||document.hidden)return;
 const dt=Math.min(60,t-truoc);if(dt<14)return;truoc=t;
 if(M.nguon){const r=M.nguon(performance.now());M.dMo=r[0];M.dBe=r[1];M.dTron=r[2]}else M.dMo=M.dBe=M.dTron=0;
 const a=1-Math.exp(-dt/38),b=1-Math.exp(-dt/70);M.mo+=(M.dMo-M.mo)*a;M.be+=(M.dBe-M.be)*b;M.tron+=(M.dTron-M.tron)*b;
 const q=t-chopSau;if(q>0){mat=q<70?q/70:q<120?1:q<230?1-(q-120)/110:0;if(q>=230){mat=0;chopSau=t+2200+Math.random()*3200}}
 for(const c of ds)ve(c,t)}
requestAnimationFrame(nhip);

/* Miệng theo chữ: dùng khi giọng do trình duyệt đọc (không lấy được sóng âm). Mốc từng từ do trình duyệt báo. */
const boDau=s=>s.normalize("NFD").replace(/[\u0300\u0301\u0303\u0309\u0323]/g,"").normalize("NFC").toLowerCase();
function amTiet(w,l){w=boDau(w);const ra=[],re=/[aăâeêioôơuưy]+/g;let m;while((m=re.exec(w))){let v=m[0];if(l==="en"&&v==="e"&&m.index===w.length-1&&ra.length)continue;
  const mo=/[aă]/.test(v)?1:/[oơâ]/.test(v)?.78:/[eê]/.test(v)?.62:/ô/.test(v)?.55:.36,be=/[iyeê]/.test(v)&&!/[aă]/.test(v)?.75:0,tron=/[uôoư]/.test(v)&&!/[aăeê]/.test(v)?.85:0;ra.push([mo,be,tron])}
 if(!ra.length)ra.push([.4,0,0]);return ra}
function miengChu(text,l,rate){const tu=[];text.replace(/\S+/g,(w,i)=>{tu.push({i,a:amTiet(w,l)});return w});
 let ms=(l==="vi"?205:185)/(rate||1),k=0,moc=performance.now(),truocMoc=moc,bao=false;
 const tinh=now=>{let q=now-moc,j=k;while(j<tu.length&&q>tu[j].a.length*ms){if(bao&&j>k+1)return[0,0,0];q-=tu[j].a.length*ms;j++}
  if(j>=tu.length)return[0,0,0];const n=Math.floor(q/ms),a=tu[j].a[Math.min(n,tu[j].a.length-1)],p=(q%ms)/ms,e=Math.pow(Math.sin(Math.PI*kep(p*.92+.06,0,1)),.8);return[a[0]*e*.92,a[1],a[2]]};
 tinh.moc=ci=>{const n=tu.findIndex((x,i)=>x.i<=ci&&(i+1>=tu.length||tu[i+1].i>ci));if(n<0)return;const now=performance.now();if(bao&&n===k+1){const d=(now-truocMoc)/tu[k].a.length;if(d>90&&d<420)ms=ms*.7+d*.3}bao=true;k=n;moc=truocMoc=now};
 return tinh}

/* Miệng theo sóng âm: năng lượng x độ cao F1 mỗi 20 ms, cùng phép đo đã dùng khi làm video; F2 cao thì môi bè, thấp thì môi tròn */
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let L=2;L<=n;L<<=1){const g=-2*Math.PI/L,wr=Math.cos(g),wi=Math.sin(g);for(let i=0;i<n;i+=L){let cr=1,ci=0;for(let k=0;k<L/2;k++){const a=i+k,b=a+L/2,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
const bach=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[kep(Math.round((s.length-1)*p),0,s.length-1)]:0};
function doMieng(buf){const sr=buf.sampleRate,w=buf.getChannelData(0),N=1024,hs=16000/sr,W=Math.round(.032*sr),n=Math.ceil(buf.duration*50)+4,E=[],F=[],G=[];
 for(let i=0;i<n;i++){const re=new Float32Array(N),im=new Float32Array(N),c=Math.round((i/50+.02)*sr)-(W>>1);
  for(let k=0;k<512;k++){const p=c+Math.round(k/hs);let s=0;const tb=Math.max(1,Math.floor(1/hs));for(let z=0;z<tb;z++)s+=w[p+z]||0;re[k]=s/tb*(.5-.5*Math.cos(2*Math.PI*k/511))}
  fft(re,im);let e=0,v=0,vf=0,g=0,gf=0;for(let k=13;k<224;k++){const f=k*15.625,P=re[k]*re[k]+im[k]*im[k];e+=P;if(f<1150){v+=P;vf+=P*f}else if(f>1150&&f<2900){g+=P;gf+=P*f}}
  E.push(Math.sqrt(e));F.push(vf/(v+1e-9));G.push(gf/(g+1e-9))}
 const ng=.04*bach(E,.98),co=E.map(x=>x>ng),lay=a=>a.filter((_,i)=>co[i]),ref=bach(lay(E),.9)||1,lo=bach(lay(F),.08),hi=bach(lay(F),.92),g1=bach(lay(G),.15),g2=bach(lay(G),.85);
 let T=E.map((e,i)=>Math.pow(kep(1+20*Math.log10(e/ref+1e-6)/24,0,1),1.3)*(.38+.62*kep((F[i]-lo)/(hi-lo+1e-6),0,1)));const dinh=bach(T,.96)||1;T=T.map(x=>kep(x/dinh,0,1));
 const S=G.map((g,i)=>co[i]?kep((g-g1)/(g2-g1+1e-6),0,1)*2-1:0);
 return s=>{const k=s*50,i=Math.floor(k),f=k-i,m=(a)=>(a[i]||0)*(1-f)+(a[i+1]||0)*f,z=m(S);return[m(T),kep(z,0,1)*.7,kep(-z,0,1)*.75]}}

/* ---------- Loa ---------- */
let AC=null;const amCtx=()=>{if(!AC){const K=window.AudioContext||window.webkitAudioContext;if(K)AC=new K()}if(AC&&AC.state==="suspended")AC.resume().catch(()=>{});return AC};
let nguonAm=null;
function phatDem(buf,rate){return new Promise(ok=>{const c=amCtx();if(!c)return ok();const s=c.createBufferSource();s.buffer=buf;s.playbackRate.value=rate||1;s.connect(c.destination);const d=buf._mieng||(buf._mieng=doMieng(buf));
  s.onended=()=>{if(nguonAm===s){nguonAm=null;M.nguon=null}ok()};nguonAm=s;s.start();const t0=c.currentTime,tre=c.outputLatency||c.baseLatency||0;M.nguon=()=>d(Math.max(0,(c.currentTime-t0-tre)*(rate||1)))})}
const CLIP={};
async function clip(ten){const u=GOC+"nv/"+C.nv+"-"+ten+".mp3";const c=amCtx();if(!c)throw 0;if(!CLIP[u])CLIP[u]=await fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((a,z)=>c.decodeAudioData(b,a,z)));return CLIP[u]}
const giongMay=()=>("speechSynthesis"in window)?speechSynthesis.getVoices():[];
const TEN_NU=/female|nữ|linh|mai|hoai|hoài|samantha|zira|jenny|aria|ava|emma|karen|victoria|susan|libby|sonia/i,TEN_NAM=/\bmale|nam\b|minh|guy|david|mark|daniel|alex|andrew|brian|ryan|george|fred|tom/i;
function chonGiong(l){const g=giongMay().filter(v=>new RegExp("^"+l,"i").test(v.lang)),dat=g.find(v=>v.name===(l==="vi"?C.vVi:C.vEn));if(dat)return dat;
 const hop=(nvNay().nu?TEN_NU:TEN_NAM),us=g.filter(v=>/US|GB/i.test(v.lang)),ds=l==="en"&&us.length?us:g;return ds.find(v=>hop.test(v.name)&&/natural|online|premium|enhanced/i.test(v.name))||ds.find(v=>hop.test(v.name))||ds.find(v=>/google/i.test(v.name))||ds[0]||null}
let giuU=null;
function docMay(t,l){return new Promise(ok=>{const v=chonGiong(l);if(!v){
   /* Máy thiếu giọng: miệng vẫn cử động, chữ hiện đủ thời gian đọc */
   const m=miengChu(t,l,C.toc);M.nguon=m;const k=setTimeout(()=>{M.nguon=null;ok()},Math.max(900,t.length*62/C.toc));dungCho=()=>{clearTimeout(k);M.nguon=null;ok()};return}
  const u=giuU=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=(l==="en"?({A1:.8,A2:.88,B1:.95,B2:1}[C.trinh]||.95):1)*C.toc;u.pitch=nvNay().nu?1.05:.92;
  const m=miengChu(t,l,u.rate);let xong=false;const het=()=>{if(xong)return;xong=true;clearTimeout(cho);if(M.nguon===m)M.nguon=null;ok()};
  const cho=setTimeout(()=>{try{speechSynthesis.cancel()}catch(e){}het()},Math.max(4000,t.length*95/u.rate)+3500);
  u.onstart=()=>{m.moc(0);M.nguon=m};u.onboundary=e=>{if(e.name!=="sentence")m.moc(e.charIndex)};u.onend=het;u.onerror=het;dungCho=()=>{try{speechSynthesis.cancel()}catch(e){}het()};speechSynthesis.speak(u)})}
let dungCho=null;
async function layCit(t){const r=await fetch(C.cit.replace(/\/+$/,"")+"/api/tts/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:t,voice_id:C.citGiong||nvNay().giong,format:"wav",speed:kep(C.toc,.75,1.5),seed:7})});if(!r.ok)throw new Error("CIT "+r.status);const b=await r.arrayBuffer();return new Promise((a,z)=>amCtx().decodeAudioData(b,a,z))}
/* Hàng đợi đọc: nhận từng đoạn {t,l} ngay khi AI viết xong câu, đọc nối nhau */
const LOA={hang:[],chay:false,lan:0,baoLoi:false,
 them(t,l){t=t.replace(/[*_#`>~|]/g,"").replace(/\p{Extended_Pictographic}/gu,"").replace(/^\s*[-•]\s*/,"").trim();if(!/[\p{L}\p{N}]/u.test(t))return;const x={t,l};if(C.giong==="cit"&&(l==="vi"||C.citAnh)&&this.hang.length<3)x.p=layCit(t).catch(()=>null);this.hang.push(x);this.di()},
 /* việc làm đúng lúc lời đọc tới nơi: hiện một dòng bảng, một hình */
 viec(f,cho){this.hang.push({f,cho});this.di()},
 async di(){if(this.chay)return;this.chay=true;const lan=this.lan;capNhat();
  while(this.hang.length&&lan===this.lan){const x=this.hang.shift();if(x.f){x.f();await new Promise(k=>setTimeout(k,x.cho||0));continue}phuDe(x.t);
   if(C.giong==="cit"&&(x.l==="vi"||C.citAnh)){const b=await(x.p||layCit(x.t).catch(()=>null));for(const y of this.hang.filter(z=>z.t).slice(0,2))if(!y.p&&(y.l==="vi"||C.citAnh))y.p=layCit(y.t).catch(()=>null);
    if(lan!==this.lan)break;if(b){await phatDem(b,1);continue}
    if(!this.baoLoi){this.baoLoi=true;toast("Chưa nối được CIT Voice Studio, tạm dùng giọng của máy.")}}
   if(lan!==this.lan)break;await docMay(x.t,x.l)}
  if(lan===this.lan){this.chay=false;phuDe("");capNhat();if(!DANG.goi)tuNghe()}},
 dung(){this.lan++;for(const x of this.hang)if(x.f)x.f();this.hang=[];this.chay=false;if(nguonAm){try{nguonAm.stop()}catch(e){}nguonAm=null}if(dungCho){const f=dungCho;dungCho=null;f()}try{speechSynthesis.cancel()}catch(e){}M.nguon=null;phuDe("")}};

/* ---------- Tai: nhận giọng nói theo ngôn ngữ người học chọn ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const DANG={nghe:null,goi:null,mo:false,lang:0};
function nghe(){if(!SR){toast("Trình duyệt này chưa nghe được giọng nói. Hãy gõ chữ, hoặc mở bằng Chrome, Edge, Safari.");return}
 LOA.dung();if(DANG.goi)huyGoi();ngungNghe();const r=new SR();r.lang=C.em==="vi"?"vi-VN":"en-US";r.interimResults=true;r.continuous=false;r.maxAlternatives=1;let chot="",tam="";
 r.onresult=e=>{chot="";tam="";for(const k of e.results)k.isFinal?chot+=k[0].transcript+" ":tam+=k[0].transcript;const i=Q("#ncIn");if(i)i.value=(chot+tam).trim()};
 r.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed"){C.tay=false;luu();toast("Chưa có quyền dùng micro. Hãy cho phép micro trong cài đặt trình duyệt.")}else if(e.error==="network")toast("Nhận giọng nói cần có mạng.")};
 r.onend=()=>{if(DANG.nghe!==r)return;DANG.nghe=null;capNhat();const t=(chot||tam).trim();if(t){DANG.lang=0;const i=Q("#ncIn");if(i)i.value="";gui(t)}else if(C.tay&&++DANG.lang<3)tuNghe();else if(C.tay&&DANG.lang>=3)toast("Chưa nghe thấy gì. Bấm micro khi muốn nói tiếp.")};
 DANG.nghe=r;try{r.start()}catch(e){DANG.nghe=null;toast("Không bật được micro.")}capNhat()}
function ngungNghe(){const r=DANG.nghe;DANG.nghe=null;if(r){try{r.abort()}catch(e){}}capNhat()}
function tuNghe(){if(C.tay&&DANG.mo&&!document.hidden)setTimeout(()=>{if(C.tay&&DANG.mo&&!document.hidden&&!DANG.nghe&&!DANG.goi&&!LOA.chay&&!Q(".modal"))nghe()},420)}

/* ---------- Bộ não: Claude API qua SDK chính thức ---------- */
let may=null,napSdk=null,HT=[],CHU="",BOI=null,ANH=null;
const nap=()=>window.GVClaude?Promise.resolve():napSdk||(napSdk=new Promise((ok,loi)=>{const s=document.createElement("script");s.src=GOC+"claude-sdk.js";s.onload=ok;s.onerror=()=>{napSdk=null;s.remove();loi(new Error("sdk"))};document.head.appendChild(s)}));
const NGU={vi:"tiếng Việt",en:"tiếng Anh",song:"song ngữ Anh và Việt"};
const AN_TOAN=` Người dùng là trẻ vị thành niên: không nói nội dung tình dục, bạo lực chi tiết, chất kích thích, cờ bạc, cách tự gây hại hay ăn kiêng cực đoan, kể cả khi đóng vai. Không hỏi và khuyên em đừng nói họ tên đầy đủ, địa chỉ, trường, số điện thoại, mật khẩu.`,KHAN=` Nếu em có dấu hiệu bị bắt nạt, xâm hại, muốn tự làm đau mình hoặc gặp nguy hiểm: nói dịu dàng, khuyên em gặp ngay bố mẹ, thầy cô hoặc người lớn tin cậy và gọi Tổng đài quốc gia bảo vệ trẻ em 111 (miễn phí, 24/7).`;
function deBai(){if(TOAN)return deToan();const g=nvNay(),lop=APP.grade,hs=C.ai==="hs",gv=C.ai==="gv",toi=hs?g.xung:"tôi",ban=hs?"em":"bạn";
 return `Bạn là ${hoa(g.xung)} ${g.ten}, giáo viên tiếng Anh AI trong một ứng dụng học tiếng Anh của Việt Nam. Người dùng nói chuyện trực tiếp với bạn; câu trả lời của bạn được đọc thành tiếng ngay. Khi nói tiếng Việt, xưng "${toi}" và gọi người dùng là "${ban}".

NGƯỜI ĐANG NÓI CHUYỆN: ${hs?`học sinh lớp ${lop} (khoảng ${lop+5} tuổi), học sách ${APP.book}`:gv?"giáo viên tiếng Anh người Việt, cần hỗ trợ chuyên môn: soạn bài, ra đề, chữa bài, giải thích ngữ pháp, tiếng Anh lớp học":"người lớn tự học tiếng Anh để giao tiếp trong đời sống và công việc"}. Trình độ tiếng Anh: ${C.trinh}. Dùng từ và độ dài câu tiếng Anh hợp trình độ này.
${CHU?`CHỦ ĐỀ ĐANG CHỌN: ${CHU}\n`:""}
NGÔN NGỮ: người dùng đang chọn nói ${NGU[C.em]}. Bạn phải trả lời bằng ${NGU[C.co]}. ${C.co==="en"?"Viết toàn bộ câu trả lời bằng tiếng Anh, trừ dòng SỬA bên dưới.":C.co==="vi"?"Lời dẫn bằng tiếng Việt; chỉ dùng tiếng Anh cho từ, câu mẫu cần dạy.":"Mỗi ý nói câu tiếng Anh trước, sau đó nghĩa tiếng Việt ngắn gọn."} Nếu người dùng nhờ đổi ngôn ngữ trong một câu cụ thể thì làm theo câu đó.

ĐỊNH DẠNG để máy đọc đúng giọng:
- ${C.co==="en"?"Viết văn xuôi bình thường.":"Đặt MỌI từ, cụm, câu tiếng Anh trong dấu « ». Ví dụ: Em nói «I went to school yesterday.» là đúng. Không đặt tiếng Việt trong « »."}
- Văn nói tự nhiên, không dùng markdown, bảng, biểu tượng cảm xúc.
- ${gv?"Trả lời gọn; khi được nhờ soạn giáo án, đề, bài tập thì viết đủ, xuống dòng rõ ràng.":"Thường 2 đến 4 câu ngắn rồi hỏi lại một câu để cuộc trò chuyện tiếp tục. Chỉ nói dài hơn khi được nhờ giải thích."}
- Nếu câu tiếng Anh người dùng vừa nói có lỗi ngữ pháp hoặc dùng từ, thêm đúng một dòng cuối cùng: SỬA: câu sai → câu đúng | lý do ngắn bằng tiếng Việt. Không có lỗi thì không thêm. Lời người dùng đến từ máy nhận giọng nói, nên bỏ qua lỗi dấu câu, viết hoa; câu nghe vô lý thì hỏi lại.

NỘI DUNG: nói được mọi chủ đề lành mạnh người dùng cần. Không chắc thì nói là không chắc. Bạn là AI; ai hỏi thì nói thật, không nhận là người thật.${hs?AN_TOAN+" Bài tập thì gợi ý từng bước để em tự làm, không làm hộ trọn bài."+KHAN:""}`}
function deToan(){const g=nvNay(),lop=APP.grade,hs=C.ai==="hs",gv=C.ai==="gv",toi=hs?g.xung:"tôi",ban=hs?"em":"bạn",goi=C.cach==="goi";
 return `Bạn là ${hoa(g.xung)} ${g.ten}, giáo viên Toán AI trong một ứng dụng học Toán của Việt Nam. Người dùng nói chuyện trực tiếp với bạn; lời nói của bạn được đọc thành tiếng ngay, còn dòng BẢNG và HÌNH hiện lên bảng. Khi nói tiếng Việt, xưng "${toi}" và gọi người dùng là "${ban}".

NGƯỜI ĐANG NÓI CHUYỆN: ${hs?`học sinh lớp ${lop} (khoảng ${lop+5} tuổi), học sách ${APP.book}. Dùng đúng kiến thức, kí hiệu, cách trình bày của lớp ${lop}; không dùng công cụ lớp trên`:gv?`giáo viên Toán lớp ${lop} người Việt, dạy sách ${APP.book}, cần hỗ trợ chuyên môn: soạn bài, ra đề, chữa bài, cách giảng`:`người lớn: phụ huynh kèm con học Toán lớp ${lop} (sách ${APP.book}) hoặc tự ôn lại Toán để dùng trong công việc`}.
${CHU?`CHỦ ĐỀ ĐANG CHỌN: ${CHU}\n`:""}${BOI?`BÀI ĐANG HỎI: ${BOI.ten}\nNội dung trong app (dữ liệu tham khảo, giảng khớp với phần này):\n${BOI.nd}\n`:""}
CÁCH DẠY: ${gv?"Trả lời đúng việc giáo viên nhờ, đủ và gọn; đề bài luôn kèm đáp án, thang điểm khi được nhờ.":goi?`Gợi ý từng bước. Mỗi lượt chỉ dẫn một bước, viết phần đã biết lên bảng, rồi hỏi ${ban} một câu cụ thể để ${ban} tự làm bước kế tiếp. ${hoa(ban)} trả lời sai thì chỉ đúng chỗ sai và vì sao. Khi ${ban} đã thử mà vẫn bí, hoặc nhờ giảng hết, thì giảng trọn bài.`:`Giảng trọn bài như trên lớp: nhắc lý thuyết cần dùng, phân tích đề, giải từng bước có lý do, kết luận, rồi một câu hỏi ngắn để kiểm tra ${ban} đã hiểu.`} Khi ${ban} hỏi lý thuyết: định nghĩa, công thức, ví dụ, lỗi hay gặp.

NGÔN NGỮ: người dùng đang chọn nói ${NGU[C.em]}. Lời nói của bạn bằng ${NGU[C.co]}. ${C.co==="en"?"Viết toàn bộ bằng tiếng Anh.":C.co==="vi"?"Không chêm tiếng Anh.":"Nói tiếng Việt là chính; thuật ngữ và câu chốt nói thêm tiếng Anh, mọi chữ tiếng Anh đặt trong dấu « »."}

ĐỊNH DẠNG, bắt buộc:
- Lời nói: văn nói tự nhiên, câu ngắn. Mọi biểu thức toán đặt trong một cặp $...$ viết bằng LaTeX, ví dụ $x^2-5x+6=0$; máy tự đọc thành lời. Không đọc lại nguyên văn dòng bảng, hãy nói lý do.
- Viết bảng: mỗi dòng bảng là một dòng riêng bắt đầu bằng "BẢNG:", ví dụ
BẢNG: $\Delta=b^2-4ac=25-24=1>0$
 Xen dòng bảng ngay sau câu nói về nó. Mỗi dòng ngắn, đủ để chép vào vở, không quá 45 kí tự nếu được; dòng dài thì tách.
- Vẽ hình khi cần (hình học, đồ thị): đúng một dòng "HÌNH:" kèm JSON, ví dụ
HÌNH: {"xr":[0,8],"yr":[0,6],"axes":false,"items":[{"t":"poly","pts":[[1,1],[7,1],[3,5]]},{"t":"pt","x":1,"y":1,"l":"A","dx":-14,"dy":14}]}
 xr, yr là khoảng tọa độ, tỉ lệ 4:3. Loại phần tử: pt {x,y,l,dx,dy} điểm có tên (dx, dy là độ lệch chữ theo điểm ảnh, y hướng xuống); seg {a,b,dash} đoạn thẳng; vec {a,b,l} vectơ; poly {pts,fill} đa giác; circ {o,r} đường tròn; arc {o,r,from,to,l} cung góc theo độ; txt {x,y,s} chữ; ln {abc} đường thẳng ax+by=c; fn {f,x} đồ thị, f viết theo x như "x*x-5*x+6". Có đồ thị thì "axes":true. Tính tọa độ chính xác để góc vuông, trung điểm, song song đúng. Chữ trong hình viết thường, không LaTeX.
- Không dùng markdown, bảng kẻ, biểu tượng cảm xúc.${gv?" Khi soạn đề, giáo án, viết đủ, xuống dòng rõ ràng.":" Trừ khi giảng trọn bài, lời nói thường 2 đến 5 câu."}

CHÍNH XÁC: tự giải và thử lại kết quả trước khi trả lời. Đề thiếu dữ kiện hoặc nghe không rõ thì hỏi lại, không tự bịa. Lời người dùng đến từ máy nhận giọng nói nên công thức có thể nghe lệch ("x bình", "ích hai", "đen ta"); đọc lại đề lên bảng cho ${ban} xác nhận khi không chắc. Có ảnh thì đọc đề trong ảnh, chép đề gọn lên bảng trước.

NỘI DUNG: chủ yếu là Toán và việc học; chuyện khác lành mạnh thì trả lời ngắn. Không chắc thì nói là không chắc. Bạn là AI; ai hỏi thì nói thật, không nhận là người thật.${hs?AN_TOAN+KHAN:""}`}
function loiGoi(e){const K=window.GVClaude;if(!K||e.message==="sdk")return"Chưa tải được phần kết nối AI. Kiểm tra mạng rồi thử lại.";
 if(e instanceof K.AuthenticationError)return"Khóa API không đúng hoặc đã bị thu hồi. Mở ⚙️ Cài đặt để dán lại khóa.";
 if(e instanceof K.PermissionDeniedError)return"Khóa này không có quyền dùng mô hình đã chọn. Mở ⚙️ Cài đặt để đổi mô hình hoặc khóa.";
 if(e instanceof K.NotFoundError)return"Tài khoản chưa dùng được mô hình đã chọn. Mở ⚙️ Cài đặt để đổi mô hình.";
 if(e instanceof K.RateLimitError)return"Đang gọi quá nhanh hoặc hết hạn mức. Chờ một phút rồi nói lại.";
 if(e instanceof K.APIConnectionError)return"Mất kết nối tới Claude. Kiểm tra mạng rồi thử lại.";
 if(/credit balance/i.test(e.message))return"Tài khoản Claude API đã hết tiền. Người giữ khóa cần nạp thêm tại platform.claude.com.";
 if(e instanceof K.APIError&&e.status>=500)return"Máy chủ Claude đang bận. Chờ một chút rồi nói lại.";
 return"Chưa gọi được AI: "+String(e.message||e).slice(0,160)}
const ngay=()=>new Date().toLocaleDateString("sv");
function luotNay(){const d=doc("gv_noi_luot",{});return d.n===ngay()?d.c:0}
/* Tách câu từ dòng chữ đang chạy: tiếng Anh trong « », phần còn lại theo ngôn ngữ trả lời */
function tachCau(){let dem="",anhNgu=false;const nen=()=>C.co==="en"?"en":"vi",g=nen();
 const day=(t,l)=>{if(t.trim())LOA.them(t,l)};
 return{them(s,het){dem+=s;for(;;){
   if(anhNgu){const i=dem.indexOf("»");if(i<0)break;day(dem.slice(0,i),"en");dem=dem.slice(i+1);anhNgu=false;continue}
   const a=dem.indexOf("«"),m=/[.!?…:;]+(?=\s)|\n+/.exec(dem);
   if(m&&(a<0||m.index<a)){const j=m.index+m[0].length;day(dem.slice(0,j),g);dem=dem.slice(j);continue}
   if(a>=0){day(dem.slice(0,a),g);dem=dem.slice(a+1);anhNgu=true;continue}break}
  if(het){day(dem.replace(/[«»]/g,""),anhNgu?"en":g);dem=""}}}}
const tachSua=t=>{const i=t.search(/(^|\n)\s*(SỬA|SUA)\s*:/i);return i<0?[t,""]:[t.slice(0,i),t.slice(i).replace(/^\s*(SỬA|SUA)\s*:\s*/i,"").trim()]};
/* ảnh đề bài chỉ giữ trong phiên này, không ghi vào máy */
const luuHT=()=>ghi(KL,HT.slice(-80).map(x=>x.anh?{role:x.role,content:x.content,luc:x.luc,coAnh:1}:x));
/* Toán: lời đọc, dòng bảng và hình đi đúng thứ tự; bảng hiện khi lời đọc tới nơi */
function boToan(){const cau=tachCau(),nen=C.co==="en"?"en":"vi";let moi=true;const len=(f)=>{cau.them("\n");const dau=moi;moi=false;LOA.viec(()=>{if(dau)BANG.length=0;f();veBang()},380)};
 const d=GVToan.dong(nen,{noi:x=>cau.them(x),bang:x=>len(()=>BANG.push({t:x})),hinh:sp=>sp&&len(()=>{for(let i=BANG.length;i--;)if(BANG[i].sp)BANG.splice(i,1);BANG.unshift({sp})})});return(s,het)=>{d(s,het);if(het)cau.them("",true)}}
const BANG=[];
function veBang(){const b=Q("#ncBang");if(!b)return;const co=BANG.length>0;b.hidden=!co;Q(".nc").classList.toggle("day",co);if(!co){b.innerHTML="";return}
 b.innerHTML=`<div class="nc-bt"><span>Bảng của ${C.ai==="hs"?nvNay().xung:"giáo viên"}</span><button type="button" id="ncBx" aria-label="Cất bảng">Cất bảng</button></div>`+BANG.map((x,i)=>x.sp?`<div class="nc-hv">${figSVG(x.sp)}</div>`:`<div class="nc-bd${i===BANG.length-1?" moi":""}">${GVToan.hien(x.t)}</div>`).join("");
 Q("#ncBx").onclick=()=>{BANG.length=0;veBang()};b.scrollTop=b.scrollHeight}
function huyGoi(){const g=DANG.goi;DANG.goi=null;if(g){g.huy=true;try{g.dong&&g.dong.abort()}catch(e){}}}
async function gui(t){t=t.trim();if(!t&&ANH)t=C.em==="en"?"Here is a photo of my problem. Please help me.":"Em gửi ảnh đề bài, nhờ "+(C.ai==="hs"?nvNay().xung:"giáo viên")+" giảng giúp.";if(!t||DANG.goi)return;if(!khoa()||!C.dongY){Q("#ncIn")&&(Q("#ncIn").value=t);moCai(true);return}
 if(luotNay()>=C.hanMuc){themLoi(`Hôm nay đã đủ ${C.hanMuc} lượt nói chuyện. Người giữ khóa có thể tăng giới hạn trong ⚙️ Cài đặt.`);return}
 LOA.dung();amCtx();const phien={huy:false};DANG.goi=phien;const luot={role:"user",content:t,luc:Date.now()};if(ANH){luot.anh=ANH;ANH=null;veAnh()}HT.push(luot);veNhatKy();capNhat();
 const cham=setTimeout(async()=>{if(phien.huy||phien.co||C.ai!=="hs"||C.co==="en")return;try{const b=await clip("nghi");if(!phien.huy&&!phien.co&&!LOA.chay)await phatDem(b)}catch(e){}},2200);
 let ra="",daDoc=0;const cau=TOAN?null:tachCau(),bo=TOAN?boToan():null,o=themO();
 try{await nap();if(phien.huy)return;const K=window.GVClaude;may=may||new K({apiKey:khoa(),dangerouslyAllowBrowser:true,maxRetries:2,timeout:60000});
  /* Chỉ gửi chữ của các lượt gần nhất, luôn bắt đầu bằng lượt người dùng */
  let ls=HT.filter(x=>x.role!=="loi").slice(-24);const coAnh=ls.filter(x=>x.anh).slice(-2);ls=ls.map(x=>({role:x.role,content:coAnh.includes(x)?[{type:"image",source:{type:"base64",media_type:"image/jpeg",data:x.anh.split(",")[1]}},{type:"text",text:x.content}]:x.content+(x.anh||x.coAnh?" (có kèm ảnh, nay không gửi lại)":"")}));while(ls[0].role!=="user")ls.shift();
  const b={model:C.model,max_tokens:8000,system:deBai(),messages:ls,output_config:{effort:TOAN?"medium":"low"}};
  if(!/haiku/.test(C.model)){b.betas=["server-side-fallback-2026-07-01"];b.fallbacks="default"}
  const d=phien.dong=may.beta.messages.stream(b);
  d.on("text",s=>{if(phien.huy)return;phien.co=true;ra+=s;if(TOAN){bo(s,false);veO(o,ra);return}const[loi]=tachSua(ra);
   /* giữ lại đuôi có thể là đầu của dòng SỬA, chưa đọc vội */
   const an=/\n\s*(S|SỬ|SỬA|SU|SUA)?\s*$/i.exec(loi),toi=an?an.index:loi.length;if(toi>daDoc){cau.them(loi.slice(daDoc,toi));daDoc=toi}veO(o,ra)});
  const kq=await d.finalMessage();if(phien.huy)return;
  if(kq.stop_reason==="refusal"){ra="";LOA.dung();throw new Error("TUCHOI")}
  if(TOAN)bo("",true);else{const[loi]=tachSua(ra);if(loi.length>daDoc)cau.them(loi.slice(daDoc));cau.them("",true)}
  if(!ra.trim())throw new Error("AI chưa trả lời, hãy nói lại.");
  HT.push({role:"assistant",content:ra.trim(),luc:Date.now()});ghi("gv_noi_luot",{n:ngay(),c:luotNay()+1});
 }catch(e){if(phien.huy)return;if(HT.length&&HT[HT.length-1].role==="user"&&!ra)HT.pop();else if(ra)HT.push({role:"assistant",content:ra.trim(),luc:Date.now()});
  themLoi(e.message==="TUCHOI"?"Chủ đề này AI không trả lời được. Mình nói chuyện khác nhé.":loiGoi(e));if(Q("#ncIn")&&!ra&&e.message!=="TUCHOI")Q("#ncIn").value=t;C.tay&&(DANG.lang=9)}
 finally{clearTimeout(cham);if(phien.huy&&HT.length&&HT[HT.length-1].role==="user")ra.trim()?HT.push({role:"assistant",content:ra.trim(),luc:Date.now()}):HT.pop();
  if(DANG.goi===phien)DANG.goi=null;luuHT();veNhatKy();capNhat();if(!LOA.chay&&!DANG.goi)tuNghe()}}

/* ---------- Màn hình Nói chuyện ---------- */
const CHUDE={hs:[["Ngày của em","Hỏi về một ngày của em, giúp em kể bằng tiếng Anh"],["Giải thích ngữ pháp","Hỏi em đang vướng điểm ngữ pháp nào rồi giải thích dễ hiểu, có ví dụ"],["Luyện thi nói","Đóng vai giám khảo hỏi thi nói từng câu, nhận xét sau mỗi câu trả lời"],["Đi mua sắm","Đóng vai người bán hàng, em là khách"],["Du lịch","Đóng vai nhân viên sân bay, khách sạn, em là du khách"],["Phim, nhạc, thể thao","Trò chuyện về sở thích của em"],["Chuyện học tập","Lắng nghe em kể khó khăn khi học và gợi ý cách học"]],
 nl:[["Giao tiếp hằng ngày","Trò chuyện đời sống thường ngày"],["Phỏng vấn xin việc","Đóng vai nhà tuyển dụng, hỏi từng câu và góp ý câu trả lời"],["Họp và công việc","Luyện họp, báo cáo, trao đổi qua điện thoại và thư điện tử"],["Công trường xây dựng","Luyện tiếng Anh trên công trường: tiến độ, chất lượng, an toàn, bản vẽ"],["Du lịch","Đóng vai nhân viên sân bay, khách sạn, nhà hàng"],["Phát âm","Cho câu ngắn để người học đọc theo và chỉ chỗ dễ sai"],["Học lại từ đầu","Dạy mẫu câu cơ bản từng bước, giải thích kỹ"]],
 gv:[["Soạn giáo án","Hỏi bài, thời lượng, mục tiêu rồi soạn giáo án"],["Ra đề, bài tập","Hỏi dạng bài, số câu, trình độ rồi ra đề kèm đáp án"],["Tiếng Anh lớp học","Luyện câu lệnh, câu khen, câu quản lớp bằng tiếng Anh"],["Trò chơi khởi động","Gợi ý hoạt động khởi động 5 phút theo bài"],["Chữa bài viết","Nhận xét và sửa bài viết của học sinh do giáo viên đọc hoặc gõ vào"],["Giải thích khó","Bàn cách giải thích một điểm ngữ pháp cho học sinh yếu"]]};
if(TOAN)Object.assign(CHUDE,{hs:[["Hỏi bài tập","Hỏi em đề bài đang vướng rồi giúp em giải"],["Giảng lại lý thuyết","Hỏi em bài hoặc công thức nào chưa hiểu rồi giảng lại từ đầu, có ví dụ"],["Sửa bài làm","Nhờ em đọc hoặc chụp bài làm, chỉ đúng chỗ sai và cách sửa"],["Ra bài tương tự","Ra một bài vừa sức theo phần em đang học, chờ em làm rồi chấm"],["Kiểm tra miệng","Hỏi từng câu ngắn về công thức, định lí, nhận xét sau mỗi câu"],["Ôn thi","Hỏi em sắp thi gì, lập kế hoạch ôn và luyện dạng hay gặp"],["Mẹo nhớ công thức","Chỉ cách nhớ công thức và lỗi hay sai"],["Chuyện học tập","Lắng nghe em kể khó khăn khi học Toán và gợi ý cách học"]],
 nl:[["Kèm con học","Giúp phụ huynh hiểu bài con đang học và cách giảng lại cho con"],["Giải bài khó của con","Giải trọn bài phụ huynh gửi, kèm cách gợi ý cho con"],["Ôn lại từ đầu","Hỏi phần cần ôn rồi giảng lại từ cơ bản"],["Toán đời sống","Phần trăm, lãi suất, diện tích, đổi đơn vị trong đời sống"],["Toán công trường","Diện tích, thể tích, độ dốc, tỉ lệ, định vị góc vuông trong xây dựng"]],
 gv:[["Soạn giáo án","Hỏi bài, thời lượng, mục tiêu rồi soạn giáo án"],["Ra đề kiểm tra","Hỏi phần kiến thức, số câu, mức độ rồi ra đề kèm đáp án, thang điểm"],["Phiếu học tập","Soạn phiếu học tập theo bài, từ dễ đến khó"],["Chữa bài học sinh","Nhận xét, chấm bài giáo viên gửi, chỉ lỗi và cách sửa"],["Cách giảng dễ hiểu","Bàn cách giảng một khái niệm cho học sinh yếu"],["Khởi động tiết học","Gợi ý hoạt động khởi động 5 phút theo bài"]]});
const KYHIEU=["²","³","√","π","Δ","°","≤","≥","≠","±","×","÷","∠","⊥","∥","△"];
const NHOM={hs:"Học sinh",nl:"Người lớn",gv:"Giáo viên"};
const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',O_VUONG='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
const nutNhom=(ten,k,ds)=>`<div class="nc-sg" role="group" aria-label="${ten}">${ds.map(([v,t])=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${C[k]===v}">${t}</button>`).join("")}</div>`;
function xem(el){const nguoiHoc=`<div class="nc-l"><span>Người học</span>${nutNhom("Người học","ai",Object.entries(NHOM))}</div>`;DANG.mo=true;if(!HT.length)HT=doc(KL,[]).slice(-80);
 el.innerHTML=`<div class="nc"><div class="nc-r"><div class="nc-st"><canvas class="nv-cv" width="840" height="840" data-nv="${C.nv}" role="img" aria-label="Giáo viên AI"></canvas><span class="nc-tag" id="ncTag"></span><div class="nc-tt" aria-live="polite" id="ncPd"></div></div>
 <div class="row nc-ph" style="justify-content:center;margin-top:10px"><button class="btn sm" type="button" id="ncGv" style="min-height:44px">👩‍🏫 Đổi giáo viên</button><button class="btn sm" type="button" id="ncChao" style="min-height:44px">🔊 Nghe giọng</button><button class="btn sm" type="button" id="ncCai" style="min-height:44px">⚙️ Cài đặt</button></div>${TOAN?`<div class="nc-tp"><div id="ncPd2" aria-hidden="true"></div><button class="btn sm nc-tc" type="button" id="ncTc" aria-expanded="false">☰ Tùy chọn</button></div>`:""}</div>${TOAN?`<div class="nc-bang" id="ncBang" hidden tabindex="0" role="region" aria-label="Bảng của giáo viên"></div>`:""}
 <div class="nc-p"><div class="nc-opt">
 ${TOAN?`<div class="nc-l"><span>Cách dạy</span>${nutNhom("Cách dạy","cach",[["goi","Gợi ý từng bước"],["tron","Giảng trọn bài"]])}</div>`:nguoiHoc}
 <div class="nc-l"><span id="ncEm"></span>${nutNhom("Ngôn ngữ người học nói","em",[["vi","Tiếng Việt"],["en","English"]])}</div>
 <div class="nc-l"><span id="ncCo"></span>${nutNhom("Ngôn ngữ giáo viên trả lời","co",[["vi","Tiếng Việt"],["en","English"],["song","Song ngữ"]])}</div></div>
 <div class="nc-bar"><button class="btn" type="button" id="ncTay"></button><button class="nc-mic" type="button" id="ncMic"></button><button class="btn" type="button" id="ncIm">⏹ Ngừng</button></div>
 <div class="nc-ai" id="ncTr" role="status"></div>
 <div class="nc-boi" id="ncBoi" hidden></div>
 <form class="nc-in" id="ncF"><button class="btn" type="button" id="ncCh" aria-label="Chụp hoặc chọn ảnh đề bài">📷</button><input type="file" id="ncTep" accept="image/*" hidden><input type="text" id="ncIn" autocomplete="off" aria-label="Gõ câu muốn nói"><button class="btn pri" type="submit">Gửi</button></form>
 <div class="nc-anh" id="ncAnh" hidden></div>${TOAN?`<div class="nc-ky" role="group" aria-label="Ký hiệu toán">${KYHIEU.map(k=>`<button type="button" data-ky="${k}">${k}</button>`).join("")}</div>`:""}
 <div class="chips" id="ncCd" style="margin:0"></div>${TOAN?nguoiHoc:""}
 <div class="nc-log" id="ncLog"></div>
 <div class="row" id="ncCuoi" style="justify-content:center">${window.GVXuat?`<button class="btn pri sm" type="button" id="ncXu" style="min-height:44px">📄 Xuất nội dung</button>`:""}<button class="btn sm" type="button" id="ncTai" style="min-height:44px">⬇ Tải nhật ký</button><button class="btn sm" type="button" id="ncXoa" style="min-height:44px">🗑 Cuộc trò chuyện mới</button></div>
 <div class="nc-ai">Bạn đang nói chuyện với AI, không phải người thật. AI có thể sai. Đừng nói thông tin riêng như địa chỉ, số điện thoại, mật khẩu.<br>Gặp câu trả lời không phù hợp: <a href="https://zalo.me/0946384126" target="_blank" rel="noopener">báo qua Zalo</a>.</div></div></div>`;
 QA("[data-k]",el).forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(C[k]===b.dataset.v)return;C[k]=b.dataset.v;luu();if(k==="ai")CHU="";if(k==="em"&&DANG.nghe)nghe();QA(`[data-k=${k}]`,el).forEach(x=>x.setAttribute("aria-pressed",x===b));capNhat();veCd()});
 Q("#ncMic").onclick=()=>{moLoa();DANG.lang=0;if(DANG.nghe){const r=DANG.nghe;try{r.stop()}catch(e){}}else if(!khoa()||!C.dongY)moCai(true);else nghe()};
 Q("#ncIm").onclick=()=>{huyGoi();LOA.dung();ngungNghe();C.tay=false;luu();capNhat()};
 Q("#ncTay").onclick=()=>{moLoa();C.tay=!C.tay;DANG.lang=0;luu();capNhat();if(C.tay){if(!khoa()||!C.dongY){C.tay=false;luu();capNhat();moCai(true)}else if(!LOA.chay&&!DANG.goi)nghe()}else ngungNghe()};
 Q("#ncF").onsubmit=e=>{e.preventDefault();moLoa();const i=Q("#ncIn"),t=i.value;if(!t.trim()&&!ANH||DANG.goi)return;ngungNghe();i.value="";gui(t)};
 Q("#ncGv").onclick=chonNV;Q("#ncCai").onclick=()=>moCai();Q("#ncChao").onclick=()=>{moLoa();chao()};
 Q("#ncXoa").onclick=()=>{huyGoi();LOA.dung();HT=[];CHU="";BOI=null;ANH=null;BANG.length=0;ghi(KL,[]);veAnh();veBoi();veBang();veNhatKy();veCd();capNhat()};
 Q("#ncTai").onclick=()=>{const b=new Blob(["\ufeff"+HT.filter(x=>x.role!=="loi").map(x=>`[${new Date(x.luc||Date.now()).toLocaleString("vi-VN")}] ${x.role==="user"?"Người học":"Giáo viên AI"}: ${x.content.replace(/[«»]/g,"")}`).join("\r\n\r\n")],{type:"text/plain"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="nhat-ky-noi-chuyen-"+ngay()+".txt";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
 if(TOAN){Q("#ncTc").onclick=()=>{const m=Q(".nc").classList.toggle("mo");Q("#ncTc").setAttribute("aria-expanded",m)};QA("[data-ky]",el).forEach(b=>b.onclick=()=>{const i=Q("#ncIn"),a=i.selectionStart??i.value.length;i.setRangeText(b.dataset.ky,a,i.selectionEnd??a,"end");i.focus()})}
 Q("#ncCh").onclick=()=>{if(DANG.goi)return;C.dongYAnh?Q("#ncTep").click():hoiAnh()};Q("#ncTep").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)nhanAnh(f)};
 if(Q("#ncXu"))Q("#ncXu").onclick=()=>xuatHT(HT);
 veAnh();veBoi();veBang();veCd();veNhatKy();capNhat()}
/* ---------- Ảnh đề bài ---------- */
function hoiAnh(){const d=hop(`<h3 style="margin-top:0">Gửi ảnh đề bài</h3><p>Ảnh được gửi tới Anthropic (Claude) để đọc đề. Chỉ chụp đề bài hoặc bài làm, tránh mặt người, họ tên, tên trường. App không lưu ảnh sau khi đóng trang.</p><label class="nc-ck"><input type="checkbox" id="aY"><span>Tôi từ 18 tuổi trở lên, là người giữ khóa hoặc phụ huynh, giáo viên của em, đồng ý cho gửi ảnh.</span></label><div class="row"><button class="btn pri" type="button" id="aO" disabled>Chọn ảnh</button><button class="btn" type="button" id="aX">Đóng</button></div>`);
 Q("#aY",d).onchange=e=>Q("#aO",d).disabled=!e.target.checked;Q("#aX",d).onclick=d.dong;Q("#aO",d).onclick=()=>{C.dongYAnh=true;luu();d.dong();Q("#ncTep").click()}}
async function nhanAnh(f){const u=URL.createObjectURL(f);try{const i=await anh(u),k=Math.min(1,1568/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);ANH=c.toDataURL("image/jpeg",.86);veAnh()}catch(e){toast("Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG.")}URL.revokeObjectURL(u)}
function veAnh(){const o=Q("#ncAnh");if(!o)return;o.hidden=!ANH;o.innerHTML=ANH?`<img alt="Ảnh sẽ gửi" src="${ANH}"><span>Ảnh sẽ gửi cùng câu hỏi</span><button class="btn sm" type="button" style="min-height:44px">Bỏ ảnh</button>`:"";if(ANH)Q("button",o).onclick=()=>{ANH=null;veAnh()}}
/* ---------- Hỏi về một bài đang học ---------- */
function veBoi(){const o=Q("#ncBoi");if(!o)return;o.hidden=!BOI;o.innerHTML=BOI?`<span>Đang hỏi: <b>${H(BOI.ten)}</b></span><button type="button" aria-label="Thôi hỏi bài này">✕</button>`:"";if(BOI)Q("button",o).onclick=()=>{BOI=null;veBoi();veCd()}}
const xuatHT=ds=>window.GVXuat&&GVXuat.hoiThoai(ds.filter(x=>x.role!=="loi"),{gv:tenGV(),hs:C.ai==="hs"?"Học sinh":C.ai==="gv"?"Giáo viên":"Người học",toan:TOAN,ten:BOI&&BOI.ten});
function moLoa(){amCtx();try{if(window.speechSynthesis&&!moLoa.ok){moLoa.ok=true;const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u)}}catch(e){}}
async function chao(){huyGoi();LOA.dung();ngungNghe();const lan=LOA.lan;try{const b=await clip((C.ai==="hs"?"chao":"chaolon")+(TOAN?"-toan":""));if(lan!==LOA.lan)return;LOA.chay=true;capNhat();await phatDem(b)}catch(e){toast("Chưa tải được giọng mẫu.")}if(lan===LOA.lan){LOA.chay=false;capNhat()}}
function phuDe(t){const p=Q("#ncPd"),q=Q("#ncPd2");if(q&&t)q.textContent=t;if(p)p.innerHTML=t?`<span>${H(t)}</span>`:""}
function capNhat(){const m=Q("#ncMic");if(!m)return;const co=C.ai==="hs"?hoa(nvNay().xung):"Giáo viên";
 m.classList.toggle("on",!!DANG.nghe);m.innerHTML=DANG.nghe?O_VUONG:MIC;m.setAttribute("aria-label",DANG.nghe?"Nói xong, gửi":"Bấm để nói");
 Q("#ncTag").textContent=tenGV()+" · AI";Q("#ncEm").textContent=C.ai==="hs"?"Em nói":"Bạn nói";Q("#ncCo").textContent=co==="Giáo viên"?"Trả lời":co+" nói";
 const t=Q("#ncTay");t.textContent=C.tay?"🤲 Rảnh tay: bật":"🤲 Rảnh tay";t.setAttribute("aria-pressed",C.tay);t.classList.toggle("em",C.tay);
 Q("#ncIm").disabled=!(DANG.nghe||DANG.goi||LOA.chay||C.tay);
 Q("#ncTr").textContent=DANG.nghe?(C.em==="vi"?"Đang nghe tiếng Việt, nói xong máy tự gửi":"Đang nghe tiếng Anh, nói xong máy tự gửi"):LOA.chay?co+" đang nói. Bấm micro để ngắt lời":DANG.goi?co+" đang nghĩ":!khoa()?"Bấm micro để bắt đầu. Lần đầu cần người lớn dán khóa Claude API":"Bấm micro rồi nói, hoặc gõ chữ";
 Q("#ncIn").placeholder=TOAN?(C.em==="vi"?"Gõ hoặc đọc đề bài":"Type your problem"):C.em==="vi"?"Gõ tiếng Việt hoặc tiếng Anh":"Type in English";
 Q("#ncCuoi").style.display=HT.length?"":"none"}
const HOIBAI=[["Giảng lại phần này","Please explain this part again."],["Cho ví dụ khác","Please give me another example."],["Vì sao lại làm như vậy","Why do we do it this way?"],["Ra bài tương tự để em thử","Please give me a similar exercise."],["Hỏi em vài câu kiểm tra","Please ask me a few questions to check."]];
function veCd(){const c=Q("#ncCd");if(!c)return;const ds=BOI?HOIBAI:CHUDE[C.ai];c.innerHTML=ds.map(([t,m],i)=>`<button type="button" class="chip${CHU.startsWith(t)?" on":""}" style="min-height:44px" data-i="${i}">${t}</button>`).join("");
 QA("button",c).forEach(b=>b.onclick=()=>{moLoa();const[t,m]=ds[+b.dataset.i];if(DANG.goi)huyGoi();if(BOI){gui(C.em==="en"?m:t+".");return}CHU=t+": "+m;veCd();gui(C.em==="en"?`Let's start: ${t}.`:`Mình bắt đầu chủ đề "${t}" nhé.`)})}
const danhDau=t=>H(t).replace(/«([^»]*)»?/g,(_,x)=>`<span class="en" data-s="${x}">${x}</span>`);
function trongO(t){if(TOAN)return GVToan.khoi(t).map(x=>x.k==="bang"?`<div class="nc-bl">${x.ds.map(d=>`<div>${GVToan.hien(d)}</div>`).join("")}</div>`:x.k==="hinh"?(x.sp?`<div class="nc-hv">${figSVG(x.sp)}</div>`:`<div class="small">Đang vẽ hình</div>`):`<div class="nc-lo">${GVToan.hien(x.t)}</div>`).join("");const[l,s]=tachSua(t);let h=danhDau(l.trim());if(s){const[a,b]=s.split("|");h+=`<div class="nc-fix"><b>Sửa câu:</b> ${H(a.replace(/[«»]/g,"").trim())}${b?`<br>${H(b.replace(/[«»]/g,"").trim())}`:""}</div>`}return h}
function veNhatKy(){const o=Q("#ncLog");if(!o)return;o.innerHTML=HT.map((x,i)=>x.role==="user"?`<div class="nc-m u">${x.anh?`<img alt="Ảnh đề bài" src="${x.anh}">`:x.coAnh?`<small>[Có gửi ảnh]</small> `:""}${H(x.content)}</div>`:x.role==="loi"?`<div class="nc-m e" role="alert">${H(x.content)}</div>`:`<div class="nc-m a">${trongO(x.content)}<button class="nc-re" type="button" data-i="${i}">🔊 Nghe lại</button>${window.GVXuat?`<button class="nc-re xu" type="button" data-x="${i}">📄 Xuất bài này</button>`:""}</div>`).reverse().join("");
 QA("[data-x]",o).forEach(b=>b.onclick=()=>{const i=+b.dataset.x;xuatHT(HT.slice(Math.max(0,i-(HT[i-1]&&HT[i-1].role==="user"?1:0)),i+1))});
 QA(".nc-re[data-i]",o).forEach(b=>b.onclick=()=>{moLoa();huyGoi();ngungNghe();LOA.dung();if(TOAN){boToan()(HT[+b.dataset.i].content,true);return}const c=tachCau();c.them(tachSua(HT[+b.dataset.i].content)[0]);c.them("",true)})}
function themO(){const o=Q("#ncLog"),d=document.createElement("div");d.className="nc-m a";d.textContent="…";if(o)o.prepend(d);return d}
const veO=(d,t)=>{d.innerHTML=trongO(t)};
function themLoi(t){HT=HT.filter(x=>x.role!=="loi");HT.push({role:"loi",content:t});veNhatKy();capNhat()}

/* ---------- Hộp thoại ---------- */
function hop(html){QA(".modal.nc-hop").forEach(x=>x.remove());const d=document.createElement("div");d.className="modal nc-hop";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.innerHTML=`<div>${html}</div>`;document.body.appendChild(d);const dau=document.activeElement;d.dong=()=>{d.remove();document.removeEventListener("keydown",esc);dau&&dau.focus&&dau.focus()};const esc=e=>{if(e.key==="Escape")d.dong()};document.addEventListener("keydown",esc);d.onclick=e=>{if(e.target===d)d.dong()};const n=Q("button,input",d);n&&n.focus({preventScroll:true});return d}
const luoi=()=>`<div class="nc-g">${NV.map(x=>`<button type="button" data-nv="${x.ma}" aria-pressed="${x.ma===C.nv}"><img loading="lazy" alt="" src="${GOC}nv/${x.ma}-nho.webp">${hoa(x.xung)} ${x.ten}</button>`).join("")}</div>`;
function chonNV(){const d=hop(`<h3 style="margin-top:0">Chọn giáo viên</h3><div class="small">26 nhân vật do AI tạo, không phải người thật. Giáo viên đã chọn cũng giảng các bài học trong app.</div>${luoi()}<div class="row">${TOAN?`<button class="btn" type="button" id="ncHh">🎨 Cô hoạt hình khi giảng bài</button>`:""}<button class="btn" type="button" id="ncD">Đóng</button></div>`);Q("#ncD",d).onclick=d.dong;if(TOAN)Q("#ncHh",d).onclick=()=>{ST.tmode="cartoon";save();refreshTeacher();d.dong();if(VIEW==="home")go("home");toast("Đã chọn cô hoạt hình")};
 QA("[data-nv]",d).forEach(b=>b.onclick=()=>{datNV(b.dataset.nv);d.dong();if(Q("#ncChao")){moLoa();chao()}else toast("Đã chọn "+tenGV())})}
function datNV(ma){C.nv=ma;luu();ST.tmode="nv";save();refreshTeacher();if(VIEW==="home")go("home");QA(".nc-st .nv-cv").forEach(c=>c.dataset.nv=ma);capNhat()}
function moCai(dau){const vs=l=>giongMay().filter(v=>new RegExp("^"+l,"i").test(v.lang)),chon=(id,ds,x)=>`<select id="${id}">${ds.map(([v,t])=>`<option value="${H(v)}"${v===x?" selected":""}>${H(t)}</option>`).join("")}</select>`,vi=vs("vi"),en=vs("en");
 const d=hop(`<h3 style="margin-top:0">${dau?"Bật nói chuyện với giáo viên AI":"Cài đặt nói chuyện"}</h3>
 <div class="info">Phần này do <b>người lớn</b> làm: phụ huynh, giáo viên hoặc người học từ 18 tuổi. Tạo khóa tại <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">platform.claude.com</a>, nạp tiền rồi dán vào đây. Claude tính tiền theo lượng dùng vào tài khoản của người giữ khóa. Nên đặt hạn mức chi tiêu trong tài khoản đó.</div>
 <label class="nc-f">Khóa Claude API<input type="password" id="cK" autocomplete="off" placeholder="${khoa()?"Đã có khóa, để trống nếu giữ nguyên":"sk-ant-..."}"></label>
 <label class="nc-ck"><input type="checkbox" id="cN" ${sessionStorage.getItem(KK)?"":"checked"}><span>Nhớ khóa trên máy này. Bỏ chọn nếu là máy dùng chung, khóa sẽ mất khi đóng trang.</span></label>
 <label class="nc-ck"><input type="checkbox" id="cY" ${C.dongY?"checked":""}><span>Tôi từ 18 tuổi trở lên. Nếu người học dưới 18 tuổi, tôi là phụ huynh hoặc giáo viên, đồng ý cho em trò chuyện với AI và sẽ xem nhật ký trò chuyện. Lời nói được đổi thành chữ rồi gửi cùng nội dung bài đang hỏi tới Anthropic (Claude) để trả lời.</span></label>
 <label class="nc-f">Mô hình AI (chi phí ước tính cho 100 lượt)${chon("cM",[["claude-opus-5-6",`Claude Opus 5.6 · giỏi nhất · khoảng ${TOAN?"3":"1,3"} USD`],["claude-sonnet-5-6",`Claude Sonnet 5.6 · cân bằng · khoảng ${TOAN?"1,5":"0,7"} USD`],["claude-haiku-5-5",`Claude Haiku 5.5 · nhanh, rẻ nhất · khoảng ${TOAN?"0,1":"0,04"} USD`]],C.model)}</label>
 <label class="nc-f">Giới hạn mỗi ngày (lượt)<input type="number" id="cH" min="1" max="2000" value="${C.hanMuc}"></label>
 <label class="nc-f"${TOAN?" hidden":""}>Trình độ tiếng Anh${chon("cT",[["A1","A1 · mới bắt đầu"],["A2","A2 · cơ bản"],["B1","B1 · trung cấp"],["B2","B2 trở lên"]],C.trinh)}</label>
 <label class="nc-f">Giọng nói${chon("cG",[["may","Giọng có sẵn trên máy, trình duyệt"],["cit","CIT Voice Studio (25 giọng đã lưu)"]],C.giong)}</label>
 <div id="cMay"><label class="nc-f">Giọng tiếng Việt${chon("cVi",[["",vi.length?"Tự chọn theo giáo viên":"Máy chưa có giọng tiếng Việt"],...vi.map(v=>[v.name,v.name])],C.vVi)}</label><label class="nc-f">Giọng tiếng Anh${chon("cEn",[["",en.length?"Tự chọn theo giáo viên":"Máy chưa có giọng tiếng Anh"],...en.map(v=>[v.name,v.name+" · "+v.lang])],C.vEn)}</label>${vi.length?"":`<div class="small">Muốn nghe tiếng Việt: mở app bằng Microsoft Edge, hoặc cài giọng tiếng Việt trong cài đặt máy.</div>`}</div>
 <div id="cCit"><div class="small">Cần mở CIT Voice Studio trên chính máy tính này. Lần đầu trình duyệt hỏi quyền truy cập mạng nội bộ, chọn Cho phép. Điện thoại chỉ dùng được khi có địa chỉ máy chủ https.</div><label class="nc-f">Địa chỉ máy chủ giọng<input type="text" id="cC" value="${H(C.cit)}" inputmode="url"></label><label class="nc-f">Giọng${chon("cCg",[["","Theo giáo viên đã chọn"],...[...new Set([...NV.map(x=>x.giong),"Phạm Tuyên"])].map(x=>[x,x])],C.citGiong)}</label><label class="nc-ck"><input type="checkbox" id="cCa" ${C.citAnh?"checked":""}><span>Đọc cả tiếng Anh bằng giọng này. Bỏ chọn thì câu tiếng Anh dùng giọng Anh của máy, phát âm chuẩn hơn.</span></label><button class="btn sm" type="button" id="cCt" style="min-height:44px">Thử kết nối</button> <span class="small" id="cCk" role="status"></span></div>
 <label class="nc-f">Tốc độ nói <span id="cTx">${C.toc}</span><input type="range" id="cTo" min="0.7" max="1.3" step="0.1" value="${C.toc}"></label>
 <div class="nc-fix" id="cL" role="alert" hidden></div>
 <div class="row" style="margin-top:12px"><button class="btn pri" type="button" id="cS">Lưu</button><button class="btn" type="button" id="cX">Đóng</button>${khoa()?`<button class="btn" type="button" id="cB">Xóa khóa</button>`:""}</div>`);
 const e=i=>Q("#"+i,d),doiG=()=>{e("cMay").style.display=e("cG").value==="may"?"":"none";e("cCit").style.display=e("cG").value==="cit"?"":"none"};doiG();e("cG").onchange=doiG;e("cTo").oninput=()=>e("cTx").textContent=e("cTo").value;
 e("cX").onclick=d.dong;if(e("cB"))e("cB").onclick=()=>{datKhoa("");d.dong();capNhat();toast("Đã xóa khóa khỏi máy này")};
 e("cCt").onclick=async()=>{e("cCk").textContent="Đang thử";try{const r=await fetch(e("cC").value.trim().replace(/\/+$/,"")+"/health").then(r=>r.json());e("cCk").textContent=r.status==="ok"?"Đã nối được, giọng sẵn sàng.":"Nối được, máy chủ đang tải giọng. Chờ rồi thử lại."}catch(x){e("cCk").textContent="Chưa nối được. Kiểm tra CIT Voice Studio đã mở và quyền mạng nội bộ."}};
 e("cS").onclick=()=>{const k=e("cK").value.trim(),bao=t=>{e("cL").hidden=false;e("cL").textContent=t;e("cL").scrollIntoView({block:"nearest"})};
  if(k&&!/^sk-ant-[\w-]{20,}$/.test(k))return bao("Khóa chưa đúng dạng. Khóa Claude API bắt đầu bằng sk-ant-.");if(dau&&!k&&!khoa())return bao("Hãy dán khóa Claude API.");if((k||khoa())&&!e("cY").checked)return bao("Cần người lớn xác nhận ô đồng ý.");
  if(k||khoa())datKhoa(k||khoa(),e("cN").checked);Object.assign(C,{dongY:e("cY").checked,model:e("cM").value,hanMuc:kep(Math.round(+e("cH").value)||100,1,2000),trinh:e("cT").value,giong:e("cG").value,vVi:e("cVi").value,vEn:e("cEn").value,cit:e("cC").value.trim()||"http://127.0.0.1:8001",citGiong:e("cCg").value,citAnh:e("cCa").checked,toc:+e("cTo").value});luu();LOA.baoLoi=false;d.dong();capNhat();toast("Đã lưu")}}

/* ---------- Nối với phần còn lại của app ---------- */
if(window.speechSynthesis&&speechSynthesis.addEventListener)speechSynthesis.addEventListener("voiceschanged",()=>{});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&DANG.mo){ngungNghe()}});
document.addEventListener("click",e=>{if(DANG.mo&&e.target.closest&&e.target.closest(".en[data-s]")){huyGoi();LOA.dung();capNhat()}},true);
let nhacCu=false;
window.GV={/* mở thẻ Nói chuyện với bài đang học: {ten, nd, cau} */
 hoi(o){BOI={ten:o.ten,nd:String(o.nd||"").slice(0,6000)};CHU="";BANG.length=0;go("noi");if(o.cau){const i=Q("#ncIn");i.value=o.cau}toast("Bấm micro để hỏi, hoặc chọn câu có sẵn")},
 xem(el){nhacCu=mzOn();if(nhacCu)mzStop();xem(el)},
 roi(){if(!DANG.mo)return;DANG.mo=false;huyGoi();ngungNghe();LOA.dung();if(nhacCu){nhacCu=false;mzPlay()}},
 the:()=>`<div class="tchr nv"><canvas class="nv-cv" width="224" height="224" data-nv="${C.nv}"></canvas></div>`,
 chonNV,ten:tenGV,giong:chonGiong,
 xungHo:t=>nvNay().nu?t:t.replace(/(^|[^\p{L}])(c|C)ô(?=$|[^\p{L}])(?!\s+(ấy|gái|bán|chủ|bạn))/gu,(m,a,b)=>a+(b==="C"?"Thầy":"thầy")),
 /* giọng giảng bài trong app: miệng theo chữ */
 bat(u,l){const m=miengChu(u.text,l,u.rate);u.addEventListener("start",()=>{m.moc(0);M.nguon=m});u.addEventListener("boundary",e=>{if(e.name!=="sentence")m.moc(e.charIndex)});const h=()=>{if(M.nguon===m)M.nguon=null};u.addEventListener("end",h);u.addEventListener("error",h)},
 _thu:{gui,BANG,nhanAnh,miengChu,doMieng,tachCau,tachSua,deBai,LOA,DANG,M,C,HT:()=>HT}};
})();
