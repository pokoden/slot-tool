// ジャグラーガールズの自動変換停止と、機種名未確認の除外（隔離版 iso/girls-alias）
// 使い方：node nerai/tools/test-girls-alias.mjs [データのフォルダ]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const dir = process.argv[2] || '/workspace/team-data/nerai';
const require = createRequire(import.meta.url);
const N = require(path.join(ROOT, 'nerai/core.js'));
const S = require(path.join(ROOT, 'nerai/setei.js'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'girls-alias-'));
const base = 'c1e9ed3';
let pass = 0, fail = 0;
async function check(name, fn) {
  try { const d = await fn(); pass++; console.log('合格：' + name + (d ? '（' + d + '）' : '')); }
  catch (e) { fail++; console.log('不合格：' + name + '：' + (e && e.stack || e)); }
}
const LEGACY = 'ジャグラーガールズ', SS = 'ジャグラーガールズSS';
const row = (m = SS, extra = {}) => ({ d: '2027-01-02', s: 'マルハン弘前石渡', m, t: '1', g: 3000, bb: 12, rb: 12, ...extra });
const record = (r, extra = {}) => ({ ...r, originalMachine: SS, importedAt: '2027-01-03T01:00:00+09:00', source: '試験用の取得元記録', ...extra });
const settings = JSON.parse(fs.readFileSync(path.join(dir, 'settings.json'), 'utf8'));
const all = [];
for (const f of fs.readdirSync(dir).filter(f => /^\d{4}-\d\d\.json$/.test(f)).sort()) {
  for (const r of N.rowsFromFile(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))) all.push(r);
}
const known = [...new Set(all.map(r => r.m))];
const set = { ...settings, known, stores: [...new Set(all.map(r => r.s))] };
const clone = x => JSON.parse(JSON.stringify(x));
const csvParse = text => {
  const out = []; let line = [], cur = '', q = false;
  text = text.replace(/^\ufeff/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { line.push(cur); cur = ''; }
    else if (c === '\n') { line.push(cur); out.push(line); line = []; cur = ''; }
    else cur += c;
  }
  if (cur || line.length) { line.push(cur); out.push(line); }
  return out;
};

try {
  for (const f of ['core.js', 'setei.js']) fs.writeFileSync(path.join(tmp, f), execFileSync('git', ['-C', ROOT, 'show', base + ':nerai/' + f]));
  const oldN = require(path.join(tmp, 'core.js'));
  const oldS = require(path.join(tmp, 'setei.js'));

  await check('固定の別名から該当する1件だけを除いた', () => {
    const expected = { ...oldN.FIX_ALIAS };
    delete expected[LEGACY];
    assert.deepEqual(N.FIX_ALIAS, expected);
    assert.deepEqual(N.DEF_GROUPS, oldN.DEF_GROUPS);
    assert.deepEqual(N.DEF_ALIAS, oldN.DEF_ALIAS);
  });

  await check('normMachine：SSなしのジャグラーガールズを保持する', () => {
    assert.equal(oldN.normMachine(LEGACY), SS);
    for (const st of [undefined, {}, set, { alias: { [LEGACY]: SS } }, { alias: { [LEGACY]: 'S' + SS } }]) {
      assert.equal(N.normMachine(LEGACY, st), LEGACY);
    }
    assert.equal(N.normMachine(' ' + LEGACY + ' ', set), LEGACY);
    for (const m of ['S' + LEGACY, 'Ｓ' + LEGACY, 'パチスロ ' + LEGACY]) {
      assert.equal(N.normMachine(m, { alias: { [m.normalize('NFKC')]: SS } }), m.normalize('NFKC'));
    }
  });

  await check('matchMachine：登録機種との前方一致や利用者の別名でもSSにしない', () => {
    const names = [LEGACY, 'S' + LEGACY, 'Ｓ' + LEGACY, 'パチスロ ' + LEGACY, LEGACY + '…', 'ジャグラーガール…'];
    for (const n of names) {
      for (const k of [[SS], [SS, LEGACY], [LEGACY, SS], []]) {
        const r = N.matchMachine(n, { known: k });
        assert.notEqual(r.v, SS, n);
        assert(!r.c.includes(SS), n);
      }
      const normalized = N.nz(n);
      const r = N.matchMachine(n, { known: [SS], alias: { [normalized]: SS } });
      assert.equal(r.v, normalized, n);
      assert.deepEqual(r.c, [normalized]);
    }
  });

  await check('最初からSSの名前と、通常の表記ゆれは維持する', () => {
    assert.equal(N.normMachine(SS, set), SS);
    assert.equal(N.matchMachine(SS, set).v, SS);
    assert.equal(N.normMachine('S' + SS, set), SS);
    assert.equal(N.matchMachine('S' + SS, set).v, SS);
  });

  await check('通常のCSV・TSV取り込みでSSなしとSSを分けて保存する', () => {
    for (const sep of [',', '\t']) {
      const text = [LEGACY, SS].map((m, i) => ['2027/01/02', 'マルハン弘前石渡', m, String(i + 1), 3000, 12, 12].join(sep)).join('\n');
      const p = N.parseText(text, set);
      assert.deepEqual(p.errs, []);
      assert.deepEqual(p.rows.map(r => r.m), [LEGACY, SS]);
      const files = N.monthFiles(p.rows, set);
      assert.deepEqual(N.rowsFromFile(JSON.parse(files['nerai/2027-01.json'])).map(r => r.m).sort(), [LEGACY, SS].sort());
    }
  });

  await check('Grokの動画読み取りTSVでも元の機種名で取り込む', () => {
    const text = ['店名\t日付\t機種名\t台番\tG数\tBB\tRB',
      'マルハン弘前石渡\t2027/01/02\t' + LEGACY + '\t1\t3000\t12\t12',
      'マルハン弘前石渡\t2027/01/02\tS' + LEGACY + '\t2\t3000\t12\t12',
      'マルハン弘前石渡\t2027/01/02\t' + SS + '\t3\t3000\t12\t12'].join('\n');
    const p = N.parseText(text, set);
    assert.deepEqual(p.errs, []);
    assert.equal(p.rows.length, 3);
    assert.deepEqual(p.rows.map(r => r.m), [LEGACY, 'S' + LEGACY, SS]);
    assert.deepEqual(p.unk.m, {});
    assert(p.rows.every(r => !r._u));
  });

  await check('利用者の決まり：マイジャグラーV/VIの統合とアイムの別名を維持', () => {
    assert.equal(N.groupOf('マイジャグラーV', set), 'マイジャグラー');
    assert.equal(N.groupOf('マイジャグラーVI', set), 'マイジャグラー');
    assert.equal(S.tableFor('マイジャグラーV').table, S.tableFor('マイジャグラーVI').table);
    assert.equal(N.normMachine('アイムジャグラーEX-TP'), 'SアイムジャグラーEX-TP');
    assert.equal(N.matchMachine('アイムジャグラーEX-TP').v, 'SアイムジャグラーEX-TP');
    for (const m of ['SアイムジャグラーEX-TP', 'アイムジャグラーEX-TP', 'ネオアイムジャグラーEX', 'SアイムジャグラーEX', 'アイムジャグラーEX']) {
      assert.equal(N.groupOf(m, set), 'アイムジャグラー');
    }
  });

  await check('保存済みの全機種名と他の別名で、変換結果が変更前と一致する', () => {
    const names = new Set(known);
    for (const d of [oldN.FIX_ALIAS, oldN.DEF_ALIAS, oldN.DEF_GROUPS, settings.alias || {}]) {
      for (const [k, v] of Object.entries(d)) { names.add(k); if (v) names.add(v); }
    }
    for (const m of [...names]) { names.add('S' + m); names.add(m + '…'); }
    let count = 0; const diffs = [];
    for (const m of names) {
      for (const st of [undefined, { alias: settings.alias }, set, { known: [SS] }]) {
        count++;
        const a = JSON.stringify([oldN.normMachine(m, st), oldN.matchMachine(m, st), oldN.groupOf(m, st), oldN.typeOf(m, st)]);
        const b = JSON.stringify([N.normMachine(m, st), N.matchMachine(m, st), N.groupOf(m, st), N.typeOf(m, st)]);
        if (a !== b) diffs.push(m);
      }
    }
    assert.deepEqual([...new Set(diffs.filter(m => !m.includes('ジャグラーガール')))], []);
    const savedNames = [...new Set(all.map(r => r.m))];
    for (const m of savedNames) {
      for (const st of [{ alias: settings.alias }, set]) {
        assert.equal(N.normMachine(m, st), oldN.normMachine(m, st), m);
        assert.deepEqual(N.matchMachine(m, st), oldN.matchMachine(m, st), m);
      }
    }
    return names.size + '種類×4条件＝' + count + '件、差 ' + diffs.length + '件、保存済み' + savedNames.length + '機種の差 0件';
  });

  const html = fs.readFileSync(path.join(ROOT, 'nerai/index.html'), 'utf8');
  async function saveSettings(data, aliasText, core = N) {
    const a = html.indexOf('window.saveSet=async()=>{');
    const b = html.indexOf('window.addEventListener(', a);
    assert(a >= 0 && b > a);
    const els = { al: { value: aliasText }, sv: { textContent: '', className: '' } };
    let saved = null;
    const state = { rows: clone(data), set: clone(settings) };
    const sandbox = {
      window: { _ms: [] }, S: state, NC: core, NRC: {},
      setObj: () => clone(settings),
      document: { querySelectorAll: () => [] },
      $: id => els[id], setTimeout,
      allFiles: rows => clone(rows),
      saveFiles: async out => { saved = clone(out); return 1; },
      refreshAgg: () => {}
    };
    vm.runInNewContext(html.slice(a, b), sandbox);
    await sandbox.window.saveSet();
    assert.equal(els.sv.className, 'st ok', els.sv.textContent);
    assert(saved);
    return { rows: clone(state.rows), saved };
  }
  const aliasText = Object.entries({ ...settings.alias, [LEGACY]: SS }).map(([k, v]) => k + '=' + v).join('\n');

  await check('設定画面の保存：SSなしをSSに変えず、他の別名は適用する', async () => {
    const data = [row(LEGACY), row(SS, { t: '2' }), row('アイムジャグラーEX-TP', { t: '3' }), row('東京喰種', { t: '4' }), row('マイジャグラーVI', { t: '5' })];
    for (const aliases of ['', aliasText]) {
      const r = await saveSettings(data, aliases);
      const want = [LEGACY, SS, 'SアイムジャグラーEX-TP', aliases ? 'L東京喰種' : '東京喰種', 'マイジャグラーVI'];
      assert.deepEqual(r.rows.map(x => x.m), want);
      assert.deepEqual(r.saved, r.rows);
    }
    // 共通処理がSSを返した場合でも、設定保存側で元の名前を残す
    const fake = { ...N, normMachine: m => m === LEGACY ? SS : N.normMachine(m) };
    const r = await saveSettings(data, '', fake);
    assert.equal(r.rows[0].m, LEGACY);
  });

  await check('設定画面の保存：既存全データの機種名が変更前の保存結果と同じ', async () => {
    const aliases = Object.entries(settings.alias || {}).map(([k, v]) => k + '=' + v).join('\n');
    let changed = 0, legacy = 0, ss = 0;
    for (const r of all) {
      const a = oldN.normMachine(r.m, { alias: settings.alias });
      const b = N.normMachine(r.m, { alias: settings.alias });
      if (a !== b) changed++;
      if (r.m === SS) { ss++; assert.equal(b, SS); }
      if (r.m === LEGACY) legacy++;
    }
    assert.equal(changed, 0);
    const subset = all.filter(r => r.m === SS);
    const saved = await saveSettings(subset, aliasText);
    const key = r => JSON.stringify([r.d, r.s, r.t, r.m, r.g, r.bb, r.rb]);
    assert.deepEqual(saved.rows.map(key), subset.map(key));
    return all.length + '行を比較、保存済みSS ' + ss + '行は模擬保存でも変化なし、SSなし ' + legacy + '行';
  });

  const noEstimate = e => {
    assert.equal(e.estimated, false);
    assert.equal(e.verificationTarget, false);
    for (const k of ['p', 'mean', 'variance', 'sd', 'p4', 'p5', 'payout']) assert.equal(e[k], null, k);
  };

  await check('保存済みジャグラーガールズSSは全店2,616行すべて未確認', () => {
    const ss = all.filter(r => r.m === SS);
    assert.equal(ss.length, 2616);
    for (const r of ss) {
      const e = S.estimateRow(r);
      noEstimate(e);
      assert.equal(e.exclusion, '機種名未確認');
      assert(e.flags.includes('機種名未確認'));
      assert.equal(e.m, SS);
    }
    return ss.length + '行、うち対象3店舗 ' + ss.filter(r => S.TARGET_STORES.includes(r.s)).length + '行';
  });

  await check('表記ゆれ・欠損・将来の日付でも、確認記録がなければ除外する', () => {
    for (const m of [SS, 'S' + SS, 'ジャグラーガールズＳＳ']) {
      const e = S.estimateRow(row(m));
      noEstimate(e); assert.equal(e.exclusion, '機種名未確認');
    }
    const e = S.estimateRow(row(SS, { rb: null }));
    noEstimate(e);
    assert.deepEqual(e.flags, ['機種名未確認', 'RB欠損']);
    assert.equal(e.exclusion, '機種名未確認');
    const legacy = S.estimateRow(row(LEGACY));
    noEstimate(legacy);
    assert(legacy.flags.includes('確率表なし'));
    // 行自体に付けた値では戻さない
    noEstimate(S.estimateRow(row(SS, { originalMachine: SS, verified: true })));
  });

  await check('確認記録が一致した行だけ、SSの表で推定に戻る', () => {
    const r = row();
    const e = S.estimateRow(r, { machineNameRecords: [record(r)] });
    assert.equal(e.estimated, true);
    assert.equal(e.verificationTarget, true);
    assert.equal(e.exclusion, null);
    assert.deepEqual(e.p, oldS.estimateRow(r).p);
    assert.equal(e.table, SS);
    const variant = S.estimateRow(r, { machineNameRecords: [record(r, { originalMachine: 'ＳジャグラーガールズＳＳ' })] });
    assert.equal(variant.estimated, true);
  });

  await check('確認記録が不正・不一致・矛盾する場合は戻さない', () => {
    const r = row();
    const cases = [
      record(r, { originalMachine: LEGACY }), record(r, { originalMachine: '' }),
      record(r, { d: '2027-01-01' }), record(r, { s: 'マルハン青森柏' }),
      record(r, { t: '2' }), record(r, { g: 3001 }), record(r, { bb: 11 }),
      record(r, { rb: 13 }), record(r, { m: LEGACY }),
      record(r, { source: '' }), record(r, { importedAt: '' }), record(r, { importedAt: '不明' })
    ];
    const missing = record(r); delete missing.g; cases.push(missing);
    for (const c of cases) noEstimate(S.estimateRow(r, { machineNameRecords: [c] }));
    noEstimate(S.estimateRow(r, { machineNameRecords: [record(r), record(r, { originalMachine: LEGACY })] }));
    assert.throws(() => S.estimateRow(r, { machineNameRecords: {} }));
    // 確認済みでも、欠損や対象外店舗の条件は従来どおり
    const bad = row(SS, { rb: null });
    noEstimate(S.estimateRow(bad, { machineNameRecords: [record(bad)] }));
    const outside = row(SS, { s: 'マルハン弘前' });
    noEstimate(S.estimateRow(outside, { machineNameRecords: [record(outside)] }));
    return cases.length + '通りの不正記録など';
  });

  await check('保存済みの他機種の推定結果は変更前と完全に一致する', () => {
    let other = 0, ss = 0;
    for (const r of all) {
      if (!S.TARGET_STORES.includes(r.s)) continue;
      if (!(/ジャグラー/.test(String(r.m)) || S.tableFor(r.m).table || S.tableFor(r.m).excluded)) continue;
      const a = oldS.estimateRow(r), b = S.estimateRow(r);
      if (a.table === SS) ss++;
      else { assert.deepEqual(b, a); other++; }
    }
    return '他機種 ' + other + '行一致、SS ' + ss + '行';
  });

  await check('分析用CSV：既存の列を保ち、未確認行と確認済み行を区別する', () => {
    const dataDir = path.join(tmp, 'data', 'nerai');
    fs.mkdirSync(dataDir, { recursive: true });
    const data = [row(SS, { d: '2026-12-30' }), row(SS, { d: '2026-12-30', t: '2' }),
      row(LEGACY, { d: '2026-12-30', t: '3' }), row('マイジャグラーV', { d: '2026-12-30', t: '4' })];
    const input = path.join(dataDir, '2026-12.json');
    const original = JSON.stringify({ v: 1, cols: ['d','s','m','t','g','bb','rb'], rows: data.map(r => [r.d,r.s,r.m,r.t,r.g,r.bb,r.rb]) });
    fs.writeFileSync(input, original);
    const run = args => execFileSync(process.execPath, [path.join(ROOT, 'nerai/tools/export-setei.mjs'), ...args], { encoding: 'utf8', stdio: ['ignore','pipe','pipe'] });
    const read = out => {
      const c = csvParse(fs.readFileSync(out, 'utf8'));
      assert.deepEqual(c[0], S.CSV_HEADER);
      return c.slice(1).map(a => Object.fromEntries(c[0].map((k, i) => [k, a[i]])));
    };
    const out = path.join(tmp, 'default.csv');
    run([dataDir, out]);
    let c = read(out);
    assert.equal(c.length, 4);
    const by = t => c.find(x => x['台番'] === String(t));
    for (const t of [1, 2]) {
      assert.equal(by(t)['検証対象'], '対象外');
      assert.equal(by(t)['検証対象外の区分'], '機種名未確認');
      for (const k of S.CSV_HEADER.slice(8, 20)) assert.equal(by(t)[k], '', k);
    }
    assert.equal(by(3)['欠損フラグ'], '確率表なし');
    assert.equal(by(4)['検証対象'], '対象');
    assert.equal(JSON.parse(fs.readFileSync(out + '.manifest.json'))['機種名の確認']['機種名未確認の行数'], 2);

    const rec = path.join(tmp, 'records.json');
    const recText = JSON.stringify([record(data[1], { importedAt: '2026-12-31T01:00:00+09:00' })]);
    fs.writeFileSync(rec, recText);
    const out2 = path.join(tmp, 'confirmed.csv');
    run([dataDir, out2, rec]);
    c = read(out2);
    assert.equal(by(1)['検証対象外の区分'], '機種名未確認');
    assert.equal(by(2)['検証対象'], '対象');
    assert.notEqual(by(2)['平均推定設定'], '');
    assert.equal(JSON.parse(fs.readFileSync(out2 + '.manifest.json'))['機種名の確認']['機種名未確認の行数'], 1);

    assert.throws(() => run([dataDir, input]));
    assert.throws(() => run([dataDir, rec, rec]));
    fs.writeFileSync(path.join(tmp, 'bad.json'), '{}');
    assert.throws(() => run([dataDir, path.join(tmp, 'bad.csv'), path.join(tmp, 'bad.json')]));
    assert.equal(fs.readFileSync(input, 'utf8'), original);
    assert.equal(fs.readFileSync(rec, 'utf8'), recText);
    assert(!fs.existsSync(path.join(tmp, 'bad.csv')));
  });
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log('合計：合格 ' + pass + '件、不合格 ' + fail + '件');
process.exitCode = fail ? 1 : 0;
