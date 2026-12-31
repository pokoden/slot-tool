#!/usr/bin/env node
// 取得項目の連続性チェック（梓 2026-12-31、翠の方針）
// 指定した日の前と後で、3店舗（柏・五所川原・石渡）×機種ごとに
//   行数、1日あたりの台数、1台あたり総G の分布（25%点・中央値・75%点）、
//   BB確率・RB確率の通算分母（総Gの合計÷BBの合計、総Gの合計÷RBの合計）、
//   欠損率（総G・BB・RB のどれかが空の行の割合）
// を並べ、下の基準に当たった物に印を付ける。
// 欠損・廃止の値は 0 として数えず、計算から外して欠損率に数える。
//
// 使い方：node nerai/tools/continuity-setei.mjs [境目の日] [データフォルダ] [出力先の頭]
//   境目の日の既定は 2027-02-01。前＝境目の前日からさかのぼって WINDOW 日、後＝境目の日から WINDOW 日。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const S = require('../setei.js');

// ===== 基準（結果を見る前に決めた物。2026-12-31） =====
const WINDOW = 28;                 // 前後それぞれ見る日数
const MIN_ROWS = 20;               // 前・後のどちらかの行数がこれ未満なら、分布・分母・欠損率の判定はしない（「判定しない（行数不足）」）
const G_MEDIAN_RATIO = 0.20;       // 総G の中央値が前に比べて 20% 以上変わったら印
const DENOM_RATIO = 0.15;          // BB・RB の通算分母が前に比べて 15% 以上変わったら印
const MISS_DIFF = 0.05;            // 欠損率が 5ポイント以上変わったら印
const UNITS_RATIO = 0.20;          // 1日あたりの台数が 20% 以上変わったら印
const CRITERIA = [
  '窓：前後それぞれ ' + WINDOW + ' 日（前＝境目の前日まで、後＝境目の日から）',
  '行数不足：前か後の行数が ' + MIN_ROWS + ' 行未満なら、出現・消滅以外の判定はしない',
  '総G中央値：前に比べて ' + (G_MEDIAN_RATIO * 100) + '% 以上変わったら印',
  'BB分母・RB分母：前に比べて ' + (DENOM_RATIO * 100) + '% 以上変わったら印',
  '公式範囲外：ジャグラーの BB・RB の通算分母が、公式の設定1〜6の分母の最小〜最大の外なら印（前・後それぞれ）',
  '欠損率：' + (MISS_DIFF * 100) + 'ポイント以上変わったら印',
  '項目廃止：境目の後に、列なし・廃止（3店舗の全行で空）があれば印',
  '台数：1日あたりの台数が ' + (UNITS_RATIO * 100) + '% 以上変わったら印',
  '出現・消滅：前だけにある機種、後だけにある機種に印'
];

const boundary = process.argv[2] || '2027-02-01';
const dir = process.argv[3] || '/workspace/team-data/nerai';
const outBase = process.argv[4] || null;
if (!/^\d{4}-\d{2}-\d{2}$/.test(boundary)) { console.error('境目の日は YYYY-MM-DD で指定してください'); process.exit(1); }

const addDays = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const beforeFrom = addDays(boundary, -WINDOW), beforeTo = addDays(boundary, -1);
const afterFrom = boundary, afterTo = addDays(boundary, WINDOW - 1);

const loaded = [];
for (const f of fs.readdirSync(dir).filter(f => /^\d{4}-\d\d\.json$/.test(f)).sort()) loaded.push(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
const items = S.itemStatus(loaded);
const missing = v => v === null || v === undefined || v === '' || (typeof v === 'number' && isNaN(v));
const num = v => (typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' && isFinite(Number(v)) ? Number(v) : NaN));

const all = [];
let dataMin = null, dataMax = null;
for (const j of loaded) {
  const cols = j.cols || [];
  const ix = k => cols.indexOf(k);
  for (const a of j.rows || []) {
    const get = k => (ix(k) >= 0 ? a[ix(k)] : null);
    const r = { d: get('d'), s: get('s'), m: String(get('m')), t: String(get('t')), g: get('g'), bb: get('bb'), rb: get('rb') };
    if (!S.TARGET_STORES.includes(r.s)) continue;
    if (dataMin == null || r.d < dataMin) dataMin = r.d;
    if (dataMax == null || r.d > dataMax) dataMax = r.d;
    all.push(r);
  }
}

const isJuggler = m => { const tf = S.tableFor(m); return /ジャグラー/.test(m) || !!tf.table || !!tf.excluded; };
const groups = new Map();
for (const r of all) {
  const side = (r.d >= beforeFrom && r.d <= beforeTo) ? 'before' : (r.d >= afterFrom && r.d <= afterTo) ? 'after' : null;
  if (!side) continue;
  const key = r.s + '\t' + r.m;
  if (!groups.has(key)) groups.set(key, { s: r.s, m: r.m, before: [], after: [] });
  groups.get(key)[side].push(r);
}

function quantile(sorted, q) {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
function stats(rows, side) {
  const days = new Set(rows.map(r => r.d)).size;
  let miss = 0, retired = 0, sumG = 0, sumB = 0, sumR = 0, used = 0;
  const gs = [];
  for (const r of rows) {
    const st = items.status(r.d);
    const ret = ['g', 'bb', 'rb'].some(k => st[k] === '廃止' || st[k] === '列なし');
    if (ret) retired++;
    const mg = missing(r.g), mb = missing(r.bb), mr = missing(r.rb);
    if (mg || mb || mr || ret) { miss++; continue; }
    const G = num(r.g), B = num(r.bb), R = num(r.rb);
    if ([G, B, R].some(x => isNaN(x))) { miss++; continue; }
    gs.push(G); sumG += G; sumB += B; sumR += R; used++;
  }
  gs.sort((a, b) => a - b);
  return {
    side, rows: rows.length, days, unitsPerDay: days ? rows.length / days : null,
    missingRows: miss, retiredRows: retired, missingRate: rows.length ? miss / rows.length : null,
    usedRows: used,
    gQ1: quantile(gs, 0.25), gMedian: quantile(gs, 0.5), gQ3: quantile(gs, 0.75),
    bbDenom: sumB > 0 ? sumG / sumB : null, rbDenom: sumR > 0 ? sumG / sumR : null
  };
}
const ratio = (a, b) => (a == null || b == null || a === 0) ? null : (b - a) / a;
const fmt = (x, d = 1) => x == null ? '' : (typeof x === 'number' ? (Number.isInteger(x) && d === 0 ? String(x) : x.toFixed(d)) : String(x));
const pct = x => x == null ? '' : (x * 100).toFixed(1) + '%';

const officialRange = m => {
  const tf = S.tableFor(m);
  if (!tf.table) return null;
  const tb = S.TABLES[tf.table];
  return { bb: [Math.min(...tb.bb), Math.max(...tb.bb)], rb: [Math.min(...tb.rb), Math.max(...tb.rb)] };
};

const beforeDates = new Set(all.filter(r => r.d >= beforeFrom && r.d <= beforeTo).map(r => r.d)).size;
const afterDates = new Set(all.filter(r => r.d >= afterFrom && r.d <= afterTo).map(r => r.d)).size;
const comparable = beforeDates > 0 && afterDates > 0;

const out = [];
for (const g of [...groups.values()].sort((a, b) => a.s.localeCompare(b.s, 'ja') || a.m.localeCompare(b.m, 'ja'))) {
  const b = stats(g.before, 'before'), a = stats(g.after, 'after');
  const marks = [];
  if (!comparable) marks.push('比較できない（前か後にデータが無い）');
  else if (b.rows === 0) marks.push('後だけにある');
  else if (a.rows === 0) marks.push('前だけにある');
  const enough = comparable && b.rows >= MIN_ROWS && a.rows >= MIN_ROWS;
  if (comparable && b.rows > 0 && a.rows > 0 && !enough) marks.push('判定しない（行数不足）');
  if (enough) {
    const gm = ratio(b.gMedian, a.gMedian);
    if (gm != null && Math.abs(gm) >= G_MEDIAN_RATIO) marks.push('総G中央値');
    const bd = ratio(b.bbDenom, a.bbDenom);
    if (bd != null && Math.abs(bd) >= DENOM_RATIO) marks.push('BB分母');
    const rd = ratio(b.rbDenom, a.rbDenom);
    if (rd != null && Math.abs(rd) >= DENOM_RATIO) marks.push('RB分母');
    if (b.missingRate != null && a.missingRate != null && Math.abs(a.missingRate - b.missingRate) >= MISS_DIFF) marks.push('欠損率');
    const ur = ratio(b.unitsPerDay, a.unitsPerDay);
    if (ur != null && Math.abs(ur) >= UNITS_RATIO) marks.push('台数');
  }
  const rg = officialRange(g.m);
  if (rg && comparable) for (const [lab, st] of [['前', b], ['後', a]]) {
    if (st.rows < MIN_ROWS) continue;
    if (st.bbDenom != null && (st.bbDenom < rg.bb[0] || st.bbDenom > rg.bb[1])) marks.push(lab + 'のBB分母が公式範囲外');
    if (st.rbDenom != null && (st.rbDenom < rg.rb[0] || st.rbDenom > rg.rb[1])) marks.push(lab + 'のRB分母が公式範囲外');
  }
  if (a.retiredRows > 0) marks.push('後に項目廃止');
  out.push({ g, b, a, marks, rg });
}

// 項目の状態（3店舗）
const itemLine = ['g', 'bb', 'rb'].map(k => k + '：列' + items.columns[k] + '・廃止の始まり ' + (items.retiredFrom[k] || 'なし')).join('、');
const coverage = [];
if (dataMax < afterFrom) coverage.push('後の期間（' + afterFrom + '〜' + afterTo + '）にデータが無い（データの最後は ' + dataMax + '）');
else if (dataMax < afterTo) coverage.push('後の期間は ' + dataMax + ' までしかデータが無い');
if (dataMin > beforeFrom) coverage.push('前の期間は ' + dataMin + ' からしかデータが無い');

const L = [];
L.push('# 取得項目の連続性チェック　境目 ' + boundary);
L.push('');
L.push('- 前：' + beforeFrom + '〜' + beforeTo + '　後：' + afterFrom + '〜' + afterTo);
L.push('- 前の期間のデータがある日数：' + beforeDates + '　後の期間のデータがある日数：' + afterDates);
L.push('- 対象：マルハン青森柏・マルハン五所川原・マルハン弘前石渡');
L.push('- 項目の状態（3店舗）：' + itemLine);
for (const c of coverage) L.push('- 注意：' + c);
L.push('- 基準（結果を見る前に決めた物）：');
for (const c of CRITERIA) L.push('  - ' + c);
L.push('');
const marked = out.filter(x => x.marks.length && !(x.marks.length === 1 && x.marks[0].startsWith('判定しない')));
L.push('店舗×機種 ' + out.length + ' 組、印あり ' + marked.length + ' 組');
L.push('');
L.push('| 店舗 | 機種 | ジャグラー系 | 行数 前/後 | 1日台数 前/後 | 総G中央値 前/後（変化） | 総G 25%点 前/後 | 総G 75%点 前/後 | BB分母 前/後（変化） | RB分母 前/後（変化） | 欠損率 前/後 | 印 |');
L.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const x of out) {
  const { b, a } = x;
  const ch = (p, q) => { const r = ratio(p, q); return r == null ? '' : '（' + (r >= 0 ? '+' : '') + (r * 100).toFixed(1) + '%）'; };
  L.push('| ' + [x.g.s, x.g.m, isJuggler(x.g.m) ? '○' : '',
    b.rows + '/' + a.rows,
    fmt(b.unitsPerDay) + '/' + fmt(a.unitsPerDay),
    fmt(b.gMedian, 0) + '/' + fmt(a.gMedian, 0) + ch(b.gMedian, a.gMedian),
    fmt(b.gQ1, 0) + '/' + fmt(a.gQ1, 0),
    fmt(b.gQ3, 0) + '/' + fmt(a.gQ3, 0),
    fmt(b.bbDenom) + '/' + fmt(a.bbDenom) + ch(b.bbDenom, a.bbDenom),
    fmt(b.rbDenom) + '/' + fmt(a.rbDenom) + ch(b.rbDenom, a.rbDenom),
    pct(b.missingRate) + '/' + pct(a.missingRate),
    x.marks.join('・')].join(' | ') + ' |');
}
const text = L.join('\n') + '\n';

const csvCell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const C = [['境目', '店舗', '機種', 'ジャグラー系', '前の行数', '後の行数', '前の1日台数', '後の1日台数', '前の総G25%点', '後の総G25%点', '前の総G中央値', '後の総G中央値', '前の総G75%点', '後の総G75%点', '前のBB分母', '後のBB分母', '前のRB分母', '後のRB分母', '前の欠損率', '後の欠損率', '前の欠損行', '後の欠損行', '印'].join(',')];
for (const x of out) {
  const { b, a } = x;
  C.push([boundary, x.g.s, x.g.m, isJuggler(x.g.m) ? '○' : '', b.rows, a.rows, b.unitsPerDay, a.unitsPerDay, b.gQ1, a.gQ1, b.gMedian, a.gMedian, b.gQ3, a.gQ3, b.bbDenom, a.bbDenom, b.rbDenom, a.rbDenom, b.missingRate, a.missingRate, b.missingRows, a.missingRows, x.marks.join('・')].map(csvCell).join(','));
}
if (outBase) {
  fs.mkdirSync(path.dirname(path.resolve(outBase)), { recursive: true });
  fs.writeFileSync(outBase + '.md', text);
  fs.writeFileSync(outBase + '.csv', '\ufeff' + C.join('\n') + '\n');
}
process.stdout.write(text);
