// 分析用：ジャグラー設定推定の 1台1日 CSV を作る（隔離版 iso/juggler-estimate）
// 使い方：node nerai/tools/export-setei.mjs [データのフォルダ] [出力CSV]
//   既定：データのフォルダ /workspace/team-data/nerai、出力 /workspace/juggler-impl/setei-export.csv
// 対象：マルハン青森柏・マルハン五所川原・マルハン弘前石渡 の、ジャグラー系とクランキークレストの行。
// 計算は nerai/setei.js だけを使う（画面と同じ関数）。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const S = require('../setei.js');

const dir = process.argv[2] || '/workspace/team-data/nerai';
const out = process.argv[3] || '/workspace/juggler-impl/setei-export.csv';
const files = fs.readdirSync(dir).filter(f => /^2026-\d\d\.json$/.test(f)).sort();
const rows = [];
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const a of j.rows) {
    const r = { d: a[0], s: a[1], m: a[2], t: String(a[3]), g: a[4], bb: a[5], rb: a[6] };
    if (!S.TARGET_STORES.includes(r.s)) continue;
    const tf = S.tableFor(r.m);
    const isJuggler = /ジャグラー/.test(String(r.m)) || tf.table || tf.excluded;
    if (!isJuggler) continue;
    rows.push(S.estimateRow(r));
  }
}
rows.sort((a, b) => a.d.localeCompare(b.d) || a.s.localeCompare(b.s, 'ja') || String(a.m).localeCompare(String(b.m), 'ja') || String(a.t).localeCompare(String(b.t), 'ja', { numeric: true }));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, '\ufeff' + S.toCSV(rows));
console.log(JSON.stringify({ files, rows: rows.length, out }));
