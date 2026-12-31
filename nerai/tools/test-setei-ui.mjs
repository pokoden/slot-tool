// 設定推定タブの画面試験（隔離版 iso/juggler-estimate）
// 使い方：node nerai/tools/test-setei-ui.mjs [データのフォルダ]
// 既定：/workspace/team-data/nerai。データ自体はリポジトリに保存しない。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import os from 'node:os';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const dir = process.argv[2] || '/workspace/team-data/nerai';
const require = createRequire(import.meta.url);
const SET = require(path.join(ROOT, 'nerai/setei.js'));
const NC = require(path.join(ROOT, 'nerai/core.js'));
const html = fs.readFileSync(path.join(ROOT, 'nerai/index.html'), 'utf8');
const START = '// ===== 設定推定・分析', END = '// 下の表は全行を一度に見られる';
const section = s => {
  const a = s.indexOf(START), b = s.indexOf(END, a);
  assert(a >= 0 && b > a, '設定推定の画面部分が見つからない');
  return { before: s.slice(0, a), body: s.slice(a, b), after: s.slice(b) };
};
const decode = s => String(s).replace(/&(#39|quot|amp|lt|gt);/g, (_, k) => ({ '#39': "'", quot: '"', amp: '&', lt: '<', gt: '>' })[k]);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let pass = 0, fail = 0;
function check(name, fn) {
  try { const detail = fn(); pass++; console.log('合格：' + name + (detail ? '（' + detail + '）' : '')); }
  catch (e) { fail++; console.log('不合格：' + name + '：' + (e && e.message || e)); }
}
const line = re => { const m = html.match(re); assert(m, '関数が見つからない：' + re); return m[0]; };
const helpers = line(/^const stShort=.*$/m) + '\n' + line(/^const ST_ORD=.*$/m) + '\n' + line(/^const storeCmp=.*$/m) + '\n' + line(/^const mShort=.*$/m);

function env(data, saved = null) {
  const store = new Map();
  if (saved) store.set('nr_sei', JSON.parse(JSON.stringify(saved)));
  const main = { innerHTML: '' };
  const listeners = {};
  const document = { addEventListener: (type, fn) => { (listeners[type] ||= []).push(fn); } };
  const S = { rows: data };
  let sorted = [];
  const estimates = new Map();
  const sandbox = {
    console, S, document, $: id => id === 'main' ? main : null, esc, NC,
    LS: { get: (k, d) => store.has(k) ? store.get(k) : d, set: (k, v) => store.set(k, JSON.parse(JSON.stringify(v))) },
    NeraiSetei: Object.assign({}, SET, { estimateRow: r => { const e = SET.estimateRow(r); estimates.set(r, e); return e; } }),
    __capture: est => { sorted = est; },
    window: {}
  };
  sandbox.window = sandbox;
  // 既存の機種名の別名処理が、設定推定画面から呼ばれていない事を確かめる
  let aliasCalls = 0;
  sandbox.mShort = g => { aliasCalls++; return g; };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(helpers.replace(line(/^const mShort=.*$/m), ''), ctx);
  const body = section(html).body.replace('const LIM=300,', '__capture(est);const LIM=300,');
  vm.runInContext(body + '\nthis.api={get sei(){return sei},seiPage,seiTai};', ctx);
  const api = sandbox.api;
  function render(opts = {}) {
    Object.assign(api.sei, opts);
    api.seiPage();
    const out = main.innerHTML;
    const tb = out.match(/<tbody>([\s\S]*?)<\/tbody>/);
    const displayed = tb ? [...tb[1].matchAll(/<tr><td class="fix">([\s\S]*?)<\/tr>/g)].map(m => {
      const cells = [...('<td class="fix">' + m[1]).matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => c[1]);
      const mn = cells[3].match(/<span class="mn" title="([^"]*)">([\s\S]*?)<\/span>/);
      return { t: decode(cells[0]), d: decode(cells[1]), s: decode(cells[2]), m: decode(mn[2]), title: decode(mn[1]), cells };
    }) : [];
    const count = out.match(/<p class="note">([0-9,]+件(?:中[0-9,]+件を表示)?[^<]*?)<\/p>/);
    const select = out.match(/<label>機種 <select[^>]*>([\s\S]*?)<\/select>/);
    const options = [...select[1].matchAll(/<option value="([^"]*)"[^>]*>([\s\S]*?)<\/option>/g)].map(m => ({ value: decode(m[1]), label: decode(m[2]) }));
    return { out, displayed, sorted: sorted.map(x => x.r), est: sorted, count: count ? count[1] : '', options };
  }
  function fire(type, attrs, value = '') {
    const el = {
      value,
      getAttribute: k => Object.prototype.hasOwnProperty.call(attrs, k) ? String(attrs[k]) : null,
      closest: () => el
    };
    for (const fn of listeners[type] || []) fn({ target: el });
    return render();
  }
  return { api, S, store, render, fire, aliasCalls: () => aliasCalls };
}

const allRows = [];
for (const f of fs.readdirSync(dir).filter(f => /^2026-\d\d\.json$/.test(f)).sort()) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const r of NC.rowsFromFile(j)) allRows.push(r);
}
const rows = allRows.filter(r => SET.TARGET_STORES.includes(r.s));
assert(rows.length > 0, 'データがない');
console.log('実データ：' + allRows.length + '行（うち対象3店舗 ' + rows.length + '行）');
const dates = [...new Set(rows.map(r => r.d))].sort();
const last = dates[dates.length - 1], prev = dates[dates.length - 2];
const cmp = (a, b) => { a = String(a ?? ''); b = String(b ?? ''); return a < b ? -1 : a > b ? 1 : 0; };
const numeric = t => /^\d+$/.test(String(t).trim());
function taiOrder(a, b) {
  const x = numeric(a.t), y = numeric(b.t);
  if (x && y) return Number(a.t) - Number(b.t);
  if (x) return -1;
  if (y) return 1;
  return cmp(String(a.t).trim(), String(b.t).trim());
}
const sig = r => JSON.stringify([r.d, r.s, r.m, r.t, r.g, r.bb, r.rb]);
const shortDate = d => (+d.slice(5, 7)) + '/' + (+d.slice(8, 10));
function assertDefault(a) {
  for (let i = 1; i < a.length; i++) {
    const d = cmp(a[i - 1].d, a[i].d);
    assert(d >= 0, '日付順の逆転：' + sig(a[i - 1]) + ' / ' + sig(a[i]));
    if (d === 0) assert(taiOrder(a[i - 1], a[i]) <= 0, '台番順の逆転：' + sig(a[i - 1]) + ' / ' + sig(a[i]));
  }
}

check('構文チェック：index.html の全インラインスクリプトと試験ファイル', () => {
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim());
  scripts.forEach((s, i) => new vm.Script(s, { filename: 'index.html inline ' + (i + 1) }));
  return scripts.length + '件';
});

check('機種名：対象3店舗の実データのジャグラーガールズSSを全件そのまま表示', () => {
  const girls = rows.filter(r => String(r.m).includes('ジャグラーガールズ'));
  assert(girls.length > 0);
  let n = 0;
  const before = JSON.stringify(girls);
  // 1回300件までなので、300件ずつ描画する
    for (let i = 0; i < girls.length; i += 300) {
    const part = girls.slice(i, i + 300);
    const e = env(part);
    const r = e.render({ from: dates[0], to: last });
    assert.equal(r.displayed.length, Math.min(300, part.length));
    r.displayed.forEach((d, k) => {
      assert.equal(d.m, String(r.sorted[k].m));
      assert.equal(d.title, String(r.sorted[k].m));
    });
    r.options.slice(1).forEach((o, j) => { assert.equal(o.value, String(j)); assert([...new Set(r.sorted.map(x => x.m))].includes(o.label)); });
    assert.equal(e.aliasCalls(), 0);
    n += r.displayed.length;
  }
  assert.equal(JSON.stringify(girls), before);
  return n + '/' + girls.length + '行一致';
});

check('機種名：SSなしのジャグラーガールズをSSと分け、絞り込みと詳細も元の名前で表示', () => {
  const base = rows.find(r => r.m === 'ジャグラーガールズSS' && SET.TARGET_STORES.includes(r.s) && SET.estimateRow(r).estimated) || rows.find(r => r.m === 'ジャグラーガールズSS');
  assert(base);
  // 設定狙いの実データにSSなしの行はないため、名前だけを変えた模擬行で確認する
  const legacy = { ...base, m: 'ジャグラーガールズ', t: '9001' };
  const ss = { ...base, t: '9002' };
  const other = { ...base, m: 'SアイムジャグラーEX-TP', t: '9003' };
  const e = env([legacy, ss, other]);
  const r = e.render({ open: legacy.d + '|' + legacy.s + '|' + legacy.m + '|' + legacy.t });
  assert.deepEqual(r.displayed.map(d => d.m), ['ジャグラーガールズ', 'ジャグラーガールズSS', 'SアイムジャグラーEX-TP']);
  const opts = r.options.slice(1).map(o => [o.value, o.label]);
  for (const m of [legacy.m, ss.m, other.m]) assert(opts.some(o => /^\d+$/.test(o[0]) && o[1] === m));
  assert(r.out.includes('推定なし：確率表なし'), 'SSなしの行は確率表なし');
  const ssResult = r.est.find(x => x.r === ss).e;
  assert.equal(ssResult.table, 'ジャグラーガールズSS');
  assert.equal(ssResult.estimated, false);
  assert.equal(ssResult.verificationTarget, false);
  assert.equal(ssResult.p, null);
  assert.equal(ssResult.mean, null);
  const shownSS = r.displayed.find(d => d.m === 'ジャグラーガールズSS');
  assert.equal(shownSS.cells[7], '機種名未確認');
  const detailSS = e.render({ open: ss.d + '|' + ss.s + '|' + ss.m + '|' + ss.t });
  assert(detailSS.out.includes('推定なし：機種名未確認'));
  const filtered = e.render({ m: 'ジャグラーガールズ', open: '' });
  assert.equal(filtered.displayed.length, 1);
  assert.equal(filtered.displayed[0].m, 'ジャグラーガールズ');
  assert.equal(e.aliasCalls(), 0);
  // 共通の取り込み処理でも SS へ変換しない
  assert.equal(NC.normMachine('ジャグラーガールズ'), 'ジャグラーガールズ');
  return '実データのSSの1行を基に、機種名だけを変えた模擬行3行';
});

check('台番の絞り込み：数値・文字列・先行ゼロ・前後の空白', () => {
  const base = rows[rows.length - 1];
  const data = [401, '401', '0401', ' 401 ', 402, '0403', 'A01', 0, ''].map(t => ({ ...base, t }));
  let n = 0;
  const e = env(data);
  for (const input of [401, '401', '0401', '  401 ', '00401 ']) {
    const r = e.render({ tai: input });
    const got = r.sorted.map(x => x.t);
    assert.equal(got.length, 4);
    for (const t of [401, '401', '0401', ' 401 ']) assert(got.includes(t), '一致しない：' + JSON.stringify([input, t]));
    n += 4;
  }
  assert.equal(e.render({ tai: '0401-0402' }).sorted.length, 5);
  assert.equal(e.render({ tai: '401, 00403、A01' }).sorted.length, 6);
  assert.equal(e.render({ tai: 'A01' }).sorted.length, 1);
  assert.equal(e.render({ tai: 0 }).sorted.length, 1);
  assert.equal(e.render({ tai: '000' }).sorted[0].t, 0);
  assert.equal(e.render({ tai: '999999' }).sorted.length, 0);
  assert.equal(e.render({ tai: '  ' }).sorted.length, data.length);
  return '数値・文字列・先行ゼロ・空白付きの各データと5通りの入力、' + n + '/' + n + '一致。複数指定・範囲指定・0番も確認';
});

check('台番の絞り込み：最新日の実データ', () => {
  const latest = rows.filter(r => r.d === last);
  const picks = [...new Set([latest[0].t, latest[Math.floor(latest.length / 2)].t, latest[latest.length - 1].t])];
  let total = 0;
  for (const t of picks) {
    const expected = latest.filter(r => Number(r.t) === Number(t)).length;
    for (const variant of ['number', 'string', 'zero']) {
      const data = latest.map(r => ({ ...r, t: variant === 'number' ? Number(r.t) : variant === 'zero' ? '00' + r.t : String(r.t) }));
      const r = env(data).render({ tai: '0' + t });
      assert.equal(r.sorted.length, expected);
      assert(r.sorted.every(x => Number(x.t) === Number(t)));
      total += r.sorted.length;
    }
  }
  return last + '、台番 ' + picks.join('・') + '、3種類のデータ形式、延べ ' + total + '行一致';
});

check('並び順：初期表示は最新日、日付降順・同じ日付内は台番昇順', () => {
  const data = rows.filter(r => r.d >= dates[Math.max(0, dates.length - 3)]).slice().reverse();
  const before = JSON.stringify(data);
  const e = env(data);
  const initial = e.render();
  assert.equal(e.api.sei.so, 'd-');
  assert.equal(e.api.sei.from, last);
  assert.equal(initial.sorted.length, data.filter(r => r.d === last).length);
  assertDefault(initial.sorted);
  const r = e.render({ from: dates[Math.max(0, dates.length - 3)], to: last });
  assert.equal(r.sorted[0].d, last);
  assert.equal(r.sorted.length, data.length);
  assertDefault(r.sorted);
  r.displayed.forEach((d, i) => { assert.equal(d.d, shortDate(r.sorted[i].d)); assert.equal(d.t, String(r.sorted[i].t)); });
  assert.equal(JSON.stringify(data), before, '元データを変更していない');
  assert(r.out.includes('<option value="d-" selected>日付が新しい順・台番順</option>'));
  return r.sorted[r.sorted.length - 1].d + '〜' + last + '、' + r.sorted.length + '行すべて確認、表示' + r.displayed.length + '行一致';
});

check('並び順：数値でない台番は後ろ、空の台番を0として扱わない', () => {
  const b = rows[0];
  const ts = ['B', '10', '', '2', 'A', 1, '003', '2'];
  const data = ts.map((t, i) => ({ ...b, d: i % 2 ? prev : last, t }));
  data.push({ ...b, d: last, t: '20' });
  const e = env(data);
  const r = e.render({ from: prev, to: last });
  assertDefault(r.sorted);
  const t = e.render({ so: 't+' });
  assert.deepEqual(t.sorted.slice(0, 6).map(x => Number(x.t)), [1, 2, 2, 3, 10, 20]);
  assert.deepEqual(t.sorted.slice(6).map(x => x.t), ['', 'A', 'B']);
  return '模擬データ ' + data.length + '行';
});

check('以前保存された並び順：旧既定値だけ一度切り替え、その後に選んだ並びは保持', () => {
  const data = rows.filter(r => r.d === last).slice(0, 5);
  const old = env(data, { so: 'mean-', st: '', tai: '' });
  old.render();
  assert.equal(old.api.sei.so, 'd-');
  old.render({ so: 'mean-' });
  const again = env(data, old.store.get('nr_sei'));
  again.render();
  assert.equal(again.api.sei.so, 'mean-');
  const other = env(data, { so: 'g-' });
  other.render();
  assert.equal(other.api.sei.so, 'g-');
});

check('全ての並び順：同順位は日付降順・台番昇順、入力順を逆にしても同じ', () => {
  const b = rows.find(r => SET.TARGET_STORES.includes(r.s) && r.m === 'ネオアイムジャグラーEX' && SET.estimateRow(r).estimated);
  assert(b);
  let data = rows.filter(r => r.d >= dates[Math.max(0, dates.length - 4)]).slice(0, 900);
  data = data.concat([
    { ...b, d: prev, t: '10', g: 3000, bb: 10, rb: 8 },
    { ...b, d: last, t: '10', g: 3000, bb: 10, rb: 8 },
    { ...b, d: last, t: 2, g: 3000, bb: 10, rb: 8 },
    { ...b, d: last, t: 'B2', g: 3000, bb: 10, rb: 8 },
    { ...b, d: last, t: 'A1', g: 3000, bb: 10, rb: 8 },
    { ...b, d: last, t: '9', g: null, bb: null, rb: null },
    { ...b, d: last, t: '3', g: null, bb: null, rb: null }
  ]);
  const values = { 'mean-': x => x.e.mean, 'mean+': x => x.e.mean, 'p4-': x => x.e.p4, 'p5-': x => x.e.p5, 'g-': x => x.r.g };
  const sorts = ['d-', 't+', ...Object.keys(values)];
  const from = [...new Set(data.map(r => r.d))].sort()[0];
  for (const so of sorts) {
    const a = env(data.slice()).render({ from, to: last, so });
    const c = env(data.slice().reverse()).render({ from, to: last, so });
    assert.deepEqual(a.sorted.map(sig), c.sorted.map(sig), so + '：入力順で結果が変わる');
    assert.equal(a.sorted.length, data.length);
    for (let i = 1; i < a.est.length; i++) {
      const x = a.est[i - 1], y = a.est[i];
      if (so === 't+') {
        const t = taiOrder(x.r, y.r);
        assert(t <= 0);
        if (t === 0) assert(cmp(x.r.d, y.r.d) >= 0);
      } else if (so === 'd-') {
        assert(cmp(x.r.d, y.r.d) > 0 || (x.r.d === y.r.d && taiOrder(x.r, y.r) <= 0));
      } else {
        const parse = v => v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v);
        const vx = parse(values[so](x)), vy = parse(values[so](y));
        if (vx == null) assert(vy == null, so + '：値なしが値ありより前');
        else if (vy != null) assert(so.endsWith('+') ? vx <= vy : vx >= vy, so + '：主キーの順序');
        if (vx === vy) assert(cmp(x.r.d, y.r.d) > 0 || (x.r.d === y.r.d && taiOrder(x.r, y.r) <= 0), so + '：同順位の順序');
      }
    }
  }
  return sorts.length + '種類、各' + data.length + '行';
});

for (const n of [0, 1, 299, 300, 301, 1000]) {
  check('表示件数：' + n + '件', () => {
    const data = rows.slice(-Math.max(n, 1)).slice(0, n);
    // 同じ日付にそろえず、全期間を指定する
    const e = env(data.length ? data : rows.slice(0, 1));
    const r = n === 0 ? e.render({ tai: '存在しない台番' }) : e.render({ from: '0000-01-01', to: '9999-12-31' });
    const expected = n > 300 ? n.toLocaleString() + '件中300件を表示' : n.toLocaleString() + '件';
    assert(r.count === expected || r.count.startsWith(expected + '（'), '表示：' + r.count);
    assert.equal(r.displayed.length, Math.min(n, 300));
    if (n <= 300) assert(!r.count.includes('中'));
    return r.count + '、表 ' + r.displayed.length + '行';
  });
}

check('表示件数：実データを絞り込み、300件超と300件以下で切り替わる', () => {
  const latest = rows.filter(r => r.d === last);
  const e = env(latest);
  const all = e.render();
  assert(latest.length > 300);
  assert(all.count.startsWith(latest.length.toLocaleString() + '件中300件を表示'));
  const one = e.render({ tai: String(latest[0].t) });
  assert(one.sorted.length > 0 && one.sorted.length <= 300);
  assert(one.count.startsWith(one.sorted.length + '件（'));
  return all.count + ' → ' + one.count;
});

check('分析用CSVは300件で切らず全件出力する', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'setei-ui-'));
  try {
    const dec = JSON.parse(fs.readFileSync(path.join(dir, fs.readdirSync(dir).filter(f => /^2026-\d\d\.json$/.test(f)).sort().pop()), 'utf8'));
    fs.writeFileSync(path.join(tmp, '2026-12.json'), JSON.stringify(dec));
    const out = path.join(tmp, 'export.csv');
    execFileSync(process.execPath, [path.join(ROOT, 'nerai/tools/export-setei.mjs'), tmp, out], { encoding: 'utf8' });
    const manifest = JSON.parse(fs.readFileSync(out + '.manifest.json', 'utf8'));
    const expected = NC.rowsFromFile(dec).filter(r => {
      if (!SET.TARGET_STORES.includes(r.s)) return false;
      const tf = SET.tableFor(r.m);
      return /ジャグラー/.test(String(r.m)) || tf.table || tf.excluded;
    }).length;
    const lines = fs.readFileSync(out, 'utf8').split(/\r?\n/).filter(Boolean).length - 1;
    assert.equal(manifest['行数'], expected);
    assert.equal(lines, expected);
    assert(expected > 300);
    return expected + '/' + expected + '行';
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

check('総G・BB・RB：欠損は—、実際の0は0として表示', () => {
  const b = rows.find(r => r.m === 'ネオアイムジャグラーEX' && SET.estimateRow(r).estimated);
  const target = [null, undefined, ''];
  let n = 0;
  for (const field of ['g', 'bb', 'rb']) {
    for (const value of [...target, 0, 12]) {
      const r = { ...b, [field]: value };
      const d = env([r]).render().displayed[0];
      const idx = { g: 4, bb: 5, rb: 6 }[field];
      assert.equal(d.cells[idx], value === 0 ? '0' : value === 12 ? '12' : '—');
      n++;
    }
  }
  const zero = { ...b, g: 0, bb: 0, rb: 0 };
  assert.deepEqual(env([zero]).render().displayed[0].cells.slice(4, 8), ['0', '0', '0', 'ゼロ回転']);
  const missing = allRows.filter(r => SET.TARGET_STORES.includes(r.s) && ['g', 'bb', 'rb'].some(k => r[k] == null || r[k] === ''));
  for (const r of missing) {
    const d = env([r]).render().displayed[0];
    ['g', 'bb', 'rb'].forEach((k, j) => {
      if (r[k] == null || r[k] === '') assert.equal(d.cells[4 + j], '—');
    });
  }
  return '模擬 ' + n + '通りと全項目0の1行、実データの欠損 ' + missing.length + '行';
});

check('操作：機種名などの特殊文字を実行コードに埋め込まず、詳細と絞り込みを操作できる', () => {
  const b = rows[0];
  const names = [
    "引用符'と\"引用符",
    "<img src=x onerror=alert(1)>",
    "A&B &amp; C",
    "'\");alert(1);//\\",
    "<\/script><script>alert(1)<\/script>",
    "0",
    ""
  ];
  const data = names.map((m, i) => ({ ...b, d: i === 1 ? prev : last, t: String(100 + i), m }));
  data.push({ ...b, d: prev, s: SET.TARGET_STORES.find(s => s !== b.s), t: '200' });
  for (let i = 0; i < names.length; i++) {
    const e = env(data);
    const r = e.render({ from: prev, to: last });
    // title 属性の中身は単なる表示用の文字なので除いて、タグ本体を調べる
    const tags = [...r.out.matchAll(/<[a-z][^>]*?"[^>]*>|<[a-z][^>]*>/gi)].map(x => x[0].replace(/title="[^"]*"/g, ''));
    assert(tags.every(tag => !/\s(on[a-z]+)\s*=/i.test(tag.replace(/value="[^"]*"/g, ''))), 'インラインイベント属性がある');
    assert(!r.out.includes('<img') && !r.out.includes('<script'), '未変換のHTMLがある');
    if (names[i] === '') {
      const d = r.displayed.find(x => x.t === String(100 + i));
      assert(d);
      continue;
    }
    const opt = r.options.find(o => o.label === names[i]);
    assert(opt, '選択肢がない：' + names[i]);
    assert(/^\d+$/.test(opt.value));
    const f = e.fire('change', { 'data-sei-change': 'm' }, opt.value);
    assert.equal(e.api.sei.m, names[i]);
    assert.equal(f.displayed.length, 1);
    assert.equal(f.displayed[0].m, names[i]);
    assert.equal(f.displayed[0].title, names[i]);
    const opened = e.fire('click', { 'data-sei-action': 'detail', 'data-sei-index': '0' });
    assert(opened.out.includes('>閉じる</button>'));
    assert.equal(e.api.sei.open, data[i].d + '|' + data[i].s + '|' + data[i].m + '|' + data[i].t);
    const closed = e.fire('click', { 'data-sei-action': 'detail', 'data-sei-index': '0' });
    assert.equal(e.api.sei.open, '');
    assert(!closed.out.includes('>閉じる</button>'));
    e.fire('change', { 'data-sei-change': 'm' }, '');
    assert.equal(e.api.sei.m, '');
  }
  const e = env(data);
  const r = e.render({ from: prev, to: last });
  const chips = [...r.out.matchAll(/data-sei-action="store" data-sei-index="(-?\d+)">([^<]*)</g)];
  assert.equal(chips.length, 3);
  const f = e.fire('click', { 'data-sei-action': 'store', 'data-sei-index': chips[1][1] });
  assert(f.sorted.length > 0 && f.sorted.every(x => x.s === e.api.sei.st));
  e.fire('click', { 'data-sei-action': 'store', 'data-sei-index': '-1' });
  assert.equal(e.api.sei.st, '');
  e.fire('change', { 'data-sei-change': 'from' }, prev);
  e.fire('change', { 'data-sei-change': 'to' }, prev);
  e.fire('change', { 'data-sei-change': 'tai' }, '0200');
  e.fire('change', { 'data-sei-change': 'so' }, 't+');
  assert.deepEqual([e.api.sei.from, e.api.sei.to, e.api.sei.tai, e.api.sei.so], [prev, prev, '0200', 't+']);
  assert.equal(e.render().sorted.length, 1);
  e.fire('click', { 'data-sei-action': 'latest' });
  assert.deepEqual([e.api.sei.from, e.api.sei.to], [last, last]);
  return '特殊文字などを含む機種名 ' + names.length + '種類、詳細の開閉と全フィルター操作';
});

check('店舗：選択肢・機種一覧・表示行・件数は対象3店舗だけ', () => {
  const before = JSON.stringify(allRows.filter(r => r.d === last));
  const data = allRows.filter(r => r.d === last);
  const expected = data.filter(r => SET.TARGET_STORES.includes(r.s));
  const e = env(data);
  const r = e.render();
  const chips = [...r.out.matchAll(/data-sei-action="store" data-sei-index="(-?\d+)">([^<]*)</g)].map(m => m[2]);
  assert.deepEqual(chips, ['対象3店舗', '石渡', '五所', '柏']);
  assert.equal(r.sorted.length, expected.length);
  assert(r.sorted.every(x => SET.TARGET_STORES.includes(x.s)));
  assert(r.count.startsWith(expected.length.toLocaleString() + (expected.length > 300 ? '件中300件を表示' : '件（')));
  const machines = new Set(expected.map(x => String(x.m)));
  assert.deepEqual(new Set(r.options.slice(1).map(o => o.label)), machines);
  for (const s of SET.TARGET_STORES) {
    const f = e.render({ st: s });
    assert.equal(f.sorted.length, expected.filter(x => x.s === s).length);
  }
  for (const s of ['マルハン弘前', 'マルハン弘前安原']) {
    const saved = env(data, { st: s });
    const f = saved.render();
    assert.equal(saved.api.sei.st, '');
    assert.equal(f.sorted.length, expected.length);
  }
  const excluded = { ...data[0], d: '2027-01-01', s: 'マルハン弘前', m: '対象外だけの機種' };
  const extra = env([...data, excluded]).render();
  assert.equal(extra.sorted[0].d, last);
  assert(!extra.out.includes('対象外だけの機種'));
  assert(SET.estimateRow(excluded).flags.includes('対象外店舗'));
  assert.equal(JSON.stringify(data), before);
  return last + '、全店 ' + data.length + '行中、対象 ' + expected.length + '行、除外 ' + (data.length - expected.length) + '行';
});

check('注記：ジャグラーガールズSSの過去データについて元の機種名が未確認と表示', () => {
  const text = 'ジャグラーガールズSSの過去データ2,616行は、取り込み時に機種名が変わった可能性があり、最初からSSだったか確認できていません。機種名未確認の行は、表示だけして設定推定・傾向分析から外しています。';
  const r = env(rows.filter(x => x.d === last)).render();
  assert(r.out.includes('<p class="note">一様事前による推定結果は、店の実際の設定投入率ではない。総Gの定義が確定するまで暫定扱い。分散が小さい事と高設定である事は別。' + text + '</p>'));
  assert.equal(allRows.filter(x => x.m === 'ジャグラーガールズSS').length, 2616);
  return '注記を表示、対象データ2,616行';
});

check('起点c1e9ed3との差分は今回許可された範囲だけ', () => {
  const git = args => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  const old = git(['show', 'c1e9ed3:nerai/index.html']);
  const restored = html
    .replace('core.js?v=113"><\/script><script src="setei.js?v=2"', 'core.js?v=112"><\/script><script src="setei.js?v=1"')
    .replace('機種名未確認の行は、表示だけして設定推定・傾向分析から外しています。', '')
    .replace('const ren=S.rows.map(r=>{const nm=NC.normMachine(r.m,{alias});return Object.assign({},r,{m:NC.girlsToSS(r.m,nm)?r.m:nm});});',
             'const ren=S.rows.map(r=>Object.assign({},r,{m:NC.normMachine(r.m,{alias})}));');
  assert.equal(section(restored).before === section(old).before, true, '設定推定より前に対象外の変更がある');
  assert.equal(section(restored).body === section(old).body, true, '設定推定の画面に対象外の変更がある');
  assert.equal(section(restored).after === section(old).after, true, '設定推定より後に対象外の変更がある');
  const changed = new Set([
    ...git(['diff', '--name-only', 'c1e9ed3']).split('\n').filter(Boolean),
    ...git(['ls-files', '--others', '--exclude-standard']).split('\n').filter(Boolean)
  ]);
  const allowed = ['nerai/core.js', 'nerai/index.html', 'nerai/setei.js', 'nerai/tools/export-setei.mjs', 'nerai/tools/test-setei.mjs', 'nerai/tools/test-setei-ui.mjs', 'nerai/tools/test-girls-alias.mjs'];
  for (const f of changed) assert(allowed.includes(f), '対象外の変更：' + f);
  return 'index.html は注記・設定保存・読み込み版だけ変更';
});

console.log('合計：合格 ' + pass + '件、不合格 ' + fail + '件');
process.exitCode = fail ? 1 : 0;
