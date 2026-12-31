// 設定狙いツール ジャグラー設定推定（分析用）
// 隔離版 iso/juggler-estimate。画面（nerai/index.html）と core.js は変更しない。
// ブラウザでは <script src="setei.js"></script> で読み込むと window.NeraiSetei ができる。Node では require('./setei.js')。
//
// 計算：1ゲームごとに BB・RB・はずれ のどれか1つ（同じゲームで BB と RB は同時に起きない）として、多項分布の尤度を使う。
//   log L(s) = b·log pB(s) + r·log pR(s) + (G−b−r)·log(1−pB(s)−pR(s))
// 事前分布：既定は設定1〜6を各 1/6 の一様分布。
// 注意：一様事前による推定結果は、店の実際の設定投入率ではない。
// 内部では丸めない。丸めるのは表示する時だけ。
(function (root) {
'use strict';

const VERSION = 'setei-1.0 2026-12-31';
const CHECKED = '2026-12-31';

// 確率表（北電子公式の製品情報ページの確率表。2026-12-31 に梓が照合）
// bb・rb は分母（1/○○）。設定1→6の順。
const TABLES = {
  'アイム': {
    version: 'アイム-北電子公式-' + CHECKED,
    bb: [273.1, 269.7, 269.7, 259.0, 259.0, 255.0],
    rb: [439.8, 399.6, 331.0, 315.1, 255.0, 255.0],
    combined: [168.5, 161.0, 148.6, 142.2, 128.5, 127.5],
    payout: [97.0, 98.0, 99.5, 101.1, 103.3, 105.5],
    sources: ['https://www.kitadenshi.co.jp/slot/neoimjugglerex/', 'https://www.kitadenshi.co.jp/slot/imjugglerex2020/', 'https://www.kitadenshi.co.jp/slot-kentei/imjugglerex2020/'],
    note: 'ネオアイムジャグラーEX と アイムジャグラーEX（6号機、検定名 SアイムジャグラーEX-TP）は同じ確率表'
  },
  'マイジャグラー': {
    version: 'マイジャグラー-北電子公式-' + CHECKED,
    bb: [273.1, 270.8, 266.4, 254.0, 240.1, 229.1],
    rb: [409.6, 385.5, 336.1, 290.0, 268.6, 229.1],
    combined: [163.8, 159.1, 148.6, 135.4, 126.8, 114.6],
    payout: [97.0, 98.0, 99.9, 102.8, 105.3, 109.4],
    sources: ['https://www.kitadenshi.co.jp/slot/myjuggler5/', 'https://www.kitadenshi.co.jp/slot/myjuggler6/'],
    note: 'マイジャグラーV と マイジャグラーVI は公式の確率表が同じ'
  },
  'ゴーゴージャグラー3': {
    version: 'ゴーゴージャグラー3-北電子公式-' + CHECKED,
    bb: [259.0, 258.0, 257.0, 254.0, 247.3, 234.9],
    rb: [354.2, 332.7, 306.2, 268.6, 247.3, 234.9],
    combined: [149.6, 145.3, 139.7, 130.5, 123.7, 117.4],
    payout: [97.2, 98.2, 99.4, 101.6, 103.8, 106.5],
    sources: ['https://www.kitadenshi.co.jp/slot/gogojuggler3/']
  },
  'ファンキージャグラー2': {
    version: 'ファンキージャグラー2-北電子公式-' + CHECKED,
    bb: [266.4, 259.0, 256.0, 249.2, 240.1, 219.9],
    rb: [439.8, 407.1, 366.1, 322.8, 299.3, 262.1],
    combined: [165.9, 158.3, 150.7, 140.6, 133.2, 119.6],
    payout: [97.0, 98.5, 99.8, 102.0, 104.3, 109.0],
    sources: ['https://www.kitadenshi.co.jp/slot/funkyjuggler2/']
  },
  'ハッピージャグラーVIII': {
    version: 'ハッピージャグラーVIII-北電子公式-' + CHECKED,
    bb: [273.1, 270.8, 263.2, 254.0, 239.2, 226.0],
    rb: [397.2, 362.1, 332.7, 300.6, 273.1, 256.0],
    combined: [161.8, 154.9, 146.9, 137.7, 127.5, 120.0],
    payout: [97.0, 98.1, 99.9, 102.9, 105.8, 108.4],
    sources: ['https://www.kitadenshi.co.jp/slot/happyjugglerv3/'],
    note: '公式ページの表記は「ハッピージャグラーV Ⅲ」'
  },
  'ウルトラミラクルジャグラー': {
    version: 'ウルトラミラクルジャグラー-北電子公式-' + CHECKED,
    bb: [267.5, 261.1, 256.0, 242.7, 233.2, 216.3],
    rb: [425.6, 402.1, 350.5, 322.8, 297.9, 277.7],
    combined: [164.3, 158.3, 147.9, 138.6, 130.8, 121.6],
    payout: [97.0, 98.1, 99.8, 102.1, 104.5, 108.1],
    sources: ['https://www.kitadenshi.co.jp/slot/ultramiraclejuggler/']
  },
  'ミスタージャグラー': {
    version: 'ミスタージャグラー-北電子公式-' + CHECKED,
    bb: [268.6, 267.5, 260.1, 249.2, 240.9, 237.4],
    rb: [374.5, 354.2, 331.0, 291.3, 257.0, 237.4],
    combined: [156.4, 152.4, 145.6, 134.3, 124.4, 118.7],
    payout: [97.0, 98.0, 99.8, 102.7, 105.5, 107.3],
    sources: ['https://www.kitadenshi.co.jp/slot/mrjuggler/']
  },
  'ジャグラーガールズSS': {
    version: 'ジャグラーガールズSS-北電子公式-' + CHECKED,
    bb: [273.1, 270.8, 260.1, 250.1, 243.6, 226.0],
    rb: [381.0, 350.5, 316.6, 281.3, 270.8, 252.1],
    combined: [159.1, 152.8, 142.8, 132.4, 128.3, 119.2],
    payout: [97.0, 97.9, 99.9, 102.1, 104.0, 107.5],
    sources: ['https://www.kitadenshi.co.jp/slot/jugglergirlsss/'],
    note: '「ジャグラーガールズ」（SSなし）とは別の確率表'
  }
};

// 設置機種（データの機種名）→ 確率表。確率表が同じでも設置機種としては分けて扱う。
const MACHINE_TABLE = {
  'ネオアイムジャグラーEX': 'アイム',
  'SアイムジャグラーEX-TP': 'アイム',
  'マイジャグラーV': 'マイジャグラー',
  'マイジャグラーVI': 'マイジャグラー',
  'ゴーゴージャグラー3': 'ゴーゴージャグラー3',
  'ファンキージャグラー2': 'ファンキージャグラー2',
  'ハッピージャグラーVIII': 'ハッピージャグラーVIII',
  'ウルトラミラクルジャグラー': 'ウルトラミラクルジャグラー',
  'ミスタージャグラー': 'ミスタージャグラー',
  'ジャグラーガールズSS': 'ジャグラーガールズSS'
};
// 今回の分析対象外の機種（推定しない）
const EXCLUDED_MACHINES = { 'クランキークレスト': true };

// 分析の対象店舗と期間（翠の決定 2026-12-31）
const TARGET_STORES = ['マルハン青森柏', 'マルハン五所川原', 'マルハン弘前石渡'];
const PERIODS = [
  { from: '2026-01-01', to: '2026-06-30', label: '比較用' },
  { from: '2026-07-01', to: '2026-10-31', label: '発見用' },
  { from: '2026-11-01', to: '2026-12-30', label: '再検証用' }
];
function periodOf(d) {
  d = String(d == null ? '' : d);
  for (const p of PERIODS) if (d >= p.from && d <= p.to) return p.label;
  return '期間外';
}

// ---- 機種名のそろえ方 ----
// 設定狙いツール本体（core.js の NC）が読み込まれていれば、その normMachine をそのまま使う。
// 無ければ、core.js と同じ規則（nz・FIX_ALIAS・保存された別名）をここで使う。
const nz = s => String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, ' ').trim();
const FIX_ALIAS = { 'ジャグラーガールズ': 'ジャグラーガールズSS', 'アイムジャグラーEX-TP': 'SアイムジャグラーEX-TP' };
const mKey = s => nz(s).replace(/[‐‑‒–—―−ｰ]/g, '-').replace(/[〜～]/g, '~').replace(/^(スマスロ ?|Lパチスロ ?|パチスロ ?|スロット ?|L ?|S ?)/, '').replace(/\s+/g, '');
function coreNC() {
  if (root && root.NC && typeof root.NC.normMachine === 'function') return root.NC;
  if (typeof require === 'function' && typeof module !== 'undefined') {
    try { const nc = require('./core.js'); if (nc && typeof nc.normMachine === 'function') return nc; } catch (e) { /* core.js が無ければ自前の規則 */ }
  }
  return null;
}
function localNorm(s, set) {
  let m = nz(s);
  const a = set && set.alias || {};
  if (a[m]) m = nz(a[m]);
  if (FIX_ALIAS[m]) return FIX_ALIAS[m];
  return m;
}
// 戻り値：{ name: そろえた名前, by: '名前そのまま' | '別名' | '表記ゆれ' | null }
function resolveMachine(machineName, set) {
  const raw = nz(machineName);
  const nc = coreNC();
  const norm = nc ? nz(nc.normMachine(raw, set)) : localNorm(raw, set);
  const known = n => MACHINE_TABLE[n] || EXCLUDED_MACHINES[n];
  if (known(norm)) return { name: norm, by: norm === raw ? '名前そのまま' : '別名' };
  if (known(raw)) return { name: raw, by: '名前そのまま' };
  // 表記ゆれ（頭の S・L・スマスロ、全角、空白、ハイフンの種類）だけを吸収する。候補が1つに決まる時だけ使う。
  const key = mKey(norm);
  const hits = Object.keys(MACHINE_TABLE).concat(Object.keys(EXCLUDED_MACHINES)).filter(n => mKey(n) === key);
  if (hits.length === 1) return { name: hits[0], by: '表記ゆれ' };
  return { name: norm, by: null };
}
// 戻り値：{ machine, table, tableVersion, excluded, matchedBy } table は確率表が無ければ null
function tableFor(machineName, set) {
  const r = resolveMachine(machineName, set);
  if (EXCLUDED_MACHINES[r.name]) return { machine: r.name, table: null, tableVersion: null, excluded: true, matchedBy: r.by };
  const t = MACHINE_TABLE[r.name] || null;
  return { machine: r.name, table: t, tableVersion: t ? TABLES[t].version : null, excluded: false, matchedBy: r.by };
}

// ---- 事前分布 ----
const UNIFORM = [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6];
function priorOf(opts) {
  const p = opts && opts.prior;
  if (p == null || p === 'uniform' || p === '一様') return { weights: UNIFORM.slice(), label: '一様（各設定1/6）' };
  if (!Array.isArray(p) || p.length !== 6 || p.some(x => !(typeof x === 'number' && isFinite(x) && x >= 0)) || !(p.reduce((a, b) => a + b, 0) > 0)) throw new Error('事前分布は0以上の数を6つ並べてください');
  const z = p.reduce((a, b) => a + b, 0);
  return { weights: p.map(x => x / z), label: '指定（' + p.join(':') + '）' };
}

// ---- 入力の確かめ ----
const missing = v => v === null || v === undefined || v === '' || (typeof v === 'number' && isNaN(v));
function toNum(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && v.trim() !== '' && isFinite(Number(v))) return Number(v);
  return NaN;
}

// ---- 推定 ----
// estimate(machineName, g, bb, rb, opts) →
// { machine, machineResolved, table, tableVersion, prior, p:[6]|null, mean, variance, sd, p4, p5, flag, flags:[], estimated }
// 推定しない時は p・mean・variance・sd・p4・p5 を null にする（0 にしない）。
function estimate(machineName, g, bb, rb, opts) {
  opts = opts || {};
  const tf = tableFor(machineName, opts.set);
  const flags = [];
  if (opts.store != null && !TARGET_STORES.includes(nz(opts.store))) flags.push('対象外店舗');
  if (tf.excluded) flags.push('対象外機種');
  else if (!tf.table) flags.push('確率表なし');

  const mg = missing(g), mb = missing(bb), mr = missing(rb);
  if (mg) flags.push('総G欠損');
  if (mb) flags.push('BB欠損');
  if (mr) flags.push('RB欠損');
  let G = null, B = null, R = null;
  if (!mg && !mb && !mr) {
    G = toNum(g); B = toNum(bb); R = toNum(rb);
    if ([G, B, R].some(x => isNaN(x))) flags.push('数値でない');
    else {
      if (G < 0 || B < 0 || R < 0) flags.push('負値');
      if (![G, B, R].every(x => Number.isInteger(x))) flags.push('整数でない');
      if (G === 0) flags.push('ゼロ回転');
      if (B + R > G) flags.push('回数不整合');
    }
  }
  const pr = priorOf(opts);
  const out = {
    machine: machineName == null ? '' : String(machineName),
    machineResolved: tf.machine,
    table: tf.table,
    tableVersion: tf.tableVersion,
    prior: pr.label,
    p: null, mean: null, variance: null, sd: null, p4: null, p5: null,
    flag: '', flags: flags, estimated: false
  };
  if (flags.length) { out.flag = flags.join('・'); return out; }

  const tb = TABLES[tf.table];
  const lw = [];
  for (let i = 0; i < 6; i++) {
    const pB = 1 / tb.bb[i], pR = 1 / tb.rb[i], pN = 1 - pB - pR;
    lw.push(Math.log(pr.weights[i]) + B * Math.log(pB) + R * Math.log(pR) + (G - B - R) * Math.log(pN));
  }
  const mx = Math.max.apply(null, lw);
  const w = lw.map(x => Math.exp(x - mx));
  const z = w.reduce((a, b) => a + b, 0);
  const p = w.map(x => x / z);
  let mean = 0;
  for (let i = 0; i < 6; i++) mean += (i + 1) * p[i];
  let variance = 0;
  for (let i = 0; i < 6; i++) variance += (i + 1 - mean) * (i + 1 - mean) * p[i];
  out.p = p;
  out.mean = mean;
  out.variance = variance;
  out.sd = Math.sqrt(variance);
  out.p4 = p[3] + p[4] + p[5];
  out.p5 = p[4] + p[5];
  out.estimated = true;
  return out;
}

// ---- 1台1日の行から推定 ----
// row: { d, s, m, t, g, bb, rb }（設定狙いツールの行の形）
function estimateRow(row, opts) {
  const e = estimate(row.m, row.g, row.bb, row.rb, Object.assign({}, opts || {}, { store: row.s }));
  return Object.assign({ d: row.d, s: row.s, m: row.m, t: row.t, g: row.g, bb: row.bb, rb: row.rb, period: periodOf(row.d) }, e);
}

// ---- CSV ----
const CSV_HEADER = ['日付', '店舗', '機種名', 'そろえた機種名', '台番', '総G', 'BB', 'RB',
  '設定1の確率', '設定2の確率', '設定3の確率', '設定4の確率', '設定5の確率', '設定6の確率',
  '平均推定設定', '設定推定の分散', '標準偏差', '設定4以上の確率', '設定5以上の確率',
  '確率表', '確率表の版', '事前分布', '欠損フラグ', '期間'];
function csvCell(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
const numOut = v => (v === null || v === undefined || (typeof v === 'number' && isNaN(v))) ? '' : String(v);
// rows: estimateRow の戻り値の配列。確率は 0〜1 のまま、丸めずに出す。
function toCSV(rows) {
  const lines = [CSV_HEADER.join(',')];
  for (const x of rows) {
    const p = x.p || [null, null, null, null, null, null];
    const head = [x.d, x.s, x.m, x.machineResolved, x.t].map(csvCell);
    const nums = [x.g, x.bb, x.rb, ...p, x.mean, x.variance, x.sd, x.p4, x.p5].map(v => csvCell(numOut(v)));
    const tail = [x.table, x.tableVersion, x.prior, x.flag, x.period].map(csvCell);
    lines.push(head.concat(nums, tail).join(','));
  }
  return lines.join('\n') + '\n';
}

// ---- 表示用（丸めるのはここだけ） ----
function formatEstimate(e, digits) {
  const dg = digits == null ? 2 : digits;
  const f = (v, n) => v == null ? '' : Number(v).toFixed(n == null ? dg : n);
  return {
    p: e.p ? e.p.map(x => f(x * 100, 1) + '%') : null,
    mean: f(e.mean), variance: f(e.variance, 3), sd: f(e.sd, 3),
    p4: e.p4 == null ? '' : f(e.p4 * 100, 1) + '%',
    p5: e.p5 == null ? '' : f(e.p5 * 100, 1) + '%',
    flag: e.flag
  };
}

const api = { VERSION, TABLES, MACHINE_TABLE, EXCLUDED_MACHINES, TARGET_STORES, PERIODS, periodOf, tableFor, estimate, estimateRow, toCSV, CSV_HEADER, formatEstimate,
  NOTE_PRIOR: '一様事前による推定結果は、店の実際の設定投入率ではない。' };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
root.NeraiSetei = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
