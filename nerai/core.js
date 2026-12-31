// 設定狙いツール 共通処理（ブラウザ・node両用）
(function(root){
'use strict';
const WIN=[['zen','前日'],['d2','2日間'],['d3','3日間'],['d6','6日間'],['matsu','前回日末尾'],['dou','前回同日'],['you','前回曜日']];
const MET=[['g','回転'],['bb','BB'],['rb','RB'],['gs','合算']];
const DIR=[['y','良'],['w','悪']];
// 順位配列の並び：窓×指標×良悪（56個）。0=空白（同順位・データなし）
const RANK_KEYS=[];for(const w of WIN)for(const m of MET)for(const d of DIR)RANK_KEYS.push(w[0]+'_'+m[0]+'_'+d[0]);
const RANK_LABEL=k=>{const[w,m,d]=k.split('_');return WIN.find(x=>x[0]===w)[1]+MET.find(x=>x[0]===m)[1]+(d==='y'?'良':'悪')+'順'};

// nana-press で確率を確認したジャグラーのまとめ（同じ確率の別名）
const DEF_GROUPS={'SアイムジャグラーEX-TP':'アイムジャグラー','アイムジャグラーEX-TP':'アイムジャグラー','ネオアイムジャグラーEX':'アイムジャグラー','SアイムジャグラーEX':'アイムジャグラー','アイムジャグラーEX':'アイムジャグラー',
 'マイジャグラーV':'マイジャグラー','マイジャグラーVI':'マイジャグラー'};
// ノーマルと分かる機種だけノーマル、それ以外はAT
const DEF_NORMAL=['ジャグラー','ハナビ','クランキー','ディスクアップ','ボーナストリガー','SHAKE','バーサス','ニューパルサー','ハナハナ','花火'];
const DEF_NORMAL_EXCEPT=['スマスロ ハナビ','スマスロハナビ'];
// 旧サイト側の名前 → 正式名（""は「重複したら相手側の名前を残す」）
const DEF_ALIAS={'東京喰種':'L東京喰種','戦国乙女5':'L戦国乙女5 業火を穿つ宿焔の双刃','カバネリ海門決戦':'スマスロ 甲鉄城のカバネリ 海門決戦','ソードアートオンライン':'スロット ソードアート・オンラインII',
 'リコリス・リコイル':'スマスロ リコリス・リコイル','とある魔術の禁書目録2':'スマスロ とある魔術の禁書目録2','青春ブタ野郎はバニーガール先輩の夢を見ない':'L青春ブタ野郎はバニーガール先輩の夢を見ない','アイムジャグラーEX-TP':''};

const nz=s=>String(s==null?'':s).normalize('NFKC').replace(/\s+/g,' ').trim();
const normStore=s=>nz(s).replace(/店$/,'');
const FIX_ALIAS={'甲鉄城のカバネリ 海門(うなと)決戦':'スマスロ 甲鉄城のカバネリ 海門決戦','アイムジャグラーEX-TP':'SアイムジャグラーEX-TP','甲鉄城のカバネリ':'パチスロ 甲鉄城のカバネリ','ミリオンゴッド‐神々の軌跡‐':'スマスロ ミリオンゴッド-神々の軌跡-'};
const FIXN={};for(const k in FIX_ALIAS)FIXN[nz(k)]=nz(FIX_ALIAS[k]);
const mKey=s=>nz(s).replace(/[‐‑‒–—―−ｰ]/g,'-').replace(/[〜～]/g,'~').replace(/^(スマスロ ?|Lパチスロ ?|パチスロ ?|スロット ?|L ?|S ?)/,'').replace(/\s+/g,'');
let KC=new WeakMap();
function keyMap(set){const k=set&&set.known;if(!k)return null;let m=KC.get(k);if(m)return m;m=new Map();for(const n of k){const x=mKey(n);if(!x)continue;const o=m.get(x);m.set(x,o===undefined||o===n?n:null)}KC.set(k,m);return m}
function normMachineRaw(s,set){let m=nz(s);const a=set&&set.alias||{};if(a[m])m=nz(a[m]);if(FIXN[m])return FIXN[m];
 const km=keyMap(set);if(km){if(set.known.includes(m))return m;const x=km.get(mKey(m));if(x)return nz(x)}return m}
// 「2026/10/24 店舗名 データまとめ<TAB>機種<TAB>台番<TAB>回転<TAB>BB<TAB>RB」
function splitHead(p){if(p.length!==6)return null;const h=nz(p[0]).replace(/\s*データまとめ$/,'');const m=h.match(/^(\S+)\s+(.+)$/);if(!m||!normDate(m[1]))return null;return[m[1],m[2],...p.slice(1)]}
function normDate(s){s=nz(s);let m=s.match(/^(\d{4})[\/\-.年](\d{1,2})[\/\-.月](\d{1,2})日?/)||s.match(/^(\d{4})(\d{2})(\d{2})$/);
 if(!m)return null;const y=+m[1],mo=+m[2],d=+m[3];if(mo<1||mo>12||d<1||d>31)return null;
 const t=new Date(Date.UTC(y,mo-1,d));if(t.getUTCDate()!==d)return null;return y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
const num=s=>{s=nz(s).replace(/[,円G回]/g,'');if(s===''||s==='-')return NaN;/*未入力は0回と区別*/const v=Number(s);return Number.isFinite(v)?Math.round(v):NaN};
function splitLine(line,sep){if(sep==='\t')return line.split('\t');const out=[];let cur='',q=false;
 for(let i=0;i<line.length;i++){const c=line[i];if(q){if(c==='"'){if(line[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
  else if(c==='"')q=true;else if(c===','){out.push(cur);cur=''}else cur+=c}out.push(cur);return out}
const isNumT=x=>/^\d[\d,]*$/.test(nz(x));
function dateLast(line,sep){const C=[];if(sep==='\t')C.push(line.split('\t'));else C.push(splitLine(line,','));C.push(nz(line).split(' '));
 for(const c of C){const r=dateLast1(c.map(x=>nz(x).replace(/^"(.*)"$/,'$1')));if(r)return r}return null}
function dateLast1(q){q=q.slice();while(q.length&&q[q.length-1]==='')q.pop();const L=q.length;if(L<7)return null;let d=normDate(q[L-1]);
 if(!d){const m=q[L-1].match(/^(\d{1,2})[\/\-.月](\d{1,2})日?$/);if(m){const td=new Date(Date.now()+9*3600000).toISOString().slice(0,10),tom=addDay(td,1),y=+td.slice(0,4),md=String(+m[1]).padStart(2,'0')+'-'+String(+m[2]).padStart(2,'0');d=tom.slice(5)===md?tom:normDate(y+'/'+m[1]+'/'+m[2]);if(d&&d>tom)d=normDate((y-1)+'/'+m[1]+'/'+m[2])}}/* 年なしは日本時間の明日まで。年末の明日と年初の前年を区別 */
 if(!d)return null;const st=q[L-2];
 for(let i=1;i+3<L-2;i++)if(isNumT(q[i])&&isNumT(q[i+1])&&isNumT(q[i+2])&&isNumT(q[i+3]))return[d,st,q.slice(0,i).join(' '),q[i],q[i+1],q[i+2],q[i+3]];
 return null}
// ===== Grokの動画読み取りTSV（見出しあり）と名前合わせ =====
const GH={'店名':'s','店舗':'s','店舗名':'s','日付':'d','年月日':'d','機種名':'m','機種':'m','台番':'t','台番号':'t','BB':'bb','RB':'rb','G':'g','回転':'g','G数':'g','ゲーム数':'g'};
function grokHead(line){const p=line.split('\t').map(x=>nz(x).toUpperCase().replace(/^Ｇ$/,'G'));if(p.length<7)return null;const ix={};
 p.forEach((x,i)=>{const k=GH[x]||GH[nz(x)];if(k&&ix[k]==null)ix[k]=i});return['s','d','m','t','g','bb','rb'].every(k=>ix[k]!=null)?ix:null}
const trunc=s=>/(\.{2,}|…|‥)$/.test(nz(s));
const cutDots=s=>nz(s).replace(/(\.{2,}|…|‥)+$/,'').trim();
const stKey=s=>nz(s).replace(/店$/,'').replace(/^マルハン\s*/,'').replace(/\s+/g,'');
// 店名を登録済みの店に合わせる。返り値 {v:決まった名前|null, c:候補}
function matchStore(raw,set){const a=set&&set.alias||{},n=nz(raw);const ak=a['店:'+n]||a['店:'+normStore(n)];if(ak)return{v:ak,c:[ak]};
 const L=set&&set.stores||[];if(L.includes(normStore(n)))return{v:normStore(n),c:[normStore(n)]};const k=stKey(cutDots(n));if(!k)return{v:null,c:[]};
 let c=L.filter(x=>stKey(x)===k);if(!c.length)c=L.filter(x=>stKey(x).includes(k)||k.includes(stKey(x)));
 if(c.length>1){const e=c.filter(x=>stKey(x).includes(k));if(e.length)c=e}
 if(c.length>1){const best=Math.min(...c.map(x=>Math.abs(stKey(x).length-k.length)));const b=c.filter(x=>Math.abs(stKey(x).length-k.length)===best);if(b.length===1&&stKey(b[0])===k)c=b}
 return{v:c.length===1?c[0]:null,c}}
// 機種名を登録済みの機種に合わせる（頭のS・全角半角・末尾の…・末尾の記号KK/KDなどを外して比べる）
function matchMachineRaw(raw,set){const a=set&&set.alias||{},n=nz(raw);if(a[n]!=null&&a[n]!=='')return{v:nz(a[n]),c:[nz(a[n])]};
 const L=set&&set.known||[];if(L.includes(n))return{v:n,c:[n]};if(FIXN[n])return{v:FIXN[n],c:[FIXN[n]]};
 const tr=trunc(n),b=mKey(cutDots(n)).replace(/^S/,'');if(!b)return{v:null,c:[]};
 const forms=[b];const s1=b.replace(/[A-Z]{2}$/,'');if(!tr&&s1!==b&&s1)forms.push(s1);
 const K=L.map(x=>[x,mKey(x)]);
 for(const f of forms){const c=K.filter(([,k])=>k===f).map(x=>x[0]);if(c.length)return{v:c.length===1?c[0]:null,c}}
 if(tr){const c=K.filter(([,k])=>k.startsWith(b)).map(x=>x[0]);return{v:c.length===1?c[0]:null,c}}
 // 読めた名前が登録名＋余分な記号のとき（VとVIのように、より長く一致する方だけ残す）
 let c=K.filter(([,k])=>k.length>=3&&b.startsWith(k));if(c.length){const mx=Math.max(...c.map(x=>x[1].length));c=c.filter(x=>x[1].length===mx);
  const rest=b.slice(mx);if(/^[A-Z]{0,3}$/.test(rest))return{v:c.length===1?c[0][0]:null,c:c.map(x=>x[0])}}
 c=K.filter(([,k])=>k.startsWith(b)).map(x=>x[0]);return{v:c.length===1?c[0]:null,c}}
// ジャグラーガールズとジャグラーガールズSSは別機種。別名・利用者の別名・前方一致のどれでもSSへ変えない。
const girlsKey=s=>mKey(cutDots(s)).replace(/^S/,'');
function girlsToSS(raw,result){
 if(result==null||girlsKey(result)!=='ジャグラーガールズSS')return false;
 const b=girlsKey(raw);
 return b==='ジャグラーガールズ'||(trunc(raw)&&b==='ジャグラーガール');
}
function normMachine(s,set){const m=normMachineRaw(s,set);return girlsToSS(s,m)?nz(s):m}
function matchMachine(raw,set){const r=matchMachineRaw(raw,set);
 if(girlsToSS(raw,r.v)||r.c.some(c=>girlsToSS(raw,c))){const n=nz(raw);return{v:n,c:[n]}}
 return r}
// 取り込み時の異常値検証：負数・回転数を超える回数は取り込まない
const badVal=r=>r.g<0||r.bb<0||r.rb<0?'負の数字がある':(r.bb>r.g||r.rb>r.g||r.bb+r.rb>r.g)?'BB・RBの回数が回転数を超えている':null;
function parseGrok(lines,ix,set){const rows=[],errs=[],q=[],unk={s:{},m:{}};
 lines.forEach((line,i)=>{if(i===0||!line.trim()||grokHead(line))return;const p=line.split('\t').map(nz);const g=k=>p[ix[k]]==null?'':p[ix[k]];
  const raw={s:g('s'),d:g('d'),m:g('m'),t:g('t').replace(/番台?$/,'').replace(/^0+(?=\d)/,''),g:g('g'),bb:g('bb'),rb:g('rb')};
  if(Object.values(raw).some(v=>v.includes('?')||v.includes('？'))){q.push({line:i+1,raw});return}
  const d=normDate(raw.d);if(!d){errs.push({line:i+1,text:line.slice(0,80),why:'日付が読めない'});return}
  const ms=matchStore(raw.s,set),mm=matchMachine(raw.m,set);
  if(!ms.v)unk.s[raw.s]=ms.c;if(!mm.v)unk.m[raw.m]=mm.c;
  const r={d,s:ms.v||normStore(raw.s),m:mm.v||nz(raw.m),t:raw.t,g:num(raw.g),bb:num(raw.bb),rb:num(raw.rb)};
  if(!r.s||!r.m||!r.t){errs.push({line:i+1,text:line.slice(0,80),why:'店舗・機種・台番が空'});return}
  if([r.g,r.bb,r.rb].some(Number.isNaN)){errs.push({line:i+1,text:line.slice(0,80),why:'数字が読めない'});return}
  {const bw=badVal(r);if(bw){errs.push({line:i+1,text:line.slice(0,80),why:bw});return}}
  if(!ms.v||!mm.v)r._u=1;rows.push(r)});
 return{rows,errs,q,unk,grok:1}}
// TSV/CSV → 行。列：日付・店舗・機種・台番・回転・BB・RB
function parseText(text,set){const rows=[],errs=[];text=String(text||'').replace(/^\uFEFF/,'');
 {const L=text.split(/\r?\n/);const h=L.findIndex(x=>x.trim());if(h>=0){const ix=grokHead(L[h]);if(ix)return parseGrok(L.slice(h),ix,set)}}
 text.split(/\r?\n/).forEach((line,i)=>{if(!line.trim())return;const sep=line.includes('\t')?'\t':',';let p=splitLine(line,sep).map(nz);
  // 機種名・台番号・G数・BB・RB・(確率)・店舗名・年月日 の並びも読む（日付が最後の列。確率の列は空・なしでもよい）
  {const sh=splitHead(p);if(sh)p=sh}
  if(!normDate(p[0])){const dl=dateLast(line,sep);if(dl)p=dl;else if(/機種|年月日|日付/.test(line))return}
  const date=normDate(p[0]);if(!date){if(i>0||!/日付|date/i.test(p[0]))errs.push({line:i+1,text:line.slice(0,80),why:'日付が読めない'});return}
  if(p.length<7){errs.push({line:i+1,text:line.slice(0,80),why:'列が足りない（7列必要）'});return}
  const r={d:date,s:normStore(p[1]),m:normMachine(p[2],set),t:nz(p[3]),g:num(p[4]),bb:num(p[5]),rb:num(p[6])};
  if(!r.s||!r.m||!r.t){errs.push({line:i+1,text:line.slice(0,80),why:'店舗・機種・台番が空'});return}
  if([r.g,r.bb,r.rb].some(Number.isNaN)){errs.push({line:i+1,text:line.slice(0,80),why:'数字が読めない'});return}
  {const bw=badVal(r);if(bw){errs.push({line:i+1,text:line.slice(0,80),why:bw});return}}
  rows.push(r)});return{rows,errs}}
const rkey=r=>r.d+'|'+r.s+'|'+r.t;
// 重複削除して統合。同じ日・店舗・台番は1件だけ。値が同じなら旧名でない方の機種名を残す。値が違えば新しい方で置き換え
function merge(existing,incoming,set){const map=new Map();for(const r of existing)map.set(rkey(r),r);
 const alias=set&&set.alias||{};let add=0,dup=0,rep=0;const repl=[];
 for(const r of incoming){const k=rkey(r),o=map.get(k);if(!o){map.set(k,r);add++;continue}
  if(o.g===r.g&&o.bb===r.bb&&o.rb===r.rb){dup++;if(o.m!==r.m&&(o.m in alias)&&!(r.m in alias))map.set(k,r);continue}
  rep++;if(repl.length<50)repl.push({old:o,neu:r});map.set(k,r)}
 return{rows:[...map.values()],add,dup,rep,repl}}

const typeOf=(m,set)=>{const t=set&&set.types||{};if(t[m])return t[m];if(DEF_NORMAL_EXCEPT.includes(m))return'AT';return DEF_NORMAL.some(w=>m.includes(w))?'N':'AT'};
const groupOf=(m,set)=>{const g=set&&set.groups||{};if(g[m]!=null&&g[m]!=='')return g[m];return DEF_GROUPS[m]||m};
// 確率の分母（小さいほど良い）。当たり0回は一番悪い=Infinity
const den=(g,n)=>n>0?g/n:Infinity;
const val=(x,m)=>m==='g'?x.g:den(x.g,m==='bb'?x.bb:m==='rb'?x.rb:x.bb+x.rb);
const better=(m,a,b)=>m==='g'?b-a:(a===b?0:a<b?-1:1);// 負ならaが良い
function rankList(items,m){// items:[{t,v}] → {t:{y,w}}
 const res={};const L=items.filter(x=>x.v!=null);const cnt=new Map();for(const x of L)cnt.set(x.v,(cnt.get(x.v)||0)+1);
 const s=[...L].sort((a,b)=>better(m,a.v,b.v));
 s.forEach((x,i)=>{const tie=cnt.get(x.v)>1;(res[x.t]||(res[x.t]={})).y=tie?0:i+1});
 [...s].reverse().forEach((x,i)=>{const tie=cnt.get(x.v)>1;res[x.t].w=tie?0:i+1});return res}

function dow(d){return new Date(d+'T00:00:00Z').getUTCDay()}
// 全データから、日付×店舗×グループの集計と、各台の状態順を作る
function build(rows,set){const byS=new Map();
 for(const r of rows){let S=byS.get(r.s);if(!S)byS.set(r.s,S=new Map());let D=S.get(r.d);if(!D)S.set(r.d,D=[]);D.push(r)}
 const sums={},ranks={};
 for(const[s,S]of byS){const dates=[...S.keys()].sort();
  // 台番×グループ→日付→行
  const idx=new Map();for(const d of dates)for(const r of S.get(d)){const k=groupOf(r.m,set)+'|'+r.t;let m=idx.get(k);if(!m)idx.set(k,m=new Map());m.set(d,r)}
  dates.forEach((d,di)=>{const prev=dates.slice(0,di).reverse();
   const day=+d.slice(8),wd=dow(d);
   const pick={zen:prev.slice(0,1),d2:prev.slice(0,2),d3:prev.slice(0,3),d6:prev.slice(0,6),
    matsu:[prev.find(x=>+x.slice(8)%10===day%10)].filter(Boolean),dou:[prev.find(x=>+x.slice(8)===day)].filter(Boolean),you:[prev.find(x=>dow(x)===wd)].filter(Boolean)};
   const byG=new Map(),byM=new Map();for(const r of S.get(d)){const g=groupOf(r.m,set);(byG.get(g)||byG.set(g,[]).get(g)).push(r);(byM.get(r.m)||byM.set(r.m,[]).get(r.m)).push(r)}
   const add=(k,L,g,m)=>{const t={n:L.length,g:0,bb:0,rb:0};for(const r of L){t.g+=r.g;t.bb+=r.bb;t.rb+=r.rb}t.typ=typeOf(m||L[0].m,set);if(g)t.grp=g;sums[d+'|'+s+'|'+k]=t};
   for(const[m,L]of byM)add(m,L,groupOf(m,set)!==m?groupOf(m,set):null,m);
   for(const[g,L]of byG){if(L.some(r=>r.m!==g)&&new Set(L.map(r=>r.m)).size>1)add('G:'+g,L,g,L[0].m);
    const out={};for(const r of L)out[r.t]=new Array(RANK_KEYS.length).fill(0);
    for(const w of WIN){const ds=pick[w[0]];if(!ds.length)continue;
     const tot=L.map(r=>{const m=idx.get(g+'|'+r.t);const x={g:0,bb:0,rb:0};let has=false;for(const dd of ds){const q=m&&m.get(dd);if(q){has=true;x.g+=q.g;x.bb+=q.bb;x.rb+=q.rb}}return{t:r.t,x:has?x:null}});
     MET.forEach(mm=>{const rk=rankList(tot.map(o=>({t:o.t,v:o.x?val(o.x,mm[0]):null})),mm[0]);
      for(const t in rk){const base=RANK_KEYS.indexOf(w[0]+'_'+mm[0]+'_y');out[t][base]=rk[t].y;out[t][base+1]=rk[t].w}})}
    for(const r of L)(ranks[d]||(ranks[d]={}))[s+'|'+r.t]=out[r.t]}})}
 return{sums,ranks}}
// 月ごとのファイル内容
const ROWCOLS=['d','s','m','t','g','bb','rb'];
function monthFiles(rows,set){rows=[...rows].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.s<b.s?-1:a.s>b.s?1:a.m<b.m?-1:a.m>b.m?1:String(a.t).localeCompare(String(b.t),'ja',{numeric:true}));const b=build(rows,set);const raw={},agg={};
 for(const r of rows){const ym=r.d.slice(0,7);(raw[ym]||(raw[ym]=[])).push(ROWCOLS.map(c=>r[c]))}
 for(const ym in raw)raw[ym].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]<b[1]?-1:a[1]>b[1]?1:String(a[3]).localeCompare(String(b[3]),'ja',{numeric:true}));
 for(const k in b.sums){const ym=k.slice(0,7);const A=agg[ym]||(agg[ym]={v:1,rankKeys:RANK_KEYS,sums:{},ranks:{}});A.sums[k]=b.sums[k]}
 for(const d in b.ranks){const ym=d.slice(0,7);agg[ym].ranks[d]=b.ranks[d]}
 const out={};for(const ym in raw){out['nerai/'+ym+'.json']=JSON.stringify({v:1,cols:ROWCOLS,rows:raw[ym]});out['nerai/agg-'+ym+'.json']=JSON.stringify(agg[ym])}
 return out}
function rowsFromFile(j){if(!j||!Array.isArray(j.rows))throw new Error('形式が違う');return j.rows.map(a=>({d:a[0],s:a[1],m:a[2],t:String(a[3]),g:a[4],bb:a[5],rb:a[6]}))}
const fmtP=v=>v===Infinity||!Number.isFinite(v)?'-':String(Math.round(v));
// 次の日（まだデータがない日）の状態順。台の並びは機種ごとの最終日と同じとみなす
function addDay(d,n){const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
// 店舗の台番：機種（グループ）ごとの最終履歴日（指定日以前）から集める。指定日が全機種の最終日より後なら仮想（回転0）
function storeMembers(rows,set,store,date){const R=rows.filter(r=>r.s===store);if(!R.length)return null;let storeMax='0';for(const r of R)if(r.d>storeMax)storeMax=r.d;
 const target=date||addDay(storeMax,1);const best=new Map();
 for(const r of R){if(r.d>target)continue;const g=groupOf(r.m,set);if(!best.has(g)||r.d>best.get(g))best.set(g,r.d)}
 if(!best.size)return null;const byT=new Map(),days=new Set();
 for(const r of R){const g=groupOf(r.m,set);if(best.get(g)!==r.d)continue;days.add(r.d);const t=String(r.t);const p=byT.get(t);if(!p||r.d>p.d)byT.set(t,r)}
 let mem=[...byT.values()];let maxB='0';for(const d of days)if(d>maxB)maxB=d;
 // 狙い一覧の台番の基準日は「店の最終取り込み日」：対象日が最終日以降の時は、最終日の行だけを台の並びにする（最終日にいないグループは一覧に出さない）。対象日が過去の計算は従来どおり機種ごとの最終履歴日を使う
 if(target>=storeMax){const fm=new Map();for(const r of R)if(r.d===storeMax)fm.set(String(r.t),r);if(fm.size){mem=[...fm.values()];days.clear();days.add(storeMax);maxB=storeMax}}
 const virt=target>maxB;
 if(virt){mem=mem.map(r=>Object.assign({},r,{d:target,g:0,bb:0,rb:0,virt:1}));const b=build(R.concat(mem),set);return{date:target,base:maxB,rows:mem,ranks:b.ranks[target]||{},virt:true,days}}
 return{date:target,base:maxB,rows:mem,ranks:null,virt:false,days}}
function nextDay(rows,set,store,date){const R=rows.filter(r=>r.s===store);if(!R.length)return null;let L='0';for(const r of R)if(r.d>L)L=r.d;
 if(date&&date<=L)return null;return storeMembers(rows,set,store,date||addDay(L,1))}
// ===== 分析 =====
function stat(a){const n=a.length;if(!n)return{m:0,sd:0,n:0};let s=0;for(const x of a)s+=x;const m=s/n;let v=0;for(const x of a)v+=(x-m)*(x-m);return{m,sd:Math.sqrt(v/n),n}}
// 指数。確率は「1回転あたりの当たり率」で計算するので、高いほど良い（=分母が小さいほど高い）
// 各種数値設定（index から setP で変える）
const PDEF={devM:50,devS:10,cmpHy:55,cmpTk:55,wRb:0.4,wRot:0.6,wPr:0.4,wOk:0.2,wTk:0.4,prev:55,subDiv:10000,stMax:3};let P=Object.assign({},PDEF);
function setP(o){const n=Object.assign({},PDEF);for(const k in PDEF)if(o&&o[k]!==''&&o[k]!=null&&isFinite(+o[k]))n[k]=+o[k];if(JSON.stringify(n)!==JSON.stringify(P)){P=n;PBC=new WeakMap();AFM=new WeakMap();HOK=new WeakMap();return true}return false}
const dev=(x,st)=>x==null||!st||!st.n?null:Math.round(st.sd>0?P.devM+P.devS*(x-st.m)/st.sd:P.devM);
const dowC=new Map();const dowF=d=>{let v=dowC.get(d);if(v==null){v=dow(d);dowC.set(d,v)}return v};
const segOf=(d,type)=>type==='matsu'?+d.slice(8)%10:type==='hi'?+d.slice(8):type==='you'?dowF(d):'all';
const has=v=>v!==''&&v!=null&&!isNaN(+v);
// 分析の軸（日末尾・日・曜日）。状態順は前日〜6日間だけ、回転と合算の悪い順だけ（前回系＝前回日末尾・前回同日・前回曜日は2026-12-07に廃止）
const AXES=['matsu','hi','you','all'];
const stKeys=ax=>['zen','d2','d3','d6'].flatMap(w=>['g','gs'].map(m=>w+'_'+m+'_w'));
// 標準指数の母集団：登録初日〜期間の最終日の全データ（1台1日を1件）
// 機種仕様（RB・BBがあるか）は機種マスタ（settings.json の spec、無ければ下の既定）で明示登録する。
// 観測上のRBゼロでは「RB無し機種」とみなさない。仕様不明は免除しない（指数が無い項目は保留＝不合格）
const DEF_SPEC={'スロット ソードアート・オンラインII':{rb:false},'押忍!番長番付':{rb:false}};
const specOf=(g,set)=>{const s=set&&set.spec;if(s&&s[g])return s[g];return DEF_SPEC[g]||null};
let ZC=new WeakMap();function zeroOf(rows,set,to){const sig=JSON.stringify(set.groups||{})+'|'+JSON.stringify(set.spec||{})+'|'+(to||'');let cm=ZC.get(rows);if(!cm)ZC.set(rows,cm=new Map());let z=cm.get(sig);if(z)return z;const G=new Set();for(const r of rows){if(to&&r.d>to)continue;G.add(groupOf(r.m,set))}
 z={sig,rb:new Set(),bb:new Set(),both:new Set()};for(const g of G){const sp=specOf(g,set);if(!sp)continue;const noB=sp.bb===false,noR=sp.rb===false;if(noB&&noR)z.both.add(g);else if(noR)z.rb.add(g);else if(noB)z.bb.add(g)}cm.set(sig,z);return z}
// 外れ値の丸め（ウィンザー化）: 両端1%を端の値に置き換えてから平均・SDを取る（2026-12-02 幸輔と決定）
function wstat(a){if(a.length<50)return stat(a);const s=a.slice().sort((x,y)=>x-y);const lo=s[Math.floor(0.01*(s.length-1))],hi=s[Math.ceil(0.99*(s.length-1))];return stat(a.map(x=>x<lo?lo:x>hi?hi:x))}
// 縮小の強さK=1000回転で固定（2026-12-02 幸輔と決定）
// データから推定すると、ジャグラー系は1日の率のブレが台の実力差を上回りKが発散して全台50に潰れるため、固定値にする
// 低回転の縮小: 率を母集団平均へ回転数ぶんだけ寄せる（2026-12-02）
// 補正の基準（寄せ先）は st.c（補正前の平均）。st.m は補正後の平均で、指数の偏差計算に使う。混ぜると母集団と評価で結果がずれる
const shr=(hits,g,st)=>{if(!st||st.m==null)return g>0?hits/g:0;const k=st.k||0,c=st.c!=null?st.c:st.m;return g>0?(hits+k*c)/(g+k):c};
function stdBase(rows,set,to){const rot={N:[],AT:[]};const L=rows.filter(r=>r.d<=to);
 for(const r of L)if(r.g!=null)rot[typeOf(r.m,set)].push(r.g);const rs={N:wstat(rot.N),AT:wstat(rot.AT)};
 const pr={};for(const r of L){if(!(r.g>0)||r.bb==null||r.rb==null)continue;const t=dev(r.g,rs[typeOf(r.m,set)]);if(t<P.cmpHy)continue;const g=groupOf(r.m,set);const o=pr[g]||(pr[g]={rb:[],gs:[]});o.rb.push([r.rb,r.g]);o.gs.push([r.bb+r.rb,r.g])}
 // 母集団も評価側と同じ低回転補正（K=1000）を通してから平均・SDを取る。補正先は生率の平均
 const ps={};for(const g in pr){const mk=a=>{const raw=a.map(([h,gg])=>h/gg),m0=stat(raw).m,st={m:m0,c:m0,k:1000};const w=wstat(a.map(([h,gg])=>shr(h,gg,st)));w.k=1000;w.c=m0;/*w.m=補正後平均、w.c=補正基準（補正前平均）。評価側も同じcへ寄せる*/return w};ps[g]={rb:mk(pr[g].rb),gs:mk(pr[g].gs)}};return{rot:rs,prob:ps,zr:zeroOf(rows,set,to)}}
// 確率指数：RB・合算のうち出せるものだけで（RB無し機種は合算だけ）
function idx(rT,rbT,gsT,okT){if(rT==null||(rbT==null&&gsT==null))return{p:null,t:null};const p=rbT==null?gsT:gsT==null?rbT:Math.round(rbT*P.wRb+gsT*(1-P.wRb));const w=P.wRot+P.wPr+(okT!=null?P.wOk:0);return{p,t:w>0?Math.round((rT*P.wRot+p*P.wPr+(okT!=null?okT*P.wOk:0))/w):null}}
// 合格（○）の判定：index から setOk で渡す
let OKF=null,OKS=null,OKC=new WeakMap(),HOK=new WeakMap();function setOk(fn,sig){OKF=fn;if(sig!==OKS){OKS=sig;OKC=new WeakMap();AFM=new WeakMap();HOK=new WeakMap();return true}return false}
function okOf(r,set,base){if(!OKF||!base)return false;let m=OKC.get(base);if(!m)OKC.set(base,m=new WeakMap());let v=m.get(r);if(v==null){v=!!OKF(rowIdx(r,set,base));m.set(r,v)}return v}
let SM=new WeakMap();
function storeRows(rows,s){let m=SM.get(rows);if(!m){m=new Map();for(const r of rows){let a=m.get(r.s);if(!a)m.set(r.s,a=[]);a.push(r)}SM.set(rows,m)}return m.get(s)||[]}
// 店舗1つぶんの集計。軸の値（日末尾なら0〜9）ごとに、台番別と状態順1位別を出す
// 検索割合の分母：期間（from〜to）のカレンダー上で、その軸の値に当たる日の数（データがない日も数える）
const calC=new Map();
function calDays(from,to,axis){const key=from+'|'+to+'|'+axis;let c=calC.get(key);if(c)return c;c={};if(from<=to&&to<'2200'){for(let d=from;d<=to;d=addDay(d,1)){const v=segOf(d,axis);c[v]=(c[v]||0)+1}}calC.set(key,c);return c}
let CUR=false;function analyzeStore(rows,set,ranks,store,axis,from,to,B,base){const cal=calDays(from,to,axis);
 const ks=stKeys(axis).map(k=>[k,RANK_KEYS.indexOf(k)]);const G=new Map();
 const add=(M,key,k,v,r)=>{let u=M.get(key);if(!u)M.set(key,u={k,v:String(v),cnt:0,g:0,bb:0,rb:0,okN:0});u.cnt++;if(CUR)u.okN++;u.g+=r.g;u.bb+=r.bb;u.rb+=r.rb;return u};
 for(const r of storeRows(rows,store)){if(r.d<from||r.d>to)continue;
  CUR=okOf(r,set,base);const g=groupOf(r.m,set);let o=G.get(g);if(!o)G.set(g,o={g,typ:typeOf(r.m,set),cal,tai:new Map(),st:new Map()});
  const v=segOf(r.d,axis);
  add(o.tai,v+'|'+r.t,r.t,v,r).m=r.m;
  const x=(ranks[r.d]||{})[r.s+'|'+r.t];if(x)for(const[k,i]of ks){const n=x[i];if(n>=1&&n<=P.stMax){const kk=n===1?k:k+'~'+n;add(o.st,v+'|'+kk,kk,v,r)}}}
 return G}
const topFn=vals=>{const s=vals.slice().sort((a,b)=>b-a);const n=s.length;return x=>{let lo=0,hi=n;while(lo<hi){const m=(lo+hi)>>1;if(s[m]>x)lo=m+1;else hi=m}return(lo+1)/n*100}};
// 指数・上位%・自動○を付ける。
// 店舗機種指数：この店舗×機種の「軸ぜんぶ」（件数割合のボーダー以上の台）の平均と偏差から。RB・合算も同じ母集団（回転55で絞らない）
// 標準指数：登録初日からの全データ。確率は回転指数55以上の台・日だけと比べる
function finalize(G,B,base,HS){
 for(const o of G.values()){const sb=base.rot[o.typ],pb=base.prob[o.g]||{};const zr=base.zr||{rb:new Set(),both:new Set()};const noRb=zr.rb.has(o.g)||zr.both.has(o.g),noGs=zr.both.has(o.g);o.taiL=[...o.tai.values()];o.stL=[...o.st.values()];
  for(const L of[o.taiL,o.stL]){
   for(const u of L){const nd=o.cal[u.v]||0;u.typ=o.typ;u.ratio=nd?u.cnt/nd:0;u.avg=u.g/u.cnt;u.rbR=u.g>0?shr(u.rb,u.g,pb.rb):null;u.gsR=u.g>0?shr(u.bb+u.rb,u.g,pb.gs):null;u.okR=u.cnt?u.okN/u.cnt:0}
   const pool=L.filter(u=>!has(B.ratio)||u.ratio*100>=+B.ratio);const inP=new Set(pool);
   const sg=stat(pool.map(u=>u.avg));
   // RB・合算は回転55で絞らず、件数/割合ボーダー後の全台を母集団にする
   const s1={rb:stat(pool.map(u=>u.rbR).filter(x=>x!=null)),gs:stat(pool.map(u=>u.gsR).filter(x=>x!=null))};const sok=stat(pool.map(u=>u.okR));
   const val={g:u=>u.avg,rb:u=>u.rbR,gs:u=>u.gsR};/*rbR/gsRは補正済み率（母集団・評価で共通）*/const sp={},dp={};
   for(const m in val){sp[m]=topFn(pool.map(val[m]).filter(x=>x!=null));const bv=new Map();for(const u of pool){if(val[m](u)==null)continue;let a=bv.get(u.v);if(!a)bv.set(u.v,a=[]);a.push(val[m](u))}dp[m]=new Map([...bv].map(([v,a])=>[v,topFn(a)]))}
   for(const u of L){const a=[dev(u.avg,sg),noRb?null:dev(u.rbR,s1.rb),noGs?null:dev(u.gsR,s1.gs)];const ok1=dev(u.okR,sok);const i1=idx(...a,ok1);u.tk={g:a[0],rb:a[1],gs:a[2],ok:ok1,p:i1.p,t:i1.t,noRb,noGs};
    const b=[dev(u.avg,sb),noRb?null:dev(u.rbR,pb.rb),noGs?null:dev(u.gsR,pb.gs)];const ok2=HS&&HS.n&&(!has(B.ratio)||u.ratio*100+1e-9>=+B.ratio)?dev(u.okR,HS):null;const i2=idx(...b,ok2);u.hy={g:b[0],rb:b[1],gs:b[2],ok:ok2,p:i2.p,t:i2.t,noRb,noGs};
    u.tt=u.hy.t;
    if(inP.has(u)){u.sp={};u.dp={};for(const m in val){u.sp[m]=val[m](u)==null?null:sp[m](val[m](u));u.dp[m]=val[m](u)==null||!dp[m].get(u.v)?null:dp[m].get(u.v)(val[m](u))}}else{u.sp=null;u.dp=null}
    u.auto=judge(u,B,o.g)}}}
 return G}
let AFM=new WeakMap();
// 標準の合格指数の母集団：全店舗・全機種の台（件数割合のボーダー以上）の合格率
// 行の索引（台ごとの番号・日ごとの行番号）。精度など日をまたいで何度も呼ぶときの高速化
const RXC=new WeakMap();function rowsIx(rows,set){const sig=JSON.stringify(set.groups||{});let m=RXC.get(rows);if(!m)RXC.set(rows,m=new Map());let x=m.get(sig);if(x)return x;
 const km=new Map(),kid=new Int32Array(rows.length),bd=new Map();for(let i=0;i<rows.length;i++){const r=rows[i];const k=r.s+'|'+groupOf(r.m,set)+'|'+r.t;let id=km.get(k);if(id==null)km.set(k,id=km.size);kid[i]=id;let a=bd.get(r.d);if(!a)bd.set(r.d,a=[]);a.push(i)}
 x={kid,nk:km.size,bd,days:[...bd.keys()].sort()};m.set(sig,x);return x}
function hyOk(rows,set,axis,from,to,B,base){if(!base)return null;let m=HOK.get(base);if(!m)HOK.set(base,m=new Map());const k=[rows.length,axis,from,to,B&&B.ratio,JSON.stringify(set.groups||{})].join('~');if(m.has(k))return m.get(k);const cal=calDays(from,to,axis);
 // 店舗|機種|区分|台番ごとの件数・合格数（もとの行の並びで最初に出た順に集める＝前と同じ結果）
 const X=rowsIx(rows,set);const vm=new Map(),vl=[];const ent=new Map();
 for(const d of X.days){if(d<from||d>to)continue;const v=segOf(d,axis);let vi=vm.get(v);if(vi==null){vm.set(v,vi=vl.length);vl.push(v)}
  for(const i of X.bd.get(d)){const key=X.kid[i]*64+vi;let u=ent.get(key);if(!u)ent.set(key,u={v,c:0,o:0,f:i});else if(i<u.f)u.f=i;u.c++;if(okOf(rows[i],set,base))u.o++}}
 const U=[...ent.values()].sort((a,b)=>a.f-b.f);const a=[];for(const u of U){const nd=cal[u.v]||0;const ra=nd?u.c/nd:0;if(!has(B&&B.ratio)||ra*100+1e-9>=+B.ratio)a.push(u.o/u.c)}const st=stat(a);m.set(k,st);return st}
// memo=true のときだけ base ごとに結果を覚える（精度チェック用）
function analysisFor(rows,set,ranks,store,axis,from,to,B,base,memo){if(B&&(B.allL||B.axL)){B=Object.assign({},B);if(axis!=='all')B.allL=B.axL;delete B.axL}const HS=hyOk(rows,set,axis,from,to,B,base);if(!memo||!base)return finalize(analyzeStore(rows,set,ranks,store,axis,from,to,B,base),B,base,HS);
 let m=AFM.get(base);if(!m)AFM.set(base,m=new Map());const k=[rows.length,store,axis,from,to,JSON.stringify(B),JSON.stringify(set.groups||{}),JSON.stringify(set.types||{})].join('~');let v=m.get(k);if(!v){v=finalize(analyzeStore(rows,set,ranks,store,axis,from,to,B,base),B,base,HS);m.set(k,v)}return v}
// ボーダー判定。空欄の条件は見ない。条件が1つもなければ自動○なし。入れた条件は全部満たす台に○
const EPS=1e-9;// 以上・以下はぴったりも含む（小数の誤差で外れないように）
function judge(u,B,grp){let any=false;const chk=(v,f)=>{if(!has(v))return true;any=true;return f(+v)};
 const Bg=B.g||{},Br=B.rb||{},Bs=B.gs||{},by=B.by||'hy';const idxs=by==='tk'?[u.tk]:by==='hy'?[u.hy]:[u.tk,u.hy];const mc=(B.mach||{})[grp]||{};
 const ok=chk(B.ratio,v=>u.ratio*100+EPS>=v)&&chk(u.typ==='N'?Bg.nm:Bg.at,v=>u.avg+EPS>=v)
  &&[['g',Bg],['rb',Br],['gs',Bs]].every(([k,b])=>chk(b.sp,v=>u.sp&&u.sp[k]!=null&&u.sp[k]<=v+EPS)&&chk(b.dp,v=>u.dp&&u.dp[k]!=null&&u.dp[k]<=v+EPS))
  &&chk(mc.rb,v=>u.rb>0&&u.g/u.rb<=v+EPS)&&chk(mc.gs,v=>u.bb+u.rb>0&&u.g/(u.bb+u.rb)<=v+EPS);
 // 全軸だけ：指数合格ライン（店舗機種・標準）。同じ種類はどれか1本、両方あれば両方の種類で合格
 let lok=true;const AL=B.allL;if(AL)for(const x of['tk','hy']){const Ls=AL[x]||[];if(Ls.length){any=true;if(!Ls.some(l=>['g','rb','gs','ok','t'].every(k=>!has(l[k])||(u[x]&&u[x][k]==null&&((k==='rb'&&u[x].noRb)||(k==='gs'&&u[x].noGs)||(k==='t'&&u[x].noGs)))||(u[x]&&u[x][k]!=null&&u[x][k]>=+l[k]))))lok=false}}
 return any&&ok&&lok}
// ===== 当日の数値表示（窓ごとの合計） =====
function winIdx(rows,set){const by=new Map();
 for(const r of rows){let S=by.get(r.s);if(!S)by.set(r.s,S={dates:new Set(),idx:new Map()});S.dates.add(r.d);const k=groupOf(r.m,set)+'|'+r.t;let m=S.idx.get(k);if(!m)S.idx.set(k,m=new Map());m.set(r.d,r)}
 for(const S of by.values())S.dates=[...S.dates].sort();return by}
function winPicks(W,store,d){const S=W.get(store);if(!S)return null;const prev=S.dates.filter(x=>x<d).reverse();const day=+d.slice(8),wd=dowF(d);
 return{zen:prev.slice(0,1),d2:prev.slice(0,2),d3:prev.slice(0,3),d6:prev.slice(0,6),matsu:[prev.find(x=>+x.slice(8)%10===day%10)].filter(Boolean),dou:[prev.find(x=>+x.slice(8)===day)].filter(Boolean),you:[prev.find(x=>dowF(x)===wd)].filter(Boolean)}}
function winSum(W,store,picks,grp,t,w){const S=W.get(store);const m=S&&S.idx.get(grp+'|'+t);if(!m||!picks)return null;const x={g:0,bb:0,rb:0};let h=false;for(const d of picks[w]||[]){const q=m.get(d);if(q){h=true;x.g+=q.g;x.bb+=q.bb;x.rb+=q.rb}}return h?x:null}
// ===== 狙いリスト =====
const SEGS=AXES;const SEGS3=['matsu','hi','you'];
// 印と、その印の基本点数（組み合わせに印を付けると、その行の点数のもとになる）
const MARKS=['★','◎','○','△','□','×'];
const DEF_CFG={marks:{'★':5,'◎':4,'○':3,'△':2,'□':1,'×':0},combo:{},prevX:true,seatMerge:false,sub:{metric:'t',w:{matsu:50,hi:25,you:25,all:0}}};
// 印：○が1つでもあれば○（点数は軸ごとの点数の合計）。狙う/狙わないは index 側の組み合わせ評価で見る
function comboMark(code,cfg){return String(code).includes('1')?'○':''}
// 印の基本点数（印なしは0）
const baseOf=(cfg,mark)=>mark?(+(cfg.marks||DEF_CFG.marks)[mark]||0):0;
// 状態順の名前（例：前日回転 悪い順）
const stName=k=>{const[b,n]=k.split('~');const[w,m]=b.split('_');return WIN.find(x=>x[0]===w)[1]+MET.find(x=>x[0]===m)[1]+(n?n+'位':'')};
// 状態順の並び（1位・2位・3位は ~2 ~3 を付けたキー）
const skOrd=k=>{const[b,n]=String(k).split('~');return RANK_KEYS.indexOf(b)*10+(+n||1)};
const round4=v=>Math.round(v*1e4)/1e4;
const NEAR=['zen','d2','d3','d6'];// 前日を含む期間
// 1台1日ぶんの標準指数（回転・RB確率・合算確率・総合）。標準指数の母集団は to までの全データ
let PBC=new WeakMap();
function stdBaseAt(rows,set,to){let m=PBC.get(rows);if(!m)PBC.set(rows,m=new Map());let b=m.get(to);if(!b){if(m.size>40)m.clear();b=stdBase(rows,set,to);m.set(to,b)}return b}
function rowIdx(r,set,base){const gr=groupOf(r.m,set),zr=base.zr||{rb:new Set(),both:new Set()};const pb=base.prob[gr]||{};const noRb=zr.rb.has(gr)||zr.both.has(gr),noGs=zr.both.has(gr);const rT=r.g==null?null:dev(r.g,base.rot[typeOf(r.m,set)]);const rbT=noRb||r.rb==null||!(r.g>0)?null:dev(shr(r.rb,r.g,pb.rb),pb.rb);const gsT=noGs||r.bb==null||r.rb==null||!(r.g>0)?null:dev(shr(r.bb+r.rb,r.g,pb.gs),pb.gs);const i=idx(rT,rbT,gsT);return{g:rT,rb:rbT,gs:gsT,p:i.p,t:i.t,noRb,noGs}}
const PREV_BORDER=55;
// 前日（date の前の日）の回転・RB・合算の指数のうち一番低い値。台番→値（どれかの指数がないと null）。前日のデータがない台は入らない。55以上＝3つともが55以上
function prevStd(rows,set,store,date){const pv=addDay(date,-1);const m=new Map();const R=storeRows(rows,store).filter(r=>r.d===pv);if(!R.length)return m;const base=stdBaseAt(rows,set,pv);for(const r of R){const x=rowIdx(r,set,base);m.set(String(r.t),x.g==null||x.rb==null||x.gs==null?null:Math.min(x.g,x.rb,x.gs))}return m}
// o:{store,date,members,tRanks,from,to,border,marks,cfg,hasPrev}
// 戻り値：台番ごとの行（図面・当日用。台番の○＋その日1位になる状態順の○を合わせた点数）
//   と、.targets＝狙いタブ用の「1狙い1行」（台番の○だけの行／状態順の○だけの行）
function neraiList(rows,set,base,ranks,o){const cfg=o.cfg,B=o.border||{},M=o.marks||{};const out=[],tg=[];
 const A={};for(const sg of SEGS3)A[sg]=analysisFor(rows,set,ranks,o.store,sg,o.from,o.to,B,base,o.memo);
 const groups=[...new Set(o.members.map(r=>groupOf(r.m,set)))];const by=B.by||'hy';
 const PS=prevStd(rows,set,o.store,o.date);const useP=cfg.prevX!==false;const prevO=t=>{const v=PS.get(String(t));return v!=null&&v>=P.prev};
 const AXP=Object.assign({matsu:1,hi:1,you:1,all:1},cfg.axp||{});const PT0=(mk,code)=>mk&&mk!=='×'?SEGS3.reduce((s,sg,i)=>s+(String(code)[i]==='1'?(+AXP[sg]||0):0),0):0;
 const metricOf=u=>{if(!u)return null;const ix=by==='tk'?u.tk:u.hy;return cfg.sub.metric==='tt'?u.tt:ix[cfg.sub.metric]};
 const AXP0=AXP,mOf0=metricOf,GPT=new Map();
 for(const g of groups){const mem=o.members.filter(r=>groupOf(r.m,set)===g);const seg={};
  const AXPg=AXP0;const PT=(mk,code)=>mk&&mk!=='×'?SEGS3.reduce((s,sg,i)=>s+(String(code)[i]==='1'?(+AXPg[sg]||0):0),0):0;GPT.set(g,PT);
  const metricOf=mOf0;
  for(const sg of SEGS3){const val=String(segOf(o.date,sg));const og=A[sg].get(g);
   const mk=u=>{const k=[o.store,g,sg,val,u.k].join('|');return M[k]==null?!!u.auto:!!M[k]};
   const tai=new Map(),st=new Map();
   if(og){for(const u of og.taiL)if(u.v===val)tai.set(String(u.k),{u,o:mk(u)});for(const u of og.stL)if(u.v===val)st.set(u.k,{u,o:mk(u)})}
   seg[sg]={tai,st}}
  for(const r of mem){const x=(o.tRanks||{})[r.s+'|'+r.t]||[];const one=RANK_KEYS.flatMap((k,i)=>x[i]>=1&&x[i]<=P.stMax?[x[i]===1?k:k+'~'+x[i]]:[]);
   const res={};let sub=0,code='',codeT='';const segT={};
   for(const sg of SEGS3){const T=seg[sg].tai.get(String(r.t));const ost=one.filter(k=>{const s=seg[sg].st.get(k);return s&&s.o});
    const to=!!(T&&T.o);code+=(to||ost.length)?'1':'0';codeT+=to?'1':'0';
    const ix=T?(by==='tk'?T.u.tk:T.u.hy):null;const mv=metricOf(T&&T.u);if(mv!=null)sub+=mv*(+cfg.sub.w[sg]||0)/100;
    res[sg]={o:to,ost,u:T&&T.u,ix};segT[sg]={o:to,u:T&&T.u,mv:T?mv:null}}
   const pv=prevO(r.t);const mk=useP&&pv?'':comboMark(code,cfg),pts=PT(mk,code);out.push({axp:AXPg,s:r.s,t:r.t,m:r.m,g,pts,sub,score:pts+sub/P.subDiv,code,mark:mk,prev:pv,seg:res,one});
   const mT=useP&&pv?'':comboMark(codeT,cfg);tg.push({axp:AXPg,kind:'t',s:r.s,g,m:r.m,t:String(r.t),label:String(r.t),seat:String(r.t),pts:PT(mT,codeT),sub,score:PT(mT,codeT)+sub/P.subDiv,code:codeT,mark:mT,prev:pv,seg:segT})}
  // 状態順の行：その機種で、どれかの区分に○がある状態順ごとに1行
  const keys=new Set();for(const sg of SEGS3)for(const k of seg[sg].st.keys())keys.add(k);
  const ordK=[...keys].sort((a,b)=>skOrd(a)-skOrd(b));
  for(const k of ordK){let sub=0,code='';const segS={};
   for(const sg of SEGS3){const S=seg[sg].st.get(k);const so=!!(S&&S.o);code+=so?'1':'0';const mv=S?metricOf(S.u):null;if(mv!=null)sub+=mv*(+cfg.sub.w[sg]||0)/100;segS[sg]={o:so,u:S&&S.u,mv}}
   // 着席台番：その日の朝の時点でこの状態順1位になる台番。前日のデータがない（前日を含む期間）・1位が決まらない（同じ値）なら未定
   const[kb0,kn0]=k.split('~');const i=RANK_KEYS.indexOf(kb0),rn=+kn0||1;let seat=null;
   if(!(NEAR.includes(k.split('_')[0])&&o.hasPrev===false)){const w=mem.find(r=>((o.tRanks||{})[r.s+'|'+r.t]||[])[i]===rn);if(w)seat=String(w.t)}
   const pvS=seat!=null&&prevO(seat);const mS=useP&&pvS?'':comboMark(code,cfg);tg.push({axp:AXPg,kind:'s',s:o.store,g,m:[...new Set(mem.map(r=>r.m))].join('／'),k,label:stName(k),seat,pts:PT(mS,code),sub,score:PT(mS,code)+sub/P.subDiv,code,mark:mS,prev:pvS,seg:segS})}}
 if(cfg.seatMerge){const G=new Map(),T2=[];for(const x of tg){if(x.seat==null){T2.push(x);continue}const k=x.s+'|'+x.seat;if(G.has(k))G.get(k).push(x);else{const a=[x];G.set(k,a);T2.push(a)}}
  tg.length=0;for(const a of T2){if(!Array.isArray(a)){tg.push(a);continue}if(a.length===1){tg.push(a[0]);continue}
   const b=a.find(x=>x.kind==='t')||a[0];const seg={};let code='';for(const sg of SEGS3){const w=a.find(x=>x.seg[sg].o);code+=w?'1':'0';seg[sg]=w?w.seg[sg]:b.seg[sg]}
   const sub=Math.max(...a.map(x=>x.sub));const pv=a.some(x=>x.prev);const mk=useP&&pv?'':comboMark(code,cfg);const PT=GPT.get(b.g)||PT0;
   tg.push(Object.assign({},b,{seg,code,sub,prev:pv,mark:mk,pts:PT(mk,code),score:PT(mk,code)+sub/P.subDiv,mlabel:a.map(x=>x.kind==='t'?'台番':x.label).join('、'),parts:a,mlist:a.map(x=>({l:x.kind==='t'?'台番':x.label,sc:x.score,k:x.kind})).sort((p,q)=>q.sc-p.sc),merged:a.length}))}}
 out.sort((a,b)=>b.score-a.score||String(a.t).localeCompare(String(b.t),'ja',{numeric:true}));out.forEach((x,i)=>x.rank=i+1);out.targets=tg;return out}
function storeHas(rows,store,d){return storeRows(rows,store).some(r=>r.d===d)}
const api={girlsToSS,setOk,okOf,idx,zeroOf,specOf,DEF_SPEC,skOrd,clr:()=>{KC=new WeakMap();ZC=new WeakMap();SM=new WeakMap();PBC=new WeakMap();AFM=new WeakMap();OKC=new WeakMap();HOK=new WeakMap();calC.clear()},setP,PDEF,getP:()=>P,mKey,FIX_ALIAS,prevStd,rowIdx,stdBaseAt,PREV_BORDER,MARKS,baseOf,storeHas,stName,round4,calDays,SEGS,AXES,stKeys,DEF_CFG,comboMark,neraiList,stat,dev,segOf,stdBase,analyzeStore,finalize,analysisFor,judge,has,winIdx,winPicks,winSum,dow,addDay,storeMembers,nextDay,WIN,MET,RANK_KEYS,RANK_LABEL,DEF_GROUPS,DEF_ALIAS,normDate,normStore,normMachine,parseText,grokHead,matchStore,matchMachine,merge,typeOf,groupOf,den,build,monthFiles,rowsFromFile,fmtP,nz};
if(typeof module!=='undefined')module.exports=api;else root.NC=api;
})(this);
