/* =========================================================
   common.js — shared core for ALL pages
   (auth gate, data layer, math, theme, toasts, dialogs,
    account chips, sorting, categories, calculator, shortcuts,
    export/backup, lock-up alerts, navigation helpers)
   ========================================================= */
'use strict';

let sb = null;
let currentUser = null;
const state = { accounts: [], campaigns: [], boosters: [] };
let selectedAccountId = null;
let searchQuery = '';
const saveTimers = {};
const busy = {};   // per-type guard against double-click double-inserts
const sortState = {}; // page -> {key, dir}

/* storage keys */
const KEY = 'cl-demo-data-v2';      // demo data blob
const USER_KEY = 'cl-demo-user';    // demo session marker
const ACC_KEY = 'cl-sel-acc';       // selected account across pages
const THEME_KEY = 'cl-theme';       // 'light' | 'dark' | 'system'

const uid = () => 'id_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

/* ---------- formatting / helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function fmt(n){
  const v = Number(n) || 0;
  const abs = Math.abs(v).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2});
  return (v < 0 ? '-$' : '$') + abs;
}
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
function startOfToday(){ const d = new Date(); d.setHours(0,0,0,0); return d; }

/* campaign categories */
const CATEGORIES = ['', 'Airdrop', 'Staking', 'DeFi', 'L1 / L2', 'Meme', 'Competition', 'Other'];
const catLabel = c => c ? c : 'Uncategorized';

/* ---------- inline SVG icons ---------- */
const ICONS = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6.5 7l.8 12a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9l.8-12"/></svg>',
  trendUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h13l-2.5 4L18 12H5"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><path d="M16 14.5h.01"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/></svg>',
  track: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 12 16 8"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5z"/></svg>',
  inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v14H4z"/><path d="M4 13h5l1.5 2.5h3L15 13h5"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-11"/></svg>',
  error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11m0 0 4-4m-4 4-4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4m0 0 4 4m-4-4-4 4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7.5h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg>',
};

/* =========================================================
   SORTING HELPERS
   ========================================================= */
const NUM_KEYS = new Set(['investment','fee','revenue','profit','roi','alpha_points','invested','reward_value','result','count','boosterCount','fees','locked','avgRoi','winRate','feePct','daysLeft','projected','share','month','profitByCat']);

function sortVal(item, key){
  if (key === 'profit') return netProfit(item);
  if (key === 'roi'){ const inv = num(item.investment); return inv > 0 ? netProfit(item)/inv*100 : -Infinity; }
  if (key === 'result') return boosterResult(item);
  if (key === 'daysLeft'){
    if (!item.lockup_end) return -Infinity;
    return Math.ceil((new Date(item.lockup_end + 'T00:00:00') - startOfToday()) / 86400000);
  }
  const v = item[key];
  return (v === undefined || v === null) ? '' : v;
}
function applySort(list, key, dir){
  if (!key || !list) return list ? list.slice() : [];
  const isNum = NUM_KEYS.has(key);
  return list.slice().sort((a, b) => {
    let va = sortVal(a, key), vb = sortVal(b, key);
    let r;
    if (isNum){
      va = Number(va) || 0; vb = Number(vb) || 0;
      r = va - vb;
    } else {
      va = String(va).toLowerCase(); vb = String(vb).toLowerCase();
      r = va < vb ? -1 : (va > vb ? 1 : 0);
    }
    return dir === 'asc' ? r : -r;
  });
}
function toggleSort(page, key){
  const st = sortState[page] || {key:null, dir:'asc'};
  if (st.key === key) st.dir = st.dir === 'asc' ? 'desc' : 'asc';
  else { st.key = key; st.dir = 'asc'; }
  sortState[page] = st;
  return st;
}
function bindSortable(container, page){
  if (!container) return;
  container.querySelectorAll('th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      toggleSort(page, th.dataset.sortkey);
      if (window.onSort) window.onSort();
    });
  });
}

/* =========================================================
   DATA LAYER — Supabase OR local demo storage
   ========================================================= */
const memStore = { accounts:[], campaigns:[], boosters:[] };

function readDemo(){
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch(e){}
  return null;
}
function writeDemo(d){
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch(e){ /* sandbox: memory only */ }
}
function persistDemo(){ writeDemo({accounts:state.accounts, campaigns:state.campaigns, boosters:state.boosters}); }

function demoSeed(){
  const S = [
    { name:'Alpha', campaigns:[['OpenEden · Alpha Points','2026-05-12',250,15,610,'Airdrop'],['Mitosis TGE','2026-06-03',400,24,860,'Airdrop'],['EigenLayer Airdrop','2026-04-18',300,18,520,'Airdrop']],
      boosters:[['OpenEden',120,100,6,280,'2026-08-15','locked'],['Sui Boost',45,150,9,0,'2026-07-01','missed']] },
    { name:'Beta', campaigns:[['Solayer Points','2026-06-20',350,21,745,'Airdrop'],['Lido wstETH Quest','2026-05-02',200,12,380,'Staking'],['Lombard Babylon','2026-06-28',500,30,900,'Staking']],
      boosters:[['Mitosis',90,120,8,410,'2026-07-20','claimed'],['Nubit',60,80,5,150,'2026-08-10','locked']] },
    { name:'Gamma', campaigns:[['Morpho Vault','2026-07-02',150,9,260,'DeFi'],['BNB Greenfield','2026-03-14',100,6,40,'Other']],
      boosters:[['OpenEden',200,200,12,520,'2026-08-01','claimed']] },
    { name:'Delta', campaigns:[['Babylon Staking','2026-07-11',600,36,1050,'Staking'],['EigenLayer Points','2026-02-21',275,16,490,'Airdrop']],
      boosters:[['Sui Boost',75,90,6,200,'2026-08-30','locked'],['Solayer',30,60,4,0,'2026-06-15','missed']] },
    { name:'Epsilon', campaigns:[['Celestia Modular','2026-06-09',320,19,610,'L1 / L2']],
      boosters:[['Nubit',140,110,7,300,'2026-07-10','claimed'],['Mitosis',55,70,5,180,'2026-09-15','locked']] },
  ];
  const accounts = [], campaigns = [], boosters = [];
  const ts = new Date().toISOString();
  S.forEach(acc => {
    const aid = uid();
    accounts.push({id:aid, user_id:'demo', name:acc.name, created_at:ts});
    acc.campaigns.forEach(c => campaigns.push({id:uid(), user_id:'demo', account_id:aid, name:c[0], date:c[1], investment:c[2], fee:c[3], revenue:c[4], category:c[5]||'', created_at:ts}));
    acc.boosters.forEach(b => boosters.push({id:uid(), user_id:'demo', account_id:aid, project:b[0], alpha_points:b[1], invested:b[2], fee:b[3], reward_value:b[4], lockup_end:b[5], status:b[6], created_at:ts}));
  });
  return {accounts, campaigns, boosters};
}

const api = {
  mode: 'demo',
  async loadAll(){
    if (api.mode === 'supabase'){
      const [{data:a,e:e1},{data:c,e:e2},{data:b,e:e3}] = await Promise.all([
        sb.from('accounts').select('*').order('created_at'),
        sb.from('campaigns').select('*').order('created_at'),
        sb.from('boosters').select('*').order('created_at')
      ]);
      if (e1||e2||e3) throw new Error(e1||e2||e3);
      return {accounts:a||[], campaigns:c||[], boosters:b||[]};
    }
    let d = readDemo();
    if (!d){ d = demoSeed(); writeDemo(d); }
    return d;
  },
  async insertMany(table, rows){
    if (api.mode === 'supabase'){
      const {data, error} = await sb.from(table).insert(rows).select();
      if (error) throw error;
      return data;
    }
    const ts = new Date().toISOString();
    const out = rows.map(r => { r.id = uid(); r.created_at = r.created_at || ts; return r; });
    state[table].push(...out);
    persistDemo();
    return out;
  },
  async insert(table, row){
    if (api.mode === 'supabase'){
      const {data, error} = await sb.from(table).insert(row).select().single();
      if (error) throw error;
      return data;
    }
    row.id = uid(); row.created_at = new Date().toISOString();
    // Persist a snapshot that includes the new row, WITHOUT touching state —
    // callers push the returned row into state exactly once (no duplicates).
    const snap = { accounts: state.accounts.slice(), campaigns: state.campaigns.slice(), boosters: state.boosters.slice() };
    snap[table] = snap[table].concat([row]);
    writeDemo(snap);
    return row;
  },
  async update(table, id, patch){
    if (api.mode === 'supabase'){
      const {error} = await sb.from(table).update(patch).eq('id', id);
      if (error) throw error;
      return;
    }
    const row = state[table].find(r => r.id === id);
    if (row) Object.assign(row, patch);
    persistDemo();
  },
  async remove(table, id){
    if (api.mode === 'supabase'){
      const {error} = await sb.from(table).delete().eq('id', id);
      if (error) throw error;
      return;
    }
    state[table] = state[table].filter(r => r.id !== id);
    persistDemo();
  }
};

/* =========================================================
   DERIVED DATA
   ========================================================= */
const campaignsFor = accId => state.campaigns.filter(c => c.account_id === accId);
const boostersFor = accId => state.boosters.filter(b => b.account_id === accId);

function netProfit(c){ return num(c.revenue) - num(c.fee); }
function boosterResult(b){
  const invested = num(b.invested), fee = num(b.fee), reward = num(b.reward_value);
  if (b.status === 'claimed') return reward - invested - fee;
  if (b.status === 'missed') return -(invested + fee);
  return 0;
}
function boosterLocked(b){ return b.status === 'locked' ? num(b.invested) : 0; }
function winRateOf(list){
  const total = list.length;
  if (!total) return 0;
  return list.filter(c => netProfit(c) > 0).length / total * 100;
}
function avgRoiOf(list){
  let inv = 0, prof = 0;
  list.forEach(c => { inv += num(c.investment); prof += netProfit(c); });
  return inv > 0 ? prof / inv * 100 : 0;
}
function projectedProfit(){
  return state.boosters
    .filter(b => b.status === 'locked')
    .reduce((s, b) => s + (num(b.reward_value) - num(b.invested) - num(b.fee)), 0);
}
function accountStats(accId){
  const list = campaignsFor(accId), bl = boostersFor(accId);
  const campaignProfit = list.reduce((s,c) => s + netProfit(c), 0);
  const campaignFees = list.reduce((s,c) => s + num(c.fee), 0);
  const boosterProfit = bl.reduce((s,b) => s + boosterResult(b), 0);
  const boosterFees = bl.reduce((s,b) => s + num(b.fee), 0);
  const inv = list.reduce((s,c) => s + num(c.investment), 0);
  const profit = campaignProfit + boosterProfit;
  return {
    count: list.length, boosterCount: bl.length,
    profit, fees: campaignFees + boosterFees,
    locked: bl.reduce((s,b) => s + boosterLocked(b), 0),
    winRate: winRateOf(list),
    roi: inv > 0 ? profit / inv * 100 : 0,
    feePct: inv > 0 ? (campaignFees + boosterFees) / inv * 100 : 0
  };
}
function totals(){
  const campaignProfit = state.campaigns.reduce((s,c) => s + netProfit(c), 0);
  const campaignFees = state.campaigns.reduce((s,c) => s + num(c.fee), 0);
  const invested = state.campaigns.reduce((s,c) => s + num(c.investment), 0);
  const boosterProfit = state.boosters.reduce((s,b) => s + boosterResult(b), 0);
  const boosterFees = state.boosters.reduce((s,b) => s + num(b.fee), 0);
  const locked = state.boosters.reduce((s,b) => s + boosterLocked(b), 0);
  const active = state.accounts.filter(a => campaignsFor(a.id).length > 0 || boostersFor(a.id).length > 0).length;
  const profit = campaignProfit + boosterProfit;
  return {
    profit, fees: campaignFees + boosterFees, invested,
    campaigns: state.campaigns.length, boosters: state.boosters.length, locked, activeAccounts: active,
    roi: invested > 0 ? profit / invested * 100 : 0,
    winRate: winRateOf(state.campaigns),
    wins: state.campaigns.filter(c => netProfit(c) > 0).length,
    projected: projectedProfit()
  };
}

/* =========================================================
   UI PRIMITIVES — toast, dialog, ripple, sync pill
   ========================================================= */
function showToast(msg, type='info'){
  const wrap = document.getElementById('snackWrap');
  if (!wrap) return;
  const icons = { success:ICONS.check, error:ICONS.error, info:ICONS.info };
  const el = document.createElement('div');
  el.className = 'snack ' + type;
  el.innerHTML = icons[type] + '<span class="msg">' + esc(msg) + '</span>';
  wrap.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 260); }, 3200);
}

function confirmDialog({title='Are you sure?', message='', confirmLabel='Delete', danger=true}){
  return new Promise(resolve => {
    const ov = document.getElementById('dialogOverlay');
    if (!ov){ resolve(true); return; }
    document.getElementById('dialogTitle').textContent = title;
    document.getElementById('dialogMsg').textContent = message;
    const btn = document.getElementById('dialogConfirm');
    btn.textContent = confirmLabel;
    btn.className = 'btn btn-text' + (danger ? ' btn-danger' : '');
    ov.classList.add('show');
    const done = val => { ov.classList.remove('show'); resolve(val); };
    btn.onclick = () => done(true);
    document.getElementById('dialogCancel').onclick = () => done(false);
    ov.onclick = e => { if (e.target === ov) done(false); };
    btn.focus();
  });
}

function attachRipple(el){
  if (!el) return;
  el.addEventListener('pointerdown', function(e){
    const r = this.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 1.1;
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.width = span.style.height = d + 'px';
    span.style.left = (e.clientX - r.left - d/2) + 'px';
    span.style.top = (e.clientY - r.top - d/2) + 'px';
    this.appendChild(span);
    setTimeout(() => span.remove(), 600);
  });
}

let syncTimeout = null;
function setSync(text, cls=''){
  const pill = document.getElementById('syncPill');
  const txt = document.getElementById('syncText');
  if (!pill || !txt) return;
  pill.className = 'sync-pill show' + (cls ? ' ' + cls : '');
  txt.textContent = text;
  clearTimeout(syncTimeout);
  if (cls !== 'saving'){
    syncTimeout = setTimeout(() => pill.classList.remove('show'), 2600);
  }
}

/* =========================================================
   THEME
   ========================================================= */
function applyTheme(){
  let t = null;
  try { t = localStorage.getItem(THEME_KEY); } catch(e){}
  const effective = (!t || t === 'system')
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : t;
  document.documentElement.dataset.theme = effective;
}
function setThemePreference(mode){
  try { localStorage.setItem(THEME_KEY, mode); } catch(e){}
  applyTheme();
}
function getThemePreference(){
  try { return localStorage.getItem(THEME_KEY) || 'system'; } catch(e){ return 'system'; }
}
function toggleTheme(){
  const cur = document.documentElement.dataset.theme;
  setThemePreference(cur === 'dark' ? 'light' : 'dark');
}

/* =========================================================
   NAV
   ========================================================= */
function highlightNav(page){
  document.querySelectorAll('.nav a, #mobileNav a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });
}

/* =========================================================
   AUTH
   ========================================================= */
function configureApi(){
  const cfg = window.SUPABASE_URL && window.SUPABASE_ANON_KEY
    && !String(window.SUPABASE_URL).includes('YOUR') && !String(window.SUPABASE_ANON_KEY).includes('YOUR');
  if (cfg && window.supabase){
    sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
    api.mode = 'supabase';
  } else {
    api.mode = 'demo';
  }
}

async function guard(){
  if (api.mode === 'demo'){
    try { if (localStorage.getItem(USER_KEY) === '1') return true; } catch(e){}
    location.href = 'index.html';
    return false;
  }
  const { data: { session } } = await sb.auth.getSession();
  if (session){ currentUser = session.user; return true; }
  location.href = 'index.html';
  return false;
}

function enterApp(user){
  currentUser = user;
  if (api.mode === 'demo'){
    try { localStorage.setItem(USER_KEY, '1'); } catch(e){}
  }
  location.href = 'dashboard.html';
}

async function signOut(){
  if (api.mode === 'supabase'){
    try { await sb.auth.signOut(); } catch(e){}
  }
  try { localStorage.removeItem(USER_KEY); } catch(e){}
  location.href = 'index.html';
}

/* admin check — only configured emails (or the demo owner) can see
   the Binance API section in Settings */
function isAdmin(){
  if (api.mode === 'demo') return true;                       // single local user = owner
  if (!currentUser) return false;
  const list = (window.ADMIN_EMAILS || []).map(e => String(e).trim().toLowerCase());
  return list.includes(String(currentUser.email || '').trim().toLowerCase());
}

function resetDemo(){
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ENTRIES_KEY);
    localStorage.removeItem(TGE_KEY);
    localStorage.removeItem(SUB_KEY);
    localStorage.removeItem(SUGG_KEY);
  } catch(e){}
  location.href = 'index.html';
}

async function loadAllData(){
  const d = await api.loadAll();
  state.accounts = dedupe(d.accounts || []);
  state.campaigns = dedupe(d.campaigns || []);
  state.boosters = dedupe(d.boosters || []);
  // clean up any duplicates a pre-fix version may have stored (same id pushed twice)
  if (api.mode === 'demo'){
    const before = JSON.stringify(d);
    const after = JSON.stringify({accounts:state.accounts, campaigns:state.campaigns, boosters:state.boosters});
    if (before !== after) persistDemo();
  }
  if (state.accounts.length === 0 && api.mode === 'supabase'){
    const seed = Array.from({length:10}, (_,i) => ({ user_id: currentUser.id, name: 'Account ' + (i+1) }));
    state.accounts = await api.insertMany('accounts', seed);
  }
  // v3 datasets (daily P&L entries + TGE events)
  try {
    state.entries = dedupe(await loadEntries());
    state.tge = dedupe(await loadTGE());
  } catch(err){ console.error('v3 data load error', err); }
}

function dedupe(arr){
  const seen = new Set();
  return arr.filter(r => { if (!r || !r.id || seen.has(r.id)) return false; seen.add(r.id); return true; });
}

/* selected account helpers (shared across pages) */
function persistSelectedAccount(){
  try { localStorage.setItem(ACC_KEY, selectedAccountId || ''); } catch(e){}
}
function applySelectedAccount(){
  let saved = null;
  try { saved = localStorage.getItem(ACC_KEY); } catch(e){}
  selectedAccountId = state.accounts.some(a => a.id === saved) ? saved : (state.accounts[0] ? state.accounts[0].id : null);
}
function selectAccount(id){
  selectedAccountId = id;
  persistSelectedAccount();
}

/* =========================================================
   ACCOUNT CHIPS (shared by campaigns / boosters pages)
   ========================================================= */
function renderChips(){
  const wrap = document.getElementById('chips');
  if (!wrap) return;
  const countEl = document.getElementById('accountCount');
  const html = state.accounts.map(a => {
    const s = accountStats(a.id);
    const cls = s.profit>0?'pos':(s.profit<0?'neg':'neu');
    const dotColor = s.profit>0?'var(--green)':(s.profit<0?'var(--red)':'var(--text-faint)');
    const active = a.id === selectedAccountId ? 'active' : '';
    return `<div class="chip ${active}" data-id="${a.id}" role="button" tabindex="0">
      <span class="avatar">${esc(a.name.charAt(0).toUpperCase() || '?')}</span>
      <input class="name" value="${esc(a.name)}" data-rename="${a.id}" title="Click to rename" aria-label="Account name">
      <span class="mini ${cls}">${fmt(s.profit)}</span>
      <span class="dot" style="background:${dotColor}" title="${s.count} campaigns · ${s.boosterCount} boosters"></span>
      <button class="chip-del" data-delacc="${a.id}" title="Remove account" aria-label="Remove account">${ICONS.trash}</button>
    </div>`;
  }).join('') + `<button class="chip-add" id="addAccountBtn">${ICONS.plus} Add account</button>`;

  wrap.innerHTML = html;
  if (countEl) countEl.textContent = state.accounts.length + ' account' + (state.accounts.length===1?'':'s');

  wrap.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', e => {
      if (e.target.dataset.rename !== undefined || e.target.dataset.delacc !== undefined) return;
      selectAccount(chip.dataset.id);
      renderChips();
      if (window.onAccountChange) window.onAccountChange();
    });
    chip.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); chip.click(); }
    });
    attachRipple(chip);
  });

  wrap.querySelectorAll('[data-rename]').forEach(inp => {
    inp.addEventListener('click', e => e.stopPropagation());
    inp.addEventListener('change', e => {
      const acc = state.accounts.find(a => a.id === e.target.dataset.rename);
      const v = e.target.value.trim();
      if (!v){ e.target.value = acc.name; return; }
      acc.name = v;
      scheduleSave('accounts', acc.id, {name:v});
      renderChips();
      if (window.onAccountChange) window.onAccountChange();
    });
  });

  wrap.querySelectorAll('[data-delacc]').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); deleteAccount(e.target.closest('.chip').dataset.id); });
  });

  const addBtn = document.getElementById('addAccountBtn');
  addBtn.addEventListener('click', addAccount);
  attachRipple(addBtn);
}

async function addAccount(){
  if (busy.accounts) return;               // ignore double-clicks
  busy.accounts = true;
  const name = 'Account ' + (state.accounts.length + 1);
  setSync('adding…','saving');
  try {
    const data = await api.insert('accounts', { user_id: currentUser ? currentUser.id : 'demo', name });
    state.accounts.push(data);
    selectAccount(data.id);
    setSync('saved','saved');
    renderChips();
    if (window.onAccountChange) window.onAccountChange();
  } catch(err){ console.error(err); setSync('add failed','error'); showToast('Could not add account','error'); }
  busy.accounts = false;
}

async function deleteAccount(id){
  if (state.accounts.length <= 1){ showToast('You need at least one account', 'error'); return; }
  const acc = state.accounts.find(a => a.id === id);
  const count = campaignsFor(id).length, bcount = boostersFor(id).length;
  const msg = (count + bcount) > 0
    ? `Remove “${acc.name}”? This will also delete its ${count} campaign(s) and ${bcount} booster campaign(s).`
    : `Remove “${acc.name}”?`;
  if (!await confirmDialog({ title:'Remove account', message:msg, confirmLabel:'Remove' })) return;

  try {
    await api.remove('accounts', id);
    if (api.mode === 'demo'){
      state.campaigns = state.campaigns.filter(c => c.account_id !== id);
      state.boosters = state.boosters.filter(b => b.account_id !== id);
      persistDemo();
    } else {
      state.campaigns = state.campaigns.filter(c => c.account_id !== id);
      state.boosters = state.boosters.filter(b => b.account_id !== id);
    }
    state.accounts = state.accounts.filter(a => a.id !== id);
    if (selectedAccountId === id) selectAccount(state.accounts[0].id);
    setSync('saved','saved');
    renderChips();
    if (window.onAccountChange) window.onAccountChange();
  } catch(err){ console.error(err); setSync('delete failed','error'); showToast('Could not delete account','error'); }
}

function emptyRow(colspan, title, sub){
  return `<tr><td colspan="${colspan}"><div class="empty-state">
    ${ICONS.inbox}<div class="e-title">${esc(title)}</div>
    ${sub ? `<div class="e-sub">${sub}</div>` : ''}
  </div></td></tr>`;
}

/* =========================================================
   LOCK-UP COUNTDOWN + ALERTS
   ========================================================= */
function daysLeftInfo(b){
  if (!b.lockup_end) return {txt:'—', cls:'neu'};
  const end = new Date(b.lockup_end + 'T00:00:00');
  const days = Math.ceil((end - startOfToday()) / 86400000);
  if (days < 0) return {txt:'ended', cls:'neg'};
  if (days === 0) return {txt:'today', cls:'c-green'};
  if (days <= 3) return {txt:days + 'd', cls:'c-red'};
  if (days <= 7) return {txt:days + 'd', cls:'c-amber'};
  return {txt:days + 'd', cls:'neu'};
}
function lockupAlerts(){
  return state.boosters
    .filter(b => b.status === 'locked' && b.lockup_end)
    .map(b => ({ b, d: daysLeftInfo(b), days: sortVal(b, 'daysLeft') }))
    .filter(x => x.days <= 3);
}
function lockupBannerHtml(){
  const alerts = lockupAlerts();
  if (!alerts.length) return '';
  const parts = alerts.map(x => {
    const how = x.days < 0 ? 'lock-up ended' : (x.days === 0 ? 'ends today' : x.days + ' day' + (x.days === 1 ? '' : 's') + ' left');
    const acc = state.accounts.find(a => a.id === x.b.account_id);
    return `<b>${esc(x.b.project || 'Untitled')}</b>${acc ? ' · ' + esc(acc.name) : ''} (${how})`;
  });
  return `<div class="alert-banner">${ICONS.info} Lock-up ending soon: ${parts.join(', ')}</div>`;
}

/* =========================================================
   QUICK PROFIT CALCULATOR
   ========================================================= */
function openCalc(){
  if (document.getElementById('calcOverlay')){
    document.getElementById('calcOverlay').style.display = 'flex';
    document.getElementById('calcInv').focus();
    return;
  }
  const ov = document.createElement('div');
  ov.id = 'calcOverlay';
  ov.className = 'calc-overlay';
  ov.innerHTML = `
    <div class="dialog calc-dialog" role="dialog" aria-modal="true">
      <h3>Profit calculator</h3>
      <p>Estimate profit & ROI instantly.</p>
      <div class="calc-grid">
        <label>Invested (USDT)
          <input id="calcInv" type="number" step="0.01" value="100">
        </label>
        <label>ROI %
          <input id="calcRoi" type="number" step="0.1" value="50">
        </label>
      </div>
      <div class="calc-result" id="calcRes">$50.00</div>
      <div class="dialog-actions">
        <button class="btn btn-text" id="calcClose">Close</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  const upd = () => {
    const inv = num(document.getElementById('calcInv').value);
    const roi = num(document.getElementById('calcRoi').value);
    const profit = inv * roi / 100;
    const res = document.getElementById('calcRes');
    const abs = Math.abs(profit).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2});
    res.textContent = (profit < 0 ? '-' : '') + '$' + abs;
    res.className = 'calc-result ' + (profit >= 0 ? 'pos' : 'neg');
  };
  ov.querySelectorAll('input').forEach(i => i.addEventListener('input', upd));
  ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
  document.getElementById('calcClose').addEventListener('click', () => ov.remove());
  document.addEventListener('keydown', function esc(e){
    if (e.key === 'Escape' && document.getElementById('calcOverlay')){
      document.getElementById('calcOverlay').remove();
      document.removeEventListener('keydown', esc);
    }
  });
  upd();
  document.getElementById('calcInv').focus();
}

/* =========================================================
   KEYBOARD SHORTCUTS
   ========================================================= */
function bindKeys(actions){
  document.addEventListener('keydown', e => {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === '/'){
      e.preventDefault();
      const s = document.getElementById('searchInput');
      if (s) s.focus();
    } else if (k === 'a' && actions.a){
      e.preventDefault(); actions.a();
    } else if (k === 'b' && actions.b){
      e.preventDefault(); actions.b();
    } else if (k === 'c' && actions.c){
      e.preventDefault(); actions.c();
    } else if (k === '?'){
      e.preventDefault();
      showToast('Shortcuts — / search · A add · B booster · C calculator', 'info');
    }
  });
}

/* =========================================================
   SAVING / EXPORT / BACKUP
   ========================================================= */
function scheduleSave(table, id, patch){
  const key = table + ':' + id + ':' + Object.keys(patch).sort().join(',');
  clearTimeout(saveTimers[key]);
  setSync('saving…','saving');
  saveTimers[key] = setTimeout(async () => {
    try { await api.update(table, id, patch); setSync('saved','saved'); }
    catch(err){ console.error(err); setSync('save failed','error'); }
  }, 500);
}

function exportCSV(){
  const rows = [['Account','Campaign','Category','Date','Fee Paid','Revenue','Net Profit']];
  state.accounts.forEach(a => {
    campaignsFor(a.id).forEach(c => {
      const np = netProfit(c);
      rows.push([a.name, c.name||'', c.category||'', c.date||'', num(c.fee), num(c.revenue), np.toFixed(2)]);
    });
  });
  rows.push([]);
  rows.push(['Account','Booster Project','Alpha Points','Locked','Fee','Est. Reward','Lock-up Ends','Status','Result']);
  state.accounts.forEach(a => {
    boostersFor(a.id).forEach(b => {
      const result = boosterResult(b);
      rows.push([a.name, b.project||'', num(b.alpha_points), num(b.invested), num(b.fee), num(b.reward_value), b.lockup_end||'', b.status||'', b.status==='locked' ? 'pending' : result.toFixed(2)]);
    });
  });
  const csv = rows.map(r => r.map(cell => '"' + String(cell).replace(/"/g,'""') + '"').join(',')).join('\n');
  downloadBlob(new Blob([csv], {type:'text/csv'}), 'campaign-ledger.csv');
  showToast('Exported campaign-ledger.csv', 'success');
}

function downloadBackup(){
  const json = JSON.stringify({accounts:state.accounts, campaigns:state.campaigns, boosters:state.boosters}, null, 2);
  downloadBlob(new Blob([json], {type:'application/json'}), 'campaign-ledger-backup.json');
  showToast('Backup downloaded', 'success');
}

function downloadBlob(blob, filename){
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

async function restoreBackup(file){
  const text = await file.text();
  const data = JSON.parse(text);
  if (!Array.isArray(data.accounts) || !Array.isArray(data.campaigns) || !Array.isArray(data.boosters)){
    throw new Error('Invalid backup file');
  }
  setSync('restoring…','saving');
  if (api.mode === 'demo'){
    writeDemo(data);
  } else {
    const uidMap = {};
    const accs = await api.insertMany('accounts', data.accounts.map(a => ({ user_id: currentUser.id, name: a.name || 'Account' })));
    accs.forEach((n, i) => { uidMap[data.accounts[i].id] = n.id; });
    const fallback = accs[0] ? accs[0].id : null;
    if (data.campaigns.length){
      await api.insertMany('campaigns', data.campaigns.map(c => ({
        user_id: currentUser.id, account_id: uidMap[c.account_id] || fallback, name: c.name||'',
        category: c.category||'', date: c.date||null, investment: num(c.investment), fee: num(c.fee), revenue: num(c.revenue)
      })));
    }
    if (data.boosters.length){
      await api.insertMany('boosters', data.boosters.map(b => ({
        user_id: currentUser.id, account_id: uidMap[b.account_id] || fallback, project: b.project||'',
        alpha_points: num(b.alpha_points), invested: num(b.invested), fee: num(b.fee),
        reward_value: num(b.reward_value), lockup_end: b.lockup_end||null, status: b.status||'locked'
      })));
    }
  }
  setSync('saved','saved');
  location.reload();
}

/* =========================================================
   SHARED PAGE BOOTSTRAP
   ========================================================= */
function initCommon(page){
  initPreloader();
  applyTheme();
  configureApi();
  highlightNav(page || '');
  // theme toggle button(s)
  const tt = document.getElementById('themeToggle');
  if (tt) tt.addEventListener('click', toggleTheme);
  const gt = document.getElementById('gateThemeToggle');
  if (gt) gt.addEventListener('click', toggleTheme);
  const so = document.getElementById('signOutBtn');
  if (so) so.addEventListener('click', signOut);
  // mobile menu
  const menuBtn = document.getElementById('menuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (menuBtn && mobileNav){
    const closeMenu = () => { mobileNav.classList.remove('open'); menuBtn.classList.remove('active'); };
    menuBtn.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
      menuBtn.classList.toggle('active');
    });
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    document.addEventListener('click', e => {
      if (mobileNav.classList.contains('open') && !mobileNav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  }
  // ripples
  document.querySelectorAll('.btn-filled, .btn-tonal, .btn-outline, .btn-text, .add-row, .chip-add, .btn-danger').forEach(attachRipple);
}

/* ---------- preloader ---------- */
function initPreloader(){
  const el = document.getElementById('preloader');
  if (!el) return;
  let minDone = false, loadDone = false;
  const hide = () => {
    if (el.classList.contains('done')) return;
    el.classList.add('done');
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 600);
  };
  setTimeout(() => { minDone = true; if (loadDone) hide(); }, 1000);
  const onLoad = () => { loadDone = true; if (minDone) hide(); };
  if (document.readyState === 'complete') onLoad();
  else window.addEventListener('load', onLoad);
  setTimeout(hide, 3500); // safety net
}

/* shared ticker + summary cards (dashboard) */
function renderTicker(){
  const el = document.getElementById('tickerTrack');
  if (!el) return;
  const t = totals();
  const best = state.accounts
    .map(a => ({a, s:accountStats(a.id)}))
    .sort((x,y) => y.s.profit - x.s.profit)[0];
  const parts = [
    `<span>TOTAL NET PROFIT <b>${fmt(t.profit)}</b></span>`,
    `<span>CAMPAIGNS JOINED <b>${t.campaigns}</b></span>`,
    `<span>TOTAL FEES PAID <b>${fmt(t.fees)}</b></span>`,
    `<span>PROJECTED UNLOCK PROFIT <b>${fmt(t.projected)}</b></span>`,
    `<span>ACTIVE ACCOUNTS <b>${t.activeAccounts}/${state.accounts.length}</b></span>`,
    `<span>BOOSTER CAMPAIGNS <b>${t.boosters}</b></span>`,
    `<span>LOCKED IN BOOSTERS <b>${fmt(t.locked)}</b></span>`,
    best ? `<span>TOP ACCOUNT <b>${esc(best.a.name)} · ${fmt(best.s.profit)}</b></span>` : ''
  ].join('');
  el.innerHTML = parts + parts;
  requestAnimationFrame(() => {
    const singleWidth = el.scrollWidth / 2;
    const duration = Math.max(8, singleWidth / 55);
    el.style.animationDuration = duration + 's';
  });
}

function renderCards(){
  const wrap = document.getElementById('summaryCards');
  if (!wrap) return;
  const t = totals();
  const cards = [
    { icon:'trendUp', iconCls:'green', label:'Total net profit',
      value: fmt(t.profit), cls: t.profit>0?'pos':(t.profit<0?'neg':'neu'),
      sub:`across ${t.activeAccounts}/${state.accounts.length} active accounts` },
    { icon:'flag', iconCls:'indigo', label:'Campaigns joined',
      value: String(t.campaigns), cls:'neu', sub:`+ ${t.boosters} booster campaigns` },
    { icon:'wallet', iconCls:'red', label:'Total fees paid',
      value: fmt(t.fees), cls:'neg', sub:'across all campaigns & boosters' },
    { icon:'lock', iconCls:'amber', label:'Locked in boosters',
      value: fmt(t.locked), cls:'neu', sub:'waiting for lock-up to end' },
    { icon:'bolt', iconCls:'indigo', label:'Projected unlock profit',
      value: fmt(t.projected), cls: t.projected>=0?'pos':'neg', sub:'from locked boosters' },
  ];
  wrap.innerHTML = cards.map(c => `
    <div class="stat-card">
      <div class="stat-icon ${c.iconCls}">${ICONS[c.icon]}</div>
      <div>
        <div class="stat-label">${c.label}</div>
        <div class="stat-value ${c.cls}">${c.value}</div>
        <div class="stat-sub">${c.sub}</div>
      </div>
    </div>`).join('');
}

/* shared footer state (mode badge) */
function applyFooter(){
  const badge = document.getElementById('demoBadge');
  const reset = document.getElementById('resetDemoBtn');
  const note = document.getElementById('footerNote');
  if (!note) return;
  if (api.mode === 'supabase'){
    note.textContent = 'Campaign Ledger · synced with Supabase · USDT';
    if (badge) badge.style.display = 'none';
    if (reset) reset.style.display = 'none';
  } else {
    note.textContent = 'Campaign Ledger · demo mode (no cloud) · configure config.js for sync';
    if (badge) badge.style.display = 'inline-flex';
    if (reset) reset.style.display = '';
    if (reset) reset.addEventListener('click', resetDemo);
  }
}

/* =========================================================
   PART 2 — v3 features: market data, calendar entries,
   TGE archive, points calculator, practice, subscribe,
   suggestions, Binance API settings
   ========================================================= */

/* ---------- extra storage keys ---------- */
const ENTRIES_KEY = 'cl-demo-entries';
const TGE_KEY = 'cl-demo-tge';
const BINANCE_KEY = 'cl-binance';
const SUB_KEY = 'cl-subscribers';
const SUGG_KEY = 'cl-suggestions';

/* state extensions (not in demo blob — separate keys) */
state.entries = state.entries || [];
state.tge = state.tge || [];

/* ---------- community links (edit these to your channels) ---------- */
const COMMUNITY = {
  telegram: 'https://t.me/',
  discord: 'https://discord.gg/',
  twitter: 'https://x.com/'
};

/* ---------- generic live fetch (never throws) ---------- */
async function liveFetch(url){
  try {
    const r = await fetch(url, {headers:{accept:'application/json'}});
    if (!r.ok) return null;
    return await r.json();
  } catch(e){ return null; }
}

/* =========================================================
   BINANCE API SETTINGS
   ========================================================= */
function getBinanceCfg(){
  try { const raw = localStorage.getItem(BINANCE_KEY); if (raw) return JSON.parse(raw); } catch(e){}
  return { apiKey:'', secret:'', enabled:false };
}
function saveBinanceCfg(cfg){
  try { localStorage.setItem(BINANCE_KEY, JSON.stringify(cfg)); } catch(e){}
}
function maskKey(k){ if (!k) return ''; return k.length <= 8 ? '•'.repeat(k.length) : k.slice(0,4) + '••••••••' + k.slice(-4); }
async function testBinance(){
  // Public endpoints don't need the key. Private (account) endpoints need a
  // server-side proxy because the browser can't sign requests to Binance.
  const ping = await liveFetch('https://api.binance.com/api/v3/ping');
  const time = await liveFetch('https://api.binance.com/api/v3/time');
  return { reachable: !!ping, serverTime: time ? time.serverTime : null };
}

/* =========================================================
   MARKET DATA (public Binance endpoints + offline fallback)
   ========================================================= */
const MARKET_MAJORS = [
  ['BTC','Bitcoin'],['ETH','Ethereum'],['BNB','BNB'],['SOL','Solana'],['XRP','XRP'],['DOGE','Dogecoin'],
  ['ADA','Cardano'],['AVAX','Avalanche'],['LINK','Chainlink'],['ARB','Arbitrum'],['OP','Optimism'],
  ['SUI','Sui'],['TON','Toncoin'],['DOT','Polkadot'],['LTC','Litecoin'],['BCH','Bitcoin Cash'],
  ['ATOM','Cosmos'],['NEAR','NEAR'],['APT','Aptos'],['INJ','Injective'],['SEI','Sei'],['TIA','Celestia'],
  ['FIL','Filecoin'],['AAVE','Aave']
];
const MARKET_ALPHA = [
  ['QUID','Squid'],['GRVT','GRVT'],['AEON','AEON'],['CAP','Cap'],['NES','Nesa'],['ARX','Arcium'],
  ['RE','Re Protocol'],['H','Humanity'],['CTR','Citrea'],['SLX','Solstice'],['ZEST','Zest Protocol'],
  ['PHAROS','Pharos'],['SHARE','ShareX'],['BILL','Billions Network'],['OPG','OpenGradient'],['CHIP','USD.AI']
];
const MARKET_FALLBACK = {
  BTC:65034, ETH:1919.08, BNB:598, SOL:150.4, XRP:2.11, DOGE:0.125, ADA:0.92, AVAX:28.5, LINK:14.2,
  ARB:0.62, OP:1.61, SUI:3.24, TON:3.65, DOT:5.42, LTC:92.1, BCH:341, ATOM:5.85, NEAR:4.25, APT:6.12,
  INJ:12.4, SEI:0.325, TIA:3.14, FIL:4.52, AAVE:181,
  QUID:0.09106, GRVT:0.30237, AEON:0.05878, CAP:0.03687, NES:0.21063, ARX:0.13618, RE:0.42027,
  H:0.07494, CTR:0.00823, SLX:0.08483, ZEST:0.17684, PHAROS:0.39292, SHARE:0.30462, BILL:0.02439,
  OPG:0.09640, CHIP:0.02470
};
const MARKET_FALLBACK_CHG = {
  BTC:0.15, ETH:0.27, QUID:0.23, GRVT:-1.62, AEON:11.35, CAP:1.74, NES:3.49, ARX:-3.5, RE:10.42,
  H:-8.66, CTR:4.79, SLX:-0.05, ZEST:-17.14, PHAROS:-0.55, SHARE:-12.11, BILL:1.91, OPG:2.95, CHIP:-1.23
};
async function fetchTicker(symbols){
  const out = {};
  for (let i = 0; i < symbols.length; i += 20){
    const chunk = symbols.slice(i, i + 20);
    const q = JSON.stringify(chunk.map(s => s + 'USDT'));
    const data = await liveFetch('https://api.binance.com/api/v3/ticker/24hr?symbols=' + encodeURIComponent(q));
    if (Array.isArray(data)){
      data.forEach(t => {
        out[t.symbol.replace('USDT','')] = { price: parseFloat(t.lastPrice), chg: parseFloat(t.priceChangePercent) };
      });
    }
  }
  return out;
}
function marketRows(live){
  live = live || {};
  return [...MARKET_MAJORS, ...MARKET_ALPHA].map(([sym, name]) => {
    const lt = live[sym];
    return {
      sym, name,
      price: lt ? lt.price : (MARKET_FALLBACK[sym] !== undefined ? MARKET_FALLBACK[sym] : 0),
      chg: lt ? lt.chg : (MARKET_FALLBACK_CHG[sym] !== undefined ? MARKET_FALLBACK_CHG[sym] : 0),
      live: !!lt
    };
  });
}
function avatarColor(str){
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  const hues = [[26,115,232],[124,77,255],[0,172,146],[242,139,130],[250,176,5],[217,48,37],[91,99,195],[24,128,56]];
  const c = hues[h % hues.length];
  return 'rgb(' + c.join(',') + ')';
}
async function renderMarketStrip(){
  const el = document.getElementById('marketStrip');
  if (!el) return;
  // fear & greed
  let fg = null;
  const fgRaw = await liveFetch('https://api.alternative.me/fng/?limit=1');
  if (fgRaw && fgRaw.data && fgRaw.data[0]){
    fg = { value: parseInt(fgRaw.data[0].value,10) || 0, cls: fgRaw.data[0].value_classification || 'Neutral' };
  } else {
    fg = { value: 30, cls: 'Fear' };
  }
  const fgColor = fg.value <= 25 ? 'var(--red)' : (fg.value <= 45 ? 'var(--amber)' : (fg.value <= 60 ? 'var(--gold)' : 'var(--green)'));
  // btc/eth
  const tick = await fetchTicker(['BTC','ETH']);
  const btc = tick.BTC || { price: MARKET_FALLBACK.BTC, chg: MARKET_FALLBACK_CHG.BTC || 0 };
  const eth = tick.ETH || { price: MARKET_FALLBACK.ETH, chg: MARKET_FALLBACK_CHG.ETH || 0 };
  const live = !!(tick.BTC || tick.ETH);
  const chgCls = v => v >= 0 ? 'pos' : 'neg';
  el.innerHTML = `
    <div class="mstrip">
      <div class="m-label">Market Sentiment</div>
      <div class="m-value"><span class="fg-dot" style="background:${fgColor}"></span>${fg.value} <span style="font-size:13px;color:var(--text-dim)">/ 100</span></div>
      <div class="m-sub">${esc(fg.cls)}${live ? ' · updated now' : ' · demo data'}</div>
    </div>
    <div class="mstrip">
      <div class="m-label">₿ BTC</div>
      <div class="m-value">$${btc.price.toLocaleString(undefined,{maximumFractionDigits:2})}</div>
      <div class="m-sub"><span class="chg ${chgCls(btc.chg)}">${btc.chg >= 0 ? '+' : ''}${btc.chg.toFixed(2)}%</span></div>
    </div>
    <div class="mstrip">
      <div class="m-label">Ξ ETH</div>
      <div class="m-value">$${eth.price.toLocaleString(undefined,{maximumFractionDigits:2})}</div>
      <div class="m-sub"><span class="chg ${chgCls(eth.chg)}">${eth.chg >= 0 ? '+' : ''}${eth.chg.toFixed(2)}%</span></div>
    </div>`;
}

/* =========================================================
   AIRDROP FEED (demo data — replace with live sources later)
   ========================================================= */
const AIRDROPS_DEMO = [
  { name:'OpenEden', status:'today', points:120, meta:'Alpha Points drop 12:00 UTC' },
  { name:'Mitosis', status:'upcoming', date:'2026-08-11', points:90, meta:'Snapshot 10 Aug' },
  { name:'Nubit', status:'upcoming', date:'2026-08-15', points:60, meta:'Task phase open' },
  { name:'Solayer', status:'upcoming', date:'2026-08-18', points:75, meta:'TGE soon' }
];
function renderAirdropFeed(){
  const el = document.getElementById('airdropBody');
  if (!el) return;
  const today = AIRDROPS_DEMO.filter(a => a.status === 'today');
  const upcoming = AIRDROPS_DEMO.filter(a => a.status === 'upcoming');
  const card = a => `
    <div class="airdrop-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span class="a-name">${esc(a.name)}</span>
        <span class="${a.status === 'today' ? 'badge-today' : 'badge-upcoming'}">${a.status === 'today' ? 'Active today' : 'Upcoming'}</span>
      </div>
      <div class="a-meta"><span>${esc(a.meta)}</span>${a.date ? `<span>${esc(a.date)}</span>` : ''}</div>
      <div class="a-pts">${num(a.points)} pts</div>
    </div>`;
  el.innerHTML = `<div class="airdrop-grid">${today.map(card).join('')}${upcoming.map(card).join('')}</div>`;
}

/* =========================================================
   SUBSCRIBE + COMMUNITY
   ========================================================= */
function getSubscribers(){
  try { const raw = localStorage.getItem(SUB_KEY); return raw ? JSON.parse(raw) : []; } catch(e){ return []; }
}
async function subscribeEmail(email){
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email.';
  if (api.mode === 'supabase'){
    try {
      const {error} = await sb.from('subscribers').insert({ user_id: currentUser.id, email });
      if (error) throw error;
      return 'Subscribed!';
    } catch(e){ console.error(e); return 'Could not subscribe (cloud error).'; }
  }
  const list = getSubscribers();
  if (list.some(s => s.email === email)) return 'Already subscribed.';
  list.push({ email, at: new Date().toISOString() });
  try { localStorage.setItem(SUB_KEY, JSON.stringify(list)); } catch(e){}
  return 'Subscribed!';
}
function renderCommunity(){
  const el = document.getElementById('communitySlot');
  if (!el) return;
  el.innerHTML = `
    <div class="comm-row" style="margin-bottom:16px;">
      <a class="comm-btn tg" href="${esc(COMMUNITY.telegram)}" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.04 15.51 8.9 19.4c.95 0 1.36-.4 1.85-.89l.89-.86 3.9 2.87c.71.4 1.22.19 1.41-.66l2.56-12.1c.23-1.06-.38-1.46-1.08-1.2L2.9 9.67c-1.03.4-1.01 1.02-.18 1.28l3.36 1.05 7.79-4.92c.37-.22.71-.1.43.13l-6.31 5.72-.24 2.37z"/></svg>
        Telegram
      </a>
      <a class="comm-btn dc" href="${esc(COMMUNITY.discord)}" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.32 4.37a19.8 19.8 0 0 0-4.93-1.51 13.8 13.8 0 0 0-.64 1.28 18.3 18.3 0 0 0-5.5 0 12.6 12.6 0 0 0-.64-1.28c-1.71.29-3.37.8-4.93 1.51A20.3 20.3 0 0 0 .1 18.06a19.9 19.9 0 0 0 6.07 3.07c.49-.66.93-1.37 1.3-2.1a12.8 12.8 0 0 1-2.05-.98c.17-.12.34-.25.5-.38a14.2 14.2 0 0 0 12.16 0c.16.13.33.26.5.38-.65.39-1.34.71-2.05.98.37.73.81 1.44 1.3 2.1a19.8 19.8 0 0 0 6.07-3.07 20.3 20.3 0 0 0-2.58-13.69zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42s.95-2.42 2.16-2.42 2.18 1.09 2.16 2.42c0 1.34-.95 2.42-2.16 2.42zm7.96 0c-1.18 0-2.16-1.08-2.16-2.42s.95-2.42 2.16-2.42 2.18 1.09 2.16 2.42c0 1.34-.95 2.42-2.16 2.42z"/></svg>
        Discord
      </a>
      <a class="comm-btn tw" href="${esc(COMMUNITY.twitter)}" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.22-6.82-5.97 6.82H1.66l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"/></svg>
        Twitter / X
      </a>
    </div>
    <div class="subscribe-row">
      <input id="subEmail" type="email" placeholder="you@example.com — get early access to new TGEs & boosters" aria-label="Email">
      <button class="btn btn-filled" id="subBtn">Subscribe</button>
    </div>`;
  const btn = document.getElementById('subBtn');
  btn.addEventListener('click', async () => {
    const em = document.getElementById('subEmail').value.trim();
    const res = await subscribeEmail(em);
    showToast(res, res === 'Subscribed!' ? 'success' : 'error');
    if (res === 'Subscribed!') document.getElementById('subEmail').value = '';
  });
}

/* =========================================================
   DAILY P&L ENTRIES (calendar)
   ========================================================= */
async function loadEntries(){
  if (api.mode === 'supabase'){
    const {data, error} = await sb.from('daily_entries').select('*').order('date');
    if (error) throw error;
    return data || [];
  }
  try { const raw = localStorage.getItem(ENTRIES_KEY); return raw ? JSON.parse(raw) : []; } catch(e){ return []; }
}
async function saveEntryRow(entry){
  if (api.mode === 'supabase'){
    if (entry.id){
      const {error} = await sb.from('daily_entries').update(entry).eq('id', entry.id);
      if (error) throw error;
    } else {
      const {data, error} = await sb.from('daily_entries').insert(entry).select().single();
      if (error) throw error;
      return data;
    }
    return entry;
  }
  if (!entry.id) entry.id = uid();
  const i = state.entries.findIndex(e => e.id === entry.id);
  if (i >= 0) state.entries[i] = entry; else state.entries.push(entry);
  try { localStorage.setItem(ENTRIES_KEY, JSON.stringify(state.entries)); } catch(e){}
  return entry;
}
async function deleteEntryRow(id){
  if (api.mode === 'supabase'){
    const {error} = await sb.from('daily_entries').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  state.entries = state.entries.filter(e => e.id !== id);
  try { localStorage.setItem(ENTRIES_KEY, JSON.stringify(state.entries)); } catch(e){}
}
function entryNet(e){ return (num(e.profit) - num(e.loss)); }
function entryDayNet(dateStr){
  return state.entries.filter(e => e.date === dateStr).reduce((s,e) => s + entryNet(e), 0);
}

/* =========================================================
   TGE EVENTS (booster vesting archive)
   ========================================================= */
function tgeSeed(){
  return [
    { id:uid(), project:"Cap's", token:'CAP', type:'Exclusive TGE', sale:100000000, ends_at:'2026-06-26T08:00' },
    { id:uid(), project:"Re's", token:'RE', type:'Prime Sale', sale:10000000, ends_at:'2026-06-17T10:00' },
    { id:uid(), project:"SpaceX's", token:'SPCX', type:'PreTGE', sale:100000, ends_at:'2026-06-12T00:00' },
    { id:uid(), project:"OpenGradiant's", token:'OPG', type:'Exclusive TGE', sale:10000000, ends_at:'2026-04-21T07:00' },
    { id:uid(), project:"Nubit's", token:'NUB', type:'Exclusive TGE', sale:10000000, ends_at:'2026-08-20T12:00' },
    { id:uid(), project:"Mitosis's", token:'MITO', type:'PreTGE', sale:5000000, ends_at:'2026-08-25T12:00' }
  ];
}
async function loadTGE(){
  if (api.mode === 'supabase'){
    const {data, error} = await sb.from('tge_events').select('*').order('ends_at');
    if (error) throw error;
    return data || [];
  }
  try {
    const raw = localStorage.getItem(TGE_KEY);
    if (raw) return JSON.parse(raw);
    const seed = tgeSeed();
    try { localStorage.setItem(TGE_KEY, JSON.stringify(seed)); } catch(e){}
    return seed;
  } catch(e){ return tgeSeed(); }
}
async function addTGEEvent(ev){
  if (api.mode === 'supabase'){
    const {data, error} = await sb.from('tge_events').insert(ev).select().single();
    if (error) throw error;
    return data;
  }
  ev.id = uid();
  state.tge.push(ev);
  try { localStorage.setItem(TGE_KEY, JSON.stringify(state.tge)); } catch(e){}
  return ev;
}
async function deleteTGEEvent(id){
  if (api.mode === 'supabase'){
    const {error} = await sb.from('tge_events').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  state.tge = state.tge.filter(e => e.id !== id);
  try { localStorage.setItem(TGE_KEY, JSON.stringify(state.tge)); } catch(e){}
}
function tgeCountdown(ev){
  const end = new Date(ev.ends_at);
  const now = new Date();
  const diff = end - now;
  if (diff <= 0) return { ended:true, txt:'Ended' };
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 0) return { ended:false, txt: d + 'd ' + h + 'h left' };
  if (h > 0) return { ended:false, txt: h + 'h ' + m + 'm left' };
  return { ended:false, txt: Math.floor(diff/1000) + 's left' };
}

/* =========================================================
   ALPHA POINTS CALCULATOR (math)
   ========================================================= */
function tradingPoints(volume){
  const v = num(volume);
  if (v <= 0) return 0;
  return Math.floor(Math.log2(v / 2)) + 1;
}
function holdingPoints(balance){
  const b = num(balance);
  if (b < 100) return 0;
  if (b < 1000) return 1;
  if (b < 10000) return 2;
  if (b < 100000) return 3;
  return 4;
}
function totalPoints(volume, balance){
  const tp = tradingPoints(volume), hp = holdingPoints(balance);
  if (hp === 0) return { trading: tp, holding: hp, total: 0, zeroHolding: true };
  return { trading: tp, holding: hp, total: tp + hp, zeroHolding: false };
}
function reverseOptions(targetPts){
  const out = [];
  for (let tier = 0; tier <= 4; tier++){
    const hp = tier;
    const needTrading = Math.max(0, num(targetPts) - hp);
    const volume = needTrading > 0 ? Math.pow(2, needTrading - 1) * 2 : 0; // $2*2^(n-1)
    out.push({ tier, holding: hp, needTrading, volume });
  }
  return out;
}

/* =========================================================
   SUGGESTIONS
   ========================================================= */
function getSuggestions(){
  try { const raw = localStorage.getItem(SUGG_KEY); return raw ? JSON.parse(raw) : []; } catch(e){ return []; }
}
async function addSuggestion(s){
  if (api.mode === 'supabase'){
    try {
      const {error} = await sb.from('suggestions').insert({ user_id: currentUser.id, category: s.category, text: s.text, name: s.name||null, email: s.email||null, rating: s.rating||null, filename: s.filename||null });
      if (error) throw error;
      return { ok:true };
    } catch(e){ console.error(e); return { ok:false, err:'Could not submit (cloud error).' }; }
  }
  const list = getSuggestions();
  s.id = uid(); s.at = new Date().toISOString();
  list.push(s);
  try { localStorage.setItem(SUGG_KEY, JSON.stringify(list)); } catch(e){}
  return { ok:true };
}

/* email a suggestion via FormSubmit (no backend needed) */
async function emailSuggestion(s){
  const ep = window.SUGGEST_EMAIL_ENABLE && window.SUGGEST_EMAIL_TO
    ? 'https://formsubmit.co/' + String(window.SUGGEST_EMAIL_TO).trim()
    : null;
  if (!ep) return { sent:false, skipped:true };
  try {
    const fd = new FormData();
    fd.append('_subject', 'New suggestion — Campaign Ledger');
    fd.append('_captcha', 'false');
    fd.append('category', s.category || '');
    fd.append('suggestion', s.text || '');
    fd.append('name', s.name || '');
    fd.append('email', s.email || '');
    fd.append('rating', s.rating || '');
    fd.append('filename', s.filename || '');
    if (s.fileObj) fd.append('attachment', s.fileObj, s.fileObj.name);
    const r = await fetch(ep, { method:'POST', body: fd });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return { sent:true };
  } catch(e){
    console.error('email send failed:', e);
    return { sent:false, error: String((e && e.message) || e) };
  }
}
