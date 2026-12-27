const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const base=path.resolve(__dirname,'..');
const files={candidate:process.argv[2]||path.join(base,'index.html'),preview:process.argv[3]||path.join(base,'preview-redesign.html')};
const make=(name)=>{
  const html=fs.readFileSync(files[name],'utf8');
  const src=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
  const idx=src.lastIndexOf('setupSheets();\n');
  assert(idx>=0);
  const code=src.slice(0,idx)+"\nglobalThis.TEST={state,renderMd,renderShareMd,privateBoardPath,boardLinkHtml,mdTableAt,renderMemory,deadlineLevel,meetingItems,renderNow,pinHtml,loadNowData,loadRequests,previousMonth,renderLog,parseGiji,loadLog,switchTab,loadChat,renderChat,ghFileBytes,renderAlert,setMode:typeof resetFixtures==='function'?function(m){sampleMode=m;resetFixtures();}:null};\n})();";
  const elements={},scrolls=[];
  class El {
    constructor(){this.style={};this.textContent='';this.hidden=false;this.value='';this.classList={toggle(){},add(){},remove(){}};this.firstElementChild={};this._html='';}
    querySelectorAll(){return [];}
    get innerHTML(){return this._html}
    set innerHTML(v){this._html=v;}
  }
  const context={URL,URLSearchParams,Intl,Date,Math,JSON,Promise,Response,TextDecoder,TextEncoder,Uint8Array,atob,btoa,
    localStorage:{getItem(){return null;},setItem(){},removeItem(){}},
    document:{getElementById(id){if(id==='ryoshoAddInput')return null;return elements[id]||(elements[id]=new El());},querySelectorAll(){return [];},documentElement:{scrollTop:0},body:{scrollTop:0,scrollHeight:9999}},
    location:{search:''},window:{scrollTo(x,y){scrolls.push(y);}},console};
  vm.createContext(context);vm.runInContext(code,context);return [context.TEST,elements,scrolls];
};
(async()=>{
for(const n of ['candidate','preview'].filter(n=>fs.existsSync(files[n]))){
  const [t,el,scrolls]=make(n);
  let tests=0;
  const eq=(x,y,msg)=>{assert.equal(x,y,msg);tests++};
  const yes=(x,msg)=>{assert.ok(x,msg);tests++};
  const no=(x,msg)=>{assert.ok(!x,msg);tests++};
  let out=t.renderMd('| 項目 | 状態 |\n| --- | :---: |\n| A \\| B | **済** |');
  yes(out.includes('<table class="mdtable">'),'table');yes(out.includes('A | B'));yes(out.includes('<strong>済</strong>'));yes(out.includes('align-center'));
  out=t.renderMd('項目 | 状態\n--- | ---\nA | B\n普通の文章');
  yes(out.includes('<table'));yes(out.includes('普通の文章'));no(out.includes('--- | ---'));
  out=t.renderMd('| A | B |\n| --- | --- |\n| 1 | 2 | 3 |\n説明');
  yes(out.includes('| 1 | 2 | 3 |')); yes(out.includes('説明'));
  out=t.renderMd('▶ 中身\n| A | B |\n| --- | --- |\n| 1 | 2 |\n◀');
  yes(out.includes('<details'));yes(out.includes('<table'));
  out=t.renderMd('# 会議ログの見本\n## 以前の記録\n### **小見出し** ###\n#hashtag\n# <script>x</script>');
  yes(out.includes('aria-level="1"'));yes(out.includes('aria-level="2"'));yes(out.includes('aria-level="3"'));yes(out.includes('<strong>小見出し</strong>'));yes(out.includes('#hashtag'));no(out.includes('# 会議ログ'));no(out.includes('<script>'));
  eq(t.previousMonth('2027-01'),'2026-12');eq(t.previousMonth('2026-12'),'2026-11');eq(t.previousMonth('2026-03'),'2026-02');
  out=t.renderMd('<img src=x onerror=alert(1)> §0§ [x](javascript:alert(1))');
  no(out.includes('<img'));yes(out.includes('&lt;img'));yes(out.includes('§0§'));no(out.includes('href="javascript:'));
  out=t.renderMd('[資料](https://github.com/pokoden/ai-board/blob/main/log/minutes/demo.md)');
  yes(out.includes('data-board-doc'));no(out.includes('target="_blank"'));
  yes(t.privateBoardPath('https://github.com/pokoden/ai-board/blob/main/files/demo.xlsx'));
  eq(t.privateBoardPath('https://github.com/pokoden/ai-board/blob/main/vault.md'),null);
  eq(t.privateBoardPath('https://github.com/pokoden/ai-board/blob/main/cards/%2e%2e/vault.md'),null);
  eq(t.privateBoardPath('https://github.com/pokoden/ai-board/blob/main/cards/token.txt'),null);
  eq(t.privateBoardPath('https://github.com.evil.test/pokoden/ai-board/blob/main/cards/demo.md'),null);
  eq(t.privateBoardPath('https://github.com/pokoden/ai-board/blob/main/files/%2e%2e%2fvault.md'),null);
  out=t.renderMemory('hikitsugi/sui.md','# 翠の記憶\n更新日\n## 人となり・個性\n本文\n## 旧記録\n古い本文');
  eq((out.match(/<details class="memory-section/g)||[]).length,7);yes(out.includes('古い本文'));yes(out.includes('まだ記入されていません'));no(out.includes(' open'));
  out=t.renderMemory('hikitsugi/kosuke.md','# 幸輔の記憶\n## 承認・権限\n本人確認');
  eq((out.match(/<details class="memory-section/g)||[]).length,5);yes(out.includes('本人確認'));
  eq(t.deadlineLevel('2026-13-01 00:00'),'');eq(t.deadlineLevel('2026-12-01 24:00'),'');eq(t.deadlineLevel('2020-01-01 08:00'),'late');eq(t.deadlineLevel('2099-01-01'),'');
  const ms=t.meetingItems('# 共有\n## 保存ファイル\n### 会議\n- [見本](https://github.com/pokoden/ai-board/blob/main/log/minutes/demo.md)\n- [同じ](https://github.com/pokoden/ai-board/blob/main/log/minutes/demo.md)\n');
  eq(ms.filter(x=>x.path==='log/minutes/demo.md').length,1);
  out=t.renderShareMd('表\n| A | B |\n| --- | --- |\n| 1 | 2 |');
  yes(out.includes('<table class="mdtable">'));
  yes(t.privateBoardPath('https://github.com/pokoden/ai-board/blob/main/files/2026-12/2026-12-22-nenmatsu-bunseki.pdf'));
  yes(t.privateBoardPath('https://github.com/pokoden/ai-board/blob/main/files/2026-12/2026-12-22-nenmatsu-bunseki.md'));
  no(t.privateBoardPath('https://github.com/pokoden/slot-data/blob/main/ai-board/files/2026-12/2026-12-22-nenmatsu-bunseki.pdf'));
  if(t.setMode){
    const bytes=await t.ghFileBytes('files/demo/annual-report.pdf');
    yes(new TextDecoder().decode(bytes).startsWith('%PDF-1.4'));yes(new TextDecoder().decode(bytes).includes('TEST PDF - no real data.'));
    t.setMode('pending');t.switchTab('chat');await t.loadChat();
    eq(scrolls[scrolls.length-1],0);no(scrolls.includes(9999));
    t.renderChat('bottom');eq(scrolls[scrolls.length-1],9999);
    t.switchTab('now');eq(scrolls[scrolls.length-1],0);
    t.setMode('pending');await t.loadNowData();
    const refreshing=t.loadNowData();
    eq(t.state.listsStatus,'refreshing');yes(t.pinHtml().includes('前回取得時点'));yes(t.pinHtml().includes('スマホ表示の見本を確認する'));yes(t.pinHtml().includes('disabled'));await refreshing;
    t.setMode('zero');await t.loadNowData();
    const zeroRefresh=t.loadNowData();no(t.pinHtml().includes('今、幸輔さんが確認することはありません'));no(t.pinHtml().includes('0件'));await zeroRefresh;
    t.setMode('error');const fail=t.loadNowData(true);
    t.setMode('pending');const recover=t.loadNowData(true);
    no(t.pinHtml().includes('0件'));no(t.pinHtml().includes('取得できませんでした'));eq(t.state.listsStatus,'loading');
    await Promise.all([fail,recover]);eq(t.state.listsStatus,'ready');yes(t.pinHtml().includes('1件'));no(t.pinHtml().includes('取得できませんでした'));
    t.setMode('failed-request');await t.loadNowData(true);eq(el.reqAlertAcc.hidden,false);yes(el.reqAlertTitle.textContent.includes('チームの依頼：失敗・保留'));no(el.reqAlertTitle.textContent.includes('要確認'));
    t.setMode('zero');const clear=t.loadNowData(true);eq(el.reqAlertAcc.hidden,true);eq(el.reqAlertBody.innerHTML,'');await clear;eq(el.reqAlertAcc.hidden,true);

    t.setMode('pending');t.loadLog();await new Promise(resolve=>setTimeout(resolve,10));
    eq(t.state.gijiPrevStatus,'ready');yes(t.state.gijiPrev.some(e=>e.text.includes('架空の前月記録')));
    eq(t.state.gijiStatus,'ready');yes(t.state.giji.length>0);
    t.setMode('giji-zero');const empty=t.loadLog();eq(t.state.gijiStatus,'loading');yes(el.logList.innerHTML.includes('読み込んでいます'));no(el.logList.innerHTML.includes('議事ログは0件'));await empty;
    eq(t.state.gijiStatus,'ready');yes(el.logList.innerHTML.includes('今月の表示できる議事ログは0件'));no(el.logList.innerHTML.includes('今月の議事ログを取得できませんでした'));
    for(const mode of ['giji-error','giji-404','giji-forbidden']){
      t.setMode(mode);await t.loadLog();eq(t.state.gijiStatus,'error');yes(el.logList.innerHTML.includes('件数は未確認'));no(el.logList.innerHTML.includes('今月の表示できる議事ログは0件'));yes(el.logList.innerHTML.includes('id="gijiRetry"'));
      t.state.logQuery='存在しない言葉';t.renderLog();yes(el.logList.innerHTML.includes('検索結果は不完全'));t.state.logQuery='';
    }
    t.setMode('giji-error');const stale=t.loadLog();t.setMode('pending');const fresh=t.loadLog();eq(t.state.gijiStatus,'loading');await Promise.all([stale,fresh]);eq(t.state.gijiStatus,'ready');yes(el.logList.innerHTML.includes('架空の決定事項'));no(el.logList.innerHTML.includes('今月の議事ログを取得できませんでした'));
    t.state.gijiPrevOpen=true;t.renderLog();yes(el.logList.innerHTML.includes('架空の前月記録'));
    t.state.gijiPrevStatus='error';t.state.gijiPrev=[];t.renderLog();yes(el.logList.innerHTML.includes('前月分を取得できませんでした'));
    t.state.gijiPrevStatus='missing';t.renderLog();yes(el.logList.innerHTML.includes('議事ログはありません'));
    t.state.gijiPrevStatus='ready';t.renderLog();yes(el.logList.innerHTML.includes('表示できる議事ログはありません'));
    t.state.giji=t.parseGiji('- 2026/12/27 [決定] 翠｜重複テスト');
    t.state.gijiPrev=t.state.giji.slice();t.state.logQuery='重複テスト';t.renderLog();eq((el.logList.innerHTML.match(/data-giji=/g)||[]).length,1);
    t.state.logQuery='';
    for(const m of ['pending','zero','error','partial','request-error']){
      t.setMode(m);await t.loadNowData();
      eq(t.state.listsStatus,m==='error'?'error':'ready',m+' lists');
      eq(t.state.reqsStatus,m==='partial'?'partial':m==='request-error'?'error':'ready',m+' requests');
      let p=t.pinHtml();
      if(m==='zero')yes(p.includes('今、幸輔さんが確認することはありません'));
      else no(p.includes('今、幸輔さんが確認することはありません'));
      if(m==='error')yes(p.includes('件数は未確認'));
      if(m==='partial'||m==='request-error')yes(el.nowList.innerHTML.includes('不完全'));
      if(m==='pending')yes(p.includes('スマホ表示の見本を確認する'));
      t.state.nowFilter='routine';t.renderNow();
      yes(el.nowPin.innerHTML.includes(m==='error'?'件数は未確認':m==='zero'?'0件':'1件'));
      t.state.nowFilter='all';
    }
  }
  console.log(n+': '+tests+' assertions passed');
}
})().catch(e=>{console.error(e);process.exit(1)});
