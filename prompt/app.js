/* プロンプト作成 r325 */
(() => {
const API = 'https://api.github.com/repos/pokoden/slot-data/contents/';
const PARTS_PATH = 'prompt/parts.json';
const USER_PATH = 'prompt/user.json';
const GAL_DIR = 'prompt/gallery/';
const DEFAULT_FIXED = '肌はなめらかなマット、テカリは無い。、目に涙は無い。女性は高身長で成熟した大人の体つき、上品で妖艶な大人の雰囲気。滑らかな肌質、綺麗な肌質、肌に凹凸や線は無し、影による肌の表現はしないでください。全身の肌の影を全部消す、全身の毛穴や影の線が一切ないツルンツルンな綺麗な肌、';
const FIXED_PRESETS = [
  { label: '固定', text: DEFAULT_FIXED },
  { label: '普通', text: '平面な2Dアニメイラスト、肌はなめらかなマット、テカリは無い。、目に涙は無い。女性は高身長で成熟した大人の体つき、上品で妖艶な大人の雰囲気。滑らかな肌質、綺麗な肌質、肌に凹凸や線は無し、影による肌の表現はしないでください。全身の肌の影を全部消す、全身の毛穴や影の線が一切ないツルンツルンな綺麗な肌、' },
  { label: '大人顔', text: '平面な2Dアニメイラスト、女性の顔は切れ長の目、通った鼻筋、シャープな顎のライン、頬はふっくらしすぎない。目に涙は無い。女性は高身長で成熟した大人の体つき、上品で妖艶な大人の雰囲気、滑らかな肌質、綺麗な肌質、肌に凹凸や線は無し、影による肌の表現はしないでください。全身の肌の影を全部消す、全身の毛穴や影の線が一切ないツルンツルンな綺麗な肌、' },
  { label: '大人顔のみ', text: '女性の顔は切れ長の目、通った鼻筋、シャープな顎のライン、頬はふっくらしすぎない。目に涙は無い。女性は高身長で成熟した大人の体つき、上品で妖艶な大人の雰囲気、滑らかな肌質、綺麗な肌質、肌に凹凸や線は無し、影による肌の表現はしないでください。全身の肌の影を全部消す、全身の毛穴や影の線が一切ないツルンツルンな綺麗な肌、' }
];
/* 家具の行で選べる分類（旧「壁」のカーテン・掲示板、旧「道具」の水回り設備・拘束器具・乗り物・建物の一部もここ） */
const FURN_GROUPS = [['家具'], ['カーテン'], ['掲示板'], ['水回り設備'], ['拘束器具'], ['乗り物'], ['建物の一部']];
const SLOTS = [
  { key: 'pose', title: 'ポーズ、カメラ', kind: 'pose' },
  { key: 'face', title: '顔', kind: 'part', groups: [['顔']] },
  { key: 'body', title: '体型', kind: 'part', groups: [['体'], ['体型']] },
  { key: 'chest', title: '胸', kind: 'part', groups: [['胸']] },
  { key: 'belly', title: 'お腹', kind: 'part', groups: [['お腹']] },
  { key: 'hip', title: 'お尻', kind: 'part', groups: [['お尻']] },
  { key: 'thigh', title: '太もも', kind: 'part', groups: [['太もも']] },
  { key: 'sole', title: '足裏', kind: 'part', groups: [['足裏']] },
  { key: 'genital', title: '陰部', kind: 'part', groups: [['陰部']] },
  { key: 'anus', title: '肛門', kind: 'part', groups: [['肛門']] },
  { key: 'hair', title: '髪型', kind: 'part', groups: [['髪型']] },
  { key: 'expr', title: '表情', kind: 'part', groups: [['表情']] },
  { key: 'cl0', title: '服装', kind: 'clothes', slot: 0 },
  { key: 'cl1', title: '服装', kind: 'clothes', slot: 1 },
  { key: 'cl2', title: '服装', kind: 'clothes', slot: 2 },
  { key: 'cl3', title: '服装', kind: 'clothes', slot: 3 },
  { key: 'cl4', title: '服装', kind: 'clothes', slot: 4 },
  { key: 'cl5', title: '服装', kind: 'clothes', slot: 5 },
  { key: 'acc0', title: 'アクセサリー', kind: 'acc' },
  { key: 'acc1', title: 'アクセサリー', kind: 'acc' },
  { key: 'acc2', title: 'アクセサリー', kind: 'acc' },
  { key: 'acc3', title: 'アクセサリー', kind: 'acc' },
  { key: 'acc4', title: 'アクセサリー', kind: 'acc' },
  { key: 'acc5', title: 'アクセサリー', kind: 'acc' },
  { key: 'bg', title: '背景', kind: 'part', groups: [['背景セット']] },
  { key: 'prop0', title: '家具', kind: 'part', groups: FURN_GROUPS },
  { key: 'prop1', title: '家具', kind: 'part', groups: FURN_GROUPS },
  { key: 'prop2', title: '家具', kind: 'part', groups: FURN_GROUPS },
  { key: 'light', title: '光と影', kind: 'part', groups: [['照明']] },
  { key: 'size', title: '画像サイズ', kind: 'part', groups: [['画像サイズ']] },
  { key: 'lock', title: '品質向上', kind: 'part', groups: [['品質向上']] }
];
/* 完成文の並び。あとで変えるときはここだけ直す（作成の行順と揃える） */
const JOIN_KEYS = SLOTS.map(s => s.key);
const CAT_ALIAS = { '顔モデル': '顔', '体型モデル': '体', '背景': '背景セット' };
const CL_KEYS = ['cl0', 'cl1', 'cl2', 'cl3', 'cl4', 'cl5'];
const ACC_KEYS = ['acc0', 'acc1', 'acc2', 'acc3', 'acc4', 'acc5'];
const PROP_KEYS = ['prop0', 'prop1', 'prop2'];
const normCat = c => CAT_ALIAS[c] || c;
const catDisp = c => c === '背景セット' ? '背景' : c;
const Q_CAT = '品質向上';
const QID = l => Q_CAT + '_' + l;
const GAL_CATS = [['ポーズ', ['pose']], ['顔', ['face']], ['体型', ['body']], ['胸', ['chest']], ['お腹', ['belly']], ['お尻', ['hip']], ['太もも', ['thigh']], ['足裏', ['sole']], ['陰部', ['genital']], ['肛門', ['anus']], ['髪型', ['hair']], ['表情', ['expr']], ['服装', CL_KEYS], ['アクセサリー', ACC_KEYS], ['背景', ['bg']], ['家具', ['prop0', 'prop1', 'prop2']], ['光と影', ['light']], ['完成品', null], ['サンプル', null]];
/* 旧ギャラリー分類名の読み替え（壁・床は無くなったのでポーズ扱い） */
const GC_ALIAS = { '背景セット': '背景', '道具': '家具', '照明': '光と影', '体': '体型' };
const gcName = n => GC_ALIAS[n] || n;
/* r323: 旧タイトル→新タイトルの対応表（OLD_TO_NEW）と差し替えは廃止。
   プロンプトを消しても、別のプロンプトへ画像が移る事はもう無い */


const gcOf = g => (g && GAL_CATS.some(c => c[0] === gcName(g.gc))) ? gcName(g.gc) : 'ポーズ';
const LOOK_CATS = [
  { key: 'pose', name: 'ポーズ・カメラ', pose: true },
  { key: 'face', name: '顔', cats: ['顔'] },
  { key: 'body', name: '体型', cats: ['体', '体型'] },
  { key: 'chest', name: '胸', cats: ['胸'] },
  { key: 'belly', name: 'お腹', cats: ['お腹'] },
  { key: 'hip', name: 'お尻', cats: ['お尻'] },
  { key: 'thigh', name: '太もも', cats: ['太もも'] },
  { key: 'sole', name: '足裏', cats: ['足裏'] },
  { key: 'genital', name: '陰部', cats: ['陰部'] },
  { key: 'anus', name: '肛門', cats: ['肛門'] },
  { key: 'hair', name: '髪型', cats: ['髪型'] },
  { key: 'expr', name: '表情', cats: ['表情'] },
  { key: 'cloth', name: '服装', cats: ['服装'] },
  { key: 'acc', name: 'アクセサリー', cats: ['アクセサリー'] },
  { key: 'bg', name: '背景', cats: ['背景セット'] },
  { key: 'prop', name: '家具', cats: FURN_GROUPS.map(g => g[0]) },
  { key: 'light', name: '光と影', cats: ['照明'] },
  { key: 'size', name: '画像サイズ', cats: ['画像サイズ'] },
  { key: 'quality', name: '品質向上', cats: ['品質向上'] }
];
const SORTS = [['def', '標準'], ['add', '最近追加'], ['use', 'ギャラリーが多い順'], ['name', '名前順'], ['last', '最近使った']];
const ICON = {
  make: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>',
  look: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  gal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4.5 4"/></svg>',
  add: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/></svg>',
  io: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>',
  zoom: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8v6M8 11h6"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  cam: '<svg viewBox="0 0 24 24"><path d="M4 8.5h3l1.8-2.5h6.4L17 8.5h3v10H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path d="M5 4.5h11l3 3v12H5z"/><path d="M8 4.5v5h7v-5M8 19.5v-6h8v6"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path d="M12 4.5v10M7.5 10.5L12 15l4.5-4.5"/><path d="M5 15.5v3a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-3"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  ar: '<svg viewBox="0 0 24 24"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg>'
};
const TABS = [['make', '作成'], ['look', '確認'], ['gal', 'ギャラリー'], ['add', '追加'], ['io', '取込']];

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tok = () => LS.get('v2_token', '') || '';
const uid = () => 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
const now = () => new Date().toISOString();
const textClose = (a, b) => {
  const n = s => String(s || '').replace(/。+$/, '').trim();
  return n(a) && n(a) === n(b);
};

let tab = LS.get('pr_tab', 'make');
if (!TABS.some(t => t[0] === tab)) tab = 'make';
let D = null, U = emptyUser(), sha = { parts: null, user: null };
let saveT = 0;
let look = { cat: LS.get('pr_lookcat', ''), q: '', sort: LS.get('pr_sort_look', 'def') };
let galSort = LS.get('pr_sort_gal', 'add');
let galCat = gcName(LS.get('pr_galcat', 'ポーズ'));
if (!GAL_CATS.some(c => c[0] === galCat)) galCat = 'ポーズ';
let tsvDraft = '';
let tsvImg = null; // r325: TSVテキスト取込に添付する画像 {blob,thumb,url,name}
let listSort = LS.get('pr_sort_list', 'def');
let st = { sel: {}, open: '', list: '', listQ: '', showFull: false, outputEdit: null, og: new Set() };
let att = { blob: null, url: '', thumb: null, name: '', gc: gcName(LS.get('pr_galcat_save', 'ポーズ')), gcs: [] };
function normalizeCats(list) {
  const allow = new Set(GAL_CATS.map(c => c[0]));
  const out = [];
  for (const n of list || []) {
    const x = gcName(n);
    if (allow.has(x) && !out.includes(x)) out.push(x);
  }
  return out;
}
function attCats() {
  const list = normalizeCats(att.gcs);
  if (list.length) return list;
  const one = gcName(att.gc || 'ポーズ');
  return [GAL_CATS.some(c => c[0] === one) ? one : 'ポーズ'];
}
(function initAttCats() {
  const multi = LS.get('pr_galcats_save', null);
  att.gcs = normalizeCats(Array.isArray(multi) ? multi : null);
  if (!att.gcs.length) att.gcs = [GAL_CATS.some(c => c[0] === att.gc) ? att.gc : 'ポーズ'];
  att.gc = att.gcs[0];
})();
let gEdit = null; // { id } while overwriting a gallery entry from 作成
let skipFocus = false;
const imgCache = new Map();

function emptyUser() {
  return { v: 2, updatedAt: '', order: [], partOrder: {}, partsExtra: [], partsEdit: {}, partsDelete: [], posesExtra: [], poseEdit: {}, poseDelete: [], use: {}, gallery: [], galleryDel: [], fixedText: DEFAULT_FIXED };
}
function status(msg, ok) {
  const el = $('st');
  if (!el) return;
  el.textContent = msg || '';
  el.className = ok === false ? 'ng' : ok ? 'ok' : '';
  el.classList.toggle('show', !!msg);
  clearTimeout(status.t);
  if (msg && ok) status.t = setTimeout(() => status(''), 2200);
}

async function gh(path, opt = {}) {
  return fetch(API + path, Object.assign({ cache: 'no-store' }, opt, {
    headers: Object.assign({ Authorization: 'Bearer ' + tok(), Accept: 'application/vnd.github+json' }, opt.headers || {})
  }));
}
function b64dec(b) {
  const bin = atob(b.replace(/\s/g, ''));
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(u);
}
function b64enc(s) {
  const u = typeof s === 'string' ? new TextEncoder().encode(s) : s;
  let bin = '';
  for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(bin);
}
async function getJson(path) {
  const r = await gh(path + '?t=' + Date.now());
  if (!r.ok) return { status: r.status };
  const j = await r.json();
  let data;
  if (j.content && j.encoding === 'base64') data = JSON.parse(b64dec(j.content));
  else {
    const rr = await gh(path + '?raw=' + Date.now(), { headers: { Accept: 'application/vnd.github.raw' } });
    if (!rr.ok) return { status: rr.status };
    data = JSON.parse(await rr.text());
  }
  return { status: 200, sha: j.sha, data };
}

function byIdMerge(x, y) {
  const m = new Map();
  for (const p of (x || [])) if (p && p.id) m.set(p.id, p);
  for (const p of (y || [])) if (p && p.id) m.set(p.id, p);
  return [...m.values()];
}
function mergeUser(a, b) {
  const out = emptyUser();
  let early = a, late = b;
  if (!a) { early = null; late = b; }
  else if (!b) { early = null; late = a; }
  else if ((a.updatedAt || '') >= (b.updatedAt || '')) { early = b; late = a; }
  Object.assign(out, late || {});
  const e = early || {}, l = late || {};
  out.partsEdit = Object.assign({}, e.partsEdit, l.partsEdit);
  out.poseEdit = Object.assign({}, e.poseEdit, l.poseEdit);
  out.partsDelete = [...new Set([...(e.partsDelete || []), ...(l.partsDelete || [])])];
  out.poseDelete = [...new Set([...(e.poseDelete || []), ...(l.poseDelete || [])])];
  out.galleryDel = [...new Set([...(e.galleryDel || []), ...(l.galleryDel || [])])];
  out.partsExtra = byIdMerge(e.partsExtra, l.partsExtra);
  out.posesExtra = byIdMerge(e.posesExtra, l.posesExtra);
  const use = Object.assign({}, e.use || {});
  for (const [k, v] of Object.entries(l.use || {})) if (!use[k] || (v.at || '') >= (use[k].at || '')) use[k] = v;
  out.use = use;
  const gdel = new Set(out.galleryDel);
  const gm = new Map();
  for (const g of [...(e.gallery || []), ...(l.gallery || [])]) {
    if (!g || !g.id || gdel.has(g.id)) continue;
    const old = gm.get(g.id);
    const stamp = x => [x.ed || '', x.last || '', x.at || ''].sort().pop();
    if (!old || stamp(g) >= stamp(old)) gm.set(g.id, g);
  }
  out.gallery = [...gm.values()];
  delete out.hist; delete out.fav;
  out.v = 2;
  if (!out.fixedText) out.fixedText = DEFAULT_FIXED;
  return out;
}

async function loadRemote() {
  if (!tok()) throw new Error('トークン未設定');
  const [pr, ur] = await Promise.all([getJson(PARTS_PATH), getJson(USER_PATH)]);
  if (pr.status === 401 || pr.status === 403) throw new Error(pr.status === 401 ? 'トークンが違うか期限切れ' : '権限がないか回数制限');
  if (pr.status !== 200) throw new Error('部品の読み込みに失敗（' + pr.status + '）');
  sha.parts = pr.sha;
  D = pr.data;
  LS.set('pr_parts', D);
  const local = LS.get('pr_user', null);
  if (ur.status === 200) {
    sha.user = ur.sha;
    U = local && local.updatedAt ? mergeUser(local, ur.data) : mergeUser(ur.data, null);
  } else if (ur.status === 404) {
    sha.user = null;
    U = mergeUser(local || emptyUser(), null);
  } else throw new Error('データの読み込みに失敗（' + ur.status + '）');
  LS.set('pr_user', U);
}
async function saveUser(manual) {
  U.updatedAt = now();
  LS.set('pr_user', U);
  if (!tok()) { if (manual) status('この端末だけに保存したよ', true); return true; }
  for (let i = 0; i < 2; i++) {
    const payload = { message: 'prompt user sync', content: b64enc(JSON.stringify(U)), sha: sha.user || undefined };
    const r = await gh(USER_PATH, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (r.ok) {
      const j = await r.json();
      sha.user = (j.content && j.content.sha) || sha.user;
      if (manual) status('保存したよ', true);
      return true;
    }
    if ((r.status === 409 || r.status === 422) && i === 0) {
      const g = await getJson(USER_PATH);
      if (g.status === 200) { sha.user = g.sha; U = mergeUser(U, g.data); U.updatedAt = now(); LS.set('pr_user', U); continue; }
    }
    status(r.status === 403 || r.status === 404 ? '保存の権限がないよ（トークン）' : '保存できなかった（' + r.status + '）', false);
    return false;
  }
  return false;
}
function scheduleSave() {
  LS.set('pr_user', U);
  clearTimeout(saveT);
  saveT = setTimeout(() => saveUser(false), 800);
}
async function putFile(path, bytes, msg) {
  let s;
  const g = await gh(path + '?t=' + Date.now());
  if (g.ok) s = (await g.json()).sha;
  const r = await gh(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: msg, content: b64enc(bytes), sha: s }) });
  if (!r.ok) throw new Error(r.status === 403 || r.status === 404 ? '画像を保存する権限がないよ（トークン）' : '画像を保存できなかった（' + r.status + '）');
}
async function delFile(path) {
  const g = await gh(path + '?t=' + Date.now());
  if (!g.ok) return;
  const s = (await g.json()).sha;
  await gh(path, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'gallery delete', sha: s }) });
}

/* ---------- catalog ---------- */
function catalog() {
  if (D && D.parts && !D.parts[Q_CAT]) D.parts[Q_CAT] = { [Q_CAT]: FIXED_PRESETS.map(p => ({ id: QID(p.label), label: p.label, text: p.text, tags: [] })) };
  return D || { poses: [], parts: {}, sets: {}, rules: [], order: [] };
}
/* 旧「固定」(preset:◯◯) を品質向上の部品idへ */
function legacyId(key, v) {
  const id = v && v.id;
  if (!id || key !== 'lock' || !String(id).startsWith('preset:')) return id;
  const l = String(id).slice(7);
  const qs = allParts().filter(x => x.cat === Q_CAT);
  if (l === '設定') { const h = qs.find(x => x.text === v.text) || qs.find(x => x.label === '設定'); return h ? h.id : id; }
  const h = qs.find(x => x.id === QID(l)) || qs.find(x => x.label === l);
  return h ? h.id : id;
}
function migrateQuality() {
  const fx = U.fixedText;
  if (!D || !fx || FIXED_PRESETS.some(p => p.text === fx)) return;
  if (allParts().some(x => x.cat === Q_CAT && x.text === fx)) return;
  U.partsExtra = U.partsExtra || [];
  U.partsExtra.push({ id: uid(), cat: Q_CAT, sub: Q_CAT, label: '設定', text: fx, tags: [], at: now() });
  scheduleSave();
}
function allParts() {
  const C = catalog();
  const list = [];
  const del = new Set(U.partsDelete || []);
  const order = (U.order && U.order.length) ? U.order : (C.order || []);
  const cats = [...order, ...Object.keys(C.parts || {})];
  const seen = new Set();
  let ix = 0;
  for (const cat of cats) {
    if (seen.has(cat) || !C.parts[cat]) continue;
    seen.add(cat);
    for (const sub of Object.keys(C.parts[cat])) {
      for (const it of C.parts[cat][sub] || []) {
        ix++;
        if (del.has(it.id)) continue;
        const ed = U.partsEdit && U.partsEdit[it.id];
        list.push(Object.assign({ cat, sub, _ix: ix }, it, ed || {}));
      }
    }
  }
  for (const it of (U.partsExtra || [])) list.push(Object.assign({ _ix: 1e6 + ix++ }, it));
  if (U.partOrder) {
    const ixOf = (cat, sub) => {
      const ids = U.partOrder[cat + '\t' + sub];
      return ids ? new Map(ids.map((id, i) => [id, i])) : null;
    };
    list.sort((a, b) => {
      if (a.cat !== b.cat || a.sub !== b.sub) return 0;
      const ix2 = ixOf(a.cat, a.sub);
      if (!ix2) return 0;
      return (ix2.has(a.id) ? ix2.get(a.id) : 9999) - (ix2.has(b.id) ? ix2.get(b.id) : 9999);
    });
  }
  return list;
}
function allPoses() {
  const del = new Set(U.poseDelete || []);
  const out = [];
  let ix = 0;
  for (const p of (catalog().poses || [])) { ix++; if (!del.has(p.id)) out.push(Object.assign({ _ix: ix }, p, (U.poseEdit || {})[p.id] || {})); }
  for (const p of (U.posesExtra || [])) out.push(Object.assign({ _ix: 1e6 + ix++ }, p));
  for (const p of out) p.cat = poseCat(p.cat);
  return out;
}
const POSE_CAT_MAP = { '足裏見せ': '足裏指見せ', '足指見せ': '足裏指見せ' };
const poseCat = c => POSE_CAT_MAP[c] || c || '';
function groupByFirst(arr, keyOf) {
  const order = new Map();
  arr.forEach((x, i) => { const k = keyOf(x); if (!order.has(k)) order.set(k, i); });
  return arr.map((x, i) => [x, i]).sort((a, b) => (order.get(keyOf(a[0])) - order.get(keyOf(b[0]))) || (a[1] - b[1])).map(a => a[0]);
}
let peopleSel = LS.get('pr_people', '');
const PEOPLE = [['', 'すべて'], ['1人', '1人'], ['2人', '2人'], ['3人', '3人']];
window.setPeople = v => { peopleSel = v || ''; LS.set('pr_people', peopleSel); st.list = ''; hideSug(); render(); };
function savedPoseIds() {
  const del = new Set(U.galleryDel || []);
  const ids = new Set();
  for (const g of (U.gallery || [])) {
    if (del.has(g.id)) continue;
    const v = g.snap && g.snap.sel && g.snap.sel.pose;
    if (v && v.id) ids.add(v.id);
  }
  return ids;
}
function partById(id) { return allParts().find(p => p.id === id) || null; }
function poseById(id) { return allPoses().find(p => p.id === id) || null; }

function sortList(arr, mode, nameOf) {
  const use = U.use || {};
  const a = arr.slice();
  const nm = nameOf || (x => x.label || x.title || x.name || '');
  if (mode === 'add') a.sort((x, y) => ((y.at || '') > (x.at || '') ? 1 : (y.at || '') < (x.at || '') ? -1 : 0) || ((y._ix || 0) - (x._ix || 0)));
  else if (mode === 'use') a.sort((x, y) => galSortVal(y) - galSortVal(x));
  else if (mode === 'last') {
    const l = x => (use[x.id] && use[x.id].at) || x.last || '';
    a.sort((x, y) => (l(y) > l(x) ? 1 : l(y) < l(x) ? -1 : 0));
  } else if (mode === 'name') a.sort((x, y) => nm(x).localeCompare(nm(y), 'ja'));
  return a;
}
function bumpUse(id) {
  if (!id || String(id).startsWith('custom:') || String(id).startsWith('preset:')) return;
  U.use = U.use || {};
  const u = U.use[id] || { n: 0 };
  U.use[id] = { n: (u.n || 0) + 1, at: now() };
  scheduleSave();
}

function usedClothTyp(exceptKey) {
  const used = new Set();
  for (const k of CL_KEYS) {
    if (k === exceptKey) continue;
    const v = st.sel[k];
    if (v && v.typ && v.typ !== '後付け' && v.typ !== '隠し') used.add(v.typ);
  }
  return used;
}
function optionsFor(slot, ppl) {
  if (slot.kind === 'pose') {
    const groups = new Map();
    for (const p of allPoses()) {
      if (ppl && p.people !== ppl) continue;
      const g = p.cat || 'その他';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(p);
    }
    return [...groups].map(([group, arr]) => ({ group, items: arr.map(p => ({ id: p.id, label: p.title, text: p.body, zoom: p.zoom, people: p.people, line: p.line, orient: p.orient, at: p.at, _ix: p._ix })) })); // text is body only (poseEdit overwrites catalog body); rec.face is not included
  }
  if (slot.kind === 'clothes') {
    const used = usedClothTyp(slot.key);
    const groups = [];
    for (const sub of clothSubs()) {
      const items = allParts().filter(p => p.cat === '服装' && p.sub === sub && (p.text || p.label) && p.label !== '✖️');
      const vis = items.filter(p => !p.typ || p.typ === '後付け' || p.typ === '隠し' || !used.has(p.typ));
      if (vis.length) groups.push({ group: sub, items: vis });
    }
    return groups;
  }
  if (slot.kind === 'acc') return groupedOptions([['アクセサリー']]);
  return groupedOptions(slot.groups || []);
}
function groupedOptions(groups) {
  const out = [];
  for (const g of groups) {
    const cat = g[0], sub = g[1];
    const items = allParts().filter(p => p.cat === cat && (!sub || p.sub === sub) && (p.text || p.label) && p.label !== '✖️');
    const buckets = new Map();
    for (const p of items) {
      const gn = p.sub || cat;
      if (!buckets.has(gn)) buckets.set(gn, []);
      buckets.get(gn).push(p);
    }
    for (const [name, arr] of buckets) out.push({ group: name, items: arr });
  }
  return out;
}
function flatOptions(slot, ppl) {
  const out = [];
  for (const g of optionsFor(slot, ppl)) for (const it of g.items) out.push(Object.assign({ group: g.group }, it));
  return out;
}
function findMatch(slot, raw, ppl) {
  const s = String(raw || '').trim();
  if (!s) return null;
  const all = flatOptions(slot, ppl);
  let hit = all.find(it => it.label === s);
  if (hit) return recOf(hit);
  hit = all.find(it => it.id === s);
  if (hit) return recOf(hit);
  hit = all.find(it => textClose(it.label, s) || textClose(it.text, s));
  if (hit) return recOf(hit);
  return { id: 'custom:' + s, label: s, text: s, custom: true };
}
function recOf(it) {
  return { id: it.id, label: it.label, text: it.text, typ: it.typ, ud: it.ud, cat: it.cat, sub: it.sub, zoom: it.zoom, people: it.people, line: it.line, orient: it.orient };
}

function qualityDefault() {
  const qs = allParts().filter(p => p.cat === Q_CAT && (p.text || p.label) && p.label !== '✖️');
  return qs.find(p => p.id === U.qualityId) || qs.find(p => p.text === U.fixedText) || qs.find(p => p.id === QID('固定')) || qs[0] || null;
}
function ensureLock() {
  if (st.sel.lock === undefined && D) {
    const p = qualityDefault();
    st.sel.lock = p ? recOf(p) : null;
  }
}
function rememberQuality(rec) {
  if (!rec || rec.custom || !rec.id) return;
  U.qualityId = rec.id; U.fixedText = rec.text || '';
  scheduleSave();
}
function inputLabel(key) {
  const v = st.sel[key];
  if (!v) return '';
  return v.custom ? v.label : (v.label || '');
}
function resolvedText(key) {
  const v = st.sel[key];
  return (v && v.text) || '';
}
function assemble() {
  if (st.outputEdit != null) return st.outputEdit;
  const chunks = [];
  for (const key of JOIN_KEYS) {
    const t = resolvedText(key);
    if (t) chunks.push(t);
  }
  // pose body already includes face direction and gaze (poseEdit). Do not append rec.face / rec.gaze / face.
  return chunks.join('\n');
}
function zoomText() {
  const v = st.sel.pose;
  if (!v || !v.id || v.custom) return '';
  const p = poseById(v.id);
  return (p ? p.zoom : v.zoom) || '';
}
function snapshot() {
  const sel = {};
  for (const [k, v] of Object.entries(st.sel)) if (v) sel[k] = { id: v.id, label: v.label, text: v.text, typ: v.typ, custom: v.custom || undefined, edited: v.edited || undefined };
  return { sel };
}
function restoreRow(slot, v, dropMissing) {
  if (!v) return null;
  let cur = null;
  const id = legacyId(slot.key, v);
  if (!v.custom && id) cur = flatOptions(slot).find(x => x.id === id);
  if (dropMissing && !v.custom && id && !cur) return null;
  const out = cur ? recOf(cur) : Object.assign({}, v);
  if (cur && v.edited && v.text != null && v.text !== '' && cur.text !== v.text) out.text = v.text;
  if (v.edited) out.edited = true;
  return out;
}
function restoreSnap(s) {
  if (!s || !s.sel) return;
  st.sel = {};
  for (const slot of SLOTS) {
    const v = s.sel[slot.key];
    st.sel[slot.key] = !v && slot.key === 'lock' ? undefined : restoreRow(slot, v);
  }
  ensureLock();
  st.outputEdit = null;
  st.open = '';
}
const MAKE_KEY = 'pr_make';
function persistMake() {
  const snap = snapshot();
  const s = { sel: snap.sel };
  if (st.outputEdit != null) s.outputEdit = st.outputEdit;
  LS.set(MAKE_KEY, s);
}
function restoreMakeState() {
  if (!D) return;
  const s = LS.get(MAKE_KEY, null);
  if (!s || typeof s !== 'object' || !s.sel) return;
  st.sel = {};
  for (const slot of SLOTS) {
    const v = s.sel[slot.key];
    if (!v && slot.key === 'lock') { st.sel[slot.key] = undefined; continue; }
    const row = restoreRow(slot, v, true);
    st.sel[slot.key] = (slot.key === 'lock' && !row) ? undefined : row;
  }
  st.outputEdit = (s.outputEdit != null) ? s.outputEdit : null;
  st.open = '';
}
function onLeavePage() {
  persistMake();
  /* トークン無しで強制的に取込になった tab=io は残さない。分類の切替は go() がすでに pr_tab を書く */
  if (D && TABS.some(t => t[0] === tab)) LS.set('pr_tab', tab);
}

function applyInput(key, raw, openBody) {
  const slot = SLOTS.find(s => s.key === key);
  const s = String(raw || '').trim();
  st.outputEdit = null;
  if (!s) {
    st.sel[key] = null;
    if (openBody) st.open = '';
    return;
  }
  const rec = findMatch(slot, s, slot.kind === 'pose' ? peopleSel : '');
  st.sel[key] = rec;
  if (key === 'lock') rememberQuality(rec);
  if (openBody && rec && rec.text) st.open = key;
  persistMake();
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); status('コピーしたよ', true); }
  catch (e) { prompt('長押しでコピーしてね', text); }
}

/* ---------- modal / long press ---------- */
function modal(html, cls) {
  const m = $('modal');
  m.innerHTML = `<div class="mbox ${cls || ''}">${html}</div>`;
  m.className = 'on';
  m.onclick = ev => { if (ev.target === m) closeModal(); };
  return m;
}
function closeModal() { hidePick(); const m = $('modal'); if (m._tidyFs) { m._tidyFs(); m._tidyFs = null; } m.className = ''; m.innerHTML = ''; }
window.closeModal = closeModal;
function ask(msg, yes, no) {
  return new Promise(res => {
    modal(`<div class="ask">${esc(msg).replace(/\n/g, '<br>')}</div><div class="row two"><button class="sub" id="askNo">${esc(no || 'いいえ')}</button><button class="b" id="askYes">${esc(yes || 'はい')}</button></div>`, 'small');
    $('askYes').onclick = () => { closeModal(); res(true); };
    $('askNo').onclick = () => { closeModal(); res(false); };
    $('modal').onclick = ev => { if (ev.target === $('modal')) { closeModal(); res(false); } };
  });
}
/* r317: ギャラリー削除の3択（画像だけ／プロンプトも一緒に／やめる） */
function askGalDel(g, target, n) {
  return new Promise(res => {
    modal(`<div class="ask">「${esc(g.name || '')}」を削除する？<br>プロンプト「${esc(target.label || '')}」の画像は全部で${n}件あるよ</div>
    <div class="row two"><button class="sub" id="askImg">画像だけ消す</button><button class="b" id="askPrompt">プロンプトも一緒に消す</button></div>
    <div class="row"><button class="sub wide" id="askCancel">やめる</button></div>`, 'small');
    $('askImg').onclick = () => { closeModal(); res('img'); };
    $('askPrompt').onclick = () => { closeModal(); res('prompt'); };
    $('askCancel').onclick = () => { closeModal(); res(null); };
    $('modal').onclick = ev => { if (ev.target === $('modal')) { closeModal(); res(null); } };
  });
}
function showBody(title, body, zoom) {
  modal(`<div class="mt">${esc(title)}</div><div class="prev big">${esc(body || '')}</div>${zoom ? `<div class="mt sm">ズーム</div><div class="prev">${esc(zoom)}</div>` : ''}
    <div class="row two"><button class="sub" onclick="closeModal()">閉じる</button><button class="b" id="bodyCopy">${ICON.copy}コピー</button></div>`);
  $('bodyCopy').onclick = () => copyText(body || '');
}
function longPress(root, sel, onLong, onTap) {
  let t = 0, sx = 0, sy = 0, el = null, fired = false, touched = 0;
  const start = (target, x, y) => {
    fired = false;
    el = target.closest ? target.closest(sel) : null;
    if (!el || !root.contains(el)) { el = null; return; }
    const b = target.closest('button');
    if (b && b !== el) { el = null; return; }
    sx = x; sy = y;
    clearTimeout(t);
    el.classList.add('pressing');
    const cur = el;
    t = setTimeout(() => { fired = true; cur.classList.remove('pressing'); if (navigator.vibrate) navigator.vibrate(12); suppressAfterLong(); onLong(cur); clearSel(); }, 480);
  };
  const cancel = () => { clearTimeout(t); if (el) el.classList.remove('pressing'); };
  root.addEventListener('touchstart', e => { touched = Date.now(); const p = e.touches[0]; start(e.target, p.clientX, p.clientY); }, { passive: true });
  root.addEventListener('touchmove', e => { const p = e.touches[0]; if (Math.abs(p.clientX - sx) > 10 || Math.abs(p.clientY - sy) > 10) { cancel(); el = null; } }, { passive: true });
  root.addEventListener('touchend', e => { cancel(); if (fired) e.preventDefault(); }, { passive: false });
  root.addEventListener('touchcancel', cancel);
  root.addEventListener('mousedown', e => { if (Date.now() - touched < 800) return; start(e.target, e.clientX, e.clientY); });
  root.addEventListener('mouseup', cancel);
  root.addEventListener('mouseleave', cancel);
  root.addEventListener('click', e => {
    const c = e.target.closest ? e.target.closest(sel) : null;
    if (!c || !root.contains(c)) return;
    if (e.target.closest('button') && e.target.closest('button') !== c && c.contains(e.target.closest('button'))) return;
    if (fired) { fired = false; e.preventDefault(); e.stopPropagation(); return; }
    if (onTap) { e.stopPropagation(); onTap(c, e); }
  }, true);
  root.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest(sel)) e.preventDefault(); });
}

/* long-press aftercare: no iOS text selection / copy callout, swallow the ghost click */
let suppressUntil = 0;
function clearSel() { try { const s = window.getSelection && window.getSelection(); if (s && s.rangeCount) s.removeAllRanges(); } catch (e) {} }
function suppressAfterLong() {
  suppressUntil = Date.now() + 700;
  const ae = document.activeElement;
  if (ae && ae.blur && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) ae.blur();
  clearSel();
  [60, 200, 450, 700].forEach(ms => setTimeout(clearSel, ms));
}
const isEditable = el => !!(el && el.closest && el.closest('input,textarea,select,[contenteditable=true]'));
['click', 'touchend', 'mouseup'].forEach(type => document.addEventListener(type, ev => {
  if (Date.now() < suppressUntil && !isEditable(ev.target)) {
    if (ev.cancelable) ev.preventDefault();
    ev.stopPropagation();
    clearSel();
    if (type === 'click') suppressUntil = 0;
  }
}, { capture: true, passive: false }));
document.addEventListener('contextmenu', ev => { if (!isEditable(ev.target)) ev.preventDefault(); }, { capture: true });
document.addEventListener('selectionchange', () => { if (Date.now() < suppressUntil) clearSel(); });
document.addEventListener('selectstart', ev => { if (!isEditable(ev.target)) ev.preventDefault(); }, { capture: true });

/* ---------- render ---------- */
window.go = k => { tab = k; LS.set('pr_tab', k); st.list = ''; hideSug(); render(); window.scrollTo(0, 0); };
window.saveTok = () => {
  const v = ($('tk') && $('tk').value.trim()) || '';
  if (!v) { alert('トークンを入れてね'); return; }
  LS.set('v2_token', v);
  boot();
};
function renderNav() {
  $('nav').innerHTML = TABS.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" onclick="go('${k}')">${ICON[k]}<span>${n}</span></button>`).join('');
}
function tokenCard() {
  return `<div class="card"><input id="tk" type="password" placeholder="github_pat_..."><div class="row"><button class="b" onclick="saveTok()">トークン入力</button></div></div>`;
}

function renderMake() {
  if (!D) return tokenCard();
  ensureLock();
  const z = zoomText();
  const any = SLOTS.some(s => s.key !== 'lock' && st.sel[s.key]);
  return `<div class="bar"><div class="bt">${ICON.make}<span>組合</span></div><button class="mini" id="clrAll" ${any ? '' : 'disabled'} onclick="clearAll()">全部解除</button></div>
  <div class="ppl"><span class="pl">人数</span><select id="pplSel" onchange="setPeople(this.value)">${PEOPLE.map(([v, n]) => `<option value="${v}"${peopleSel === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
  <div id="form">${SLOTS.map(slot => {
    const v = st.sel[slot.key];
    const val = inputLabel(slot.key);
    const hit = v && !v.custom && v.text;
    const open = st.open === slot.key && resolvedText(slot.key);
    return `<div class="slot${open ? ' on' : ''}" data-key="${slot.key}">
      <div class="slot-r">
        <button class="lab${st.list === slot.key ? ' on' : ''}" onmousedown="event.preventDefault()" onclick="tapLab('${slot.key}')">${esc(slot.title)}</button>
        <div class="inp">
          <div class="fld">
            <input id="in_${slot.key}" value="${esc(val)}" autocomplete="off" spellcheck="false" class="${hit ? 'hit' : ''}"
              onfocus="onFocus('${slot.key}')" oninput="onType('${slot.key}',this.value)" onchange="onCommit('${slot.key}',this.value)">
            ${val ? `<button class="clr" aria-label="解除" onmousedown="event.preventDefault()" onclick="clearRow('${slot.key}')">${ICON.x}</button>` : ''}
          </div>
          <button class="chev${st.list === slot.key ? ' on' : ''}" onmousedown="event.preventDefault()" onclick="togList('${slot.key}')">▼</button>
        </div>
      </div>
      ${open ? (gEdit ? `<textarea class="body ed" data-k="${slot.key}" oninput="onBodyEdit('${slot.key}',this.value)">${esc(resolvedText(slot.key))}</textarea>` : `<div class="body">${esc(resolvedText(slot.key))}</div>`) : ''}
    </div>`;
  }).join('')}
  ${z ? `<div class="zrow"><button class="zbtn" id="btnZoomCopy" onclick="copyZoom()">${ICON.zoom}ズームをコピー</button></div>` : ''}
  </div>
  ${renderAttach()}`;
}
function renderAttach() {
  if (gEdit && !galById(gEdit.id)) gEdit = null;
  if (gEdit) return `<div class="card attach ged">
    <div class="bt">${ICON.gal}<span>ギャラリーを編集</span></div>
    <label class="pick${att.url ? ' has' : ''}">
      ${att.url ? `<img src="${att.url}" alt="">` : `<span class="pi">${ICON.cam}</span><span>画像を添付</span>`}
      <input type="file" id="attFile" accept="image/*" onchange="onAttach(this)">
    </label>
    ${att.blob ? `<button class="mini wide" onclick="clearAttach()">元の画像に戻す</button>` : ''}
    <input type="text" id="attName" placeholder="名前" value="${esc(att.name)}" oninput="att.name=this.value" autocomplete="off">
    <div class="chips gcs" id="attGc">${GAL_CATS.map(([n]) => `<button class="chip${att.gc === n ? ' on' : ''}" data-gc="${n}" onclick="setAttGc('${n}')">${n}</button>`).join('')}</div>
    <div class="row two"><button class="sub" id="btnGalQuit" onclick="quitGalEdit()">編集をやめる</button><button class="b" id="btnGalSave" onclick="overwriteGallery()">${ICON.save}上書き保存</button></div>
  </div>`;
  return `<div class="card attach">
    <div class="bt">${ICON.gal}<span>ギャラリーに保存</span></div>
    ${attList.length > 1 ? `<div class="pgrid">${attList.map((a, i) => `<div class="pg"><img src="${a.url}" alt=""><button class="px" onclick="dropAttach(${i})" aria-label="外す">×</button></div>`).join('')}</div>
    <label class="pick slim"><span class="pi">${ICON.cam}</span><span>画像を追加</span><input type="file" id="attFile" accept="image/*" multiple onchange="onAttach(this, true)"></label>` : `<label class="pick${att.url ? ' has' : ''}">
      ${att.url ? `<img src="${att.url}" alt="">` : `<span class="pi">${ICON.cam}</span><span>画像を添付</span>`}
      <input type="file" id="attFile" accept="image/*" multiple onchange="onAttach(this, ${att.url ? 'true' : 'false'})">
    </label>`}
    ${att.url ? `<button class="mini wide" onclick="clearAttach()">${attList.length > 1 ? `${attList.length}枚を外す` : '画像を外す'}</button>` : ''}
    <input type="text" id="attName" placeholder="名前" value="${esc(att.name)}" oninput="att.name=this.value" autocomplete="off">
    <div class="chips gcs" id="attGc">${GAL_CATS.map(([n]) => `<button class="chip${attCats().includes(n) ? ' on' : ''}" data-gc="${n}" onclick="setAttGc('${n}')">${n}</button>`).join('')}</div>
    <button class="b wide" id="btnGalSave" ${att.blob ? '' : 'disabled'} onclick="saveGallery()">${saveBtnLabel()}</button>
  </div>`;
}
window.att = att;
function saveBtnLabel() {
  if (gEdit) return ICON.save + '上書き保存';
  const n = att.blob ? attCats().length * attList.length : 0;
  return ICON.save + (n > 1 ? `${n}件を保存する` : '保存する');
}
function syncSaveBtn() {
  const btn = $('btnGalSave');
  if (btn && !gEdit) btn.innerHTML = saveBtnLabel();
}
function catHasContent(gc) {
  if (gc === 'サンプル') return true;
  if (gc === '完成品') return !!String(assemble() || '').trim();
  const keys = galRowKeys(gc) || [];
  return keys.some(k => resolvedText(k));
}
function isBareCat(gc) {
  if (gc !== 'サンプル') return false;
  const text = assemble();
  return !text.trim() || onlyLock();
}
function snapshotFor(gc) {
  const full = snapshot();
  if (gc === '完成品' || gc === 'サンプル') return full;
  const keys = galRowKeys(gc);
  if (!keys || !full || !full.sel) return full;
  const sel = {};
  for (const k of keys) if (full.sel[k]) sel[k] = full.sel[k];
  return { sel };
}
function textFor(gc, bare) {
  if (bare) return '';
  if (gc === '完成品' || gc === 'サンプル') return assemble();
  const keys = galRowKeys(gc) || [];
  return keys.map(resolvedText).filter(Boolean).join('\n');
}
function markCatChips(bad) {
  const set = new Set(bad || []);
  document.querySelectorAll('#attGc .chip').forEach(b => b.classList.toggle('bad', set.has(b.dataset.gc)));
}
function galImgInUse(path, exceptId) {
  if (!path) return false;
  return galLive().some(x => x.id !== exceptId && (x.img === path || x.thumb === path));
}
window.setAttGc = n => {
  if (gEdit) {
    att.gc = n;
    document.querySelectorAll('#attGc .chip').forEach(b => { b.classList.toggle('on', b.dataset.gc === n); b.classList.remove('bad'); });
    return;
  }
  const cur = attCats();
  const i = cur.indexOf(n);
  if (i >= 0) {
    if (cur.length === 1) return;
    cur.splice(i, 1);
  } else cur.push(n);
  att.gcs = GAL_CATS.map(c => c[0]).filter(x => cur.includes(x));
  att.gc = att.gcs[0];
  LS.set('pr_galcats_save', att.gcs);
  LS.set('pr_galcat_save', att.gc);
  document.querySelectorAll('#attGc .chip').forEach(b => { b.classList.toggle('on', att.gcs.includes(b.dataset.gc)); b.classList.remove('bad'); });
  syncSaveBtn();
};

window.clearRow = key => {
  st.sel[key] = null;
    st.outputEdit = null;
  if (st.open === key) st.open = '';
  st.list = ''; hideSug();
  render();
};
window.clearAll = async () => {
  if (!(await ask('全部解除する？'))) return;
  for (const s of SLOTS) if (s.key !== 'lock') st.sel[s.key] = null;
  st.outputEdit = null; st.open = ''; st.list = ''; hideSug();
  if (gEdit) { gEdit = null; resetAttach(); }
  render();
};
window.copyZoom = () => { const z = zoomText(); if (z) copyText(z); };
window.tapLab = key => {
  togList(key);
};
window.onFocus = key => {
  if (skipFocus) return;
  if (gEdit && resolvedText(key) && st.open !== key) { st.open = key; render({ keepFocus: 'in_' + key }); return; }
  if (resolvedText(key)) st.open = key;
};
window.onBodyEdit = (key, val) => {
  const v = st.sel[key];
  if (!v) return;
  st.sel[key] = Object.assign({}, v, { text: val, edited: true });
  st.outputEdit = null;
  persistMake();
};
window.onType = (key, raw) => {
  const el = $('in_' + key);
  const caret = el ? el.selectionStart : raw.length;
  applyInput(key, raw, false);
  const exact = String(raw || '').trim() && st.sel[key] && !st.sel[key].custom && st.sel[key].label === String(raw || '').trim();
  if (exact) {
    st.open = key;
    st.list = '';
    hideSug();
    bumpUse(st.sel[key].id);
    render({ keepFocus: 'in_' + key, caret });
    return;
  }
  st.list = key;
  st.listQ = raw;
  renderDock();
  const hit = $('in_' + key);
  if (hit) hit.classList.toggle('hit', !!(st.sel[key] && !st.sel[key].custom && st.sel[key].text));
  showSug(key, raw);
};
window.onCommit = (key, raw) => {
  const before = st.sel[key] && st.sel[key].id;
  applyInput(key, raw, true);
  if (st.sel[key] && !st.sel[key].custom && st.sel[key].id !== before) bumpUse(st.sel[key].id);
  st.list = '';
  hideSug();
  render({ keepFocus: 'in_' + key });
};
window.togList = key => {
  document.querySelectorAll('.chev.on').forEach(b => b.classList.remove('on'));
  document.querySelectorAll('.lab.on').forEach(b => b.classList.remove('on'));
  if (st.list === key) { st.list = ''; hideSug(); return; }
  const ae = document.activeElement;
  if (ae && ae.blur && ae.tagName === 'INPUT') ae.blur();
  st.list = key;
  st.listQ = '';
  st.og = new Set();
  const slotEl = document.querySelector(`.slot[data-key="${key}"]`);
  if (slotEl) {
    const btn = slotEl.querySelector('.chev');
    const lab = slotEl.querySelector('.lab');
    if (btn) btn.classList.add('on');
    if (lab) lab.classList.add('on');
  }
  showSug(key, '', true);
};
function pickItem(key, id) {
  const slot = SLOTS.find(s => s.key === key);
  const it = flatOptions(slot).find(x => x.id === id);
  if (!it) return;
  st.sel[key] = recOf(it);
  st.outputEdit = null;
  st.open = key;
  st.list = '';
  if (key === 'lock') rememberQuality(st.sel[key]);
  bumpUse(id);
  hideSug();
  render({ keepFocus: 'in_' + key });
}
function hideSug() {
  const box = $('sug');
  if (box) { box.hidden = true; box.innerHTML = ''; }
}
function showSug(key, q, forceAll) {
  const slot = SLOTS.find(s => s.key === key);
  const box = $('sug');
  const inp = $('in_' + key);
  if (!box || !inp) return;
  const s = String(q || '').trim();
  const groups = optionsFor(slot, slot.kind === 'pose' ? peopleSel : '');
  const saved = slot.kind === 'pose' ? savedPoseIds() : null;
  const filtering = !!(s && !forceAll);
  /* r307: 標準以外（最近追加・使用回数が多い・名前順・最近使った）は全グループを1つにまとめて全体で並べ替え、見出し無しのフラット表示にする。標準は従来どおりグループ表示。 */
  let flatItems = null;
  if (listSort !== 'def') {
    const all = [];
    for (const g of groups) {
      const items = filtering ? g.items.filter(it => (it.label || '').includes(s) || (it.text || '').includes(s)) : g.items;
      for (const it of items) all.push(it);
    }
    flatItems = sortList(all, listSort).slice(0, filtering ? 40 : 200);
    if (!flatItems.length) { box.hidden = true; box.innerHTML = ''; return; }
  }
  const filtered = [];
  for (const g of groups) {
    if (flatItems) break;
    let items = filtering ? g.items.filter(it => (it.label || '').includes(s) || (it.text || '').includes(s)) : g.items;
    if (items.length) filtered.push({ group: g.group, items: items.slice(0, filtering ? 40 : 200) });
  }
  if (!flatItems && !filtered.length) { box.hidden = true; box.innerHTML = ''; return; }
  const keepScroll = box.dataset.key === key && !box.hidden ? box.scrollTop : 0;
  box.dataset.key = key;
  const single = filtered.length === 1;
  const curId = st.sel[key] && st.sel[key].id;
  const sorts = `<div class="sorts">${SORTS.map(([k, n]) => `<button class="sc${listSort === k ? ' on' : ''}" data-sort="${k}">${n}</button>`).join('')}</div>`;
  const opt = it => { const n = galCountFor(slot.kind === 'pose' ? 'pose' : 'part', it.id); return `<button class="opt${curId === it.id ? ' cur' : ''}" data-id="${esc(it.id)}">${saved && !saved.has(it.id) ? '<span class="mi">未</span>' : ''}${esc(it.label)}${n ? `<span class="cnt">${n}</span>` : ''}</button>`; };
  box.innerHTML = sorts + (flatItems ? flatItems.map(opt).join('') : filtered.map(g => {
    if (single) return g.items.map(opt).join('');
    const open = filtering || st.og.has(g.group);
    const has = curId && g.items.some(it => it.id === curId);
    return `<button class="gh${open ? ' op' : ''}" data-g="${esc(g.group)}"><span class="ar">${ICON.ar}</span><span class="gn2">${esc(g.group)}</span>${has ? `<span class="cnt">●</span>` : `<span class="cnt">${g.items.length}</span>`}</button>`
      + (open ? `<div class="gi">${g.items.map(opt).join('')}</div>` : '');
  }).join(''));
  const r = inp.getBoundingClientRect();
  const width = Math.min(Math.max(r.width + 96, 260), window.innerWidth - 16);
  let top = r.bottom + 4;
  box.style.left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8)) + 'px';
  box.style.width = width + 'px';
  box.hidden = false;
  box.style.top = '0px';
  const h = Math.min(box.scrollHeight, window.innerHeight * 0.46);
  if (top + h > window.innerHeight - 8) {
    const above = r.top - 4 - h;
    top = above > 8 ? above : Math.max(8, window.innerHeight - h - 8);
  }
  box.style.top = top + 'px';
  box.style.maxHeight = '46dvh';
  if (keepScroll) box.scrollTop = keepScroll;
}
function optBody(key, id) {
  const slot = SLOTS.find(s => s.key === key);
  return flatOptions(slot).find(x => x.id === id);
}

/* ---------- attach / gallery save ---------- */

function rowAutoName(key) {
  const v = st.sel[key];
  if (!v) return '';
  if (!v.custom) {
    const title = String(v.label || '').trim();
    if (title) return title;
    return '';
  }
  const t = String(v.text || v.label || '').trim().split(/\n/)[0].trim();
  return t.slice(0, 15);
}
function autoGalName(gc) {
  const cat = gc || att.gc || 'ポーズ';
  const keys = (cat === '完成品' || cat === 'サンプル') ? ['pose'] : ((GAL_CATS.find(c => c[0] === cat) || [])[1] || []);
  return keys.map(rowAutoName).filter(Boolean).join('・');
}
function galSaveName(gcs) {
  const typed = (att.name || '').trim();
  if (typed) return typed;
  const cats = gcs || (gEdit ? [att.gc || 'ポーズ'] : attCats());
  const names = [], seen = new Set();
  for (const c of cats) {
    const n = autoGalName(c);
    if (n && !seen.has(n)) { seen.add(n); names.push(n); }
  }
  return names.join('・');
}

function loadImg(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => res({ im, u });
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('画像を読めなかった')); };
    im.src = u;
  });
}
function toJpeg(im, maxSide, q) {
  const w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height;
  const k = Math.min(1, maxSide / Math.max(w0, h0));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(im, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(b => res(b), 'image/jpeg', q));
}
/* 保存は複数枚OK（attList）。att.blob/thumb/url は1枚目と同じ。編集は1枚だけ */
let attList = [];
function syncAtt() {
  const a = attList[0];
  att.blob = a ? a.blob : null; att.thumb = a ? a.thumb : null; att.url = a ? a.url : '';
}
function dropAttList() { for (const a of attList) URL.revokeObjectURL(a.url); attList = []; }
window.onAttach = async (el, add) => {
  let files = [...(el.files || [])];
  if (!files.length) return;
  if (gEdit) files = files.slice(0, 1);
  const got = [], bad = [];
  for (const f of files) {
    try {
      const { im, u } = await loadImg(f);
      const big = await toJpeg(im, 1200, 0.85);
      const th = await toJpeg(im, 480, 0.8);
      URL.revokeObjectURL(u);
      got.push({ blob: big, thumb: th, url: URL.createObjectURL(th) });
    } catch (e) { bad.push(f.name || '画像'); }
  }
  if (got.length) {
    if (gEdit || !add) dropAttList();
    attList = attList.concat(got);
    syncAtt();
    render();
  }
  if (bad.length) status(`読めなかった画像：${bad.join('、')}`, false);
};
window.dropAttach = i => {
  const a = attList[i];
  if (!a) return;
  URL.revokeObjectURL(a.url);
  attList.splice(i, 1);
  syncAtt();
  render();
};
window.clearAttach = () => {
  dropAttList(); syncAtt();
  if (gEdit) showGalEditImg(gEdit.id);
  render();
};
function resetAttach() {
  dropAttList(); syncAtt(); att.name = '';
  const multi = LS.get('pr_galcats_save', null);
  att.gcs = normalizeCats(Array.isArray(multi) ? multi : null);
  if (!att.gcs.length) {
    const one = gcName(LS.get('pr_galcat_save', 'ポーズ'));
    att.gcs = [GAL_CATS.some(c => c[0] === one) ? one : 'ポーズ'];
  }
  att.gc = att.gcs[0];
}
function showGalEditImg(id) {
  const g = galById(id);
  if (!g) return;
  att.url = imgCache.get(g.img) || imgCache.get(g.thumb) || '';
  if (!att.url) fetchImg(g.thumb || g.img).then(u => {
    if (u && gEdit && gEdit.id === id && !att.blob) { att.url = u; if (tab === 'make') render(); }
  });
}
window.quitGalEdit = () => {
  gEdit = null;
  resetAttach();
  render();
};
/* サンプルは画像だけでOK：品質向上しか入ってないときはプロンプト無しで保存 */
function onlyLock() {
  if (st.outputEdit != null && String(st.outputEdit).trim() && st.outputEdit !== resolvedText('lock')) return false;
  return !SLOTS.some(sl => sl.key !== 'lock' && resolvedText(sl.key));
}
window.overwriteGallery = async () => {
  if (!gEdit) return;
  const g = galById(gEdit.id);
  if (!g) { gEdit = null; render(); return; }
  if (!tok()) { status('トークンを入れてね', false); return; }
  const text = assemble();
  /* 画像だけのサンプルを編集するときは、作成の行をくっつけない */
  const wasBare = !String(g.text || '').trim() && !g.snap;
  const bare = !text.trim() || (att.gc === 'サンプル' && (wasBare || onlyLock()));
  if (bare && att.gc !== 'サンプル') { status('プロンプトが空だよ', false); return; }
  if (!(await ask('上書きしますか？', '上書き', 'やめる'))) return;
  const btn = $('btnGalSave');
  if (btn) { btn.disabled = true; btn.textContent = '保存中…'; }
  const old = { img: g.img, thumb: g.thumb };
  try {
    if (att.blob) {
      const v = Date.now().toString(36);
      const img = GAL_DIR + g.id + '_' + v + '.jpg', thumb = GAL_DIR + g.id + '_' + v + '_t.jpg';
      await putFile(img, new Uint8Array(await att.blob.arrayBuffer()), 'gallery edit');
      await putFile(thumb, new Uint8Array(await att.thumb.arrayBuffer()), 'gallery edit');
      imgCache.set(thumb, URL.createObjectURL(att.thumb));
      imgCache.set(img, URL.createObjectURL(att.blob));
      g.img = img; g.thumb = thumb;
    }
    g.text = bare ? '' : text;
    g.snap = bare ? null : snapshot();
    g.outEdit = st.outputEdit != null;
    g.name = galSaveName() || (bare ? 'サンプル' : '');
    g.gc = att.gc || gcOf(g);
    g.ed = now();
    const ok = await saveUser(false);
    if (ok && g.img !== old.img) { if (!galImgInUse(old.img, g.id)) delFile(old.img).catch(() => {}); if (old.thumb && old.thumb !== g.thumb && !galImgInUse(old.thumb, g.id)) delFile(old.thumb).catch(() => {}); }
    gEdit = null;
    resetAttach();
    render();
    if (ok) status('上書きしたよ', true);
  } catch (e) {
    status(String(e.message || e), false);
    if (btn) { btn.disabled = false; btn.innerHTML = ICON.save + '上書き保存'; }
  }
};
window.saveGallery = async () => {
  if (!att.blob) return;
  if (!tok()) { status('トークンを入れてね', false); return; }
  const cats = attCats();
  const empty = cats.filter(c => !catHasContent(c));
  if (!cats.length || empty.length) { markCatChips(empty.length ? empty : GAL_CATS.map(c => c[0])); return; }
  markCatChips([]);
  const btn = $('btnGalSave');
  const list = attList.slice();
  const total = list.length * cats.length;
  const name = galSaveName(cats);
  const at = now();
  U.gallery = U.gallery || [];
  let done = 0, doneImgs = 0, err = null;
  for (const a of list) {
    const fileId = 'g_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const imgPath = GAL_DIR + fileId + '.jpg', thumbPath = GAL_DIR + fileId + '_t.jpg';
    try {
      if (btn) { btn.disabled = true; btn.textContent = total > 1 ? `保存中… ${done + 1}/${total}` : '保存中…'; }
      const big = new Uint8Array(await a.blob.arrayBuffer());
      const th = new Uint8Array(await a.thumb.arrayBuffer());
      await putFile(imgPath, big, 'gallery add');
      await putFile(thumbPath, th, 'gallery add');
      imgCache.set(thumbPath, URL.createObjectURL(a.thumb));
      imgCache.set(imgPath, URL.createObjectURL(a.blob));
      for (const gc of cats) {
        if (btn && total > 1) btn.textContent = `保存中… ${done + 1}/${total}`;
        const id = 'g_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const bare = isBareCat(gc);
        const snap = bare ? null : snapshotFor(gc);
        U.gallery.splice(done, 0, { id, at, name: name || (bare ? 'サンプル' : ''), gc, text: textFor(gc, bare), snap: snap && JSON.parse(JSON.stringify(snap)), outEdit: st.outputEdit != null, img: imgPath, thumb: thumbPath, n: 0, last: '' });
        done++;
      }
      doneImgs++;
    } catch (e) { err = String(e.message || e); break; }
  }
  const ok = done ? await saveUser(false) : true;
  if (!err) {
    resetAttach();
    render();
    if (ok) status(total > 1 ? `${total}件をギャラリーに保存したよ` : 'ギャラリーに保存したよ', true);
    return;
  }
  /* 失敗：保存できた画像は外して、残りはそのまま（もう一回押せば続きから） */
  { for (const a of list.slice(0, doneImgs)) { const i = attList.indexOf(a); if (i >= 0) { URL.revokeObjectURL(a.url); attList.splice(i, 1); } } syncAtt(); }
  render();
  if (err) status(total > 1 ? `${doneImgs + 1}枚目で失敗：${err}（${done}件は保存済み、残り${list.length - doneImgs}枚はもう一回押すと続きから）` : err, false);
};

/* ---------- 確認 ---------- */
function lookItems(cat) {
  if (cat.pose) return allPoses().map(p => ({ kind: 'pose', id: p.id, label: p.title, text: p.body, zoom: p.zoom, sub: p.cat || '', at: p.at, _ix: p._ix }));
  return allParts().filter(p => cat.cats.includes(p.cat) && p.label && p.label !== '✖️').map(p => ({ kind: 'part', id: p.id, label: p.label, text: p.text, sub: p.sub || p.cat, at: p.at, _ix: p._ix }));
}
/* r306: 確認タブの「反映」— この1件だけ作成タブの該当スロットに入れる（他のスロットは触らない） */
window.applyLookItem = (kind, id) => {
  let slot = null, v = null;
  if (kind === 'pose') {
    const p = poseById(id);
    if (!p) return;
    slot = SLOTS.find(s => s.key === 'pose');
    v = { id: p.id, label: p.title, text: p.body, zoom: p.zoom, people: p.people };
  } else {
    const p = partById(id);
    if (!p) return;
    const rec = { id: p.id, label: p.label, text: p.text, typ: p.typ, cat: p.cat, sub: p.sub };
    const cands = SLOTS.filter(s => slotHolds(s, 'part', rec));
    if (!cands.length) return;
    slot = cands.length === 1 ? cands[0] : (cands.find(s => !st.sel[s.key]) || cands[0]);
    v = rec;
  }
  st.sel[slot.key] = restoreRow(slot, v);
  if (slot.key === 'lock') rememberQuality(st.sel.lock);
  ensureLock();
  st.outputEdit = null; st.list = ''; hideSug();
  bumpUse(id);
  persistMake();
  tab = 'make'; LS.set('pr_tab', tab);
  render(); window.scrollTo(0, 0);
  status('反映したよ', true);
};
function renderLook() {
  if (!D) return tokenCard();
  const cat = LOOK_CATS.find(c => c.key === look.cat);
  const chips = `<div class="chips">${LOOK_CATS.map(c => `<button class="chip${look.cat === c.key ? ' on' : ''}" onclick="setLookCat('${c.key}')">${esc(c.name)}</button>`).join('')}</div>`;
  const q = look.q.trim();
  let items = [];
  if (cat) items = lookItems(cat);
  else if (q) for (const c of LOOK_CATS) items.push(...lookItems(c));
  if (q) items = items.filter(it => (it.label || '').includes(q) || (it.text || '').includes(q));
  items = sortList(items, look.sort);
  if (look.sort === 'def') items = groupByFirst(items, it => it.sub || '');
  let list = '';
  if (cat || q) {
    if (!items.length) list = `<div class="card empty">ない</div>`;
    else {
      let last = null, html = '';
      for (const it of items) {
        if (look.sort === 'def' && it.sub !== last) { html += `<div class="g">${esc(it.sub || '')}</div>`; last = it.sub; }
        const n = galCountFor(it.kind, it.id);
        html += `<div class="swipe-wrap" data-kind="${it.kind}" data-id="${esc(it.id)}">
          <div class="swipe-under"><button class="mini dan" onclick="delItem('${it.kind}','${esc(it.id)}')">削除</button></div>
          <div class="li lp swipe-row" data-kind="${it.kind}" data-id="${esc(it.id)}">
            <span class="lt">${esc(it.label)}</span>${n ? `<span class="cnt">${n}</span>` : ''}
            <button class="mini" onclick="editItem('${it.kind}','${esc(it.id)}')">編集</button>
            <button class="mini" onclick="applyLookItem('${it.kind}','${esc(it.id)}')">反映</button>
          </div>
        </div>`;
      }
      list = `<div class="card list">${html}</div>`;
    }
  }
  return `<div class="card">
    ${chips}
    <div class="srch"><input type="search" id="lookq" value="${esc(look.q)}" placeholder="タイトル" autocomplete="off" oninput="onLook(this.value)">
    ${(look.cat || look.q) ? `<button class="mini" onclick="clearLook()">解除</button>` : ''}</div>
    ${sortBar(look.sort, 'setLookSort', SORTS)}
  </div>
  <div id="lookList">${list}</div>`;
}
function sortBar(cur, fn, opts) {
  return `<div class="sorts">${opts.map(([k, n]) => `<button class="sc${cur === k ? ' on' : ''}" onclick="${fn}('${k}')">${n}</button>`).join('')}</div>`;
}
window.setLookCat = k => { look.cat = look.cat === k ? '' : k; LS.set('pr_lookcat', look.cat); render(); };
window.setLookSort = k => { look.sort = k; LS.set('pr_sort_look', k); render(); };
window.clearLook = () => { look.cat = ''; look.q = ''; LS.set('pr_lookcat', ''); render(); };
window.onLook = v => {
  look.q = v;
  const el0 = $('lookq'); const caret = el0 ? el0.selectionStart : v.length;
  render();
  const el = $('lookq'); if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch (e) {} }
};
/* ---------- 分類コンボ（手入力＋▼。datalistは使わない） ---------- */
function lookCatName(c) { return c.name; }
function lookCatOf(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  const alias = { 'ポーズ': 'pose', 'ポーズ、カメラ': 'pose', 'ポーズ・カメラ': 'pose', 'ポーズとカメラ': 'pose', '背景セット': 'bg', '照明': 'light', '道具': 'prop' };
  if (alias[s]) return LOOK_CATS.find(c => c.key === alias[s]) || null;
  const byName = LOOK_CATS.find(c => c.name === s || lookCatName(c) === s);
  if (byName) return byName;
  const n = normCat(s);
  return LOOK_CATS.find(c => !c.pose && c.cats && c.cats.includes(n)) || null;
}
function lookCatOfPart(p) { return p ? LOOK_CATS.find(c => !c.pose && c.cats && c.cats.includes(p.cat)) || null : null; }
function partCatFor(c, sub) {
  if (!c || c.pose) return null;
  const hit = sub && allParts().find(x => c.cats.includes(x.cat) && x.sub === sub);
  return hit ? hit.cat : c.cats[0];
}
function subsForLook(c) {
  if (!c) return [];
  if (c.pose) return [...new Set(allPoses().map(p => p.cat).filter(Boolean))];
  if (c.key === 'cloth') return clothSubs();
  return [...new Set(allParts().filter(p => c.cats.includes(p.cat)).map(p => p.sub).filter(Boolean))];
}
function comboHTML(id, placeholder, value) {
  return `<div class="combo"><div class="fld"><input id="${id}" type="text" placeholder="${esc(placeholder)}" value="${esc(value || '')}" autocomplete="off" spellcheck="false" onfocus="onPickFocus('${id}')" oninput="onPickType('${id}')" onchange="onPickChange('${id}')"></div><button type="button" class="chev" onmousedown="event.preventDefault()" onclick="togPick('${id}')">▼</button></div>`;
}

let pickFor = '';
const pickLists = {};
function hidePick() {
  const box = $('pick');
  if (box) { box.hidden = true; box.innerHTML = ''; }
  pickFor = '';
  document.querySelectorAll('.combo .chev.on').forEach(b => b.classList.remove('on'));
}
function placePick(anchor) {
  const box = $('pick');
  const r = anchor.getBoundingClientRect();
  const width = Math.min(Math.max(r.width + 50, 220), window.innerWidth - 16);
  let top = r.bottom + 4;
  box.style.left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8)) + 'px';
  box.style.width = width + 'px';
  box.hidden = false;
  box.style.top = '0px';
  const h = Math.min(box.scrollHeight, window.innerHeight * 0.46);
  if (top + h > window.innerHeight - 8) {
    const above = r.top - 4 - h;
    top = above > 8 ? above : Math.max(8, window.innerHeight - h - 8);
  }
  box.style.top = top + 'px';
  box.style.maxHeight = '46dvh';
}
function showPickList(id, all) {
  const box = $('pick');
  const inp = $(id);
  if (!box || !inp) return;
  const list = (pickLists[id] && pickLists[id]()) || [];
  const q = String(inp.value || '').trim();
  const items = (!all && q) ? list.filter(x => x.includes(q)) : list;
  if (!items.length) { hidePick(); return; }
  pickFor = id;
  hideSug();
  box.innerHTML = items.map(x => `<button type="button" class="opt${x === inp.value ? ' cur' : ''}" data-v="${esc(x)}">${esc(x)}</button>`).join('');
  const combo = inp.closest('.combo');
  document.querySelectorAll('.combo .chev.on').forEach(b => b.classList.remove('on'));
  const btn = combo && combo.querySelector('.chev');
  if (btn) btn.classList.add('on');
  placePick(combo || inp);
}
window.togPick = id => {
  if (pickFor === id && $('pick') && !$('pick').hidden) { hidePick(); return; }
  showPickList(id, true);
};
window.onPickFocus = id => { showPickList(id, false); };
window.onPickType = id => {
  if (id === 'na_cat' || id === 'edCat' || id.startsWith('ni_cat')) markCatInput(id);
  if (id.startsWith('ni_sub_')) niSetSub(id);
  showPickList(id, false);
};
window.onPickChange = id => {
  if (id === 'na_cat' || id === 'edCat' || id.startsWith('ni_cat')) applyCatInput(id);
  if (id === 'na_sub') {
    const c = addCatOf();
    LS.set('pr_addsub_' + c.key, (($(id) && $(id).value) || '').trim());
  }
  if (id.startsWith('ni_sub_')) niSetSub(id);
};
function markCatInput(id) {
  const el = $(id);
  if (!el) return null;
  const c = lookCatOf(el.value);
  el.classList.toggle('bad', !c);
  return c;
}
function applyCatInput(id) {
  const el = $(id);
  if (!el) return null;
  const c = lookCatOf(el.value);
  if (!c) { el.classList.add('bad'); return null; }
  el.value = lookCatName(c);
  el.classList.remove('bad');
  if (id === 'na_cat') switchAddCat(c);
  if (id.startsWith('ni_cat')) switchNiRow(id, c);
  if (id === 'edCat') syncEditKind();
  return c;
}
function switchAddCat(c) {
  if (!c || c.key === addCatOf().key) return;
  const keep = {
    lab: ($('na_lab') && $('na_lab').value) || '',
    tx: ($('na_tx') && $('na_tx').value) || '',
    zm: ($('na_zm') && $('na_zm').value) || '',
    ppl: ($('na_ppl') && $('na_ppl').value) || ''
  };
  LS.set('pr_addcat', c.key);
  if (keep.ppl) LS.set('pr_addppl', keep.ppl);
  render();
  if ($('na_lab')) $('na_lab').value = keep.lab;
  if ($('na_tx')) $('na_tx').value = keep.tx;
  if ($('na_zm')) $('na_zm').value = keep.zm;
  if (keep.ppl && $('na_ppl')) $('na_ppl').value = keep.ppl;
}
function syncEditKind() {
  const c = markCatInput('edCat');
  const pose = !!(c && c.pose);
  if ($('edPplRow')) $('edPplRow').hidden = !pose;
  if ($('edZm')) $('edZm').hidden = !pose;
  pickLists.edSub = () => subsForLook(c);
  const box = $('pick');
  if (pickFor === 'edSub' && box && !box.hidden) showPickList('edSub', true);
}
function bindPick() {
  const box = $('pick');
  if (!box || box._bound) return;
  box._bound = true;
  box.addEventListener('click', ev => {
    const opt = ev.target.closest && ev.target.closest('.opt');
    if (!opt || !pickFor) return;
    const id = pickFor;
    const inp = $(id);
    if (inp) {
      inp.value = opt.dataset.v || '';
      inp.classList.remove('bad');
      if (id === 'na_cat' || id === 'edCat' || id.startsWith('ni_cat')) applyCatInput(id);
      if (id.startsWith('ni_sub_')) niSetSub(id);
      if (id === 'na_sub') {
        const c = addCatOf();
        LS.set('pr_addsub_' + c.key, inp.value.trim());
      }
    }
    hidePick();
  });
}
function isPartExtra(id) { return (U.partsExtra || []).some(x => x.id === id); }
function isPoseExtra(id) { return (U.posesExtra || []).some(x => x.id === id); }
function dropPart(id) {
  U.partsExtra = (U.partsExtra || []).filter(x => x.id !== id);
  U.partsDelete = [...new Set([...(U.partsDelete || []), id])];
  if (U.partsEdit) delete U.partsEdit[id];
}
function dropPose(id) {
  U.posesExtra = (U.posesExtra || []).filter(x => x.id !== id);
  U.poseDelete = [...new Set([...(U.poseDelete || []), id])];
  if (U.poseEdit) delete U.poseEdit[id];
}
function posePatchOf(p, patch) {
  const it = { id: p.id, title: p.title, body: p.body, zoom: p.zoom || '', people: p.people, cat: p.cat, catGroup: p.catGroup, line: p.line, orient: p.orient, rec: p.rec, at: p.at || now() };
  Object.assign(it, patch);
  for (const k of Object.keys(it)) if (it[k] == null) delete it[k];
  return it;
}
function partPatchOf(p, patch) {
  const it = { id: p.id, cat: p.cat, sub: p.sub, label: p.label, text: p.text, tags: p.tags || [], typ: p.typ, ud: p.ud, at: p.at || now() };
  Object.assign(it, patch);
  for (const k of Object.keys(it)) if (it[k] == null) delete it[k];
  return it;
}
function saveAsPose(id, fromKind, sub, label, text, zoom, people) {
  const src = fromKind === 'pose' ? poseById(id) : partById(id);
  const patch = { title: label, body: text, zoom: zoom || '', people: people || (src && src.people) || '1人' };
  const sub2 = sub || (fromKind === 'pose' && src && src.cat) || '';
  if (sub2) {
    patch.cat = poseCat(sub2);
    const g = allPoses().find(x => x.cat === patch.cat && x.catGroup);
    if (g) patch.catGroup = g.catGroup;
  } else if (fromKind !== 'pose') patch.cat = '';
  if (fromKind !== 'pose') {
    dropPart(id);
    U.posesExtra = U.posesExtra || [];
    U.posesExtra.push(posePatchOf(src || { id, at: now() }, patch));
    return;
  }
  if (isPoseExtra(id)) Object.assign(U.posesExtra.find(x => x.id === id), patch);
  else if (src && ((src.cat || '') !== (patch.cat || ''))) {
    dropPose(id);
    U.posesExtra = U.posesExtra || [];
    U.posesExtra.push(posePatchOf(src, patch));
  } else {
    U.poseEdit = U.poseEdit || {};
    U.poseEdit[id] = Object.assign({}, U.poseEdit[id] || {}, patch);
  }
}
function saveAsPart(id, fromKind, look, sub, label, text) {
  const src = fromKind === 'part' ? partById(id) : poseById(id);
  const cat = partCatFor(look, sub);
  const sub2 = sub || (fromKind === 'part' && src && look.cats.includes(src.cat) && src.sub) || cat;
  const patch = { cat, sub: sub2, label, text };
  if (fromKind !== 'part') {
    dropPose(id);
    U.partsExtra = U.partsExtra || [];
    U.partsExtra.push(partPatchOf(src || { id, tags: [], at: now() }, patch));
    return;
  }
  if (isPartExtra(id)) Object.assign(U.partsExtra.find(x => x.id === id), patch);
  else if (src && (src.cat !== cat || (src.sub || src.cat) !== sub2)) {
    dropPart(id);
    U.partsExtra = U.partsExtra || [];
    U.partsExtra.push(partPatchOf(src, patch));
  } else {
    U.partsEdit = U.partsEdit || {};
    U.partsEdit[id] = Object.assign({}, U.partsEdit[id] || {}, { label, text });
  }
}
function slotHolds(slot, kind, rec) {
  if (kind === 'pose') return slot.kind === 'pose';
  if (slot.kind === 'pose') return false;
  if (slot.kind === 'clothes') return rec.cat === '服装';
  if (slot.kind === 'acc') return rec.cat === 'アクセサリー';
  return (slot.groups || []).some(g => g[0] === rec.cat);
}

function itemOf(kind, id) {
  if (kind === 'pose') {
    const p = poseById(id);
    return p && { kind: 'pose', label: p.title, text: p.body, zoom: p.zoom, people: p.people, sub: p.cat || '', catName: lookCatName(LOOK_CATS[0]) };
  }
  const p = partById(id);
  if (!p) return null;
  const c = lookCatOfPart(p);
  return { kind: 'part', label: p.label, text: p.text, sub: p.sub || p.cat || '', catName: c ? lookCatName(c) : catDisp(p.cat) };
}

function galLive() { const del = new Set(U.galleryDel || []); return (U.gallery || []).filter(g => !del.has(g.id)); }
function galImgFor(kind, id) {
  let best = null, bs = '';
  for (const g of galLive()) {
    const sel = (g.snap && g.snap.sel) || {};
    const hit = kind === 'pose' ? !!(sel.pose && sel.pose.id === id) : Object.entries(sel).some(([k, v]) => k !== 'pose' && v && legacyId(k, v) === id);
    if (!hit) continue;
    const s = [g.ed || '', g.at || ''].sort().pop();
    if (!best || s > bs) { best = g; bs = s; }
  }
  return best;
}
window.editItem = (kind, id) => {
  const it = itemOf(kind, id);
  if (!it) return;
  const gi = galImgFor(kind, id);
  const ppl = it.people || '1人';
  modal(`<div class="mt">編集</div>
    ${gi ? `<div class="edImg"><img id="edImg" alt=""></div>` : ''}
    ${comboHTML('edCat', '分類', it.catName)}
    ${comboHTML('edSub', '小分類', it.sub)}
    <div class="ppl addRow" id="edPplRow"${kind === 'pose' ? '' : ' hidden'}><span class="pl">人数</span><select id="edPpl">${ADD_PPL.map(x => `<option${x === ppl ? ' selected' : ''}>${x}</option>`).join('')}</select></div>
    <input type="text" id="edLab" value="${esc(it.label)}" placeholder="タイトル">
    <textarea id="edTx" placeholder="本文">${esc(it.text || '')}</textarea>
    <textarea id="edZm" class="short" placeholder="ズーム"${kind === 'pose' ? '' : ' hidden'}>${esc(it.zoom || '')}</textarea>
    <div class="row two"><button class="sub" onclick="closeModal()">キャンセル</button><button class="b" id="edSave">保存</button></div>`);
  pickLists.edCat = () => LOOK_CATS.map(lookCatName);
  pickLists.edSub = () => subsForLook(lookCatOf(it.catName));
  if (gi) {
    const im = $('edImg'), th = imgCache.get(gi.thumb) || imgCache.get(gi.img);
    if (th) { im.src = th; im.parentNode.classList.add('ld'); }
    else fetchImg(gi.thumb || gi.img).then(u => { if (u && im.isConnected) { im.src = u; im.parentNode.classList.add('ld'); } });
  }
  $('edSave').onclick = () => {
    const label = $('edLab').value.trim();
    const text = $('edTx').value;
    const sub = (($('edSub') && $('edSub').value) || '').trim();
    const dest = applyCatInput('edCat');
    if (!label) { $('edLab').focus(); return; }
    if (!dest) { if ($('edCat')) $('edCat').focus(); return; }
    const toPose = !!dest.pose;
    const zoom = ($('edZm') && $('edZm').value) || '';
    const people = ($('edPpl') && $('edPpl').value) || '1人';
    if (toPose) saveAsPose(id, kind, sub, label, text, zoom, people);
    else saveAsPart(id, kind, dest, sub, label, text);
    const rec = toPose ? poseById(id) : partById(id);
    for (const sl of SLOTS) {
      const v = st.sel[sl.key];
      if (!v || v.id !== id) continue;
      if (!rec || !slotHolds(sl, toPose ? 'pose' : 'part', rec)) st.sel[sl.key] = null;
      else if (toPose) Object.assign(v, { label, text, zoom, people: rec.people });
      else Object.assign(v, { label, text, typ: rec.typ, cat: rec.cat, sub: rec.sub });
    }
    closeModal();
    look.cat = dest.key;
    LS.set('pr_lookcat', look.cat);
    syncGalleryTexts();
    saveUser(false).then(ok => { if (ok) status('保存したよ', true); });
    render();
  };
};
window.delItem = async (kind, id) => {
  const it = itemOf(kind, id);
  if (!it) return;
  if (!(await ask(`「${it.label}」を削除する？`, '削除', 'やめる'))) return;
  if (kind === 'pose') {
    U.posesExtra = (U.posesExtra || []).filter(x => x.id !== id);
    U.poseDelete = [...new Set([...(U.poseDelete || []), id])];
  } else {
    U.partsExtra = (U.partsExtra || []).filter(x => x.id !== id);
    U.partsDelete = [...new Set([...(U.partsDelete || []), id])];
  }
  saveUser(false).then(ok => { if (ok) status('削除したよ', true); });
  render();
};

/* ---------- ギャラリー ---------- */
const GAL_SORTS = SORTS.filter(s => s[0] !== 'def' && s[0] !== 'use'); /* r321: ギャラリー側に「ギャラリーが多い順」は出さない */
if (!GAL_SORTS.some(s => s[0] === galSort)) galSort = 'add';
function galList() { return sortList(galLive().filter(g => gcOf(g) === galCat && (!galSub || galSubOf(g) === galSub)), galSort, g => g.name || ''); }
/* r318: 今の分類の小分類チップ（2種類以上ある時だけ。完成品・サンプルには出さない） */
function galSubRow() {
  if (galCat === '完成品' || galCat === 'サンプル') return '';
  const cnt = new Map();
  for (const g of galLive()) {
    if (gcOf(g) !== galCat) continue;
    const s = galSubOf(g);
    if (s) cnt.set(s, (cnt.get(s) || 0) + 1);
  }
  if (cnt.size < 2) return '';
  const subs = [...cnt.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja'));
  return `<div class="chips gsubs"><button class="chip${!galSub ? ' on' : ''}" onclick="setGalSub('')">全部</button>${subs.map(([s, c]) => `<button class="chip${galSub === s ? ' on' : ''}" onclick="setGalSub('${esc(s)}')">${esc(s)}<span class="gcn">${c}</span></button>`).join('')}</div>`;
}
let galMode = ''; /* r314: '' | 'del' | 'apply' */
let galSub = ''; /* r318: 小分類の絞り込み（'' は全部） */
window.setGalSub = s => { galSub = s || ''; render(); };
let galSel = []; /* r314: 選択した順に保持（同じ欄は後から足した順に全部入る） */
function renderGal() {
  if (!D) return tokenCard();
  const list = galList();
  const cnt = {};
  for (const g of galLive()) cnt[gcOf(g)] = (cnt[gcOf(g)] || 0) + 1;
  const bulkRow = galMode ? '' : `<div class="row galbulk"><button class="b red" onclick="enterGalMode('del')">一括削除</button><button class="b hot" onclick="enterGalMode('apply')">一括反映</button></div>`;
  const bulkBar = galMode ? `<div style="height:72px"></div><div class="bulkbar"><span class="bulkn">${galSel.length}件選択中</span><button class="b" onclick="bulkGalBack()">戻る</button>${galMode === 'del' ? `<button class="b red" onclick="bulkGalDelete()">一括削除</button>` : `<button class="b hot" onclick="bulkGalApply()">一括反映</button>`}</div>` : '';
  return `<div class="card"><div class="chips gcs">${GAL_CATS.map(([n]) => `<button class="chip${galCat === n ? ' on' : ''}" onclick="setGalCat('${n}')">${n}${cnt[n] ? `<span class="gcn">${cnt[n]}</span>` : ''}</button>`).join('')}</div>${sortBar(galSort, 'setGalSort', GAL_SORTS)}${galSubRow()}${bulkRow}</div>
  ${list.length ? `<div class="grid">${list.map(g => `<div class="gt${galSel.includes(g.id) ? ' sel' : ''}${galMode === 'apply' && !String(g.text || '').trim() && !g.snap ? ' dim' : ''}" data-id="${esc(g.id)}">
      <div class="ph"><img data-src="${esc(g.thumb || g.img)}" alt=""></div>
      <div class="gn">${esc(g.name || '')}</div>
    </div>`).join('')}</div>` : `<div class="card empty">${ICON.gal}<span>まだない</span></div>`}${bulkBar}`;
}
window.enterGalMode = m => { galMode = m; galSel = []; render(); window.scrollTo(0, 0); };
window.bulkGalBack = () => { galMode = ''; galSel = []; render(); };
function toggleGalSel(id) {
  const g = galById(id);
  if (!g) return;
  if (galMode === 'apply' && !String(g.text || '').trim() && !g.snap) { status('文章が無い物は反映できないよ', false); return; }
  const i = galSel.indexOf(id);
  if (i >= 0) galSel.splice(i, 1); else galSel.push(id);
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}
window.bulkGalDelete = async () => {
  const ids = galSel.slice();
  if (!ids.length) { status('選んでないよ', false); return; }
  if (!(await ask(ids.length + '件を削除する？', '削除する', 'やめる'))) return;
  const removed = [];
  U.gallery = (U.gallery || []).filter(x => { if (ids.includes(x.id)) { removed.push(x); return false; } return true; });
  U.galleryDel = [...new Set([...(U.galleryDel || []), ...ids])];
  if (gEdit && ids.includes(gEdit.id)) { gEdit = null; resetAttach(); }
  galMode = ''; galSel = [];
  render();
  const ok = await saveUser(false);
  if (ok) status('削除したよ', true);
  if (tok()) for (const g of removed) { if (!galImgInUse(g.img, g.id)) delFile(g.img).catch(() => {}); if (g.thumb && !galImgInUse(g.thumb, g.id)) delFile(g.thumb).catch(() => {}); }
};
/* r314: 一括反映のコア。選んだ順に反映し、同じ欄に複数入る時は文章をつなげて全部入れる（上書きしない） */
function bulkApplyCore(items) {
  const filled = new Set();
  let applied = 0;
  for (const g of items) {
    if (!g) continue;
    if (!String(g.text || '').trim() && !g.snap) continue;
    const keys = applyKeysFor(g);
    if (!keys) {
      restoreSnap(g.snap);
      if (g.outEdit && g.text && assemble() !== g.text) st.outputEdit = g.text;
      filled.clear();
      for (const k of JOIN_KEYS) if (st.sel[k]) filled.add(k);
    } else {
      const sel = (g.snap && g.snap.sel) || {};
      for (const k of keys) {
        const slot = SLOTS.find(x => x.key === k);
        const row = restoreRow(slot, sel[k]);
        if (!row) { if (!filled.has(k)) st.sel[k] = row; continue; }
        if (filled.has(k) && st.sel[k] && st.sel[k].text && row.text) {
          const prev = st.sel[k];
          st.sel[k] = Object.assign({}, prev, { label: (prev.label || '') + '＋' + (row.label || ''), text: prev.text + '\n' + row.text, edited: true });
        } else {
          st.sel[k] = row;
        }
        filled.add(k);
      }
      ensureLock();
      st.outputEdit = null;
    }
    g.n = (g.n || 0) + 1; g.last = now();
    applied++;
  }
  return applied;
}
window.bulkApplyCore = bulkApplyCore;
window.bulkGalApply = () => {
  const items = galSel.map(id => galById(id)).filter(Boolean);
  if (!items.length) { status('選んでないよ', false); return; }
  if (gEdit) { gEdit = null; resetAttach(); }
  const n = bulkApplyCore(items);
  galMode = ''; galSel = [];
  st.list = ''; hideSug();
  scheduleSave();
  tab = 'make'; LS.set('pr_tab', tab);
  render(); window.scrollTo(0, 0);
  status(n + '件を反映したよ', true);
};
window.setGalSort = k => { galSort = k; LS.set('pr_sort_gal', k); render(); };
window.setGalCat = n => { galCat = n; galSub = ''; LS.set('pr_galcat', n); render(); };
let imgQ = [], imgBusy = 0;
function fetchImg(path) {
  if (imgCache.has(path)) return Promise.resolve(imgCache.get(path));
  return new Promise(res => { imgQ.push({ path, res }); pumpImg(); });
}
function pumpImg() {
  while (imgBusy < 4 && imgQ.length) {
    const { path, res } = imgQ.shift();
    if (imgCache.has(path)) { res(imgCache.get(path)); continue; }
    imgBusy++;
    gh(path, { headers: { Accept: 'application/vnd.github.raw' } })
      .then(r => r.ok ? r.blob() : null)
      .then(b => { const u = b ? URL.createObjectURL(b) : ''; if (u) imgCache.set(path, u); res(u); })
      .catch(() => res(''))
      .finally(() => { imgBusy--; pumpImg(); });
  }
}
function hydrateImgs() {
  document.querySelectorAll('img[data-src]').forEach(im => {
    const p = im.dataset.src;
    if (imgCache.has(p)) { im.src = imgCache.get(p); im.closest('.ph') && im.closest('.ph').classList.add('ld'); return; }
    fetchImg(p).then(u => { if (u) { im.src = u; im.closest('.ph') && im.closest('.ph').classList.add('ld'); } });
  });
}
function galById(id) { return (U.gallery || []).find(g => g.id === id); }
/* r317: ギャラリー画像が「単体のプロンプト」の見本かどうかを判定し、そのプロンプトを返す。
   分類の担当スロット（galRowKeys）の中にプロンプトが1つだけある時だけ単体とみなす。
   完成品・組み合わせ（服装セット等）・snapが無い物は null（画像だけ削除の対象）。 */
function galPromptTarget(g) {
  if (!g) return null;
  const gc = gcOf(g);
  if (gc === '完成品') return null;
  let keys = galRowKeys(gc);
  if (!keys) keys = ['size', 'lock']; /* サンプル分類は画像サイズ・品質向上の単体 */
  const sel = (g.snap && g.snap.sel) || {};
  const refs = [];
  for (const k of keys) {
    const v = sel[k];
    if (!v) continue;
    const id = legacyId(k, v);
    if (!id) continue;
    const kind = k === 'pose' ? 'pose' : 'part';
    if (!refs.some(r => r.kind === kind && r.id === id)) refs.push({ kind, id });
  }
  if (refs.length !== 1) {
    /* r326: snapの置き場所が分類の担当スロットと違う単体画像（アクセサリー等）も対象にする。
       snapの中身が1つだけなら、それがその画像のプロンプト。完成品は上で除外済み。 */
    const all = Object.entries(sel).filter(([, v]) => v && (v.id || v.label));
    if (all.length !== 1) return null;
    const [k, v] = all[0];
    const id = legacyId(k, v);
    if (!id) return null;
    refs.length = 0;
    refs.push({ kind: k === 'pose' ? 'pose' : 'part', id });
  }
  const t = refs[0];
  const rec = t.kind === 'pose' ? poseById(t.id) : partById(t.id);
  if (!rec) return null;
  t.label = t.kind === 'pose' ? rec.title : rec.label;
  return t;
}
/* そのプロンプトの見本画像（単体と判定できる物だけ。完成品は含めない） */
function galPromptImages(kind, id) {
  return galLive().filter(h => { const t = galPromptTarget(h); return t && t.kind === kind && t.id === id; });
}
/* r322: プロンプトを上書きしたら、その見本画像全部に名前・本文・分類を写す。
   分類が変わっていたら、ギャラリー側の分類とスナップの置き場所も一緒に移す */
function syncGalForPrompt(kind, pid) {
  const p = kind === 'pose' ? poseById(pid) : partById(pid);
  if (!p) return 0;
  const label = kind === 'pose' ? (p.title || '') : (p.label || '');
  const text = kind === 'pose' ? (p.body || '') : (p.text || '');
  let newGc = null, newKeys = null;
  if (kind === 'pose') { newGc = 'ポーズ'; newKeys = ['pose']; }
  else {
    const c = lookCatOfPart(p);
    if (!c) return 0;
    newGc = gcName(c.name);
    const row = GAL_CATS.find(x => x[0] === newGc);
    newKeys = row && row[1] && row[1].length ? row[1] : [c.key];
  }
  const items = galPromptImages(kind, pid);
  for (const g of items) {
    g.name = label; g.text = text;
    let itemGc = newGc, itemKeys = newKeys;
    if (!GAL_CATS.some(x => x[0] === newGc)) {
      /* 品質向上・画像サイズなど、ギャラリー分類が無い物は今の分類（サンプル）のまま */
      itemGc = gcOf(g);
      const row = GAL_CATS.find(x => x[0] === itemGc);
      itemKeys = row && row[1] && row[1].length ? row[1] : ['size', 'lock'];
    }
    const sel = g.snap && g.snap.sel;
    if (sel) {
      let entry = null, oldKey = null;
      for (const k of Object.keys(sel)) {
        const v = sel[k];
        if (v && legacyId(k, v) === pid) { entry = v; oldKey = k; break; }
      }
      if (entry) {
        entry.label = label; entry.text = text;
        if (oldKey && !itemKeys.includes(oldKey)) { delete sel[oldKey]; sel[itemKeys[0]] = entry; }
      }
    }
    if (GAL_CATS.some(x => x[0] === itemGc)) g.gc = itemGc;
  }
  return items.length;
}
window.syncGalForPrompt = syncGalForPrompt;
/* r318: プロンプトごとの見本画像の件数（バッジと並び替え用。1回の走査で数えてキャッシュする） */
let _galCntKey = '', _galCntMap = null;
function galCountMap() {
  const key = [(U.gallery || []).length, (U.galleryDel || []).length, U.updatedAt || '', (U.posesExtra || []).length, (U.partsExtra || []).length, (U.poseDelete || []).length, (U.partsDelete || []).length].join('|');
  if (_galCntMap && _galCntKey === key) return _galCntMap;
  const m = new Map();
  for (const g of galLive()) {
    const t = galPromptTarget(g);
    if (!t) continue;
    const k = t.kind + ':' + t.id;
    m.set(k, (m.get(k) || 0) + 1);
  }
  _galCntKey = key; _galCntMap = m;
  return m;
}
function galCountFor(kind, id) { return galCountMap().get(kind + ':' + id) || 0; }
window.galCountFor = galCountFor;
/* 並び替え「ギャラリーが多い順」の値：プロンプトは自分の見本件数、ギャラリー画像はそのプロンプトの見本件数 */
function galSortVal(x) {
  if (!x) return 0;
  if ('img' in x) { const t = galPromptTarget(x); return t ? galCountFor(t.kind, t.id) : 0; }
  if (x.id) { const kind = x.kind || (poseById(x.id) ? 'pose' : 'part'); return galCountFor(kind, x.id); }
  return 0;
}
/* r318: ギャラリー画像の小分類（ポーズは分類、部品は小分類） */
function galSubOf(g) {
  const t = galPromptTarget(g);
  if (!t) return '';
  if (t.kind === 'pose') { const p = poseById(t.id); return p ? (p.cat || '') : ''; }
  const p = partById(t.id);
  return p ? (p.sub || p.cat || '') : '';
}
window.galSubOf = galSubOf;
/* プロンプト自体の削除（delItemと同じデータ操作） */
function deletePromptCore(kind, id) {
  if (kind === 'pose') {
    U.posesExtra = (U.posesExtra || []).filter(x => x.id !== id);
    U.poseDelete = [...new Set([...(U.poseDelete || []), id])];
  } else {
    U.partsExtra = (U.partsExtra || []).filter(x => x.id !== id);
    U.partsDelete = [...new Set([...(U.partsDelete || []), id])];
  }
}
/* r317: プロンプトと、その見本画像を全部まとめて消す（保存と描画は呼び出し側） */
function deleteGalWithPrompt(g) {
  const t = galPromptTarget(g);
  if (!t) return null;
  const imgs = galPromptImages(t.kind, t.id);
  const ids = imgs.map(x => x.id);
  U.gallery = (U.gallery || []).filter(x => !ids.includes(x.id));
  U.galleryDel = [...new Set([...(U.galleryDel || []), ...ids])];
  deletePromptCore(t.kind, t.id);
  if (gEdit && ids.includes(gEdit.id)) { gEdit = null; resetAttach(); }
  return { kind: t.kind, id: t.id, label: t.label, removed: imgs };
}
window.galPromptTarget = galPromptTarget;
window.galPromptImages = galPromptImages;
window.deleteGalWithPrompt = deleteGalWithPrompt;
window.galDelState = () => ({ poseDelete: (U.poseDelete || []).slice(), partsDelete: (U.partsDelete || []).slice(), galleryDel: (U.galleryDel || []).slice(), gallery: (U.gallery || []).map(g => g.id), posesExtra: (U.posesExtra || []).map(p => p.id), partsExtra: (U.partsExtra || []).map(p => p.id) });
function bindFsSwipe(m, onClose, onNav, onTap) {
  const img = m.querySelector('.fsimg');
  const box = m.querySelector('.mbox.fs');
  const pic = img && img.querySelector('img');
  if (!img || !box) return;
  let sx = 0, sy = 0, dx = 0, dy = 0, moving = false, pid = 0, axis = '';
  const start = (x, y, id) => { moving = true; axis = ''; pid = id || 0; sx = x; sy = y; dx = 0; dy = 0; box.style.transition = 'none'; if (pic) pic.style.transition = 'none'; };
  const move = (x, y) => {
    if (!moving) return;
    dx = x - sx; dy = y - sy;
    if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    if (axis === 'x' && pic) {
      const can = onNav(dx < 0 ? 1 : -1, true);
      pic.style.transform = 'translateX(' + (can ? dx : dx / 4) + 'px)';
      pic.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / 600));
    } else if (axis === 'y' && dy > 0) {
      box.style.transform = 'translateY(' + dy + 'px)';
      box.style.opacity = String(Math.max(0.3, 1 - dy / 420));
    }
  };
  const reset = () => {
    box.style.transition = 'transform .2s, opacity .2s'; box.style.transform = ''; box.style.opacity = '';
    if (pic) { pic.style.transition = 'transform .2s, opacity .2s'; pic.style.transform = ''; pic.style.opacity = ''; }
  };
  const end = () => {
    if (!moving) return;
    moving = false;
    if (axis === 'x' && Math.abs(dx) > 55) {
      const dir = dx < 0 ? 1 : -1;
      if (onNav(dir, true)) {
        if (pic) { pic.style.transition = 'transform .16s ease-in, opacity .16s'; pic.style.transform = 'translateX(' + (dir > 0 ? '-110%' : '110%') + ')'; pic.style.opacity = '0'; }
        setTimeout(() => onNav(dir, false), 150);
        return;
      }
    }
    if (axis === 'y' && dy > 90) { if (box.classList.contains('only') && onTap) { reset(); onTap(); } else onClose(); return; }
    if (!axis) { (onTap || onClose)(); return; }
    reset();
  };
  const skip = ev => ev.target.closest && ev.target.closest('.fssave');
  img.addEventListener('touchstart', ev => { if (skip(ev)) return; const t = ev.changedTouches[0]; start(t.clientX, t.clientY, t.identifier); }, { passive: true });
  img.addEventListener('touchmove', ev => { const t = [...ev.touches].find(x => x.identifier === pid) || ev.touches[0]; if (t) move(t.clientX, t.clientY); }, { passive: true });
  img.addEventListener('touchend', ev => { if (skip(ev)) return; if (ev.cancelable) ev.preventDefault(); end(); }, { passive: false });
  img.addEventListener('touchcancel', () => { moving = false; reset(); });
  img.addEventListener('mousedown', ev => { if (skip(ev)) return; ev.preventDefault(); start(ev.clientX, ev.clientY, -1); });
  const onMove = ev => { if (pid === -1) move(ev.clientX, ev.clientY); };
  const onUp = () => { if (pid === -1) { end(); pid = 0; } };
  const onKey = ev => { if (ev.key === 'ArrowRight') onNav(1, false); else if (ev.key === 'ArrowLeft') onNav(-1, false); else if (ev.key === 'Escape') { if (box.classList.contains('only') && onTap) onTap(); else onClose(); } };
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  window.addEventListener('keydown', onKey);
  m._tidyFs = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); window.removeEventListener('keydown', onKey); };
}
let galFs = false;
const saveFiles = new Map();
function imgFile(path, name) {
  if (saveFiles.has(path)) return saveFiles.get(path);
  const pr = fetchImg(path).then(u => u ? fetch(u).then(r => r.blob()) : null).then(async b => {
    if (!b) return null;
    const h = new Uint8Array(await b.slice(0, 4).arrayBuffer());
    const png = h[0] === 0x89 && h[1] === 0x50, webp = h[0] === 0x52 && h[1] === 0x49;
    const type = png ? 'image/png' : webp ? 'image/webp' : 'image/jpeg';
    const ext = png ? 'png' : webp ? 'webp' : 'jpg';
    const base = String(name || 'image').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 40) || 'image';
    return new File([b], base + '.' + ext, { type });
  }).catch(() => null);
  pr.then(f => { if (f) pr.file = f; else saveFiles.delete(path); });
  saveFiles.set(path, pr);
  return pr;
}
async function saveImg(g) {
  const pr = imgFile(g.img, g.name || g.id);
  const f = pr.file || await pr;
  if (!f) { status('画像を読めなかった', false); return; }
  if (navigator.canShare && navigator.share && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  const u = URL.createObjectURL(f);
  a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
function openGal(id, from) {
  const g = galById(id);
  if (!g) return;
  const ids = galList().map(x => x.id);
  const ix = ids.indexOf(id);
  const bare = !String(g.text || '').trim() && !g.snap;
  const m = $('modal');
  if (m._tidyFs) { m._tidyFs(); m._tidyFs = null; }
  const dots = ids.length > 1 && ids.length <= 15 ? `<div class="fsdots">${ids.map((x, i) => `<i class="${i === ix ? 'on' : ''}"></i>`).join('')}</div>` : '';
  if (!from) galFs = false;
  m.innerHTML = `<div class="mbox fs${galFs ? ' only' : ''}">
    <div class="fsimg${from ? ' in-' + (from > 0 ? 'r' : 'l') : ''}"><img data-src="${esc(g.img)}" alt="">${ids.length > 1 ? `<span class="fsnum">${ix + 1} / ${ids.length}</span>` : ''}<button class="fssave" id="gSave" aria-label="保存">${ICON.dl}</button></div>
    <div class="fschrome">
      ${dots}
      <div class="mt">${esc(g.name || '')}</div>
      ${bare ? '' : `<div class="prev fsprev">${esc(g.text || '')}</div>`}
      <div class="row five${bare ? ' e3' : ''}">
        <button class="sub dan" id="gDel">削除</button>
        <button class="sub" id="gEdit">編集</button>
        ${bare ? '' : `<button class="sub" id="gCopy">コピー</button>
        <button class="b" id="gApply">反映</button>`}
        <button class="sub" id="gClose">閉じる</button>
      </div>
    </div>
  </div>`;
  m.className = 'on full';
  m.onclick = ev => { if (ev.target === m) closeModal(); };
  const im = m.querySelector('img[data-src]');
  const th = imgCache.get(g.thumb);
  if (th) im.src = th;
  fetchImg(g.img).then(u => { if (u && im.isConnected) im.src = u; });
  imgFile(g.img, g.name || g.id);
  for (const d of [-1, 1]) { const n = galById(ids[ix + d]); if (n) fetchImg(n.img); }
  const box = m.querySelector('.mbox.fs');
  bindFsSwipe(m, closeModal, (dir, dry) => {
    const nid = ids[ix + dir];
    if (!nid) return false;
    if (!dry) openGal(nid, dir);
    return true;
  }, () => { galFs = !galFs; box.classList.toggle('only', galFs); });
  $('gSave').onclick = ev => { ev.stopPropagation(); saveImg(g); };
  $('gClose').onclick = ev => { ev.stopPropagation(); closeModal(); };
  if (!bare) $('gCopy').onclick = ev => { ev.stopPropagation(); copyText(g.text || ''); };
  if (!bare) $('gApply').onclick = ev => { ev.stopPropagation(); closeModal(); applyGal(id); };
  $('gEdit').onclick = ev => { ev.stopPropagation(); closeModal(); editGalToAdd(id); };
  $('gDel').onclick = async ev => {
    ev.stopPropagation();
    const target = galPromptTarget(g);
    if (target) {
      const choice = await askGalDel(g, target, galPromptImages(target.kind, target.id).length);
      if (!choice) { openGal(id); return; }
      if (choice === 'prompt') {
        const r = deleteGalWithPrompt(g);
        render();
        const ok = await saveUser(false);
        if (ok) status(`プロンプトと画像${r.removed.length}件を削除したよ`, true);
        if (tok()) for (const x of r.removed) { if (!galImgInUse(x.img, x.id)) delFile(x.img).catch(() => {}); if (x.thumb && !galImgInUse(x.thumb, x.id)) delFile(x.thumb).catch(() => {}); }
        return;
      }
    }
    if (!(await ask(`「${g.name || ''}」を削除する？`, '削除', 'やめる'))) { openGal(id); return; }
    U.gallery = (U.gallery || []).filter(x => x.id !== id);
    U.galleryDel = [...new Set([...(U.galleryDel || []), id])];
    if (gEdit && gEdit.id === id) { gEdit = null; resetAttach(); }
    render();
    const ok = await saveUser(false);
    if (ok) status('削除したよ', true);
    if (tok()) { if (!galImgInUse(g.img, id)) delFile(g.img).catch(() => {}); if (g.thumb && !galImgInUse(g.thumb, id)) delFile(g.thumb).catch(() => {}); }
  };
}
/* text each row contributes for a gallery snap (same rule as restoreSnap) */
function snapRowText(slot, v) {
  if (!v) return '';
  if (v.text != null && v.text !== '') return v.text;
  const id = legacyId(slot.key, v);
  if (!v.custom && id) { const cur = flatOptions(slot).find(x => x.id === id); if (cur) return cur.text || ''; }
  return '';
}
function snapAssemble(snap) {
  const sel = (snap && snap.sel) || {};
  return JOIN_KEYS.map(key => {
    const slot = SLOTS.find(s => s.key === key);
    return slot ? snapRowText(slot, sel[key]) : '';
  }).filter(Boolean).join('\n');
}
/* r321: ギャラリーの編集は、単体の見本なら追加タブの手入力フォームに飛んで直す。
   完成品など単体でない物は従来どおり作成タブで組み直す（editGal） */
let addEdit = null; /* {kind:'pose'|'part', id, gid} */
function editGalToAdd(id) {
  const g = galById(id);
  if (!g) return;
  const t = galPromptTarget(g);
  const p = t ? (t.kind === 'pose' ? poseById(t.id) : partById(t.id)) : null;
  if (!t || !p) { editGal(id); return; }
  if (t.kind === 'pose') {
    LS.set('pr_addcat', 'pose');
    LS.set('pr_addsub_pose', p.cat || '');
    LS.set('pr_addppl', p.people || '1人');
  } else {
    const c = lookCatOfPart(p);
    if (!c) { editGal(id); return; }
    LS.set('pr_addcat', c.key);
    LS.set('pr_addsub_' + c.key, p.sub || '');
  }
  addEdit = { kind: t.kind, id: t.id, gid: id };
  if (typeof gEdit !== 'undefined' && gEdit) { gEdit = null; resetAttach(); }
  tab = 'add'; LS.set('pr_tab', tab);
  render(); window.scrollTo(0, 0);
  if ($('na_lab')) $('na_lab').value = t.kind === 'pose' ? (p.title || '') : (p.label || '');
  if ($('na_tx')) $('na_tx').value = t.kind === 'pose' ? (p.body || '') : (p.text || '');
  if (t.kind === 'pose' && $('na_zm')) $('na_zm').value = p.zoom || '';
  status('ギャラリーの見本を編集中だよ', true);
}
window.editGalToAdd = editGalToAdd;
window.cancelAddEdit = () => { addEdit = null; tab = 'gal'; LS.set('pr_tab', tab); render(); };
function editGal(id) {
  const g = galById(id);
  if (!g) return;
  restoreSnap(g.snap);
  if (g.text && assemble() !== g.text) st.outputEdit = g.text;
  const ed = SLOTS.find(slot => st.sel[slot.key] && st.sel[slot.key].edited && resolvedText(slot.key));
  if (ed) st.open = ed.key;
  st.list = ''; st.showFull = false; hideSug();
  resetAttach();
  gEdit = { id };
  att.name = g.name || '';
  att.gc = gcOf(g);
  showGalEditImg(id);
  tab = 'make'; LS.set('pr_tab', tab);
  render(); window.scrollTo(0, 0);
}
function galRowKeys(gc) {
  const base = (GAL_CATS.find(c => c[0] === gc) || [])[1];
  if (!base) return null;
  if (gc === '服装') return base.concat(ACC_KEYS);
  if (gc === '背景') return base.concat(PROP_KEYS);
  return base;
}
/* 背景の古い画像（家具が入ってない）を反映するときは、今の家具の行はそのまま */
function applyKeysFor(g) {
  const gc = gcOf(g);
  const keys = galRowKeys(gc);
  if (gc === '背景' && keys) {
    const sel = (g.snap && g.snap.sel) || {};
    if (!PROP_KEYS.some(k => sel[k])) return keys.filter(k => k === 'bg');
  }
  return keys;
}

/* r323: 差し替え（migrateGalleryPoses）は廃止。画像は作った時のプロンプトにだけ付く */


/* ---------- r312: ギャラリーの文章を今の部品・ポーズに合わせる ----------
   スナップの行をタイトル（優先はID）で照合し、本文とIDを最新のものに差し替える。
   手で編集した行も、部品側が新しくなっていれば新しい方を使う（最後の更新が最終）。
   行が変わったら最終文も組み立て直す。IDも付け替えるので、確認の画像紐付けも切れない。 */
function syncGalleryTexts() {
  if (!D || !U || !U.gallery) return 0;
  const maps = {};
  for (const slot of SLOTS) {
    const byId = new Map(), byLabel = new Map();
    for (const it of flatOptions(slot)) {
      if (it.id && !byId.has(it.id)) byId.set(it.id, it);
      if (it.label && !byLabel.has(it.label)) byLabel.set(it.label, it);
    }
    maps[slot.key] = { byId, byLabel };
  }
  let changed = 0;
  for (const g of galLive()) {
    const sel = g.snap && g.snap.sel;
    if (!sel) continue;
    let dirty = false;
    for (const slot of SLOTS) {
      const v = sel[slot.key];
      if (!v || v.custom) continue;
      const m = maps[slot.key];
      const id = legacyId(slot.key, v);
      const cur = (id && m.byId.get(id)) || (v.label && m.byLabel.get(v.label)) || null;
      if (!cur) continue;
      if (v.id !== cur.id || v.label !== cur.label || v.text !== cur.text || v.typ !== cur.typ || v.edited) {
        v.id = cur.id; v.label = cur.label; v.text = cur.text; v.typ = cur.typ;
        delete v.edited;
        dirty = true;
      }
    }
    if (dirty) {
      const savedSel = st.sel, savedOut = st.outputEdit, savedOpen = st.open;
      try {
        restoreSnap(g.snap);
        g.text = textFor(gcOf(g), false);
        g.outEdit = false;
      } finally { st.sel = savedSel; st.outputEdit = savedOut; st.open = savedOpen; }
      changed++;
    }
  }
  return changed;
}
window.syncGalleryTexts = syncGalleryTexts;

function applyGal(id) {
  const g = galById(id);
  if (!g) return;
  if (gEdit) { gEdit = null; resetAttach(); }
  const gc = gcOf(g);
  if (!String(g.text || '').trim() && !g.snap) return;
  const keys = applyKeysFor(g);
  if (!keys) {
    restoreSnap(g.snap);
    if (g.outEdit && g.text && assemble() !== g.text) st.outputEdit = g.text;
    const ed = SLOTS.find(slot => st.sel[slot.key] && st.sel[slot.key].edited && resolvedText(slot.key));
    if (ed) st.open = ed.key;
  } else {
    const sel = (g.snap && g.snap.sel) || {};
    for (const k of keys) st.sel[k] = restoreRow(SLOTS.find(s => s.key === k), sel[k]);
    ensureLock();
    st.outputEdit = null;
    const ed = keys.find(k => st.sel[k] && st.sel[k].edited && resolvedText(k));
    st.open = ed || '';
  }
  st.list = ''; hideSug();
  g.n = (g.n || 0) + 1; g.last = now();
  scheduleSave();
  tab = 'make'; LS.set('pr_tab', tab);
  render(); window.scrollTo(0, 0);
  status('反映したよ', true);
}

/* ---------- 追加（手入力で部品・ポーズを足す。分類は確認タブ LOOK_CATS と同じ並び） ---------- */
const CLOTH_SUBS = ['下着', '上', '下', 'ワンピ', '水着', '後付け', '隠し', '特殊'];
/* r311: 服装の小分類は固定8つ＋データにある新しい小分類（着物など）を初出順で追加する */
function clothSubs() {
  const subs = CLOTH_SUBS.slice();
  for (const p of allParts()) {
    if (p.cat === '服装' && p.sub && !subs.includes(p.sub)) subs.push(p.sub);
  }
  return subs;
}
const ADD_PPL = ['1人', '2人', '3人'];
const addCatOf = () => LOOK_CATS.find(c => c.key === LS.get('pr_addcat', 'pose')) || LOOK_CATS[0];
function addSubs(c) {
  if (c.pose) return [...new Set(allPoses().map(p => p.cat).filter(Boolean))];
  if (c.key === 'cloth') return clothSubs();
  return [...new Set(allParts().filter(p => c.cats.includes(p.cat)).map(p => p.sub).filter(Boolean))];
}
function renderAdd() {
  if (!D) return tokenCard();
  const c = addCatOf();
  const sub0 = LS.get('pr_addsub_' + c.key, '');
  const ppl = LS.get('pr_addppl', '1人');
  pickLists.na_cat = () => LOOK_CATS.map(lookCatName);
  pickLists.na_sub = () => subsForLook(c);
  return `<div class="card addf">
    <div class="bt">${ICON.add}<span>${addEdit ? 'ギャラリーの見本を編集' : '手入力で追加'}</span></div>
    <div class="ppl addRow"><span class="pl">分類</span>${comboHTML('na_cat', '分類', lookCatName(c))}</div>
    ${c.pose ? `<div class="ppl addRow"><span class="pl">人数</span><select id="na_ppl" onchange="setAddPpl(this.value)">${ADD_PPL.map(x => `<option${x === ppl ? ' selected' : ''}>${x}</option>`).join('')}</select></div>` : ''}
    ${comboHTML('na_sub', c.pose ? 'ポーズの分類' : '小分類', sub0)}
    <input id="na_lab" type="text" placeholder="タイトル" autocomplete="off">
    <textarea id="na_tx" placeholder="本文"></textarea>
    ${c.pose ? `<textarea id="na_zm" class="short" placeholder="ズーム"></textarea>` : ''}
    <button class="b wide" onclick="addPart()">${ICON.add}${addEdit ? '直して保存' : '追加する'}</button>
    ${addEdit ? `<button class="b wide sub" onclick="cancelAddEdit()">やめる</button>` : ''}
  </div>`;
}
window.setAddCat = v => { const c = LOOK_CATS.find(x => x.key === v); if (c) switchAddCat(c); };
window.setAddPpl = v => LS.set('pr_addppl', v);
window.addPart = async () => {
  const dest = applyCatInput('na_cat');
  if (!dest) { if ($('na_cat')) $('na_cat').focus(); return; }
  const c = dest;
  const label = ($('na_lab').value || '').trim();
  const text = $('na_tx').value || '';
  const sub = (($('na_sub') && $('na_sub').value) || '').trim();
  if (!label) { status('タイトルを入れてね', false); $('na_lab').focus(); return; }
  if (addEdit) {
    /* r321: ギャラリーから来た編集。新規追加せず、今のプロンプトを上書きする */
    const pid = addEdit.id, gid = addEdit.gid;
    if (addEdit.kind === 'pose' && c.pose) {
      const people = ($('na_ppl') && $('na_ppl').value) || '1人';
      const patch = { title: label, body: text, zoom: ($('na_zm') && $('na_zm').value) || '', people };
      if (sub) {
        patch.cat = poseCat(sub);
        const g0 = allPoses().find(p => p.cat === patch.cat && p.catGroup);
        if (g0) patch.catGroup = g0.catGroup;
      }
      U.posesExtra = U.posesExtra || [];
      if (U.posesExtra.some(x => x.id === pid)) Object.assign(U.posesExtra.find(x => x.id === pid), patch);
      else { U.poseEdit = U.poseEdit || {}; U.poseEdit[pid] = Object.assign({}, U.poseEdit[pid] || {}, patch); }
      syncGalForPrompt('pose', pid);
      LS.set('pr_addppl', people);
    } else if (addEdit.kind === 'part' && !c.pose) {
      const cat = partCatFor(c, sub);
      const patch = { cat, sub: sub || cat, label, text };
      U.partsExtra = U.partsExtra || [];
      if (U.partsExtra.some(x => x.id === pid)) Object.assign(U.partsExtra.find(x => x.id === pid), patch);
      else { U.partsEdit = U.partsEdit || {}; U.partsEdit[pid] = Object.assign({}, U.partsEdit[pid] || {}, patch); }
      syncGalForPrompt('part', pid);
    } else {
      status('分類が元の物と違うから直せないよ。やめるで戻ってね', false);
      return;
    }
    addEdit = null;
    LS.set('pr_addcat', c.key);
    LS.set('pr_addsub_' + c.key, sub);
    tab = 'gal'; LS.set('pr_tab', tab);
    render();
    status('直したよ', true);
    saveUser(false).then(ok => { if (ok) status('直して保存したよ', true); });
    return;
  }
  if (c.pose) {
    const problems = checkPoseTitle(label);
    if (problems.length) {
      if (!(await ask('タイトルの形が違うよ。\n' + problems.join('\n') + '\nこのまま追加する？', 'このまま追加', '直す'))) return;
    }
    const dup = allPoses().find(p => p.title === label);
    if (dup) {
      if (!(await ask('同じタイトルのポーズがあります。「' + label + '」を上書きしますか？', '上書き', 'やめる'))) return;
      const people = ($('na_ppl') && $('na_ppl').value) || '1人';
      U.posesExtra = U.posesExtra || [];
      const patch = { title: label, body: text, zoom: ($('na_zm') && $('na_zm').value) || '', people };
      if (sub) {
        patch.cat = poseCat(sub);
        const g = allPoses().find(p => p.cat === patch.cat && p.catGroup);
        if (g) patch.catGroup = g.catGroup;
      }
      if (U.posesExtra.some(x => x.id === dup.id)) Object.assign(U.posesExtra.find(x => x.id === dup.id), patch);
      else { U.poseEdit = U.poseEdit || {}; U.poseEdit[dup.id] = Object.assign({}, U.poseEdit[dup.id] || {}, patch); }
      syncGalForPrompt('pose', dup.id);
      LS.set('pr_addppl', people);
      LS.set('pr_addcat', c.key);
      LS.set('pr_addsub_' + c.key, sub);
      render();
      status('上書きしたよ', true);
      saveUser(false).then(ok => { if (ok) status('上書きして保存したよ', true); });
      return;
    }
    const people = ($('na_ppl') && $('na_ppl').value) || '1人';
    U.posesExtra = U.posesExtra || [];
    const it = { id: uid(), title: label, body: text, zoom: ($('na_zm') && $('na_zm').value) || '', people, at: now() };
    if (sub) {
      it.cat = poseCat(sub);
      const g = allPoses().find(p => p.cat === it.cat && p.catGroup);
      if (g) it.catGroup = g.catGroup;
    }
    U.posesExtra.push(it);
    LS.set('pr_addppl', people);
  } else {
    const cat = partCatFor(c, sub);
    U.partsExtra = U.partsExtra || [];
    U.partsExtra.push({ id: uid(), cat, sub: sub || cat, label, text, tags: [], at: now() });
  }
  LS.set('pr_addcat', c.key);
  LS.set('pr_addsub_' + c.key, sub);
  render();
  status('追加したよ', true);
  saveUser(false).then(ok => { if (ok) status('追加して保存したよ', true); });
};

/* ---------- r315: 画像とプロンプトの同時登録（取込タブ） ----------
   画像を複数選んで、画像ごとに分類・小分類・名前・本文を入れると、
   部品の登録とギャラリーへの画像保存を1回でやる。対象は全部品分類（ポーズ以外）。
   r316: 分類・小分類を全体で1つから、画像ごとの行に入れる形に変更。 */
const NI_GC = { face: '顔', body: '体型', chest: '胸', belly: 'お腹', hip: 'お尻', thigh: '太もも', sole: '足裏', genital: '陰部', anus: '肛門', hair: '髪型', expr: '表情', cloth: '服装', acc: 'アクセサリー', bg: '背景', prop: '家具', light: '光と影', size: 'サンプル', quality: 'サンプル' };
const NI_KEY = { size: 'size', quality: 'lock' };
let niList = [];
const niCatOf = () => LOOK_CATS.find(c => c.key === LS.get('pr_nicat', '')) || LOOK_CATS.find(c => !c.pose) || LOOK_CATS[0];
const niRowCat = a => LOOK_CATS.find(c => c.key === (a && a.catKey)) || niCatOf();
function switchNiRow(id, c) {
  const i = Number(String(id).split('_')[2]);
  if (!niList[i] || !c || niList[i].catKey === c.key) return;
  niList[i].catKey = c.key;
  render();
}
function niSetSub(id) {
  const i = Number(String(id).split('_')[2]);
  const el = $(id);
  if (niList[i] && el) niList[i].sub = el.value;
}
function niSlotKey(c) {
  if (NI_KEY[c.key]) return NI_KEY[c.key];
  const keys = galRowKeys(NI_GC[c.key]);
  return keys ? keys[0] : null;
}
function renderNi() {
  const rows = niList.map((a, i) => {
    const c = niRowCat(a);
    pickLists['ni_cat_' + i] = () => LOOK_CATS.filter(x => !x.pose).map(lookCatName);
    pickLists['ni_sub_' + i] = () => subsForLook(c);
    return `<div class="nirow">
      <img src="${a.url}" alt="">
      <div class="nif">
        <input type="text" placeholder="名前" value="${esc(a.name)}" autocomplete="off" oninput="niSet(${i},'name',this.value)">
        ${comboHTML('ni_cat_' + i, '分類', lookCatName(c))}
        ${comboHTML('ni_sub_' + i, '小分類', a.sub || '')}
        <textarea placeholder="プロンプト本文" oninput="niSet(${i},'text',this.value)">${esc(a.text)}</textarea>
      </div>
      <button class="px" onclick="niDrop(${i})" aria-label="外す">×</button>
    </div>`;
  }).join('');
  return `<div class="card">
    <div class="bt">${ICON.gal}<span>画像とプロンプトを同時登録</span></div>
    <label class="pick slim"><span class="pi">${ICON.gal}</span><span>画像を選ぶ（複数OK）</span><input type="file" accept="image/*" multiple onchange="onNiFiles(this)"></label>
    ${rows}
    <button class="b wide" id="btnNiReg" onclick="registerNi()"${niList.length ? '' : ' disabled'}>${ICON.add}登録する${niList.length ? '（' + niList.length + '件）' : ''}</button>
  </div>`;
}
window.onNiFiles = async el => {
  const files = [...(el.files || [])];
  if (!files.length) return;
  const bad = [];
  for (const f of files) {
    try {
      const { im, u } = await loadImg(f);
      const big = await toJpeg(im, 1200, 0.85);
      const th = await toJpeg(im, 480, 0.8);
      URL.revokeObjectURL(u);
      const prev = niList[niList.length - 1];
      const catKey = prev ? prev.catKey : niCatOf().key;
      niList.push({ blob: big, thumb: th, url: URL.createObjectURL(th), name: '', text: '', catKey, sub: LS.get('pr_nisub_' + catKey, '') });
    } catch (e) { bad.push(f.name || '画像'); }
  }
  render();
  if (bad.length) status(`読めなかった画像：${bad.join('、')}`, false);
};
window.niSet = (i, k, v) => { if (niList[i]) niList[i][k] = v; };
window.niDrop = i => {
  const a = niList[i];
  if (!a) return;
  URL.revokeObjectURL(a.url);
  niList.splice(i, 1);
  render();
};
window.registerNi = async () => {
  if (!niList.length) return;
  if (!tok()) { status('トークンを入れてね', false); return; }
  const jobs = [];
  for (let i = 0; i < niList.length; i++) {
    const a = niList[i];
    const el = $('ni_cat_' + i);
    const c = (el && lookCatOf(el.value)) || LOOK_CATS.find(x => x.key === a.catKey) || null;
    if (!c) { status(`${i + 1}件目の分類が違うよ`, false); if (el) el.focus(); return; }
    const subEl = $('ni_sub_' + i);
    const sub = ((subEl && subEl.value) || a.sub || '').trim();
    if (!a.name.trim()) { status(`${i + 1}件目の名前を入れてね`, false); return; }
    if (!a.text.trim()) { status(`${i + 1}件目のプロンプト本文を入れてね`, false); return; }
    jobs.push({ a, c, sub });
  }
  const btn = $('btnNiReg');
  U.gallery = U.gallery || [];
  U.partsExtra = U.partsExtra || [];
  let done = 0, err = null;
  for (const j of jobs) {
    try {
      if (btn) { btn.disabled = true; btn.textContent = jobs.length > 1 ? `登録中… ${done + 1}/${jobs.length}` : '登録中…'; }
      const a = j.a, label = a.name.trim(), text = a.text;
      const cat = partCatFor(j.c, j.sub);
      const gc = NI_GC[j.c.key];
      const skey = niSlotKey(j.c);
      const pid = uid();
      const fileId = 'g_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const imgPath = GAL_DIR + fileId + '.jpg', thumbPath = GAL_DIR + fileId + '_t.jpg';
      await putFile(imgPath, new Uint8Array(await a.blob.arrayBuffer()), 'gallery add');
      await putFile(thumbPath, new Uint8Array(await a.thumb.arrayBuffer()), 'gallery add');
      imgCache.set(thumbPath, URL.createObjectURL(a.thumb));
      imgCache.set(imgPath, URL.createObjectURL(a.blob));
      U.partsExtra.push({ id: pid, cat, sub: j.sub || cat, label, text, tags: [], at: now() });
      const snap = skey ? { sel: { [skey]: { id: pid, label, text } } } : null;
      U.gallery.unshift({ id: fileId, at: now(), name: label, gc, text, snap, outEdit: false, img: imgPath, thumb: thumbPath, n: 0, last: '' });
      done++;
    } catch (e) { err = String(e.message || e); break; }
  }
  if (done) {
    const last = jobs[done - 1];
    LS.set('pr_nicat', last.c.key);
    LS.set('pr_nisub_' + last.c.key, last.sub);
    await saveUser(false);
  }
  for (const j of jobs.slice(0, done)) {
    const i = niList.indexOf(j.a);
    if (i >= 0) { URL.revokeObjectURL(j.a.url); niList.splice(i, 1); }
  }
  render();
  if (err) status(`${done + 1}件目で失敗：${err}（${done}件は登録済み、残りはもう一回押すと続きから）`, false);
  else if (done) status(`${done}件を登録したよ`, true);
};

function renderIo() {
  return `${!D ? tokenCard() : ''}
  <div class="card">
    <label class="pick slim"><span class="pi">${ICON.io}</span><span>TSVファイルで取り込む</span><input type="file" id="tsv" accept=".tsv,.txt,text/tab-separated-values" onchange="impTsv(event)"></label>
  </div>
  <div class="card">
    <div class="bt">${ICON.copy}<span>TSVテキストで取り込む</span></div>
    <textarea id="tsvTx" class="tsvtx" spellcheck="false" autocomplete="off" autocapitalize="off" oninput="setTsvDraft(this.value)">${esc(tsvDraft)}</textarea>
    ${tsvImg ? `<div class="nirow"><img src="${tsvImg.url}" alt=""><div class="nif"><div>${esc(tsvImg.name || '添付画像')}</div><div class="impSub">取り込むとギャラリーにも保存されるよ</div></div><button class="px" onclick="dropTsvImg()" aria-label="外す">×</button></div>` : `<label class="pick slim"><span class="pi">${ICON.gal}</span><span>画像を添付</span><input type="file" accept="image/*" onchange="onTsvImg(this)"></label>`}
    <button class="b wide" id="btnTsvTx" onclick="impTsvPaste()">${ICON.io}取り込む</button>
  </div>
  ${D ? renderNi() : ''}
  <div class="card">
    <button class="b wide xl" onclick="dlXlsx()">${ICON.save}エクセルに書き出し</button>
  </div>
  ${D ? `<div class="card">
    <input id="tk" type="password" placeholder="${tok() ? '保存済み' : 'github_pat_...'}">
    <button class="sub wide" onclick="saveTok()">トークン入力</button>
  </div>` : ''}`;
}
window.setTsvDraft = v => { tsvDraft = v; };

function parseTsv(text) {
  const src = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const rows = [];
  let row = [], cell = '', i = 0, q = false, start = true;
  while (i < src.length) {
    const ch = src[i];
    if (q) {
      if (ch === '"') { if (src[i + 1] === '"') { cell += '"'; i += 2; continue; } q = false; i++; continue; }
      cell += ch; i++; continue;
    }
    if (ch === '"' && start) { q = true; start = false; i++; continue; }
    if (ch === '\t') { row.push(cell); cell = ''; start = true; i++; continue; }
    if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; start = true; i++; continue; }
    cell += ch; start = false; i++;
  }
  row.push(cell); rows.push(row);
  return rows.filter(r => r.some(c => String(c).trim()));
}
/* ---------- ポーズのタイトルチェック（r309） ----------
   形：「人数　行為　姿勢　向き」4語、または「人数　行為　特徴　姿勢　向き」5語。
   全角スペース区切り、1語目=1人/2人/3人、最後=正面/真横/斜め/後ろ向き/真上。
   同じタイトルは上書きになるので、5語目（特徴）で同じ組み合わせを区別する。 */
const TITLE_ORIENTS = ['正面', '真横', '斜め', '後ろ向き', '真上'];
const TITLE_PEOPLE = ['1人', '2人', '3人'];
const TITLE_FURNITURE = ['ソファー', 'ソファ', 'ベッド', 'ドア', '扉', '畳', 'トイレ', '風呂'];
function checkPoseTitle(title) {
  const t = String(title || '').trim();
  const problems = [];
  if (!t) return ['タイトルが空だよ'];
  if (/ /.test(t)) problems.push('半角スペースが入ってるよ。全角スペース（　）で区切ってね');
  const toks = t.split('　');
  if (toks.some(x => !x)) problems.push('空の語があるよ');
  if (toks.length !== 4 && toks.length !== 5) problems.push('「人数　行為　姿勢　向き」か「人数　行為　特徴　姿勢　向き」の4語か5語にしてね（今は' + toks.length + '語だよ）');
  if (toks[0] && !TITLE_PEOPLE.includes(toks[0])) problems.push('1語目は人数（1人・2人・3人）にしてね');
  const last = toks[toks.length - 1];
  if (last && !TITLE_ORIENTS.includes(last)) problems.push('最後は向き（正面・真横・斜め・後ろ向き・真上）にしてね');
  if (toks.some(x => TITLE_FURNITURE.includes(x))) problems.push('タイトルに家具の名前は入れないでね');
  return problems;
}
window.checkPoseTitle = checkPoseTitle;
const POSE_COLS = { 'タイトル': 'title', 'プロンプト': 'body', 'ズーム': 'zoom', 'オススメ画像向き': 'orient', '人数': 'people', 'ポーズ': 'cat', 'セリフ': 'line' };
function impMode(kind, n, cats) {
  return new Promise(res => {
    const done = v => { closeModal(); res(v); };
    modal(`<div class="impHd"><span class="pi">${ICON.io}</span><div><div class="mt">${kind === 'pose' ? 'ポーズ' : '部品'}を取り込む</div><div class="impSub">${n}件${cats.length ? '・' + esc(cats.join('・')) : ''}</div></div></div>
      <button class="b wide impBtn" id="impAdd">追加・上書き</button>
      <button class="sub wide impBtn impRep" id="impRep">入れ替え</button>
      <button class="sub wide impBtn" id="impNo">やめる</button>`, 'small');
    $('impAdd').onclick = () => done('add');
    $('impRep').onclick = () => done('rep');
    $('impNo').onclick = () => done('');
    $('modal').onclick = ev => { if (ev.target === $('modal')) done(''); };
  });
}
function impResult(title, lines) {
  modal(`<div class="impHd"><span class="pi">${ICON.io}</span><div class="mt">${esc(title)}</div></div>
    <div class="impRes">${lines.map(([k, v]) => `<div><span>${esc(k)}</span><b>${v}件</b></div>`).join('')}</div>
    <button class="b wide" onclick="closeModal()">OK</button>`, 'small');
}
function refreshSel() {
  for (const s of SLOTS) {
    const v = st.sel[s.key];
    if (!v || !v.id) continue;
    const it = s.kind === 'pose' ? poseById(v.id) : partById(v.id);
    if (!it) continue;
    if (s.kind === 'pose') Object.assign(v, { label: it.title, text: it.body, zoom: it.zoom, people: it.people, line: it.line, orient: it.orient });
    else Object.assign(v, { label: it.label, text: it.text });
  }
}
function impPoses(rows, head, mode) {
  const col = {};
  head.forEach((h, i) => { if (POSE_COLS[h] && !(POSE_COLS[h] in col)) col[POSE_COLS[h]] = i; });
  U.poseEdit = U.poseEdit || {}; U.posesExtra = U.posesExtra || [];
  const groupOf = new Map(allPoses().filter(p => p.catGroup).map(p => [p.cat, p.catGroup]));
  const isExtra = id => U.posesExtra.some(x => x.id === id);
  const n = { up: 0, add: 0, del: 0 };
  const recs = rows.map(c => {
    const r = {};
    for (const k in col) { const v = String(c[col[k]] ?? '').trim(); if (v) r[k] = v; }
    if (r.cat) r.cat = poseCat(r.cat);
    return r;
  }).filter(r => r.title);
  const reuse = new Map();
  if (mode === 'rep') {
    const cats = new Set(recs.map(r => r.cat).filter(Boolean));
    const titles = new Set(recs.map(r => r.title));
    for (const p of allPoses()) {
      if (!cats.has(p.cat)) continue;
      if (titles.has(p.title) && !reuse.has(p.title)) { reuse.set(p.title, p.id); continue; }
      U.posesExtra = U.posesExtra.filter(x => x.id !== p.id);
      U.poseDelete = [...new Set([...(U.poseDelete || []), p.id])];
      n.del++;
    }
  }
  const byTitle = new Map();
  for (const p of allPoses()) if (!byTitle.has(p.title)) byTitle.set(p.title, p.id);
  for (const r of recs) {
    const id = reuse.get(r.title) || byTitle.get(r.title);
    const patch = Object.assign({}, r);
    if (r.cat && groupOf.has(r.cat)) patch.catGroup = groupOf.get(r.cat);
    if (id) {
      if (isExtra(id)) Object.assign(U.posesExtra.find(x => x.id === id), patch);
      else U.poseEdit[id] = Object.assign({}, U.poseEdit[id] || {}, patch);
      n.up++;
    } else {
      const it = Object.assign({ id: uid(), body: '', zoom: '', at: now() }, patch);
      U.posesExtra.push(it);
      byTitle.set(r.title, it.id);
      n.add++;
    }
  }
  return n;
}
function impParts(rows, head, mode) {
  const ix = n => head.indexOf(n);
  const recs = rows.map(c => {
    const get = name => { const i = ix(name); return i >= 0 ? (c[i] || '') : ''; };
    let cat = get('分類') || get('今のタブ') || '';
    let sub = get('小分類') || get('今の分類') || cat;
    const label = get('名前') || get('タイトル') || '';
    const body = get('本文') || get('新しい本文') || get('プロンプト') || '';
    if (!cat) cat = '服装';
    if (!sub) sub = cat;
    cat = normCat(cat);
    sub = normCat(sub);
    return { cat, sub, label, body, hasSub: !!(get('小分類') || get('今の分類')) };
  }).filter(r => r.label);
  const n = { up: 0, add: 0, del: 0 };
  U.partsExtra = U.partsExtra || []; U.partsEdit = U.partsEdit || {};
  if (mode === 'rep') {
    const cats = new Set(recs.map(r => r.cat));
    const keep = new Set(recs.map(r => r.cat + '\t' + r.label));
    const reused = new Map();
    for (const p of allParts()) {
      if (!cats.has(p.cat)) continue;
      const k = p.cat + '\t' + p.label;
      if (keep.has(k) && !reused.has(k)) { reused.set(k, p.id); continue; }
      U.partsExtra = U.partsExtra.filter(x => x.id !== p.id);
      U.partsDelete = [...new Set([...(U.partsDelete || []), p.id])];
      n.del++;
    }
    for (const r of recs) {
      const k = r.cat + '\t' + r.label;
      const id = reused.get(k);
      const patch = { label: r.label };
      if (r.body.trim()) patch.text = r.body;
      if (r.hasSub) patch.sub = r.sub;
      if (id) {
        const ex = U.partsExtra.find(x => x.id === id);
        if (ex) Object.assign(ex, patch); else U.partsEdit[id] = Object.assign({}, U.partsEdit[id] || {}, patch);
        n.up++;
      } else {
        const it = { id: uid(), cat: r.cat, sub: r.sub, label: r.label, text: r.body, tags: [], at: now() };
        U.partsExtra.push(it);
        reused.set(k, it.id);
        n.add++;
      }
    }
    return n;
  }
  /* 追加・上書き：従来どおり */
  const byLabel = new Map(allParts().map(p => [p.cat + '\t' + p.label, p]));
  for (const r of recs) {
    const { cat, sub, label, body } = r;
    const exist = byLabel.get(cat + '\t' + label) || allParts().find(p => p.label === label);
    if (exist) {
      if (U.partsExtra.some(x => x.id === exist.id)) {
        const e = U.partsExtra.find(x => x.id === exist.id);
        e.text = body; e.label = label;
      } else U.partsEdit[exist.id] = Object.assign({}, U.partsEdit[exist.id] || {}, { label, text: body });
      n.up++;
    } else {
      const it = { id: uid(), cat, sub, label, text: body, tags: [], at: now() };
      U.partsExtra.push(it);
      byLabel.set(cat + '\t' + label, it);
      n.add++;
    }
  }
  return n;
}
/* r325: TSVテキスト取込への画像添付。取り込むと先頭行の項目として
   ギャラリーにも保存する。分類は自動分配（ポーズ→ポーズ、部品→その分類） */
window.onTsvImg = async el => {
  const f = el.files && el.files[0];
  el.value = '';
  if (!f) return;
  try {
    const { im, u } = await loadImg(f);
    const big = await toJpeg(im, 1200, 0.85);
    const th = await toJpeg(im, 480, 0.8);
    URL.revokeObjectURL(u);
    if (tsvImg) URL.revokeObjectURL(tsvImg.url);
    tsvImg = { blob: big, thumb: th, url: URL.createObjectURL(th), name: f.name || '添付画像' };
    render();
  } catch (e) { status('画像を読めなかった', false); }
};
window.dropTsvImg = () => { if (tsvImg) URL.revokeObjectURL(tsvImg.url); tsvImg = null; render(); };
function tsvImgTarget(kind, rows, head) {
  const get = (c, name) => { const i = head.indexOf(name); return i >= 0 ? String(c[i] || '').trim() : ''; };
  for (const c of rows) {
    if (kind === 'pose') {
      const title = get(c, 'タイトル');
      if (title) return { name: title, text: get(c, 'プロンプト'), gc: 'ポーズ', poseTitle: title };
    } else {
      const label = get(c, '名前') || get(c, 'タイトル');
      if (label) {
        let cat = get(c, '分類') || get(c, '今のタブ') || '服装';
        cat = normCat(cat);
        const lc = lookCatOf(cat);
        return { name: label, text: get(c, '本文') || get(c, '新しい本文') || get(c, 'プロンプト'), gc: lc ? (NI_GC[lc.key] || 'サンプル') : 'サンプル', cat, label, lookKey: lc ? lc.key : null };
      }
    }
  }
  return null;
}
window.tsvImgTarget = tsvImgTarget;
async function saveTsvImgToGallery(kind, rows, head, img) {
  const t = tsvImgTarget(kind, rows, head);
  if (!t) return false;
  const fileId = 'g_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const imgPath = GAL_DIR + fileId + '.jpg', thumbPath = GAL_DIR + fileId + '_t.jpg';
  await putFile(imgPath, new Uint8Array(await img.blob.arrayBuffer()), 'gallery add');
  await putFile(thumbPath, new Uint8Array(await img.thumb.arrayBuffer()), 'gallery add');
  imgCache.set(thumbPath, URL.createObjectURL(img.thumb));
  imgCache.set(imgPath, URL.createObjectURL(img.blob));
  let snap = null;
  if (kind === 'pose') {
    const p = allPoses().find(x => x.title === t.poseTitle);
    if (p) snap = { sel: { pose: { id: p.id, label: p.title, text: p.body, zoom: p.zoom || '', people: p.people || '', line: p.line || '', orient: p.orient || '' } } };
  } else if (t.lookKey) {
    const lc = LOOK_CATS.find(c => c.key === t.lookKey);
    const skey = lc ? niSlotKey(lc) : null;
    const part = allParts().find(x => x.cat === t.cat && x.label === t.label) || allParts().find(x => x.label === t.label);
    if (skey && part) snap = { sel: { [skey]: { id: part.id, label: part.label, text: part.text } } };
  }
  U.gallery = U.gallery || [];
  U.gallery.unshift({ id: fileId, at: now(), name: t.name, gc: t.gc, text: t.text, snap, outEdit: false, img: imgPath, thumb: thumbPath, n: 0, last: '' });
  return true;
}
window.impTsv = async ev => {
  const f = ev.target.files && ev.target.files[0];
  if (!f) return;
  const text = await f.text();
  ev.target.value = '';
  await impTsvText(text);
};
window.impTsvPaste = async () => {
  const el = $('tsvTx');
  const v = el ? el.value : tsvDraft;
  if (!String(v || '').trim()) { status('TSVを貼り付けてね', false); return; }
  tsvDraft = v;
  if (await impTsvText(v, tsvImg)) { tsvDraft = ''; const e2 = $('tsvTx'); if (e2) e2.value = ''; if (tsvImg) { URL.revokeObjectURL(tsvImg.url); tsvImg = null; render(); } }
};
/* r309: 取込前にポーズのタイトルを確認する。形式違い・ファイル内重複があれば
   一覧を出して、取り込むかやめるか聞く。タイトルは勝手に直さない。 */
async function impTitleCheck(rows, head) {
  const ti = head.indexOf('タイトル');
  if (ti < 0) return true;
  const titles = rows.map(c => String(c[ti] || '').trim()).filter(Boolean);
  const seen = new Set(), dupIn = [];
  for (const t of titles) { if (seen.has(t)) dupIn.push(t); else seen.add(t); }
  const bad = [], seenBad = new Set();
  for (const t of titles) {
    const pr = checkPoseTitle(t);
    if (pr.length && !seenBad.has(t)) { seenBad.add(t); bad.push({ title: t, problems: pr }); }
  }
  const existing = new Set(allPoses().map(p => p.title));
  const dupEx = [...new Set(titles.filter(t => existing.has(t)))];
  if (!bad.length && !dupIn.length) return true;
  return new Promise(res => {
    const done = v => { closeModal(); res(v); };
    modal(`<div class="impHd"><span class="pi">${ICON.io}</span><div><div class="mt">タイトルを確認してね</div><div class="impSub">形式が違うタイトル: ${bad.length}件・ファイル内で重複: ${[...new Set(dupIn)].length}件・上書きされるタイトル: ${dupEx.length}件</div></div></div>
      ${bad.length ? `<div class="impRes">${bad.slice(0, 10).map(b => `<div><span>${esc(b.title)}</span><b>${esc(b.problems.join('／'))}</b></div>`).join('')}</div>` : ''}
      ${dupIn.length ? `<div class="impSub">ファイル内で重複: ${esc([...new Set(dupIn)].slice(0, 10).join('、'))}</div>` : ''}
      ${dupEx.length ? `<div class="impSub">上書きされるタイトル: ${esc(dupEx.slice(0, 10).join('、'))}</div>` : ''}
      <div class="impSub">このまま取り込むよ。形式が違うタイトルも、そのまま入るよ。</div>
      <button class="b wide impBtn" id="impTitleGo">このまま取り込む</button>
      <button class="sub wide impBtn" id="impTitleNo">やめる</button>`, 'small');
    $('impTitleGo').onclick = () => done(true);
    $('impTitleNo').onclick = () => done(false);
    $('modal').onclick = ev => { if (ev.target === $('modal')) done(false); };
  });
}
async function impTsvText(text, img) {
  const all = parseTsv(text);
  if (all.length < 2) { status('取り込む行がないよ', false); return false; }
  const head = all[0].map(s => String(s).trim());
  const rows = all.slice(1);
  const ti = head.indexOf('タイトル');
  let kind = 'part';
  if (ti >= 0 && head.includes('プロンプト') && !head.includes('分類') && !head.includes('名前')) {
    if (['ズーム', 'オススメ画像向き', '人数', 'ポーズ', 'セリフ'].some(h => head.includes(h))) kind = 'pose';
    else {
      const pt = new Set(allPoses().map(p => p.title));
      const ts = rows.map(c => String(c[ti] || '').trim()).filter(Boolean);
      if (ts.length && ts.every(t => pt.has(t))) kind = 'pose';
    }
  }
  let cats;
  if (kind === 'pose') { const ci = head.indexOf('ポーズ'); cats = ci >= 0 ? [...new Set(rows.map(c => poseCat(String(c[ci] || '').trim())).filter(Boolean))] : []; }
  else { const ci = head.indexOf('分類') >= 0 ? head.indexOf('分類') : head.indexOf('今のタブ'); cats = ci >= 0 ? [...new Set(rows.map(c => normCat(String(c[ci] || '').trim() || '服装')))] : ['服装']; }
  if (kind === 'pose') { if (!(await impTitleCheck(rows, head))) return false; }
  const mode = await impMode(kind, rows.length, kind === 'pose' ? cats : cats.map(catDisp));
  if (!mode) return false;
  if (mode === 'rep') {
    if (kind === 'pose' && !cats.length) { status('ポーズ列がないと入れ替えできないよ', false); return false; }
    if (!(await ask(`${(kind === 'pose' ? cats : cats.map(catDisp)).join('・')} を入れ替えますか？`, '入れ替える', 'やめる'))) return false;
  }
  const n = kind === 'pose' ? impPoses(rows, head, mode) : impParts(rows, head, mode);
  let galSaved = false;
  if (img) {
    try { galSaved = await saveTsvImgToGallery(kind, rows, head, img); }
    catch (e) { status('取り込んだよ。画像の保存だけ失敗した：' + String(e.message || e), false); }
  }
  syncGalleryTexts();
  refreshSel();
  st.list = '';
  scheduleSave();
  render();
  if (mode === 'rep') impResult('入れ替えたよ', [['削除', n.del], ['上書き', n.up], ['追加', n.add]]);
  else impResult('取り込んだよ', [['上書き', n.up], ['追加', n.add]]);
  return true;
}

function xlsxDownload(filename, sheets) {
  function crc32(u) { let c = ~0; for (let i = 0; i < u.length; i++) { c ^= u[i]; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; }
  function u16(n) { return new Uint8Array([n & 255, (n >>> 8) & 255]); }
  function u32(n) { return new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]); }
  function enc(s) { return new TextEncoder().encode(s); }
  function catBytes(arr) { const n = arr.reduce((a, b) => a + b.length, 0); const o = new Uint8Array(n); let p = 0; for (const x of arr) { o.set(x, p); p += x.length; } return o; }
  function xmlEsc(s) { return String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch])); }
  const files = [];
  files.push(['[Content_Types].xml', enc(`<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`)]);
  files.push(['_rels/.rels', enc(`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`)]);
  files.push(['xl/_rels/workbook.xml.rels', enc(`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`)]);
  files.push(['xl/workbook.xml', enc(`<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${xmlEsc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`)]);
  sheets.forEach((s, i) => {
    const rows = s.rows.map((row, r) => {
      const cells = row.map((val, c) => {
        const col = (c >= 26 ? String.fromCharCode(65 + Math.floor(c / 26) - 1) : '') + String.fromCharCode(65 + (c % 26));
        return `<c r="${col}${r + 1}" t="inlineStr"><is><t>${xmlEsc(val)}</t></is></c>`;
      }).join('');
      return `<row r="${r + 1}">${cells}</row>`;
    }).join('');
    files.push([`xl/worksheets/sheet${i + 1}.xml`, enc(`<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows}</sheetData></worksheet>`)]);
  });
  const locals = [], centrals = []; let off = 0;
  for (const [name, data] of files) {
    const n = enc(name); const crc = crc32(data);
    const loc = catBytes([enc('PK\x03\x04'), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(data.length), u32(data.length), u16(n.length), u16(0), n, data]);
    locals.push(loc);
    centrals.push(catBytes([enc('PK\x01\x02'), u16(20), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(data.length), u32(data.length), u16(n.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off), n]));
    off += loc.length;
  }
  const central = catBytes(centrals);
  const end = catBytes([enc('PK\x05\x06'), u16(0), u16(0), u16(files.length), u16(files.length), u32(central.length), u32(off), u16(0)]);
  const blob = new Blob([catBytes([...locals, central, end])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
window.dlXlsx = () => {
  const partRows = [['分類', '小分類', '名前', '本文']];
  for (const p of allParts()) partRows.push([p.cat, p.sub, p.label, p.text]);
  const poseRows = [['タイトル', '分類', '分類グループ', '人数', '画像向き', '本文', 'ズーム', 'セリフ', '顔の向き', '視線', '表情']];
  for (const p of allPoses()) poseRows.push([p.title, p.cat, p.catGroup, p.people, p.orient, p.body, p.zoom, p.line, (p.rec && p.rec.face) || '', (p.rec && p.rec.gaze) || '', (p.rec && p.rec.expr) || '']);
  const setRows = [['種類', '名前', '部品']];
  for (const [k, arr] of Object.entries(catalog().sets || {})) for (const s of arr || []) setRows.push([k, s.label, (s.items || []).join('、')]);
  xlsxDownload('プロンプト部品.xlsx', [{ name: '部品', rows: partRows }, { name: 'ポーズ', rows: poseRows }, { name: 'セット', rows: setRows }]);
  status('エクセルをダウンロードしたよ', true);
};

function renderDock() {
  const dock = $('dock');
  const sheet = $('sheet');
  if (tab !== 'make' || !D) { dock.hidden = true; if (sheet) { sheet.className = ''; sheet.innerHTML = ''; } return; }
  dock.hidden = false;
  const text = assemble();
  dock.innerHTML = `<div class="in">
    <div class="btns">
      <button class="b" id="btnCopy">${ICON.copy}コピー</button>
      <button class="sub" id="btnLook">${ICON.eye}確認</button>
    </div>
  </div>`;
  $('btnCopy').onclick = () => copyText(assemble());
  $('btnLook').onclick = () => { st.showFull = true; renderDock(); };
  if (st.showFull) {
    sheet.className = 'on';
    sheet.innerHTML = `<div class="box">
      <div class="mt">完成文</div>
      <textarea id="fullTx">${esc(text)}</textarea>
      <div class="row two">
        <button class="sub" id="fullClose">閉じる</button>
        <button class="b" id="fullCopy">${ICON.copy}コピー</button>
      </div>
    </div>`;
    $('fullTx').oninput = ev => { st.outputEdit = ev.target.value; persistMake(); };
    $('fullCopy').onclick = () => copyText(assemble());
    $('fullClose').onclick = ev => { ev.stopPropagation(); st.showFull = false; render(); };
    sheet.onclick = ev => { if (ev.target === sheet) { st.showFull = false; render(); } };
  } else {
    sheet.className = '';
    sheet.innerHTML = '';
  }
}

function render(opt) {
  hidePick();
  persistMake();
  opt = opt || {};
  const keep = opt.keepFocus;
  const wasActive = keep && document.activeElement && document.activeElement.id === keep;
  renderNav();
  const app = $('app');
  const caret = opt.caret;
  app.dataset.tab = tab;
  if (tab === 'make') app.innerHTML = renderMake();
  else if (tab === 'look') app.innerHTML = renderLook();
  else if (tab === 'gal') app.innerHTML = renderGal();
  else if (tab === 'add') app.innerHTML = renderAdd();
  else app.innerHTML = renderIo();
  renderDock();
  hydrateImgs();
  if (wasActive && $(keep)) {
    skipFocus = true;
    $(keep).focus();
    const n = caret != null ? caret : $(keep).value.length;
    try { $(keep).setSelectionRange(n, n); } catch (e) {}
    skipFocus = false;
  }
}

document.addEventListener('click', ev => {
  const pick = $('pick');
  if (pick && !pick.hidden) {
    if (!pick.contains(ev.target) && !(ev.target.closest && ev.target.closest('.combo'))) hidePick();
  }
  const sug = $('sug');
  if (!sug || sug.hidden) return;
  if (sug.contains(ev.target)) return;
  if (!ev.target.isConnected || $('modal').contains(ev.target) || $('modal').classList.contains('on')) return;
  if (ev.target.closest && ev.target.closest('.chev')) return;
  if (ev.target.closest && ev.target.closest('.lab')) return;
  if (ev.target.closest && ev.target.closest('.inp input')) return;
  st.list = '';
  hideSug();
  document.querySelectorAll('.chev.on,.lab.on').forEach(b => b.classList.remove('on'));
});
window.addEventListener('scroll', () => {
  if (st.list && !$('sug').hidden && document.activeElement && document.activeElement.tagName !== 'INPUT') {
    const inp = $('in_' + st.list);
    if (!inp) return;
    const r = inp.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { st.list = ''; hideSug(); document.querySelectorAll('.chev.on,.lab.on').forEach(b => b.classList.remove('on')); }
  }
}, { passive: true });

/* r306: 確認タブのスワイプ削除 — .swipe-row を左へ88pxまで引くと下の削除が出る。
   長押しプレビュー（longPress）は移動>10pxでキャンセルされるので、スワイプと競合しない。
   ボタン上からのドラッグはスワイプにしない（編集・反映のタップを優先）。 */
function bindLookSwipe(app) {
  const W = 88, OPEN_AT = 44;
  let row = null, sx = 0, sy = 0, dx = 0, dragging = false, swipedAt = 0, isMouse = false, ignoreMouseup = false;
  const setX = (r, x) => { r.style.transform = x ? `translateX(${x}px)` : ''; };
  const closeAll = except => { app.querySelectorAll('.swipe-row.open').forEach(r => { if (r !== except) { r.classList.remove('open'); setX(r, 0); } }); };
  const snap = r => {
    r.style.transition = '';
    if (dx < -OPEN_AT) { r.classList.add('open'); setX(r, -W); }
    else { r.classList.remove('open'); setX(r, 0); }
    swipedAt = Date.now(); dx = 0; dragging = false;
  };
  const begin = (r, x, y, mouse) => {
    if (!r || !app.contains(r)) return;
    row = r; sx = x; sy = y; dx = 0; dragging = false; isMouse = !!mouse;
    closeAll(r);
    r.style.transition = 'none';
  };
  const move = (x, y) => {
    if (!row) return;
    const mx = x - sx, my = y - sy;
    if (!dragging && Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my) * 1.5) {
      dragging = true;
      /* マウスは longPress の移動キャンセルが無いので、ドラッグ開始時に
         合成 mouseup を行へ送って長押しタイマーを止める（プレビュー誤開防止）。
         この合成 mouseup は自分の window mouseup では無視する */
      if (isMouse) { ignoreMouseup = true; row.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true })); }
    }
    if (!dragging) return;
    dx = Math.max(-W, Math.min(0, mx));
    setX(row, dx);
  };
  const end = () => { if (!row) return; const r = row; row = null; snap(r); };
  app.addEventListener('touchstart', e => {
    const r = e.target.closest ? e.target.closest('.swipe-row') : null;
    if (!r || e.target.closest('button')) return;
    begin(r, e.touches[0].clientX, e.touches[0].clientY, false);
  }, { passive: true });
  app.addEventListener('touchmove', e => {
    if (!row) return;
    move(e.touches[0].clientX, e.touches[0].clientY);
    if (dragging && e.cancelable) e.preventDefault();
  }, { passive: false });
  app.addEventListener('touchend', end);
  app.addEventListener('touchcancel', () => { if (row) { const r = row; row = null; r.style.transition = ''; setX(r, r.classList.contains('open') ? -W : 0); dragging = false; dx = 0; } });
  app.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    const r = e.target.closest ? e.target.closest('.swipe-row') : null;
    if (!r || e.target.closest('button')) return;
    begin(r, e.clientX, e.clientY, true);
  });
  window.addEventListener('mousemove', e => { if (row) move(e.clientX, e.clientY); });
  window.addEventListener('mouseup', () => { if (ignoreMouseup) { ignoreMouseup = false; return; } end(); });
  /* 開いている行のタイトル部分をタップしたら閉じる。スワイプ直後のゴーストクリックは無視する */
  app.addEventListener('click', e => {
    if (Date.now() - swipedAt < 350) return;
    const open = app.querySelector('.swipe-row.open');
    if (!open) return;
    const t = e.target;
    if (t.closest && t.closest('.swipe-under')) return;
    if (t.closest && t.closest('.swipe-row') === open && !t.closest('button')) { open.classList.remove('open'); setX(open, 0); }
    else if (!t.closest || !t.closest('.swipe-wrap')) { open.classList.remove('open'); setX(open, 0); }
  }, true);
}
function bindOnce() {
  bindPick();
  const sug = $('sug');
  sug.addEventListener('click', ev => {
    const sb = ev.target.closest && ev.target.closest('.sc');
    if (sb) { listSort = sb.dataset.sort; LS.set('pr_sort_list', listSort); showSug(sug.dataset.key, st.listQ, !st.listQ); return; }
    const gh = ev.target.closest && ev.target.closest('.gh');
    if (gh) {
      const g = gh.dataset.g;
      if (st.og.has(g)) st.og.delete(g); else st.og.add(g);
      showSug(sug.dataset.key, st.listQ, !st.listQ);
    }
  });
  longPress(sug, '.opt', el => {
    const it = optBody(sug.dataset.key, el.dataset.id);
    if (it) showBody(it.label, it.text, it.zoom);
  }, el => pickItem(sug.dataset.key, el.dataset.id));
  const app = $('app');
  bindLookSwipe(app);
  longPress(app, '.lp', el => {
    const it = itemOf(el.dataset.kind, el.dataset.id);
    if (it) showBody(it.label, it.text, it.zoom);
  }, null);
  app.addEventListener('click', ev => {
    const gt = ev.target.closest && ev.target.closest('.gt');
    if (gt && app.contains(gt)) { if (galMode) toggleGalSel(gt.dataset.id); else openGal(gt.dataset.id); }
  });
}

async function boot() {
  status('読み込み中…');
  try {
    const cached = LS.get('pr_parts', null);
    if (cached && !D) D = cached;
    const lu = LS.get('pr_user', null);
    if (lu) U = mergeUser(lu, null);
    if (!U.fixedText) U.fixedText = DEFAULT_FIXED;
    if (tok()) await loadRemote();
    else if (!D) tab = 'io';
    migrateQuality();
    if (syncGalleryTexts()) scheduleSave();
    restoreMakeState();
    ensureLock();
    status(tok() ? '読み込んだよ' : (D ? '' : 'トークンを入れてね'), !!D);
    render();
  } catch (e) {
    const cached = LS.get('pr_parts', null);
    if (cached) D = cached;
    status(String(e.message || e), false);
    if (!D) tab = 'io';
    restoreMakeState();
    ensureLock();
    render();
  }
}
window.boot = boot;
window.saveUser = saveUser;
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') onLeavePage(); });
addEventListener('pagehide', onLeavePage);
addEventListener('DOMContentLoaded', () => { bindOnce(); boot(); });
})();
