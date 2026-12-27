const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const s=fs.readFileSync(process.argv[2]||'candidate.html','utf8');
const src=s.slice(s.indexOf('var MEMORY_SECTIONS_AI='),s.indexOf('function openCard('));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const ctx={esc,renderMd:esc};vm.createContext(ctx);vm.runInContext(src,ctx);
const {parseMemory,renderMemory}=ctx;
let checks=0;function eq(a,b){assert.equal(a,b);checks++}function yes(b){assert(b);checks++}
const a='hikitsugi/sui.md',k='hikitsugi/kosuke.md';
let raw='# 翠の記憶\n\n最終更新：2026-12-27（本人）\nひとこと：架空の紹介\n\n好きなこと\n## 人となり・個性\n本文A\n```\n## 役割・担当\n引用見出し\n```\n## 人となり・個性\n追加A\n## 専用カード\nカード\n## 関連議事録\n会議\n## 従来の記録（移行前）\n原文\n### 続き\n本文B';
let d=parseMemory(a,raw);
eq(d.names.length,6);eq(d.leading.length,2);yes(d.legacy.join('\n').includes('好きなこと'));yes(d.legacy.join('\n').includes('本文B'));yes(d.sections['人となり・個性'].join('\n').includes('引用見出し'));yes(d.sections['人となり・個性'].join('\n').includes('追加A'));eq(d.sections['役割・担当'],undefined);eq(d.sections['専用カード'].join('\n'),'カード');
let h=renderMemory(a,raw);
eq((h.match(/memory-primary/g)||[]).length,6);eq((h.match(/memory-related/g)||[]).length,1);eq((h.match(/memory-legacy/g)||[]).length,1);yes(!h.includes(' open'));yes(h.includes('本文B'));yes(h.includes('会議'));
h=renderMemory(k,'# 幸輔の記憶\n\n最終更新：未記入\n## 承認・権限\n本人確認');eq((h.match(/memory-primary/g)||[]).length,5);yes(h.includes('本人確認'));eq((h.match(/まだ記入されていません/g)||[]).length,4);
h=renderMemory(a,'# 翠の記憶\n## 引き継ぎ記録\n従来の原文');yes(h.includes('従来の原文'));eq((h.match(/memory-primary/g)||[]).length,6);
h=renderMemory(a,'# 翠の記憶\nひとこと：<script>bad</script>');yes(!h.includes('<script>'));
console.log('memory structure/preservation: '+checks+' checks passed');
