// 分析用：ジャグラー設定推定の 1台1日 CSV を作る（隔離版 iso/juggler-estimate）
// 使い方：node nerai/tools/export-setei.mjs [データのフォルダ] [出力CSV]
//   既定：データのフォルダ /workspace/team-data/nerai、出力 /workspace/juggler-impl/setei-export.csv
// 対象：マルハン青森柏・マルハン五所川原・マルハン弘前石渡 の、ジャグラー系とクランキークレストの行。
// 計算は nerai/setei.js だけを使う（画面と同じ関数）。
// CSV の隣に、再現のための記録 <出力CSV>.manifest.json を書く（計算式の版、確率表の版、元データの更新、コードの版）。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const S = require('../setei.js');

const dir = process.argv[2] || '/workspace/team-data/nerai';
const out = process.argv[3] || '/workspace/juggler-impl/setei-export.csv';
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
const git = (cwd, args) => { try { return execSync('git -C ' + cwd + ' ' + args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return null; } };

const files = fs.readdirSync(dir).filter(f => /^2026-\d\d\.json$/.test(f)).sort();
const rows = [];
const inputs = [];
const loaded = [];
for (const f of files) {
  const fp = path.join(dir, f);
  const buf = fs.readFileSync(fp);
  inputs.push({ file: 'nerai/' + f, sha256: sha(buf), bytes: buf.length, 更新時刻: fs.statSync(fp).mtime.toISOString() });
  loaded.push(JSON.parse(buf.toString('utf8')));
}
// 項目の状態（列なし・廃止）は対象の3店舗（柏・五所川原・石渡）の行だけで判定する
const items = S.itemStatus(loaded);
for (const j of loaded) {
  const cols = j.cols || [];
  const ix = k => cols.indexOf(k);
  for (const a of j.rows) {
    const get = k => (ix(k) >= 0 ? a[ix(k)] : null);
    const r = { d: get('d'), s: get('s'), m: get('m'), t: String(get('t')), g: get('g'), bb: get('bb'), rb: get('rb') };
    if (!S.TARGET_STORES.includes(r.s)) continue;
    const tf = S.tableFor(r.m);
    const isJuggler = /ジャグラー/.test(String(r.m)) || tf.table || tf.excluded;
    if (!isJuggler) continue;
    rows.push(S.estimateRow(r, { items: items.status(r.d) }));
  }
}
rows.sort((a, b) => a.d.localeCompare(b.d) || a.s.localeCompare(b.s, 'ja') || String(a.m).localeCompare(String(b.m), 'ja') || String(a.t).localeCompare(String(b.t), 'ja', { numeric: true }));
fs.mkdirSync(path.dirname(out), { recursive: true });
const csv = '\ufeff' + S.toCSV(rows);
fs.writeFileSync(out, csv);

const dataRepo = path.resolve(dir, '..');
const codeRepo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const seteiPath = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'setei.js');
const metaPath = path.join(dataRepo, 'meta.json');
let meta = null;
if (fs.existsSync(metaPath)) { const m = JSON.parse(fs.readFileSync(metaPath, 'utf8')); meta = { copied_at: m.copied_at, source_repo: m.source_repo, source_commit: m.source_commit }; }
const tables = {};
for (const [k, t] of Object.entries(S.TABLES)) tables[k] = { 版: t.version, 出玉率: t.payout || null, 出どころ: t.sources };
const manifest = {
  作成: '梓',
  出力ファイル: path.basename(out),
  出力のsha256: sha(Buffer.from(csv, 'utf8')),
  行数: rows.length,
  計算式の版: S.FORMULA_VERSION,
  プログラムの版: S.VERSION,
  計算式: 'log L(s) = b·log pB(s) + r·log pR(s) + (G−b−r)·log(1−pB(s)−pR(s))、事前分布は各設定1/6',
  推定機械割: 'Σ 設定sの推定確率 × 設定sの公式出玉率（%）。実戦時の期待収益ではない。',
  確率表: tables,
  項目の状態: { 列: items.columns, 廃止の始まり: items.retiredFrom, 説明: '列なし＝取得元にその列が無い。廃止＝その日以降、全店の全行で空。どちらも推定せず検証対象外。一部の行だけの空は欠損。' },
  元データ: {
    置き場所: dataRepo,
    team_data_コミット: git(dataRepo, 'rev-parse HEAD'),
    team_data_コミット日時: git(dataRepo, 'log -1 --format=%cI'),
    写しの記録: meta,
    ファイル: inputs
  },
  コード: {
    slot_tool_ブランチ: git(codeRepo, 'branch --show-current'),
    slot_tool_コミット: git(codeRepo, 'rev-parse HEAD'),
    'nerai/setei.js の git blob': git(codeRepo, 'hash-object ' + seteiPath),
    'nerai/setei.js の sha256': sha(fs.readFileSync(seteiPath))
  },
  注意: [
    S.NOTE_PRIOR,
    S.NOTE_PAYOUT,
    S.NOTE_PROVISIONAL
  ]
};
fs.writeFileSync(out + '.manifest.json', JSON.stringify(manifest, null, 1) + '\n');
console.log(JSON.stringify({ files, rows: rows.length, out, manifest: out + '.manifest.json' }));
