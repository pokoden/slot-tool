// setei.js の試験（隔離版 iso/juggler-estimate）
// 使い方：node nerai/tools/test-setei.mjs [CSV] [slot-tool の場所]
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ROOT = process.argv[3] || path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const S = require(path.join(ROOT, 'nerai/setei.js'));
const csvPath = process.argv[2] || '/workspace/juggler-impl/setei-export.csv';
const out = [];
const log = (...a) => { const s = a.join(' '); console.log(s); out.push(s); };
let pass = 0, fail = 0;
const check = (name, cond, detail = '') => { if (cond) pass++; else fail++; log((cond ? '合格' : '不合格') + '：' + name + (detail ? '（' + detail + '）' : '')); };

log('=== A. 対象機種が計算できるか ===');
const targets = ['ネオアイムジャグラーEX', 'SアイムジャグラーEX-TP', 'マイジャグラーV', 'マイジャグラーVI', 'ゴーゴージャグラー3', 'ファンキージャグラー2', 'ハッピージャグラーVIII', 'ウルトラミラクルジャグラー', 'ミスタージャグラー', 'ジャグラーガールズSS'];
for (const m of targets) {
  const e = S.estimate(m, 5000, 20, 15);
  const ok = e.estimated && e.p.length === 6 && Math.abs(e.p.reduce((a, b) => a + b, 0) - 1) < 1e-12 && [e.mean, e.variance, e.sd, e.p4, e.p5].every(v => typeof v === 'number' && isFinite(v));
  check(m + ' → 確率表 ' + e.table, ok, '平均 ' + (e.mean ?? '') + ' 分散 ' + (e.variance ?? ''));
}
// 同じ表でも設置機種は分けて返す
check('Sアイムとネオアイムは同じ表', S.tableFor('SアイムジャグラーEX-TP').table === S.tableFor('ネオアイムジャグラーEX').table);
check('そろえた機種名は設置機種ごとに別', S.estimate('SアイムジャグラーEX-TP', 5000, 20, 15).machineResolved === 'SアイムジャグラーEX-TP' && S.estimate('ネオアイムジャグラーEX', 5000, 20, 15).machineResolved === 'ネオアイムジャグラーEX');
check('マイジャグラーV と VI は同じ表で設置機種は別', S.tableFor('マイジャグラーV').table === S.tableFor('マイジャグラーVI').table && S.tableFor('マイジャグラーVI').machine === 'マイジャグラーVI');

log('');
log('=== B. 名前のそろえ方（core.js の normMachine を使っているか） ===');
const NC = require(path.join(ROOT, 'nerai/core.js'));
const variants = [['ＬネオアイムジャグラーＥＸ', 'ネオアイムジャグラーEX'], ['アイムジャグラーEX-TP', 'SアイムジャグラーEX-TP'],
  ['Sゴーゴージャグラー3', 'ゴーゴージャグラー3'], ['ハッピージャグラー VIII', 'ハッピージャグラーVIII'], ['マイジャグラーＶ', 'マイジャグラーV']];
for (const [v, want] of variants) {
  const tf = S.tableFor(v);
  log('  ' + v + ' → core.js の normMachine：' + NC.normMachine(v) + ' ／ setei.js：' + tf.machine + '（' + tf.matchedBy + '）表 ' + tf.table);
  check('表記ゆれ ' + v, tf.machine === want && !!tf.table);
}

log('');
log('=== B2. ジャグラーガールズ（SSなし）を SS に変換しないか ===');
for (const [m, set] of [['ジャグラーガールズ', undefined], ['ジャグラーガールズ', { alias: { 'ジャグラーガールズ': 'ジャグラーガールズSS' } }], ['Ｓジャグラーガールズ', undefined], ['ジャグラーガールズ ', undefined]]) {
  const e = S.estimate(m, 3000, 12, 12, set ? { set } : undefined);
  log('  「' + m + '」' + (set ? '（別名の設定あり）' : '') + ' → core.js の normMachine：' + NC.normMachine(m, set) + ' ／ setei.js：' + e.machineResolved + ' 表 ' + e.table + ' フラグ ' + e.flag);
  check('「' + m + '」は SS に変換せず確率表なし', !e.estimated && e.table === null && e.flags.includes('確率表なし') && e.machineResolved !== 'ジャグラーガールズSS');
}
{
  const e = S.estimate('ジャグラーガールズSS', 3000, 12, 12);
  check('「ジャグラーガールズSS」は SS の表で計算する', e.estimated && e.table === 'ジャグラーガールズSS');
}

log('');
log('=== B3. 推定機械割 ===');
{
  const e = S.estimate('マイジャグラーV', 3000, 12, 12);
  const manual = e.p.reduce((a, x, i) => a + x * S.TABLES['マイジャグラー'].payout[i], 0);
  check('推定機械割 = Σ 推定確率 × 公式出玉率', Math.abs(e.payout - manual) < 1e-12, String(e.payout));
  const z = S.estimate('マイジャグラーV', 0, 0, 0);
  check('推定しない行の推定機械割は null', z.payout === null);
  const k = S.estimate('クランキークレスト', 3000, 12, 12);
  check('対象外機種の推定機械割は null', k.payout === null);
  const miss = Object.values(S.TABLES).filter(t => !(Array.isArray(t.payout) && t.payout.length === 6));
  check('登録した確率表はすべて公式の出玉率を持つ', miss.length === 0, Object.keys(S.TABLES).length + '表');
  const save = S.TABLES['マイジャグラー'].payout;
  delete S.TABLES['マイジャグラー'].payout;
  const np = S.estimate('マイジャグラーV', 3000, 12, 12);
  S.TABLES['マイジャグラー'].payout = save;
  check('公式の出玉率が無い表では推定機械割は null（推定自体はする）', np.estimated && np.payout === null);
}

log('');
log('=== C. 表の無い名前・対象外の機種に、別の表を当てないか ===');
for (const m of ['クランキークレスト', 'ジャグラーガールズSS2', 'アイムジャグラー', 'マイジャグラー', 'ゴーゴージャグラー2', 'ハッピージャグラー', 'ファンキージャグラー', 'スマスロ北斗の拳', '', null]) {
  const e = S.estimate(m, 5000, 20, 15);
  const wantFlag = m === 'クランキークレスト' ? '対象外機種' : '確率表なし';
  check('「' + m + '」 → ' + e.flag, !e.estimated && e.p === null && e.flags.includes(wantFlag));
}

log('');
log('=== D. 欠損・不正な値 ===');
const bad = [
  ['総G欠損', null, 3, 2], ['総G欠損（空文字）', '', 3, 2], ['BB欠損', 3000, null, 2], ['RB欠損', 3000, 3, null], ['RB欠損（undefined）', 3000, 3, undefined],
  ['ゼロ回転', 0, 0, 0], ['負値', -10, 1, 1], ['負値（BB）', 3000, -1, 2], ['回数不整合', 100, 60, 50], ['数値でない', 'abc', 3, 2], ['整数でない', 3000.5, 3, 2],
];
for (const [want, g, b, r] of bad) {
  const e = S.estimate('マイジャグラーV', g, b, r);
  check('G=' + g + ' BB=' + b + ' RB=' + r + ' → ' + e.flag, !e.estimated && e.p === null && e.mean === null && e.flag.includes(want.replace(/（.*）/, '')));
}
const low = S.estimate('マイジャグラーV', 1, 0, 0);
check('低回転（1G）でも除外せず計算する', low.estimated && low.flag === '');
const low2 = S.estimate('マイジャグラーV', 50, 0, 1);
check('低回転（50G）でも除外せず計算する', low2.estimated);
const st = S.estimateRow({ d: '2026-12-01', s: 'マルハン弘前', m: 'マイジャグラーV', t: '1', g: 3000, bb: 12, rb: 12 });
check('対象外店舗（弘前） → ' + st.flag, !st.estimated && st.flags.includes('対象外店舗'));
const edge = S.estimate('マイジャグラーV', 10, 6, 4);
check('BB+RB=G（境界）は計算する', edge.estimated);

log('');
log('=== E. 事前分布 ===');
const u = S.estimate("ゴーゴージャグラー3", 3000, 12, 12);
check('既定は一様（各設定1/6）', u.prior === '一様（各設定1/6）');
const lo = S.estimate("ゴーゴージャグラー3", 3000, 12, 12, { prior: [3, 3, 2, 1, 1, 1] });
const hi = S.estimate("ゴーゴージャグラー3", 3000, 12, 12, { prior: [1, 1, 1, 2, 3, 3] });
log('  設計資料の感度：一様 平均 ' + u.mean.toFixed(3) + ' ／ 低設定寄り例 ' + lo.mean.toFixed(3) + ' ／ 高設定寄り例 ' + hi.mean.toFixed(3) + '（G=3000 BB=12 RB=12）');
check('事前分布を変えると平均が動く（低設定寄り ＜ 一様 ＜ 高設定寄り）', lo.mean < u.mean && u.mean < hi.mean);
check('事前分布を記録する', lo.prior === '指定（3:3:2:1:1:1）', lo.prior);
let threw = false; try { S.estimate('ゴーゴージャグラー3', 3000, 12, 12, { prior: [1, 2] }); } catch (e) { threw = true; }
check('不正な事前分布はエラーにする', threw);

log('');
log('=== F. 分析用出力と、画面が使う関数の結果が一致するか ===');
const text = fs.readFileSync(csvPath, 'utf8').replace(/^\ufeff/, '');
const lines = text.trimEnd().split('\n');
const header = lines[0].split(',');
check('CSV の見出しが仕様どおり', header.join(',') === S.CSV_HEADER.join(','), header.length + '列');
check('CSV に推定機械割・計算式の版の列がある', header.includes('推定機械割（%、実戦時の期待収益ではない）') && header.includes('計算式の版'));
// 元データから画面用の呼び方（estimateRow）で計算し直し、CSV の文字と1文字ずつ比べる
const dir = '/workspace/team-data/nerai';
const loadedAll = [];
const src = [];
for (const f of fs.readdirSync(dir).filter(f => /^2026-\d\d\.json$/.test(f)).sort()) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  loadedAll.push(j);
  for (const a of j.rows) {
    const r = { d: a[0], s: a[1], m: a[2], t: String(a[3]), g: a[4], bb: a[5], rb: a[6] };
    if (!S.TARGET_STORES.includes(r.s)) continue;
    const tf = S.tableFor(r.m);
    if (!(/ジャグラー/.test(String(r.m)) || tf.table || tf.excluded)) continue;
    src.push(r);
  }
}
const ITEMS = S.itemStatus(loadedAll);
for (let i = 0; i < src.length; i++) src[i] = S.estimateRow(src[i], { items: ITEMS.status(src[i].d) });
src.sort((a, b) => a.d.localeCompare(b.d) || a.s.localeCompare(b.s, 'ja') || String(a.m).localeCompare(String(b.m), 'ja') || String(a.t).localeCompare(String(b.t), 'ja', { numeric: true }));
const regen = S.toCSV(src);
const same = regen === text;
check('CSV 全体が、estimateRow＋toCSV で作り直した物と完全一致', same, '元データ ' + src.length + ' 行、CSV ' + (lines.length - 1) + ' 行');
// 1行ずつ：CSV の数値と estimate の戻り値
let rowDiff = 0, maxd = 0, n = 0;
const parse = l => { const o = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '"') { if (l[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c === '"') q = true; else if (c === ',') { o.push(cur); cur = ''; } else cur += c; } o.push(cur); return o; };
for (let i = 1; i < lines.length; i++) {
  const c = parse(lines[i]);
  const input = { d: c[0], s: c[1], m: c[2], t: c[4], g: c[5] === '' ? null : Number(c[5]), bb: c[6] === '' ? null : Number(c[6]), rb: c[7] === '' ? null : Number(c[7]) };
  const e = S.estimateRow(input);
  const vals = e.p ? [...e.p, e.mean, e.variance, e.sd, e.p4, e.p5] : Array(11).fill(null);
  let bad = false;
  for (let k = 0; k < 11; k++) {
    const cell = c[8 + k];
    if (vals[k] === null) { if (cell !== '') bad = true; continue; }
    if (cell === '') { bad = true; continue; }
    const d = Math.abs(Number(cell) - vals[k]); maxd = Math.max(maxd, d); if (d > 0) bad = true;
  }
  { const pc = c[header.indexOf('推定機械割（%、実戦時の期待収益ではない）')]; if (e.payout === null ? pc !== '' : (pc === '' || Math.abs(Number(pc) - e.payout) > 0)) bad = true; }
  if (c[header.indexOf('計算式の版')] !== e.formulaVersion) bad = true;
  if ((c[header.indexOf('欠損フラグ')] || '') !== e.flag || (c[header.indexOf('確率表の版')] || '') !== (e.tableVersion || '') || c[header.indexOf('期間')] !== S.periodOf(c[0])) bad = true;
  if (bad) rowDiff++;
  n++;
}
check('CSV の各行が estimate の戻り値と一致（差0）', rowDiff === 0, n + ' 行、食い違い ' + rowDiff + ' 行、数値の最大差 ' + maxd);

log('');
log('=== G. 狙い順・印・点数が変わっていないか（ファイルの比較） ===');
// 今回の起点 c1e9ed3 と比較する。許可された変更はジャグラーガールズの変換停止と設定推定だけ。
const base = 'c1e9ed3';
const changed = execSync('git -C ' + ROOT + ' diff --name-only ' + base + ' -- . ; git -C ' + ROOT + ' ls-files --others --exclude-standard', { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
log('  ' + base + ' から変わった・増えたファイル：' + changed.join('、'));
const allowed = ['nerai/core.js', 'nerai/index.html', 'nerai/setei.js', 'nerai/tools/export-setei.mjs', 'nerai/tools/test-setei.mjs', 'nerai/tools/test-setei-ui.mjs', 'nerai/tools/test-girls-alias.mjs'];
const touched = changed.filter(f => !allowed.includes(f));
check('今回許可された範囲以外のファイルは変わっていない', touched.length === 0, touched.length ? '変わった：' + touched.join('、') : changed.join('、'));

// core.js の変更部分を取り除くと、残りは起点と同じになること
const currentCore = fs.readFileSync(path.join(ROOT, 'nerai/core.js'), 'utf8');
const oldCore = execSync('git -C ' + ROOT + ' show ' + base + ':nerai/core.js', { encoding: 'utf8' });
let restoredCore = currentCore.replace("'アイムジャグラーEX-TP':'SアイムジャグラーEX-TP',", "'ジャグラーガールズ':'ジャグラーガールズSS','アイムジャグラーEX-TP':'SアイムジャグラーEX-TP',")
  .replace('function normMachineRaw(s,set){', 'function normMachine(s,set){')
  .replace('function matchMachineRaw(raw,set){', 'function matchMachine(raw,set){')
  .replace('const api={girlsToSS,', 'const api={');
const guardStart = restoredCore.indexOf('// ジャグラーガールズとジャグラーガールズSSは別機種。');
const guardEnd = restoredCore.indexOf('// 取り込み時の異常値検証', guardStart);
if (guardStart >= 0 && guardEnd > guardStart) restoredCore = restoredCore.slice(0, guardStart) + restoredCore.slice(guardEnd);
check('nerai/core.js はジャグラーガールズの変換停止以外、起点と同じ', restoredCore === oldCore);

const currentHtml = fs.readFileSync(path.join(ROOT, 'nerai/index.html'), 'utf8');
const oldHtml = execSync('git -C ' + ROOT + ' show ' + base + ':nerai/index.html', { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
const restoredHtml = currentHtml
 .replace('core.js?v=113"><\/script><script src="setei.js?v=2"', 'core.js?v=112"><\/script><script src="setei.js?v=1"')
 .replace('機種名未確認の行は、表示だけして設定推定・傾向分析から外しています。', '')
 .replace('const ren=S.rows.map(r=>{const nm=NC.normMachine(r.m,{alias});return Object.assign({},r,{m:NC.girlsToSS(r.m,nm)?r.m:nm});});',
          'const ren=S.rows.map(r=>Object.assign({},r,{m:NC.normMachine(r.m,{alias})}));');
check('nerai/index.html は設定保存・注記・読み込み版以外、起点と同じ', restoredHtml === oldHtml);
for (const f of ['nerai/auto.js', 'nerai/check.js', 'nerai/layouts.js']) {
  const a = execSync('git -C ' + ROOT + ' rev-parse ' + base + ':' + f, { encoding: 'utf8' }).trim();
  const b = execSync('git -C ' + ROOT + ' hash-object ' + ROOT + '/' + f, { encoding: 'utf8' }).trim();
  check(f + ' が起点 c1e9ed3 と同じ', a === b, a.slice(0, 10));
}

log('');
log('=== H. 欠損と、項目自体の廃止・列なしを区別するか ===');
{
  // 実際のデータの項目の状態
  log('  実際のデータ：列 ' + JSON.stringify(ITEMS.columns) + ' 廃止の始まり ' + JSON.stringify(ITEMS.retiredFrom));
  check('実際のデータでは総G・BB・RB の列があり、廃止も無い', ['g', 'bb', 'rb'].every(k => ITEMS.columns[k] === 'あり' && ITEMS.retiredFrom[k] == null));

  // 場合1：RB の列ごと無い
  const noCol = [{ cols: ['d', 's', 'm', 't', 'g', 'bb'], rows: [
    ['2027-02-01', 'マルハン青森柏', 'マイジャグラーV', '1', 3000, 12],
    ['2027-02-01', 'マルハン五所川原', 'マイジャグラーV', '2', 3000, 12]] }];
  const s1 = S.itemStatus(noCol);
  const e1 = S.estimate('マイジャグラーV', 3000, 12, null, { items: s1.status('2027-02-01') });
  log('  列ごと欠ける：列 ' + JSON.stringify(s1.columns) + ' → フラグ ' + e1.flag + ' 区分 ' + e1.exclusion);
  check('RB の列ごと無い → RB列なし（欠損ではない）', s1.columns.rb === '列なし' && e1.flag === 'RB列なし' && !e1.estimated && e1.p === null && e1.verificationTarget === false && e1.exclusion === '項目廃止');

  // 場合2：2027-02-01 から全店の全行で RB が空
  const retired = [{ cols: ['d', 's', 'm', 't', 'g', 'bb', 'rb'], rows: [
    ['2027-01-31', 'マルハン青森柏', 'マイジャグラーV', '1', 3000, 12, 10],
    ['2027-01-31', 'マルハン五所川原', 'マイジャグラーV', '2', 3000, 12, null],
    ['2027-01-31', 'マルハン弘前', 'マイジャグラーV', '3', 3000, 12, 9],
    ['2027-02-01', 'マルハン青森柏', 'マイジャグラーV', '1', 3000, 12, null],
    ['2027-02-01', 'マルハン五所川原', 'マイジャグラーV', '2', 3000, 12, ''],
    ['2027-02-01', 'マルハン弘前石渡', 'マイジャグラーV', '3', 3000, 12, null],
    ['2027-02-02', 'マルハン青森柏', 'マイジャグラーV', '1', 3000, 12, null] ] }];
  const s2 = S.itemStatus(retired);
  log('  ある日から全行空：廃止の始まり ' + JSON.stringify(s2.retiredFrom));
  check('RB の廃止の始まりは 2027-02-01', s2.retiredFrom.rb === '2027-02-01' && s2.retiredFrom.bb == null);
  const before = S.estimate('マイジャグラーV', 3000, 12, null, { items: s2.status('2027-01-31') });
  check('廃止より前の日の一部の空 → RB欠損', before.flag === 'RB欠損' && before.exclusion === '欠損' && before.verificationTarget === false);
  const after = S.estimate('マイジャグラーV', 3000, 12, null, { items: s2.status('2027-02-01') });
  check('廃止の日以降の空 → RB廃止（欠損と区別）', after.flag === 'RB廃止' && after.exclusion === '項目廃止' && after.verificationTarget === false && after.p === null && after.mean === null && after.payout === null);
  const after2 = S.estimate('マイジャグラーV', 3000, 12, null, { items: s2.status('2027-02-02') });
  check('廃止の翌日も RB廃止', after2.flag === 'RB廃止');
  const valued = S.estimate('マイジャグラーV', 3000, 12, 10, { items: s2.status('2027-02-01') });
  check('廃止の項目に値が残っていても推定しない', !valued.estimated && valued.flag === 'RB廃止');
  const ok = S.estimate('マイジャグラーV', 3000, 12, 10, { items: s2.status('2027-01-31') });
  check('廃止より前で値がある行は推定し、検証対象になる', ok.estimated && ok.verificationTarget === true && ok.exclusion === null);

  // 場合3：1つの店だけ空（全店ではない）→ 廃止にしない
  const oneStore = [{ cols: ['d', 's', 'm', 't', 'g', 'bb', 'rb'], rows: [
    ['2027-02-01', 'マルハン青森柏', 'マイジャグラーV', '1', 3000, 12, null],
    ['2027-02-01', 'マルハン五所川原', 'マイジャグラーV', '2', 3000, 12, 8] ] }];
  const s3 = S.itemStatus(oneStore);
  check('1つの店だけ空なら廃止にしない', s3.retiredFrom.rb == null);

  // 場合4：廃止と欠損が同時
  const both = S.estimate('マイジャグラーV', null, 12, null, { items: { rb: '廃止' } });
  check('総G欠損と RB廃止 が同時 → 区分は項目廃止・欠損', both.flag === '総G欠損・RB廃止' && both.exclusion === '項目廃止・欠損');

  // 場合5：対象外の店（弘前）にだけ値が残っていても、3店舗が全部空なら廃止
  const other = [{ cols: ['d', 's', 'm', 't', 'g', 'bb', 'rb'], rows: [
    ['2027-02-01', 'マルハン青森柏', 'マイジャグラーV', '1', 3000, 12, null],
    ['2027-02-01', 'マルハン五所川原', 'マイジャグラーV', '2', 3000, 12, null],
    ['2027-02-01', 'マルハン弘前石渡', 'マイジャグラーV', '3', 3000, 12, null],
    ['2027-02-01', 'マルハン弘前', 'マイジャグラーV', '4', 3000, 12, 9] ] }];
  check('廃止の判定は3店舗だけでする（対象外の店の値は見ない）', S.itemStatus(other).retiredFrom.rb === '2027-02-01');

  // 場合6：ある月から列ごと無くなった（前の月には列がある）→ その期間は全行空なので廃止
  const later = [{ cols: ['d', 's', 'm', 't', 'g', 'bb', 'rb'], rows: [['2027-01-31', 'マルハン青森柏', 'マイジャグラーV', '1', 3000, 12, 9]] },
    { cols: ['d', 's', 'm', 't', 'g', 'bb'], rows: [['2027-02-01', 'マルハン青森柏', 'マイジャグラーV', '1', 3000, 12]] }];
  const s6 = S.itemStatus(later);
  const e6 = S.estimate('マイジャグラーV', 3000, 12, null, { items: s6.status('2027-02-01') });
  check('前の月に列があり、ある月から列ごと無い → その日から RB廃止', s6.retiredFrom.rb === '2027-02-01' && e6.flag === 'RB廃止' && e6.exclusion === '項目廃止');

  // 書き出しの列
  const csv1 = S.toCSV([S.estimateRow({ d: '2027-02-01', s: 'マルハン青森柏', m: 'マイジャグラーV', t: '1', g: 3000, bb: 12, rb: null }, { items: { rb: '廃止' } }),
    S.estimateRow({ d: '2026-07-01', s: 'マルハン青森柏', m: 'マイジャグラーV', t: '1', g: 3000, bb: 12, rb: null }),
    S.estimateRow({ d: '2026-07-01', s: 'マルハン青森柏', m: 'マイジャグラーV', t: '2', g: 3000, bb: 12, rb: 10 })]);
  const ls = csv1.trimEnd().split('\n');
  log('  書き出し：' + ls.join(' ／ '));
  check('書き出しで RB廃止・RB欠損・対象 を区別する', /,RB廃止,対象外,項目廃止,/.test(ls[1]) && /,RB欠損,対象外,欠損,/.test(ls[2]) && /,,対象,,/.test(ls[3]));

  // 0 は欠損でも廃止でもない
  const zero = S.estimate('マイジャグラーV', 3000, 0, 0);
  check('BB=0・RB=0 は欠損ではない', zero.estimated && zero.flag === '');
}

log('');
log('合格 ' + pass + ' 件、不合格 ' + fail + ' 件');
fs.writeFileSync(process.env.SETEI_TEST_OUTPUT || '/workspace/juggler-impl/girls-alias/test-setei_output.txt', out.join('\n') + '\n');
process.exit(fail ? 1 : 0);
