/* TL-12 · Xuất lý thuyết, bài giảng, câu hỏi và buổi học với giáo viên AI ra PDF (in khổ A4) và Word (.docx, công thức sửa được).
   Mọi thứ dựng ngay trên máy người dùng, không gửi đi đâu. */
(function(){
"use strict";
const MON=document.currentScript.dataset.mon||"anh",TOAN=MON==="toan";
const Q=(s,e=document)=>e.querySelector(s),QA=(s,e=document)=>[...e.querySelectorAll(s)];
const H=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const NGAY=()=>new Date().toLocaleDateString("vi-VN",{day:"2-digit",month:"2-digit",year:"numeric"});
const tenTep=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80);

/* ---------- Mô hình tài liệu: danh sách khối. Chữ có $công thức$, **đậm**, và {tiếng Anh} với app Tiếng Anh ---------- */
function doan(s){s=String(s).replace(/<br\s*\/?>/gi," ").replace(/<\/?(b|strong)>/gi,"**").replace(/<[a-z/][^>]*>/gi,"").replace(/&nbsp;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");const ra=[];
 if(TOAN)s=GVToan.chuan(s);const re=TOAN?/(\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*]+\*\*)/:/(\*\*[^*]+\*\*|\{[^}]*\}|«[^»]*»)/;
 s.split(re).forEach((p,i)=>{if(!p)return;if(i%2===0)ra.push({t:(TOAN?p.replace(/ · /g,"; "):p).replace(/[«»]/g,"")});else if(p[0]==="$")ra.push({m:p.replace(/^\$+|\$+$/g,"")});else if(p[0]==="*")ra.push(...doan(p.slice(2,-2)).map(x=>Object.assign({b:1},x)));else ra.push({t:p.slice(1,-1),b:1,en:1})});return ra}
const LOAI={h:"muc",k:"nho",w:"canh"};
function dongBang(t){const m=/^([hkw])\|/.exec(t);return m?{k:LOAI[m[1]],s:t.slice(2)}:{k:"p",s:t}}
/* hình của app Tiếng Anh là thẻ chữ: đổi thành bảng, câu ví dụ */
function hinhAnh(f){const t=f.t?[{k:"p",s:"**"+f.t+"**"}]:[];switch(f.k){
 case"cards":return[...t,{k:"bangke",dau:["Từ, cụm từ","Phiên âm","Nghĩa"],hang:f.items.map(([e,w,p,m])=>["**"+w+"**",p||"",m||""])}];
 case"table":return[...t,{k:"bangke",dau:f.head,hang:f.rows}];
 case"formula":return[...t,{k:"nho",s:f.parts.map(p=>p==="+"?"+":p[0]).join(" ")},...(f.ex||[]).map(x=>({k:"gach",s:x}))];
 case"dialog":return[...t,...f.lines.map(([w,en,vi])=>({k:"gach",s:`**${w}:** ${en}${vi?" ("+vi+")":""}`}))];
 case"tline":return[...t,{k:"p",s:f.label},...(f.ex?[{k:"gach",s:f.ex}]:[])];
 case"exlist":return[...t,...(f.list||[]).map(x=>({k:"gach",s:x}))];
 case"passage":return[...t,{k:"p",s:f.s}];case"big":return f.s?[{k:"p",s:f.s}]:[];default:return[]}}
const xung=t=>typeof XH==="function"?XH(t):t;
const CAU=["A","B","C","D","E"];
function khoiCau(q,i,da){const a=[{k:"cau",s:`**Câu ${i}.** ${q.q}`}];
 if(q.o)a.push({k:"chon",ds:q.o.map((o,j)=>`${CAU[j]}. ${o}`)});if(q.it)q.it.forEach((t,j)=>a.push({k:"gach",s:`${"abcd"[j]}) ${t[0]}`}));
 if(da){let d=q.o?CAU[q.a]:q.it?q.it.map((t,j)=>"abcd"[j]+") "+(t[1]?"Đúng":"Sai")).join("; "):String(q.a).replace(".",",");a.push({k:"da",s:`**Đáp án:** ${d}. ${q.w||""}`})}return a}
const soBai=id=>TOAN?`Bài ${id.slice(1)}. `:"";
function khoiBai(id,o,cap){const L=LESSONS[id],ra=[{k:cap||"h1",s:soBai(id)+L.t}];if(!L)return[];
 if(o.ly){ra.push({k:"h2",s:"Lý thuyết trọng tâm"});L.scenes.forEach((s,i)=>{
   (s.b||[]).forEach(t=>{const d=dongBang(t);if(d.k==="muc"&&!i&&/Bài \d+\./.test(d.s))return;if(d.k==="muc"&&d.s.replace(/<[^>]+>|\s|\*/g,"").toUpperCase().includes(L.t.replace(/\s/g,"").toUpperCase()))return;ra.push(d)});
   if(o.hinh&&s.fig){const n=L.scenes[i+1],cu=JSON.stringify;if(TOAN){/* hình vẽ dần: chỉ in bước đầy đủ nhất */if(n&&n.fig&&s.fig.items&&n.fig.items){const co=new Set(n.fig.items.map(x=>cu(x)));if(s.fig.items.length&&s.fig.items.every(x=>co.has(cu(x))))return}ra.push({k:"hinh",sp:s.fig})}else{const h=hinhAnh(s.fig),g=x=>x.replace(/[^\p{L}]/gu,"").toLowerCase();if(h[0]&&s.fig.t&&(s.b||[]).some(t=>g(t.replace(/^[hkw]\|/,""))===g(s.fig.t)))h.shift();ra.push(...h)}}})}
 if(o.the){const c=CARDS.filter(x=>x.l===id);if(c.length){ra.push({k:"h2",s:TOAN?"Công thức cần nhớ":"Thẻ ghi nhớ"});c.forEach(x=>the(x,ra))}}
 if(o.giang){ra.push({k:"h2",s:"Lời giảng"});L.scenes.forEach((s,i)=>ra.push({k:"loi",n:i+1,s:xung(s.say)}))}
 if(o.cau&&(L.quiz||[]).length){ra.push({k:"h2",s:"Câu hỏi củng cố"});L.quiz.forEach((q,i)=>ra.push(...khoiCau(q,i+1,o.da)))}
 return ra}
function the(x,ra){ra.push({k:"nho",s:`**${x.t}:** ${x.f}`},{k:"gach",s:"Ví dụ: "+x.ex});if(x.tip)ra.push({k:"canh",s:x.tip})}
function khoiPolya(P,i){return[{k:"h2",s:`Bài toán ${i}. ${P.t}`},{k:"p",s:P.q},{k:"muc",s:"Bước 1. Hiểu bài toán"},...P.u.map(s=>({k:"gach",s})),{k:"muc",s:"Bước 2. Lập kế hoạch"},...P.p.map(s=>({k:"gach",s})),{k:"muc",s:"Bước 3. Thực hiện giải"},...P.st.map(s=>({k:"p",s})),{k:"muc",s:"Bước 4. Nhìn lại"},...P.r.map(s=>({k:"gach",s})),{k:"nho",s:"**Bài tương tự:** "+P.sim}]}
function khoiDe(o){const ra=[{k:"h1",s:"Đề luyện thi",ngat:1}];let n=0;const E=EXAM;if(Array.isArray(E))E.forEach(q=>ra.push(...khoiCau(q,++n,false)));else[["p1","Phần I. Trắc nghiệm nhiều lựa chọn"],["p2","Phần II. Trắc nghiệm đúng sai"],["p3","Phần III. Trả lời ngắn"]].forEach(([k,t])=>{if((E[k]||[]).length){ra.push({k:"h2",s:t});E[k].forEach(q=>ra.push(...khoiCau(q,++n,false)))}});
 if(o.da){n=0;ra.push({k:"h1",s:"Đáp án đề luyện thi",ngat:1});(Array.isArray(E)?E:[...E.p1||[],...E.p2||[],...E.p3||[]]).forEach(q=>{n++;const d=khoiCau(q,n,true).pop();ra.push({k:"p",s:`**Câu ${n}.** `+d.s.replace("**Đáp án:** ","")})})}return ra}

/* ---------- Dựng HTML khổ A4 để xem và in PDF ---------- */
const K=(t,d)=>{try{return katex.renderToString(t,{displayMode:!!d,throwOnError:false,strict:false})}catch(e){return H(t)}};
const hDoan=s=>doan(s).map(x=>x.m!==undefined?K(x.m):(x.b?`<b${x.en?' lang="en"':""}>${H(x.t)}</b>`:H(x.t))).join("");
/* bỏ hiệu ứng, cắt phần giấy trống quanh hình */
const nhoSvg=new WeakMap();
function svgSach(sp){if(nhoSvg.has(sp))return nhoSvg.get(sp);let s=svgTho(sp);if(!sp.axes){const d=document.createElement('div');d.style.cssText='position:absolute;left:-9999px;top:0;width:400px;visibility:hidden';d.innerHTML=s;document.body.appendChild(d);try{let y0=300,y1=0;const g=Q('svg',d),k=g.getBoundingClientRect(),t=300/k.height;for(const e of QA('path,polygon,polyline,circle,line,rect,text,ellipse',g)){if(e.closest('defs'))continue;const b=e.getBoundingClientRect();if(!b.width&&!b.height)continue;if(b.height*t>=299&&b.width*t>=398)continue;y0=Math.min(y0,(b.top-k.top)*t);y1=Math.max(y1,(b.bottom-k.top)*t)}y0=Math.max(0,Math.floor(y0-10));y1=Math.min(300,Math.ceil(y1+10));if(y1-y0>40)s=s.replace(/viewBox="[^"]*"/,`viewBox="0 ${y0} 400 ${y1-y0}"`)}catch(e){}d.remove()}nhoSvg.set(sp,s);return s}
const svgTho=sp=>figSVG(sp).replace(/ class="(it|draw)"/g,"").replace(/ style="animation-delay:[^"]*"/g,"").replace(/ pathLength="1200"/g,"").replace('class="fig"','class="xh" font-family="Arial, sans-serif"');
function html(ds){return ds.map(x=>{const c=x.ngat?' style="break-before:page"':"";switch(x.k){
 case"h1":return`<h1${c}>${hDoan(x.s)}</h1>`;case"h2":return`<h2>${hDoan(x.s)}</h2>`;case"muc":return`<h3>${hDoan(x.s)}</h3>`;
 case"nho":return`<div class="x-nho">${hDoan(x.s)}</div>`;case"canh":return`<div class="x-canh"><b>Chú ý:</b> ${hDoan(x.s)}</div>`;case"gach":return`<p class="x-g">– ${hDoan(x.s)}</p>`;
 case"hinh":return`<figure>${svgSach(x.sp)}</figure>`;case"anh":return`<figure><img alt="Ảnh đề bài" src="${x.u}"></figure>`;
 case"loi":return`<p class="x-l"><b>${x.n}.</b> ${hDoan(x.s)}</p>`;case"cau":return`<p class="x-c">${hDoan(x.s)}</p>`;
 case"chon":return`<div class="x-o${x.ds.every(s=>s.replace(/\\[a-z]+|[{}$]/g,"").length<26)?" hai":""}">${x.ds.map(s=>`<div>${hDoan(s)}</div>`).join("")}</div>`;
 case"da":return`<p class="x-da">${hDoan(x.s)}</p>`;case"ai":return`<p class="x-ai"><b>${H(x.ai)}</b>${x.luc?` <span>${H(x.luc)}</span>`:""}</p>`;
 case"bangke":return`<table><thead><tr>${x.dau.map(s=>`<th>${hDoan(s)}</th>`).join("")}</tr></thead><tbody>${x.hang.map(r=>`<tr>${r.map(s=>`<td>${hDoan(s)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
 case"mucluc":return`<div class="x-ml"><h2>Mục lục</h2>${x.ds.map(s=>`<p>${H(s)}</p>`).join("")}</div>`;
 default:return`<p>${hDoan(x.s)}</p>`}}).join("")}
const bia=t=>`<header><div>${H(t.tren)}</div><div class="x-t">${H(t.ten)}</div>${t.phu?`<div>${H(t.phu)}</div>`:""}</header>`;

/* ---------- MathML của KaTeX thành công thức Word (OMML) ---------- */
const mr=(t,thuong)=>`<m:r>${thuong?'<m:rPr><m:nor/></m:rPr>':""}<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr><m:t xml:space="preserve">${H(t)}</m:t></m:r>`;
const dau=(c,o)=>c&&c.localName==="mo"&&o.includes(c.textContent.trim()||" ")&&c.getAttribute("fence")==="true";
function om(n){if(!n)return"";if(n.nodeType===3)return n.data.trim()?mr(n.data):"";const c=[...n.children],e=i=>om(c[i]);switch(n.localName){
 case"annotation":return"";case"semantics":return e(0);
 case"mi":case"mn":return mr(n.textContent);case"mo":{const t=n.textContent;return t&&!/^[\u2061-\u2064]+$/.test(t)?mr(t):""}case"mtext":return mr(n.textContent.replace(/\u00a0/g," "),1);case"mspace":return parseFloat(n.getAttribute("width"))>.1?mr(" ",1):"";
 case"mfrac":return`<m:f>${n.getAttribute("linethickness")==="0px"?'<m:fPr><m:type m:val="noBar"/></m:fPr>':""}<m:num>${e(0)}</m:num><m:den>${e(1)}</m:den></m:f>`;
 case"msup":return`<m:sSup><m:e>${e(0)}</m:e><m:sup>${e(1)}</m:sup></m:sSup>`;case"msub":return`<m:sSub><m:e>${e(0)}</m:e><m:sub>${e(1)}</m:sub></m:sSub>`;case"msubsup":return`<m:sSubSup><m:e>${e(0)}</m:e><m:sub>${e(1)}</m:sub><m:sup>${e(2)}</m:sup></m:sSubSup>`;
 case"msqrt":return`<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${c.map(om).join("")}</m:e></m:rad>`;case"mroot":return`<m:rad><m:deg>${e(1)}</m:deg><m:e>${e(0)}</m:e></m:rad>`;
 case"mover":{const t=c[1].textContent.trim();if("\u203e¯‾―_".includes(t)&&t)return`<m:bar><m:barPr><m:pos m:val="top"/></m:barPr><m:e>${e(0)}</m:e></m:bar>`;if(t==="→"||t==="\u20d7"||t==="⃗")return c[0].textContent.trim().length<2?`<m:acc><m:accPr><m:chr m:val="&#x20D7;"/></m:accPr><m:e>${e(0)}</m:e></m:acc>`:`<m:groupChr><m:groupChrPr><m:chr m:val="→"/><m:pos m:val="top"/><m:vertJc m:val="bot"/></m:groupChrPr><m:e>${e(0)}</m:e></m:groupChr>`;if(/^[\^ˆ\u0302]$/.test(t))return`<m:acc><m:accPr><m:chr m:val="&#x0302;"/></m:accPr><m:e>${e(0)}</m:e></m:acc>`;return`<m:limUpp><m:e>${e(0)}</m:e><m:lim>${e(1)}</m:lim></m:limUpp>`}
 case"munder":return`<m:limLow><m:e>${e(0)}</m:e><m:lim>${e(1)}</m:lim></m:limLow>`;case"munderover":return`<m:limUpp><m:e><m:limLow><m:e>${e(0)}</m:e><m:lim>${e(1)}</m:lim></m:limLow></m:e><m:lim>${e(2)}</m:lim></m:limUpp>`;
 case"mtable":{const h=c.map(r=>[...r.children]),k=Math.max(...h.map(r=>r.length));return`<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="${k}"/><m:mcJc m:val="left"/></m:mcPr></m:mc></m:mcs></m:mPr>${h.map(r=>`<m:mr>${Array.from({length:k},(_,i)=>`<m:e>${r[i]?om(r[i]):""}</m:e>`).join("")}</m:mr>`).join("")}</m:m>`}
 default:{/* hàng: ngoặc co giãn thành khối ngoặc của Word */if(c.length>1&&dau(c[0],"([{|∣‖⟨")){const cuoi=c[c.length-1],dong=cuoi.localName==="mo"&&cuoi.getAttribute("fence")==="true";const k=dong?cuoi.textContent.trim():"";return`<m:d><m:dPr><m:begChr m:val="${H(c[0].textContent.trim())}"/><m:endChr m:val="${H(k)}"/></m:dPr><m:e>${c.slice(1,dong?-1:undefined).map(om).join("")}</m:e></m:d>`}return c.length?c.map(om).join(""):n.textContent.trim()?mr(n.textContent):""}}}
function omml(tex){try{const d=new DOMParser().parseFromString(katex.renderToString(tex,{output:"mathml",throwOnError:true,strict:false}),"text/html"),m=d.querySelector("math"),x=om(m);return x?`<m:oMath>${x}</m:oMath>`:wr({t:tex})}catch(e){return wr({t:tex})}}

/* ---------- Word .docx ---------- */
const wr=(x,them="")=>`<w:r><w:rPr>${x.b?"<w:b/>":""}${them}${x.en?'<w:lang w:val="en-US"/>':""}</w:rPr><w:t xml:space="preserve">${H(x.t)}</w:t></w:r>`;
const wDoan=(s,them)=>doan(s).map(x=>x.m!==undefined?wCong(x.m):wr(x,them)).join("");
/* dấu = > < đứng đầu dòng để ngoài công thức: Google Docs, LibreOffice không nhận dấu thiếu vế trái */
const wCong=t=>{const m=/^\s*(=|>(?!=)|<(?!=))\s*/.exec(t);return m?wr({t:m[1]+" "})+omml(t.slice(m[0].length)):omml(t)};
const wp=(ruot,kieu,them="")=>`<w:p><w:pPr>${kieu?`<w:pStyle w:val="${kieu}"/>`:""}${them}</w:pPr>${ruot}</w:p>`;
const vien=(m,c)=>["top","left","bottom","right",...(c?["insideH","insideV"]:[])].map(k=>`<w:${k} w:val="single" w:sz="4" w:space="0" w:color="${m}"/>`).join("");
const RONG=9354; /* bề rộng chữ A4: 210 - 30 - 15 mm */
const oBang=(ruot,rong,nen)=>`<w:tc><w:tcPr><w:tcW w:w="${rong}" w:type="dxa"/>${nen?`<w:shd w:val="clear" w:color="auto" w:fill="${nen}"/>`:""}<w:vAlign w:val="center"/></w:tcPr>${ruot}</w:tc>`;
function anhW(id,w,h,mo){const E=9525,W=Math.round(w*E),V=Math.round(h*E);return wp(`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${W}" cy="${V}"/><wp:docPr id="${id}" name="Hinh ${id}" descr="${mo}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="hinh${id}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${id+10}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${W}" cy="${V}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`,"Hinh")}
const taiAnh=u=>new Promise((ok,loi)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=loi;i.src=u});
async function raAnh(u,w,h){const i=await taiAnh(u);w=w||i.naturalWidth;h=h||i.naturalHeight;const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(i,0,0,w,h);const b=await new Promise(k=>c.toBlob(k,"image/png"));return{b:new Uint8Array(await b.arrayBuffer()),w,h}}
async function docx(ds,t,bao){const tep=[],hinh=[];let than="",n=0;
 than+=wp(wr({t:t.tren}),"Giua")+wp(wr({t:t.ten}),"Title")+(t.phu?wp(wr({t:t.phu}),"Giua"):"");
 for(const x of ds){if(bao&&++n%25===0){bao(Math.round(n*100/ds.length));await new Promise(k=>setTimeout(k))}const ng=x.ngat?"<w:pageBreakBefore/>":"";switch(x.k){
  case"h1":than+=wp(wDoan(x.s),"Heading1",ng);break;case"h2":than+=wp(wDoan(x.s),"Heading2");break;case"muc":than+=wp(wDoan(x.s),"Heading3");break;
  case"nho":than+=wp(wDoan(x.s),"Nho");break;case"canh":than+=wp(wr({t:"Chú ý: ",b:1})+wDoan(x.s),"Canh");break;case"gach":than+=wp(wr({t:"– "})+wDoan(x.s),"Gach");break;
  case"loi":than+=wp(wr({t:x.n+". ",b:1})+wDoan(x.s),"Loi");break;case"cau":than+=wp(wDoan(x.s),"Cau");break;case"da":than+=wp(wDoan(x.s),"DapAn");break;
  case"chon":for(const s of x.ds)than+=wp(wDoan(s),"Gach");break;
  case"ai":than+=wp(wr({t:x.ai,b:1})+(x.luc?wr({t:"  "+x.luc},'<w:color w:val="64748B"/><w:sz w:val="20"/>'):""),"Ai");break;
  case"mucluc":than+=wp(wr({t:"Mục lục"}),"Heading2")+x.ds.map(s=>wp(wr({t:s}),"Gach")).join("");break;
  case"bangke":{const c=x.dau.length,w=Math.floor(RONG/c);than+=`<w:tbl><w:tblPr><w:tblW w:w="${w*c}" w:type="dxa"/><w:tblBorders>${vien("94A3B8",1)}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(c)}</w:tblGrid><w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${x.dau.map(s=>oBang(wp(wDoan(s,"<w:b/>"),"O"),w,"E0E7FF")).join("")}</w:tr>${x.hang.map(r=>`<w:tr><w:trPr><w:cantSplit/></w:trPr>${Array.from({length:c},(_,i)=>oBang(wp(wDoan(r[i]||""),"O"),w)).join("")}</w:tr>`).join("")}</w:tbl>${wp("","O")}`;break}
  case"hinh":{const g=new DOMParser().parseFromString(svgSach(x.sp),"text/html").querySelector("svg");const cao=Math.round(+g.getAttribute("viewBox").split(" ")[3]*3);g.setAttribute("width",1200);g.setAttribute("height",cao);const s=new XMLSerializer().serializeToString(g);const a=await raAnh("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s),1200,cao);hinh.push(a.b);than+=anhW(hinh.length,360,cao*.3,"Hình minh họa");break}
  case"anh":{const a=await raAnh(x.u);hinh.push(a.b);const k=Math.min(480/a.w,560/a.h,1);than+=anhW(hinh.length,a.w*k,a.h*k,"Ảnh đề bài");break}
  default:than+=wp(wDoan(x.s))}}
 const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"',DX='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',RL="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
 const kieu=(id,ten,p,r,dua="Normal")=>`<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${ten}"/><w:basedOn w:val="${dua}"/><w:qFormat/><w:pPr>${p}</w:pPr><w:rPr>${r}</w:rPr></w:style>`,kc=(a,b)=>`<w:spacing w:before="${a}" w:after="${b}" w:line="276" w:lineRule="auto"/>`,le=(l,h)=>`<w:ind w:left="${l}"${h?` w:hanging="${h}"`:""}/>`,co=n=>`<w:sz w:val="${n}"/><w:szCs w:val="${n}"/>`,mau=c=>`<w:color w:val="${c}"/>`,canh=c=>`<w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="${c}"/></w:pBdr>`,nen=c=>`<w:shd w:val="clear" w:color="auto" w:fill="${c}"/>`;
 const styles=`${DX}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>${co(26)}<w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>${kc(0,100)}</w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
${kieu("Title","Title",`${kc(120,120)}<w:jc w:val="center"/>`,"<w:b/>"+mau("1E3A8A")+co(36))}${kieu("Giua","Giua",`${kc(0,60)}<w:jc w:val="center"/>`,mau("475569")+co(24))}
${kieu("Heading1","heading 1",`<w:keepNext/>${kc(360,120)}<w:outlineLvl w:val="0"/>`,"<w:b/>"+mau("1E3A8A")+co(32))}${kieu("Heading2","heading 2",`<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="A5B4FC"/></w:pBdr>${kc(240,100)}<w:outlineLvl w:val="1"/>`,"<w:b/>"+mau("3730A3")+co(28))}${kieu("Heading3","heading 3",`<w:keepNext/>${kc(160,60)}<w:outlineLvl w:val="2"/>`,"<w:b/>"+mau("0F172A")+co(26))}
${kieu("Nho","Ghi nho",canh("4F46E5")+nen("EEF2FF")+kc(60,80)+le(200),"")}${kieu("Canh","Chu y",canh("D97706")+nen("FEF9C3")+kc(60,80)+le(200),"")}${kieu("Gach","Gach dau dong",kc(0,60)+le(360,200),"")}${kieu("Loi","Loi giang",kc(0,100)+le(360,360)+'<w:jc w:val="both"/>',"")}${kieu("Cau","Cau hoi",`<w:keepNext/>${kc(140,60)}`,"")}${kieu("DapAn","Dap an",canh("059669")+nen("ECFDF5")+kc(40,100)+le(360),"")}${kieu("Ai","Nguoi noi",`<w:keepNext/>${kc(200,40)}`,mau("3730A3"))}${kieu("Hinh","Hinh",`${kc(80,120)}<w:jc w:val="center"/>`,"")}${kieu("O","O bang",kc(30,30),co(24))}</w:styles>`;
 const fld=c=>`<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${c} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
 const them=(ten,d)=>tep.push([ten,typeof d==="string"?new TextEncoder().encode(d):d]);
 them("[Content_Types].xml",`${DX}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>`);
 them("_rels/.rels",`${DX}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RL}/officeDocument" Target="word/document.xml"/></Relationships>`);
 them("word/document.xml",`${DX}<w:document ${NS}><w:body>${than}<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="851" w:bottom="1134" w:left="1701" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`);
 them("word/styles.xml",styles);
 them("word/footer1.xml",`${DX}<w:ftr ${NS}><w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="${RONG}"/></w:tabs></w:pPr><w:r><w:rPr>${mau("64748B")+co(20)}</w:rPr><w:t xml:space="preserve">${H(t.chan)}</w:t></w:r><w:r><w:tab/></w:r>${fld("PAGE")}</w:p></w:ftr>`);
 them("word/_rels/document.xml.rels",`${DX}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RL}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${RL}/footer" Target="footer1.xml"/>${hinh.map((_,i)=>`<Relationship Id="rId${i+11}" Type="${RL}/image" Target="media/hinh${i+1}.png"/>`).join("")}</Relationships>`);
 hinh.forEach((b,i)=>them(`word/media/hinh${i+1}.png`,b));return zip(tep)}
/* tệp zip không nén, đủ cho Word */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=~0;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return~c>>>0}})();
function zip(tep){const ra=[],muc=[];let vt=0;const d=new Date(),gio=d.getHours()<<11|d.getMinutes()<<5,ng=(d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate();
 const ghi=(ky,ds)=>{const a=new Uint8Array(4+ds.reduce((s,[n])=>s+n,0)),v=new DataView(a.buffer);v.setUint32(0,ky,true);let p=4;for(const[n,x]of ds){n===2?v.setUint16(p,x,true):v.setUint32(p,x,true);p+=n}return a};
 for(const[ten,b]of tep){const t=new TextEncoder().encode(ten),c=CRC(b),ch=[[2,20],[2,2048],[2,0],[2,gio],[2,ng],[4,c],[4,b.length],[4,b.length],[2,t.length],[2,0]],g=ghi(0x04034b50,ch);ra.push(g,t,b);muc.push(ghi(0x02014b50,[[2,20],...ch,[2,0],[2,0],[2,0],[4,0],[4,vt]]),t);vt+=g.length+t.length+b.length}
 const dai=muc.reduce((s,x)=>s+x.length,0);return new Blob([...ra,...muc,ghi(0x06054b50,[[2,0],[2,0],[2,tep.length],[2,tep.length],[4,dai],[4,vt],[2,0]])],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})}

/* ---------- Màn hình xem trước, nút PDF và Word ---------- */
function mo(ds,t){if(typeof pauseLesson==="function")pauseLesson();QA(".xk").forEach(x=>x.remove());const d=document.createElement("div");d.className="xk";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Xem trước tài liệu");
 d.innerHTML=`<div class="xk-b"><button class="btn" type="button" id="xD">← Quay lại</button><button class="btn pri" type="button" id="xP">🖨 PDF, in</button><button class="btn pri" type="button" id="xW">⬇ Word</button></div><div class="xk-s" role="status" id="xS">Bấm PDF, in rồi chọn Lưu thành PDF. Bấm Word để tải tệp sửa được.</div><article class="xt">${bia(t)}${html(ds)}<footer>${H(t.chan)}</footer></article>`;
 document.body.appendChild(d);document.body.classList.add("co-xk");const cu=document.title;const dong=()=>{d.remove();document.body.classList.remove("co-xk");document.removeEventListener("keydown",esc)},esc=e=>{if(e.key==="Escape")dong()};document.addEventListener("keydown",esc);
 Q("#xD",d).onclick=dong;Q("#xD",d).focus({preventScroll:true});
 Q("#xP",d).onclick=async()=>{document.title=tenTep(t.ten);try{await document.fonts.ready}catch(e){}window.print();setTimeout(()=>{document.title=cu},1500)};
 Q("#xW",d).onclick=async()=>{const b=Q("#xW",d),s=Q("#xS",d);b.disabled=true;s.textContent="Đang dựng tệp Word";try{const f=await docx(ds,t,n=>{s.textContent=`Đang dựng tệp Word ${n}%`}),a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=tenTep(t.ten)+".docx";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);s.textContent="Đã tải "+tenTep(t.ten)+".docx"}catch(e){s.textContent="Chưa dựng được tệp Word: "+String(e.message||e).slice(0,120)}b.disabled=false}}
const chanTrang=()=>APP.code+" · Nguyên Đạo Apps";
/* danh sách chương, bài chung cho hai môn */
const muc=()=>(TOAN?CHAPTERS.map(c=>({id:c.id,t:`Chương ${c.id}. ${c.t}`,L:c.L.map(([n,t])=>["b"+n,`Bài ${n}. ${t}`])})):UNITS.map(u=>({id:u.id,t:u.t,L:u.L.map(([i,t])=>[i,t])}))).map(c=>({...c,L:c.L.filter(([i])=>LESSONS[i])})).filter(c=>c.L.length);
const PHAN=[["ly","Lý thuyết trọng tâm",1],["hinh",TOAN?"Hình vẽ":"Bảng từ, ví dụ minh họa",1],["the",TOAN?"Công thức cần nhớ, mẹo tránh bẫy":"Thẻ ghi nhớ",1],["giang","Lời giảng đầy đủ",1],["cau","Câu hỏi củng cố",1],["da","Đáp án, lời giải",1],...(TOAN?[["polya","Bài toán mẫu giải theo 4 bước",0]]:[]),["de","Đề luyện thi",0]];
function chon(bai){const M=muc(),d=document.createElement("div");d.className="modal nc-hop";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
 d.innerHTML=`<div><h3 style="margin-top:0">📄 Xuất lý thuyết và bài giảng</h3><label class="nc-f">Phạm vi<select id="xR">${bai?`<option value="b:${bai}">Bài này: ${H(soBai(bai)+LESSONS[bai].t)}</option>`:""}<option value="tat">Cả sách (${M.reduce((a,c)=>a+c.L.length,0)} bài)</option>${M.map(c=>`<optgroup label="${H(c.t)}"><option value="c:${c.id}">${H(TOAN?"Cả chương "+c.id:"Cả "+c.t)}</option>${c.L.map(([i,t])=>i===bai?"":`<option value="b:${i}">${H(t)}</option>`).join("")}</optgroup>`).join("")}</select></label>
 <fieldset class="x-fs"><legend>Nội dung</legend>${PHAN.map(([k,t,m])=>`<label class="nc-ck"><input type="checkbox" data-p="${k}" ${m?"checked":""}><span>${t}</span></label>`).join("")}</fieldset><div class="nc-fix" id="xL" role="alert" hidden>Hãy chọn ít nhất một nội dung.</div>
 <div class="row" style="margin-top:12px"><button class="btn pri" type="button" id="xO">Xem trước</button><button class="btn" type="button" id="xX">Đóng</button></div></div>`;document.body.appendChild(d);
 const dong=()=>{d.remove();document.removeEventListener("keydown",esc)},esc=e=>{if(e.key==="Escape")dong()};document.addEventListener("keydown",esc);d.onclick=e=>{if(e.target===d)dong()};Q("#xX",d).onclick=dong;Q("#xR",d).focus({preventScroll:true});
 Q("#xO",d).onclick=()=>{const o={};QA("[data-p]",d).forEach(x=>o[x.dataset.p]=x.checked);const r=Q("#xR",d).value;const g=taiLieu(r,o);if(!g){Q("#xL",d).hidden=false;return}const b=Q("#xO",d);b.disabled=true;b.textContent="Đang dựng";setTimeout(()=>{dong();mo(g.ds,g.t)},30)}}
const thuoc=(x,c)=>(TOAN?x.ch:x.u)==c.id;
function taiLieu(r,o){if(!Object.keys(o).some(k=>o[k]&&k!=="da"&&k!=="hinh"))return null;const M=muc();let ch,ten;const mot=r.startsWith("b:");
 if(r==="tat"){ch=M;ten="Lý thuyết và bài giảng "+(TOAN?"Toán ":"Tiếng Anh ")+APP.grade}else if(mot){const i=r.slice(2);ch=[{...M.find(c=>c.L.some(x=>x[0]===i)),L:[[i]]}];ten=soBai(i)+LESSONS[i].t}else{ch=M.filter(c=>c.id==r.slice(2));ten=ch[0].t}
 const ds=[],co=o.ly||o.the||o.giang||o.cau;if(!mot&&co)ds.push({k:"mucluc",ds:ch.flatMap(c=>r==="tat"?[c.t.toUpperCase(),...c.L.map(x=>x[1])]:c.L.map(x=>x[1]))});
 ch.forEach((c,ci)=>{if(co){if(r==="tat")ds.push({k:"h1",s:c.t,ngat:1});c.L.forEach(([i],j)=>{const b=khoiBai(i,o);if(mot)b.shift();else if(j||r!=="tat")b[0].ngat=1;ds.push(...b)})}
  if(o.the&&!mot){const le=CARDS.filter(x=>thuoc(x,c)&&!LESSONS[x.l]);if(le.length){ds.push({k:"h2",s:TOAN?"Công thức cần nhớ của chương":"Thẻ ghi nhớ của Unit"});le.forEach(x=>the(x,ds))}}
  if(o.polya&&TOAN){const P=PROBS.filter(p=>p.ch==c.id);if(P.length){ds.push({k:"h1",s:"Bài toán mẫu"+(r==="tat"?" chương "+c.id:""),ngat:co?1:0});P.forEach((p,i)=>ds.push(...khoiPolya(p,i+1)))}}});
 if(o.the&&mot){const i=r.slice(2),c=ch[0];if(!CARDS.some(x=>x.l===i)){const le=CARDS.filter(x=>thuoc(x,c)&&!x.l);if(le.length){ds.push({k:"h2",s:TOAN?"Công thức cần nhớ của chương "+c.id:"Thẻ ghi nhớ của Unit "+c.id});le.forEach(x=>the(x,ds))}}}
 if(o.de)ds.push(...khoiDe(o));
 return{ds,t:{tren:CURR.book,ten,phu:(mot?ch[0].t+" · ":"")+"Ngày xuất "+NGAY(),chan:chanTrang()}}}
/* buổi học với giáo viên AI */
function hoiThoai(ds,o){if(!ds.length)return toast("Chưa có nội dung để xuất");const ra=[];for(const x of ds){const luc=x.luc?new Date(x.luc).toLocaleString("vi-VN",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit",year:"numeric"}):"";
  if(x.role==="user"){ra.push({k:"ai",ai:o.hs+" hỏi",luc});if(x.anh)ra.push({k:"anh",u:x.anh});ra.push({k:"p",s:x.content.replace(/[{}$]/g,"")});continue}
  ra.push({k:"ai",ai:o.gv+" (AI) giảng",luc});
  if(o.toan){for(const b of GVToan.khoi(x.content)){if(b.k==="noi")b.t.split("\n").forEach(s=>s.trim()&&ra.push({k:"p",s}));else if(b.k==="bang")b.ds.forEach(s=>ra.push({k:"nho",s}));else if(b.sp)ra.push({k:"hinh",sp:b.sp})}}
  else{const[l,s]=x.content.split(/\n?\s*(?:SỬA|SUA)\s*:/i);l.split("\n").forEach(z=>z.trim()&&ra.push({k:"p",s:z.trim()}));if(s)ra.push({k:"canh",s:"Sửa câu: "+s.trim().replace("|","·")})}}
 ra.push({k:"canh",s:"Nội dung do giáo viên AI trả lời, có thể sai. Hãy kiểm tra lại với sách giáo khoa hoặc thầy cô."});
 mo(ra,{tren:CURR.book,ten:o.ten?"Buổi học: "+o.ten:"Buổi học với giáo viên AI",phu:o.gv+" · Ngày xuất "+NGAY(),chan:chanTrang()})}
window.GVXuat={chon,hoiThoai,_thu:{taiLieu,docx,omml,html,PHAN,muc}};
})();
