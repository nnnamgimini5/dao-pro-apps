/* TL-12 · Phần môn Toán của Nói chuyện: đọc công thức LaTeX thành lời, tách lời nói / bảng / hình, kiểm tra hình AI vẽ. */
(function(){
"use strict";
const H=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

/* ---------- LaTeX thành lời đọc ---------- */
const CH={ /* [Việt, Anh] */
 "+":["cộng","plus"],"=":["bằng","equals"],"<":["nhỏ hơn","is less than"],">":["lớn hơn","is greater than"],":":["chia","divided by"],"/":["trên","over"],"*":["nhân","times"],
 cdot:["nhân","times"],times:["nhân","times"],div:["chia","divided by"],ne:["khác","is not equal to"],neq:["khác","is not equal to"],le:["nhỏ hơn hoặc bằng","is less than or equal to"],leq:["nhỏ hơn hoặc bằng","is less than or equal to"],leqslant:["nhỏ hơn hoặc bằng","is less than or equal to"],ge:["lớn hơn hoặc bằng","is greater than or equal to"],geq:["lớn hơn hoặc bằng","is greater than or equal to"],geqslant:["lớn hơn hoặc bằng","is greater than or equal to"],
 approx:["xấp xỉ","is approximately"],pm:["cộng trừ","plus or minus"],mp:["trừ cộng","minus or plus"],Rightarrow:["suy ra","implies"],implies:["suy ra","implies"],Leftrightarrow:["tương đương","if and only if"],iff:["tương đương","if and only if"],to:["đến","to"],rightarrow:["đến","to"],
 in:["thuộc","in"],notin:["không thuộc","not in"],subset:["là tập con của","is a subset of"],subseteq:["là tập con của","is a subset of"],cup:["hợp","union"],cap:["giao","intersection"],setminus:["trừ","minus"],varnothing:["tập rỗng","the empty set"],emptyset:["tập rỗng","the empty set"],forall:["với mọi","for all"],exists:["tồn tại","there exists"],
 infty:["vô cực","infinity"],parallel:["song song với","is parallel to"],perp:["vuông góc với","is perpendicular to"],backsim:["đồng dạng với","is similar to"],sim:["đồng dạng với","is similar to"],cong:["bằng","is congruent to"],triangle:["tam giác","triangle"],angle:["góc","angle"],"%":["phần trăm","percent"],circ:["độ","degrees"],sum:["tổng","the sum"],max:["giá trị lớn nhất","max"],min:["giá trị nhỏ nhất","min"],
 alpha:["an pha","alpha"],beta:["bê ta","beta"],gamma:["gam ma","gamma"],delta:["đen ta","delta"],Delta:["đen ta","delta"],varphi:["phi","phi"],phi:["phi","phi"],pi:["pi","pi"],Omega:["ô mê ga","omega"],omega:["ô mê ga","omega"],lambda:["lam đa","lambda"],theta:["tê ta","theta"],mu:["muy","mu"],
 sin:["sin","sine"],cos:["cos","cosine"],tan:["tang","tangent"],cot:["cô tang","cotangent"],log:["lóc","log"],dots:["vân vân","and so on"],ldots:["vân vân","and so on"],cdots:["vân vân","and so on"],vdots:["chia hết cho","is divisible by"]};
const BO=new Set(["left","right","displaystyle","big","Big","bigg","quad","qquad","limits","nolimits",","," ",";","!",":"]);
function tach(s){return s.match(/\\[A-Za-z]+|\\[\s\S]|\d+(?:(?:\{,\}|[.,])\d+)*|[A-Za-z]|\S/g)||[]}
function docToan(tex,l){const k=l==="en"?1:0,T=tach(String(tex).replace(/\\begin\{[a-z]*matrix\}|\\begin\{(cases|aligned|array)\}(\{[lcr|]*\})?/g," \\batdau ").replace(/\\end\{[a-z*]+\}/g," \\het "));let i=0;
 const w=(v,e)=>k?e:v,don=a=>/^[\p{L}\d]+(?: phẩy \d+| point \d+)?$/u.test(a.trim());
 const nhom=()=>{if(T[i]==="{"){i++;const r=day("}");i++;return r}const t=T[i++];return t===undefined?"":mot(t,[])};
 const tho=()=>{if(T[i]!=="{"){return T[i++]||""}let d=0,r="";for(;i<T.length;i++){const t=T[i];if(t==="{"&&d++===0)continue;if(t==="}"&&--d===0){i++;break}r+=/^\\[ ,;]/.test(t)?" ":t}return r};
 const chu=s=>s.replace(/\\[a-zA-Z]+/g,x=>(CH[x.slice(1)]||[x.slice(1),x.slice(1)])[k]+" ").replace(/([A-Z])(?=[A-Z])/g,"$1 ");
 function mot(t,ra){
  if(/^\d/.test(t))return t.replace("{,}",",").replace(/^(\d{1,3})((?:\.\d{3})+)(?=,|$)/,m=>m.replace(/\./g,"")).replace(/[.,]/g,w(" phẩy "," point "));
  if(t==="-"||t==="−"){const c=ra.length?ra[ra.length-1]:"";return !c||c==="("||c===","||Object.values(CH).some(x=>x[k]===c&&!/^(độ|degrees|phần trăm|percent|pi|vô cực|infinity|tập rỗng)$/.test(c)&&!/ta$|pha$|đa$/.test(c))?w("âm","negative"):w("trừ","minus")}
  if(t[0]!=="\\")return CH[t]?CH[t][k]:t;
  const n=t.slice(1);if(BO.has(n))return"";
  if(/^[dt]?frac$/.test(n)){const a=nhom(),b=nhom();return don(a)&&don(b)&&/^\d+$/.test(a+b)?(k?`${a} over ${b}`:`${a} phần ${b}`):`${a}${don(a)?"":","} ${w("trên","over")} ${b}${don(b)?"":","}`}
  if(n==="sqrt"){let c=2;if(T[i]==="["){i++;c="";while(T[i]&&T[i]!=="]")c+=T[i++];i++}const a=nhom();return c==2?`${w("căn bậc hai của","the square root of")} ${a}${don(a)?"":","}`:k?`the ${c==3?"cube":c+"th"} root of ${a}`:`căn bậc ${c==3?"ba":c} của ${a}`}
  if(n==="vec"||n==="overrightarrow")return w("véc tơ ","vector ")+chu(tho());
  if(n==="overline"||n==="bar"){const a=tho();return /^[A-Z]{2}$/.test(a)?chu(a):chu(a)+w(" gạch ngang"," bar")}
  if(n==="hat"||n==="widehat")return w("góc ","angle ")+chu(tho());
  if(n==="mathbb"||n==="mathcal"){return w("tập ","the set ")+tho()}
  if(/^(text|mathrm|mathbf|textbf|operatorname|mathit)$/.test(n))return tho();
  if(n==="underset"||n==="overset"){nhom();return nhom()}
  if(n==="mid")return trongNgoac?w("sao cho","such that"):w("là ước của","divides");
  if(n==="batdau"){const h=day("\\het");i++;return w("hệ gồm ","the system ")+h}
  if(n==="\\")return w(", và",", and");if(n==="{")return"";if(n==="}")return"";
  return CH[n]?CH[n][k]:/^[A-Za-z]+$/.test(n)?n:""}
 let trongNgoac=0;
 function day(dung){const ra=[];while(i<T.length&&T[i]!==dung){let t=T[i++];
   if(t==="\\left"||t==="\\right"||t==="&"){if(T[i]===".")i++;continue}
   if(t==="\\{"){trongNgoac++;continue}if(t==="\\}"){trongNgoac--;continue}
   if(t==="|"){let d=0,j=i;for(;j<T.length;j++){if(T[j]==="{")d++;else if(T[j]==="}"){if(!d)break;d--}else if(T[j]==="|"&&!d)break}
     if(T[j]==="|"){const vec=/^\\(vec|overrightarrow)$/.test(T[i]);const a=day("|");i++;ra.push((vec?w("độ dài ","the length of "):w("giá trị tuyệt đối của ","the absolute value of "))+a);if(!don(a))ra.push(",")}continue}
   if(t==="("||t==="["){const truoc=ra[ra.length-1]||"",a=day(t==="("?")":"]")||"";const dau=T[i]===undefined?"":(i++,T[i-1]);let x;
     if(t==="("&&/^[fghFPQ]$/.test(truoc)&&dau===")")x=(k?"of ":"")+a;else if(don(a))x=a;else x=", "+a+","+(T[i]==="^"?w(" tất cả"," all"):"");ra.push(x);continue}
   if(t===")"||t==="]")continue;
   if(t===";"||t===","){ra.push(",");continue}
   if(t==="'"){ra.push(w("phẩy","prime"));continue}
   if(t==="{"){ra.push(day("}"));i++;continue}
   if(t==="^"||t==="_"){let mu="",duoi="";const lay=q=>{if(q==="^"){const s=T[i]==="{"?"":T[i];mu=(s==="'"?(i++,"'"):nhom())}else duoi=nhom()};lay(t);if(T[i]==="^"||T[i]==="_")lay(T[i++]);
     const c=ra[ra.length-1]||"";if(mu&&duoi&&/^[CA]$/.test(c)){ra[ra.length-1]=k?`${c==="C"?"combinations":"permutations"} of ${duoi} taken ${mu}`:`${c==="C"?"tổ hợp":"chỉnh hợp"} chập ${mu} của ${duoi}`;continue}
     if(duoi)ra.push(duoi);if(mu){const g=CH.circ[k];ra.push(mu===g?g:mu==="'"?w("phẩy","prime"):mu==="2"?w("bình phương","squared"):mu==="3"?w("lập phương","cubed"):k?`to the power of ${mu}`:`mũ ${mu}`)}continue}
   if(/^[A-Z]$/.test(t)&&/^[A-Z]$/.test(T[i]||"")){let c=t;while(/^[A-Z]$/.test(T[i]||""))c+=" "+T[i++];ra.push(c);continue}
   const x=mot(t,ra);if(x)ra.push(x)}
  return ra.join(" ").replace(/\s+/g," ").replace(/ ,/g,",").replace(/(,\s*)+/g,", ").replace(/,\s*(tất cả|all)\b/g," $1").trim().replace(/^, /,"").replace(/,$/,"")}
 return day(null)}

/* Ký hiệu gõ thẳng trong lời nói, ngoài dấu $ */
const KY=[[/²/g,"bình phương","squared"],[/³/g,"lập phương","cubed"],[/√/g,"căn bậc hai của","square root of"],[/≤/g,"nhỏ hơn hoặc bằng","is at most"],[/≥/g,"lớn hơn hoặc bằng","is at least"],[/≠/g,"khác","is not"],[/°/g,"độ","degrees"],[/±/g,"cộng trừ","plus or minus"],[/[×·]/g,"nhân","times"],[/÷/g,"chia","divided by"],[/=/g,"bằng","equals"],[/⇒/g,"suy ra","implies"],[/Δ/g,"đen ta","delta"],[/π/g,"pi","pi"],[/%/g,"phần trăm","percent"],[/∠/g,"góc","angle"],[/[△∆]/g,"tam giác","triangle"],[/⊥/g,"vuông góc với","perpendicular to"],[/∥/g,"song song với","parallel to"]];
/* Đổi cả đoạn có $...$ thành lời; phần trong « » đọc tiếng Anh */
function loiDoc(s,l,dangAnh){let en=!!dangAnh;return s.split(/(\$\$?[^$]+\$?\$)/).map((p,i)=>{const g=en?"en":l;if(i%2)return" "+docToan(p.replace(/^\$+|\$+$/g,""),g)+" ";let ra="";for(const m of p.split(/([«»])/)){if(m==="«")en=true;else if(m==="»")en=false;const kk=(en?"en":l)==="en"?2:1;ra+=m.length>1||!/[«»]/.test(m)?KY.reduce((a,x)=>a.replace(x[0]," "+x[kk]+" "),m):m}return ra}).join("").replace(/[ \t]+/g," ").replace(/ ([.,;:!?»])/g,"$1").replace(/,\s*([.;:!?,])/g,"$1").replace(/« /g,"«")}
const chuan=s=>s.replace(/\\\(|\\\)/g,"$").replace(/\\\[|\\\]/g,"$$$$");

/* ---------- Hình do AI mô tả: chỉ nhận số, màu và chữ an toàn ---------- */
const MAU=/^(#[0-9a-f]{3,8}|[a-z]{3,20})$/i,HAM=/^(?:\s|\d+(?:\.\d+)?|x|\*\*|[-+*/(),]|sin|cos|tan|sqrt|abs|pow|PI|E|exp|log)+$/;
function locHinh(o){if(!o||typeof o!=="object"||!Array.isArray(o.items))return null;const so=(v,d)=>{v=+v;return isFinite(v)&&Math.abs(v)<1e6?v:d},diem=p=>Array.isArray(p)&&p.length>1&&isFinite(+p[0])&&isFinite(+p[1])?[so(p[0],0),so(p[1],0)]:null,mau=v=>typeof v==="string"&&MAU.test(v)?v:undefined,nhan=v=>v===undefined||v===null||v===""?undefined:H(String(v).replace(/\$/g,"").slice(0,60));
 const items=[];for(const x of o.items.slice(0,60)){if(!x)continue;const c={t:x.t,c:mau(x.c),fill:mau(x.fill),l:nhan(x.l),dash:!!x.dash||undefined,w:x.w?Math.min(6,so(x.w,2.4)):undefined};
  switch(x.t){case"pt":c.x=so(x.x);c.y=so(x.y);if(x.dx!==undefined)c.dx=so(x.dx,7);if(x.dy!==undefined)c.dy=so(x.dy,-7);if(c.x===undefined||c.y===undefined)continue;break;
   case"seg":case"vec":c.a=diem(x.a);c.b=diem(x.b);if(!c.a||!c.b)continue;break;
   case"poly":c.pts=(Array.isArray(x.pts)?x.pts:[]).map(diem);if(c.pts.length<3||c.pts.includes(null))continue;break;
   case"circ":c.o=diem(x.o);c.r=so(x.r);if(!c.o||!(c.r>0))continue;break;
   case"arc":c.o=diem(x.o);c.r=so(x.r);c.from=so(x.from,0);c.to=so(x.to,90);if(!c.o||!(c.r>0))continue;break;
   case"txt":c.x=so(x.x);c.y=so(x.y);c.s=nhan(x.s);if(c.x===undefined||c.y===undefined||!c.s)continue;c.c=c.c||"#1e293b";break;
   case"ln":c.abc=(Array.isArray(x.abc)?x.abc:[]).map(v=>so(v));if(c.abc.length!==3||c.abc.includes(undefined)||(!c.abc[0]&&!c.abc[1]))continue;break;
   case"fn":{const f=String(x.f||"").replace(/\^/g,"**").replace(/Math\./g,"");if(!f||f.length>120||!HAM.test(f))continue;c.f=f;const kx=diem(x.x);if(kx)c.x=kx;break}
   default:continue}
  items.push(c)}
 if(!items.length)return null;let xr=diem(o.xr)||[0,8],yr=diem(o.yr)||[0,6];if(!(xr[1]>xr[0])||!(yr[1]>yr[0]))return null;
 const truc=o.axes===true||items.some(x=>x.t==="fn");if(!truc){/* hình học: hai trục cùng tỉ lệ, khung 4:3 */const a=xr[1]-xr[0],b=yr[1]-yr[0];if(a/b<4/3){const t=(b*4/3-a)/2;xr=[xr[0]-t,xr[1]+t]}else{const t=(a*.75-b)/2;yr=[yr[0]-t,yr[1]+t]}}
 return{xr,yr,grid:truc,axes:truc,items}}

/* ---------- Tách câu trả lời: lời nói, dòng BẢNG, dòng HÌNH ---------- */
const DAU=[["BẢNG:","bang"],["HÌNH:","hinh"]];
const loaiDong=d=>{const t=d.trimStart().replace(/^[*_\s]+/,"").normalize("NFC").toUpperCase();for(const[a,k]of DAU)if(t.startsWith(a))return k;return null};
const than=d=>{const t=d.normalize("NFC");return t.slice(t.indexOf(":")+1).replace(/^[*_\s]+/,"").trim()};
const docHinh=s=>{try{return locHinh(JSON.parse(s.replace(/^`+(json)?|`+$/g,"")))}catch(e){return null}};
function khoi(ra){const kq=[];for(const d of chuan(ra).split("\n")){const k=loaiDong(d),c=kq[kq.length-1];
  if(k==="bang"){const t=than(d);if(!t)continue;c&&c.k==="bang"?c.ds.push(t):kq.push({k:"bang",ds:[t]})}
  else if(k==="hinh"){const sp=docHinh(than(d));kq.push({k:"hinh",sp})}
  else if(c&&c.k==="noi")c.t+="\n"+d;else if(d.trim())kq.push({k:"noi",t:d})}
 return kq.map(x=>x.k==="noi"?{k:"noi",t:x.t.replace(/\n{2,}/g,"\n").trim()}:x).filter(x=>x.k!=="noi"||x.t)}
/* Bộ tách theo dòng chữ đang chạy: gọi noi(đoạn lời đã đổi thành lời đọc), bang(dòng), hinh(hình) đúng thứ tự */
function dong(nen,g){let dem="",dau=true,anhNgu=false;
 const noi=s=>{if(!s)return;const x=loiDoc(s,nen,anhNgu);for(const c of s)if(c==="«")anhNgu=true;else if(c==="»"||c==="\n")anhNgu=false;g.noi(x)};
 return(s,het)=>{dem=chuan(dem+s);for(;;){const n=dem.indexOf("\n");
   if(dau){const t=dem.trimStart().replace(/^[*_]+/,"").normalize("NFC").toUpperCase(),k=loaiDong(dem);
    if(k){if(n<0&&!het)return;const d=n<0?dem:dem.slice(0,n);dem=n<0?"":dem.slice(n+1);k==="bang"?than(d)&&g.bang(than(d)):g.hinh(docHinh(than(d)));if(!dem)return;continue}
    if(n<0&&!het&&(t.length<5&&(t===""||DAU.some(([a])=>a.startsWith(t)))))return;dau=false}
   if(n>=0){noi(dem.slice(0,n+1));dem=dem.slice(n+1);dau=true;if(!dem)break;continue}
   if(het){noi(dem);dem="";break}
   /* chưa hết dòng: giữ lại công thức chưa đóng dấu $ và từ đang viết dở */
   let c=dem.length;if((dem.match(/\$/g)||[]).length%2)c=dem.lastIndexOf("$");const b=dem.slice(0,c).search(/\S*$/);if(!/\$$/.test(dem.slice(0,c)))c=b;else if(/\$$/.test(dem)&&c===dem.length)c=dem.slice(0,-1).lastIndexOf("$");
   if(c>0){noi(dem.slice(0,c));dem=dem.slice(c)}break}}}

/* Hiện chữ có công thức */
const K=(t,d)=>{try{return window.katex.renderToString(t,{displayMode:!!d,throwOnError:false,strict:false})}catch(e){return H(t)}};
const hien=s=>chuan(s).split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map((p,i)=>i%2?K(p.replace(/^\$+|\$+$/g,""),p.startsWith("$$")):H(p.replace(/\$[^$]*$/,"")).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/[«»]/g,"")).join("");
window.GVToan={docToan,loiDoc,locHinh,khoi,dong,hien,chuan};
})();
