const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync(process.argv[2]||require('path').resolve(__dirname,'../auth-test-redesign.html'),'utf8');
const code=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const end=code.lastIndexOf("$('authStart').addEventListener('click',runAuthCheck);");
const exposed=code.slice(0,end)+`
globalThis.T={fetch,apiGetText,ghFileBytes,sendChat,uploadFile,loadChat,renderChat,state,
 start:()=>{authStarted=true;},phase:x=>{authPhase=x;},attach:p=>{pendingChatAttachments=[{name:'試験添付.txt',markdown:p,isImage:false,previewUrl:''}];},
 base:authBase,prefix:authPrefix,annual:authAnnual,sample:authSample,post:authPost,getPath:()=>authAttachmentPath,
 getTok,storage:localStorage,privateBoardPath,renderMd,authLinkClick,openResult:()=>authOpenPromise,clearCurrentAttachment:()=>{authAttachmentPath=null;}};})();`;
const base='https://api.github.com/repos/pokoden/ai-board/contents/',prefix='test-fixtures/board-redesign-20261227/';
const db=new Map([[prefix+'board.md','# 掲示板改修 認証試験専用（架空）\n']]), calls=[];
let seq=0;
const response=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
const raw='https://raw.githubusercontent.com/pokoden/ai-board/main/files/2026-12/2026-12-22-nenmatsu-bunseki.pdf?test=fictional';
const stored={};let originalStorageWrites=0;
const win={localStorage:{getItem(k){return k==='ai-board-token-v1'?JSON.stringify('MOCK-NOT-A-REAL-KEY'):null},setItem(){originalStorageWrites++},removeItem(){originalStorageWrites++}},
 scrollTo(){},fetch:async(url,opts)=>{
  calls.push({url,method:opts.method||'GET',redirect:opts.redirect,credentials:opts.credentials});
  if(url===raw)return new Response('%PDF-1.4 synthetic');
  const p=url.slice(base.length),method=opts.method||'GET';
  if(method==='PUT'){const b=JSON.parse(opts.body);db.set(p,Buffer.from(b.content,'base64').toString('utf8'));return response(200,{content:{sha:'sha'+(++seq)}});}
  if(p.endsWith('nenmatsu-bunseki.pdf'))return response(200,{sha:'pdf',encoding:'none',download_url:raw});
  if(!db.has(p))return response(404,{});
  return response(200,{sha:'sha'+seq,encoding:'base64',content:Buffer.from(db.get(p)).toString('base64')});
 }};
class El{constructor(){this.style={};this.textContent='';this.hidden=false;this.value='';this.classList={toggle(){},add(){},remove(){}};this.firstElementChild={};this._html='';}querySelectorAll(){return []}querySelector(){return null}set innerHTML(v){this._html=v;this.textContent=v.replace(/<[^>]*>/g,'')}get innerHTML(){return this._html}}
const elements={};
const ctx={URL,URLSearchParams,Intl,Date,Math,JSON,Promise,Response,TextDecoder,TextEncoder,Uint8Array,atob,btoa,File,Blob,setTimeout,clearTimeout,window:win,document:{getElementById(id){return elements[id]||(elements[id]=new El())},querySelectorAll(){return []},documentElement:{scrollTop:0},body:{scrollTop:0,scrollHeight:1}},location:{search:''},console};
vm.createContext(ctx);vm.runInContext(exposed,ctx);
const t=ctx.T;let n=0;
const eq=(a,b)=>{assert.equal(a,b);n++};
const yes=x=>{assert.ok(x);n++};
(async()=>{
 eq(t.getTok(),'');eq((await t.fetch(base+'board.md',{})).status,403);eq(calls.length,0);
 t.start();eq(t.getTok(),'MOCK-NOT-A-REAL-KEY');
 t.storage.setItem('ai-board-token-v1','x');t.storage.removeItem('ai-board-token-v1');eq(originalStorageWrites,0);
 t.storage.setItem('aib2-board','local test');eq(t.storage.getItem('aib2-board'),'local test');
 for(const p of ['vault.md','requests','lists.json','../board.md','files/%2e%2e/board.md','board.md?ref=main',prefix+'board.md','board.md#x','cards/other.md','files/2026-12/2026-12-22-nenmatsu-bunseki.pdf?x=y'])eq((await t.fetch(base+p,{})).status,403);
 for(const url of ['https://evil.test/x','https://api.github.com.evil.test/repos/x',raw,'https://raw.githubusercontent.com/pokoden/ai-board/main/vault.md'])eq((await t.fetch(url,{})).status,403);
 eq(calls.length,0);
 const b=await t.apiGetText('board.md');yes(b.text.includes('試験専用'));eq(calls[0].url,base+prefix+'board.md');
 for(const p of ['board.md','talk.md','reads.json','cards/kihon.md','files/2026-12/20261227-1234-abcd.txt',prefix+'files/2026-12/20261227-1234-abcd.txt'])eq((await t.fetch(base+p,{method:'PUT',body:JSON.stringify({content:'YWJj'})})).status,403);
 eq((await t.fetch(base+'board.md',{method:'DELETE'})).status,403);
 t.phase('attachment');eq((await t.fetch(base+'files/2026-12/20261227-1234-abcd.txt',{method:'PUT',body:JSON.stringify({content:Buffer.from(t.sample).toString('base64'),message:'添付を追加'})})).status,403);
 eq((await t.fetch(base+prefix+'files/2026-12/20261227-1234-abcd.txt',{method:'PUT',body:JSON.stringify({content:'YWJj',message:'添付を追加'})})).status,403);
 const md=await t.uploadFile(new File([t.sample],'試験添付.txt',{type:'text/plain'}));yes(md.includes(t.getPath()));yes(t.getPath().startsWith(prefix+'files/'));
 const storedPath=t.getPath(),storedUrl='https://github.com/pokoden/ai-board/blob/main/'+storedPath;
 eq(md,'[試験添付.txt]('+storedUrl+')');eq(t.privateBoardPath(storedUrl),storedPath);
 eq(t.privateBoardPath(storedUrl+'?x=y'),null);
 eq((await t.fetch(base+storedPath.slice(prefix.length),{})).status,403);
 eq((await t.fetch(base+prefix+'files/2026-12/20261227-1234-unknown.txt',{})).status,403);
 eq(db.get(storedPath),t.sample);
 eq(new TextDecoder().decode(await t.ghFileBytes(t.getPath())),t.sample);
 t.phase('attachment');eq((await t.fetch(base+prefix+'files/2026-12/20261227-1234-abcd.txt',{method:'PUT',body:JSON.stringify({content:Buffer.from(t.sample).toString('base64'),message:'添付を追加'})})).status,403);
 t.state.tab='chat';t.state.chatFilter='all';t.attach(md);t.phase('post');await t.sendChat(t.post);
 eq(db.get(prefix+'board.md').includes(t.post+'\n'+md),true);yes(t.state.msgs.some(m=>m.body.includes(t.post+'\n'+md)));yes(elements.chatArea.textContent.includes(t.post));
 const msg=t.state.msgs.find(m=>m.body.includes(t.post+'\n'+md));
 const rendered=t.renderMd(msg.body),link=rendered.match(/data-board-doc="([^"]+)"/)?.[1];
 eq(link,storedUrl);
 // Prove that the link works even when the current session attachment variable is not available.
 t.clearCurrentAttachment();await t.apiGetText('board.md');
 const fakeAnchor={getAttribute(n){return n==='data-board-doc'?link:null;}};
 let prevented=false;t.authLinkClick({target:{closest(){return fakeAnchor}},preventDefault(){prevented=true;}});
 eq(prevented,true);eq(await t.openResult(),t.sample.trim());eq(elements.authOpened.textContent,t.sample.trim());eq(elements.authOpened.hidden,false);
 yes(calls.filter(x=>x.method==='GET').some(x=>x.url===base+storedPath));
 eq((await t.fetch(base+'board.md',{method:'PUT',body:JSON.stringify({content:'YWJj'})})).status,403);
 eq(new TextDecoder().decode(await t.ghFileBytes(t.annual+'.pdf')),'%PDF-1.4 synthetic');
 eq((await t.fetch(raw+'&other=x',{})).status,403);
 eq(calls.filter(x=>x.method==='PUT').length,2);
 yes(calls.filter(x=>x.method==='PUT').every(x=>x.url.startsWith(base+prefix)));
 yes(calls.every(x=>x.redirect==='error'&&x.credentials==='omit'));
 eq(originalStorageWrites,0);
 console.log('isolated authentication guard and candidate posting integration: '+n+' assertions passed');
})().catch(e=>{console.error(e);process.exitCode=1});
