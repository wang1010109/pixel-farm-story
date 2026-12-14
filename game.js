'use strict';

/* ==================== 配置 ==================== */
const $ = id => document.getElementById(id);
const TILE = 32, VW = 896, VH = 576, WW = 44, WH = 30;
const WORLD_W = WW * TILE, WORLD_H = WH * TILE;
const SAVE_KEY = 'pixel-farm-village-v2';

const canvas = $('game'), ctx = canvas.getContext('2d');

const SEASONS = [
  { name: '春', ico: '🌸', grass: ['#7abb63','#85c46c','#7dbf66'], farm: ['#91c876','#96cc7a'], tree: '#43a04a', water: '#4b9fd4', petal: '#f6b9cf' },
  { name: '夏', ico: '☀', grass: ['#6fb257','#77b95d','#72b55a'], farm: ['#8cc46d','#91c873'], tree: '#2f8b3f', water: '#3f9fd8', petal: '#ffe487' },
  { name: '秋', ico: '🍂', grass: ['#bfa05c','#c9ad68','#b89855'], farm: ['#c2a465','#c9ac6d'], tree: '#c8873c', water: '#4b93bb', petal: '#d97a3c' },
  { name: '冬', ico: '❄', grass: ['#dce7e5','#e6eeec','#d5e1de'], farm: ['#d8e0d8','#e2e8df'], tree: '#7d9a86', water: '#79b6d4', petal: '#ffffff' }
];
const CROPS = {
  turnip:     { name: '芜菁', days: 4,  price: 45,  seed: 12, regrow: 0, seasons: [0,2], color: '#d96b7e', leaf: '#5aa654', emoji: '🥬' },
  tomato:     { name: '番茄', days: 6,  price: 85,  seed: 28, regrow: 2, seasons: [1], color: '#e04b3a', leaf: '#4d9b48', emoji: '🍅' },
  strawberry: { name: '草莓', days: 8,  price: 145, seed: 55, regrow: 0, seasons: [0], color: '#e3486a', leaf: '#4a9a4a', emoji: '🍓' },
  blueberry:  { name: '蓝莓', days: 10, price: 215, seed: 90, regrow: 3, seasons: [1,2], color: '#4a63c8', leaf: '#3d8b46', emoji: '🫐' },
  pumpkin:    { name: '南瓜', days: 7,  price: 190, seed: 65, regrow: 0, seasons: [2], color: '#e08a2e', leaf: '#6b9b45', emoji: '🎃' },
  snowturnip: { name: '雪菜', days: 5,  price: 170, seed: 50, regrow: 0, seasons: [3], color: '#dfe9f0', leaf: '#7ba38c', emoji: '🥕' }
};
const ITEMS = {
  turnip: { name: '芜菁', emoji: '🥬', price: 45 }, tomato: { name: '番茄', emoji: '🍅', price: 85 },
  strawberry: { name: '草莓', emoji: '🍓', price: 145 }, blueberry: { name: '蓝莓', emoji: '🫐', price: 215 },
  pumpkin: { name: '南瓜', emoji: '🎃', price: 190 }, snowturnip: { name: '雪菜', emoji: '🥕', price: 170 },
  fish: { name: '鲜鱼', emoji: '🐟', price: 60 }, ore: { name: '矿石', emoji: '💎', price: 28 },
  wood: { name: '木材', emoji: '🪵', price: 3 }, stone: { name: '石头', emoji: '🪨', price: 5 },
  egg: { name: '鸡蛋', emoji: '🥚', price: 80 }, feed: { name: '饲料', emoji: '🌾', price: 30 },
  dish_omelet: { name: '煎蛋卷', emoji: '🍳', price: 150, energy: 45 },
  dish_soup: { name: '蔬菜汤', emoji: '🥣', price: 120, energy: 35 },
  dish_grill: { name: '香烤鱼', emoji: '🍤', price: 180, energy: 50 },
  dish_pie: { name: '莓果派', emoji: '🥧', price: 260, energy: 55 },
  snack: { name: '能量饼干', emoji: '🍪', price: 0, energy: 40 },
  sprinkler: { name: '洒水器', emoji: '⚙️', price: 0 }
};
const RECIPES = [
  { id: 'dish_omelet', name: '煎蛋卷', ico: '🍳', need: { egg: 1 }, desc: '鸡蛋 ×1 · 回复 45 体力' },
  { id: 'dish_soup', name: '蔬菜汤', ico: '🥣', need: { turnip: 1, tomato: 1 }, desc: '芜菁 + 番茄 · 回复 35 体力' },
  { id: 'dish_grill', name: '香烤鱼', ico: '🍤', need: { fish: 1, turnip: 1 }, desc: '鲜鱼 + 芜菁 · 回复 50 体力' },
  { id: 'dish_pie', name: '莓果派', ico: '🥧', need: { strawberry: 1, blueberry: 1, snack: 1 }, desc: '草莓 + 蓝莓 + 饼干 · 回复 55 体力' }
];
const TOOLS = [
  { name: '锄头', ico: '🪓', desc: '把草地锄成可播种的耕地' },
  { name: '水壶', ico: '🚿', desc: '浇水后作物才会生长' },
  { name: '种子', ico: '🌱', desc: '在耕地上播种，Q 切换品种' },
  { name: '收获', ico: '🧺', desc: '采收成熟作物' },
  { name: '斧头', ico: '🪵', desc: '砍树获得木材' },
  { name: '石镐', ico: '⛏️', desc: '敲石头获得石材与矿石' },
  { name: '鱼竿', ico: '🎣', desc: '对着水面钓鱼' }
];
const SKILLS = {
  farming: { name: '农耕', ico: '🌾' }, fishing: { name: '钓鱼', ico: '🎣' }, mining: { name: '采矿', ico: '⛏️' }
};
const NPCS = {
  mira: { name: '米娅', ico: '👩‍🌾', color: '#d36b6b', fav: 'strawberry', favLine: '天哪，草莓！这是我吃过最甜的礼物～', lines: [
    '早上好！杂货铺的种子都是我精挑细选的。', '蓝莓长得慢，但卖价最高，耐心点哦。',
    '听说社区中心的任务板每天都会更新，别忘了看看。', '你身上的泥土味…不是，是朝气！'] },
  leo: { name: '雷欧', ico: '👨‍🌾', color: '#6a94d3', fav: 'fish', favLine: '好大一条鱼！今晚的晚餐有着落啦，谢啦！', lines: [
    '我常常在村口发呆，湖边的风景太好啦。', '钓鱼要看准绿色区域再收线，我练了好久。',
    '矿洞里似乎有亮晶晶的矿石，注意体力。', '有空来我家坐坐，虽然也没什么好看的。'] },
  miner: { name: '老矿工', ico: '🧔', color: '#a9865f', fav: 'ore', favLine: '嘿！这块矿石成色真棒，小兄弟有眼光！', lines: [
    '呼哈！这把老镐头陪我挖了二十年。', '矿石比普通石头值钱多了，眼尖的人才找得到。',
    '天黑前记得回家，矿洞里可不点灯。'] }
};
const FRIEND_TITLES = [[0, '陌生人'], [20, '点头之交'], [40, '熟人'], [60, '好朋友'], [85, '挚友'], [100, '生死之交']];
function friendTitle(v) { let t = FRIEND_TITLES[0][1]; FRIEND_TITLES.forEach(([n, s]) => { if (v >= n) t = s; }); return t; }
const QUEST_TEMPLATES = [
  { id: 'harvest', ico: '🌾', title: '丰收订单', desc: '收获 3 个成熟作物', goal: 3, reward: 220 },
  { id: 'fish',    ico: '🐟', title: '湖边垂钓', desc: '钓到 2 条鱼', goal: 2, reward: 200 },
  { id: 'ship',    ico: '🪙', title: '今日营业额', desc: '当天卖出 350 金币', goal: 350, reward: 260 },
  { id: 'stone',   ico: '🪨', title: '矿石收集', desc: '采集 6 块石头', goal: 6, reward: 170 },
  { id: 'gift',    ico: '💝', title: '邻里友好', desc: '给村民赠送 1 份礼物', goal: 1, reward: 150 }
];
/* 成就：check(S) 返回 true 即达成；reward 为金币 */
const ACHIEVEMENTS = [
  { id: 'first_harvest', ico: '🥬', name: '初尝收成', desc: '收获第一个作物', reward: 50,  check: s => s.stats.harvest >= 1 },
  { id: 'harvest_20',     ico: '🌾', name: '小农能手', desc: '累计收获 20 个作物', reward: 200, check: s => s.stats.harvest >= 20 },
  { id: 'harvest_100',    ico: '👨‍🌾', name: '丰收大户', desc: '累计收获 100 个作物', reward: 600, check: s => s.stats.harvest >= 100 },
  { id: 'first_fish',     ico: '🐟', name: '初尝垂钓', desc: '钓到第一条鱼', reward: 50,  check: s => s.stats.fish >= 1 },
  { id: 'fish_20',        ico: '🎣', name: '钓鱼达人', desc: '累计钓到 20 条鱼', reward: 350, check: s => s.stats.fish >= 20 },
  { id: 'stone_30',       ico: '🪨', name: '采石工人', desc: '累计采集 30 块石头', reward: 200, check: s => s.stats.stone >= 30 },
  { id: 'ore_10',         ico: '💎', name: '探矿行家', desc: '累计挖到 10 块矿石', reward: 300, check: s => s.stats.oreFound >= 10 },
  { id: 'earn_2000',      ico: '🪙', name: '第一桶金', desc: '累计收入达到 2000 金币', reward: 300, check: s => s.stats.earned >= 2000 },
  { id: 'quality_1',      ico: '⭐', name: '精品农产', desc: '收获第一个优质作物', reward: 120, check: s => s.stats.qualityHarvest >= 1 },
  { id: 'dish_1',         ico: '🍳', name: '私房大厨', desc: '完成第一道料理', reward: 100, check: s => s.stats.dishes >= 1 },
  { id: 'chicken_3',      ico: '🐔', name: '小小牧场', desc: '鸡舍里有 3 只小鸡', reward: 200, check: s => s.animals.length >= 3 },
  { id: 'friend_100',     ico: '💗', name: '知己好友', desc: '与一位村民好感达到 100', reward: 300, check: s => Object.keys(NPCS).some(k => s.friendship[k] >= 100) },
  { id: 'quest_10',       ico: '📋', name: '热心邻居', desc: '累计完成 10 个任务', reward: 250, check: s => s.stats.questsDone >= 10 },
  { id: 'day_28',         ico: '📅', name: '四季轮回', desc: '在农场生活满 28 天', reward: 400, check: s => s.day >= 28 },
  { id: 'gold_10000',     ico: '💰', name: '富甲一方', desc: '金币达到 10000', reward: 1000, check: s => s.gold >= 10000 }
];
const QUALITY_MUL = [1, 1.3, 1.7]; // 普通 / 银 / 金 售价倍率
const QUALITY_LABEL = ['', '银★', '金★★'];

/* ==================== 地图 ==================== */
let ground, solid, features, soil, sprinklers, buildings;

function hash(x, y) {
  let n = (x * 374761393 + y * 668265263) | 0;
  n = (n ^ (n >> 13)) * 1274126177 | 0;
  return Math.abs(n) % 1000;
}
function key(x, y) { return y + ',' + x; }
function seasonIndex() { return S ? Math.floor((S.day - 1) / 28) % 4 : 0; }
function seasonName() { return SEASONS[seasonIndex()].name; }
function dayInSeason() { return (S.day - 1) % 28 + 1; }
function cropInSeason(type) { return CROPS[type].seasons.includes(seasonIndex()); }
function setFeature(x, y, f) { features[key(x, y)] = Object.assign({ x, y }, f); solid[y][x] = true; }
function getFeature(x, y) { return features[key(x, y)]; }
function delFeature(x, y) { delete features[key(x, y)]; solid[y][x] = false; }

function buildMap() {
  ground = Array.from({ length: WH }, () => Array(WW).fill('grass'));
  solid = Array.from({ length: WH }, () => Array(WW).fill(false));
  features = {}; soil = {}; sprinklers = []; buildings = [];

  for (let y = 5; y <= 21; y++) for (let x = 15; x <= 29; x++) ground[y][x] = 'town';
  for (let y = 10; y <= 26; y++) for (let x = 2; x <= 14; x++) ground[y][x] = 'farm';
  for (let y = 12; y <= 28; y++) for (let x = 30; x <= 42; x++) ground[y][x] = 'forest';

  // 湖泊
  for (let y = 2; y <= 12; y++) for (let x = 29; x <= 42; x++) {
    const dx = (x - 36) / 6.2, dy = (y - 7) / 4.7, d = dx * dx + dy * dy;
    if (d <= 1) { ground[y][x] = 'water'; solid[y][x] = true; }
    else if (d <= 1.3) ground[y][x] = 'sand';
  }
  function path(x, y) {
    if (x < 0 || y < 0 || x >= WW || y >= WH || ground[y][x] === 'water') return;
    ground[y][x] = 'path'; solid[y][x] = false;
  }
  for (let x = 2; x <= 42; x++) path(x, 20);
  for (let y = 9; y <= 20; y++) path(8, y);
  for (let y = 10; y <= 20; y++) path(20, y);
  for (let y = 10; y <= 20; y++) path(27, y);
  for (let y = 14; y <= 20; y++) path(35, y);
  for (let y = 20; y <= 26; y++) path(39, y);
  for (let x = 20; x <= 27; x++) path(x, 12);
  // 木桥（强行覆盖水面）
  for (let y = 10; y <= 15; y++) for (const x of [35, 36]) {
    ground[y][x] = 'path'; solid[y][x] = false;
  }

  function building(x1, y1, x2, y2, door, inner, label, kind) {
    buildings.push({ x1, y1, x2, y2, label, door, kind: kind || 'house' });
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) {
      const edge = x === x1 || x === x2 || y === y1 || y === y2;
      ground[y][x] = edge ? 'wall' : 'floor';
      solid[y][x] = edge;
    }
    ground[door[1]][door[0]] = 'floor'; solid[door[1]][door[0]] = false;
    inner.forEach(([x, y]) => { ground[y][x] = 'floor'; solid[y][x] = false; });
  }
  building(4, 4, 8, 9, [6, 9], [[5,5],[6,5],[7,5],[5,6],[6,6],[7,6],[5,7],[6,7],[7,7],[5,8],[6,8],[7,8]], '小屋', 'home');
  building(18, 5, 22, 10, [20, 10], [[19,6],[20,6],[21,6],[19,7],[20,7],[21,7],[19,8],[20,8],[21,8],[19,9],[20,9],[21,9]], '杂货铺', 'shop');
  building(25, 5, 29, 10, [27, 10], [[26,6],[27,6],[28,6],[26,7],[27,7],[28,7],[26,8],[27,8],[28,8],[26,9],[27,9],[28,9]], '社区中心', 'community');
  building(15, 14, 18, 18, [16, 18], [[16,15],[17,15],[16,16],[17,16],[16,17],[17,17]], '雷欧的家', 'home2');
  building(10, 22, 13, 26, [11, 26], [[11,23],[12,23],[11,24],[12,24],[11,25],[12,25]], '鸡舍', 'coop');

  // 农场围栏
  for (let y = 10; y <= 26; y++) {
    if (y !== 20) { setFeature(2, y, { type: 'fence' }); setFeature(14, y, { type: 'fence' }); }
  }
  for (let x = 3; x <= 13; x++) if (x !== 6 && x !== 8) setFeature(x, 10, { type: 'fence' });

  // 树木与岩石
  for (let y = 12; y <= 28; y++) for (let x = 30; x <= 42; x++) {
    if (ground[y][x] !== 'forest' || solid[y][x] || getFeature(x, y)) continue;
    const h = hash(x, y);
    if (h % 7 === 0) setFeature(x, y, { type: 'tree', hp: 3 });
    else if (h % 19 === 0) setFeature(x, y, { type: 'rock', hp: 3 });
  }
  for (let y = 11; y <= 25; y++) for (let x = 3; x <= 13; x++) {
    if (ground[y][x] !== 'farm' || solid[y][x] || getFeature(x, y)) continue;
    if (hash(x + 40, y) % 29 === 0) setFeature(x, y, { type: 'tree', hp: 3 });
  }

  setFeature(5, 6, { type: 'bed' });
  setFeature(7, 7, { type: 'stove' });
  setFeature(11, 26, { type: 'coop' });
  setFeature(12, 12, { type: 'bin' });
  setFeature(21, 7, { type: 'npc', npc: 'mira' });
  setFeature(24, 16, { type: 'npc', npc: 'leo' });
  setFeature(38, 24, { type: 'npc', npc: 'miner' });
  setFeature(27, 11, { type: 'board' });
  setFeature(40, 26, { type: 'mine' });
  setFeature(32, 11, { type: 'spring' });
  setFeature(7, 11, { type: 'sign' });
}

/* ==================== 状态与存档 ==================== */
let S = null;
function randomWeather() {
  return seasonIndex() === 3
    ? (Math.random() < 0.4 ? 'snow' : 'sun')
    : (Math.random() < 0.28 ? 'rain' : 'sun');
}
function newState() {
  S = null;
  buildMap();
  return {
    day: 1, minutes: 6 * 60, weather: 'sun', forecast: randomWeather(),
    gold: 500, energy: 100, maxEnergy: 100,
    inv: {}, quality: {}, seeds: { turnip: 5, tomato: 2, strawberry: 0, blueberry: 0, pumpkin: 0, snowturnip: 0 },
    animals: [],
    tool: 0, seedType: 'turnip', earnedToday: 0,
    stats: { harvest: 0, fish: 0, stone: 0, shipped: 0, oreFound: 0, earned: 0, qualityHarvest: 0, dishes: 0, questsDone: 0 },
    achievements: {},
    skills: { farming: { xp: 0, lvl: 1 }, fishing: { xp: 0, lvl: 1 }, mining: { xp: 0, lvl: 1 } },
    tools: { can: 1, axe: 1, pick: 1 },
    friendship: { mira: 0, leo: 0, miner: 0 },
    gifts: {}, giftReward: {}, springUsed: false,
    quests: [], questsClaimed: false, log: [],
    player: { x: 6.5 * TILE, y: 10.5 * TILE, dir: 'down' },
    removed: []
  };
}
function save() {
  if (!S) return;
  const data = Object.assign({}, S, {
    soil: Object.entries(soil), sprinklers: sprinklers.map(p => [p[0], p[1]])
  });
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { /* 忽略 */ }
}
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!d) return false;
    const base = newState();
    S = Object.assign(base, d);
    S.seeds = Object.assign({}, base.seeds, d.seeds || {});
    S.inv = Object.assign({}, d.inv || {});
    S.quality = Object.assign({}, d.quality || {});
    S.skills = Object.assign({}, base.skills, d.skills || {});
    S.tools = Object.assign({}, base.tools, d.tools || {});
    S.friendship = Object.assign({}, base.friendship, d.friendship || {});
    S.stats = Object.assign({}, base.stats, d.stats || {});
    S.achievements = Object.assign({}, base.achievements, d.achievements || {});
    S.animals = Array.isArray(d.animals) ? d.animals : [];
    soil = {}; (d.soil || []).forEach(([k, v]) => { soil[k] = v; });
    sprinklers = (d.sprinklers || []).map(([x, y]) => [x, y]);
    sprinklers.forEach(([x, y]) => { if (isFarm(x, y)) setFeature(x, y, { type: 'sprinkler' }); });
    (d.removed || []).forEach(k => {
      const [y, x] = k.split(',').map(Number);
      if (getFeature(x, y)) delFeature(x, y);
    });
    if (!Array.isArray(S.quests) || !S.quests.length) rollQuests();
    S.moveTarget = null; S.swing = 0;
    return true;
  } catch (e) { return false; }
}

/* ==================== 通用工具 ==================== */
let toastTimer;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg; el.classList.remove('hidden');
  el.style.opacity = '1'; el.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.opacity = '0'; el.style.transform = 'translateX(-50%) translateY(-8px)';
    setTimeout(() => el.classList.add('hidden'), 250);
  }, 2000);
}
function logMsg(msg) {
  S.log.unshift({ text: msg, t: performance.now() });
  if (S.log.length > 5) S.log.pop();
  toast(msg);
}
let soundOn = true, audioCtx = null;
function tone(freq, dur = .09, type = 'sine', vol = .05) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* 忽略 */ }
}
function clockText() {
  const m = Math.floor(S.minutes);
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
function spend(n) {
  if (S.energy < n) { logMsg('体力不够了，吃块饼干或回家睡觉吧'); tone(160, .15, 'square'); return false; }
  S.energy -= n; return true;
}
function addItem(id, n = 1, q = 0) {
  S.inv[id] = (S.inv[id] || 0) + n;
  if (CROPS[id]) {
    if (!S.quality[id]) S.quality[id] = [0, 0, 0];
    S.quality[id][q] += n;
  }
  renderUI();
}
function qualityOf(id) { return S.quality[id] || [0, 0, 0]; }
function takeItem(id, n = 1) {
  if ((S.inv[id] || 0) < n) return false;
  S.inv[id] -= n; if (!S.inv[id]) delete S.inv[id];
  const qs = S.quality[id];
  if (qs) {
    let left = n;
    for (let q = 2; q >= 0 && left > 0; q--) {
      const use = Math.min(qs[q], left); qs[q] -= use; left -= use;
    }
    if (!qs[0] && !qs[1] && !qs[2]) delete S.quality[id];
  }
  renderUI(); return true;
}
function facing() { return { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] }[S.player.dir]; }
function frontTile() {
  const [dx, dy] = facing();
  return [Math.floor(S.player.x / TILE) + dx, Math.floor(S.player.y / TILE) + dy];
}
function isFarm(x, y) { return x >= 2 && x <= 14 && y >= 10 && y <= 26; }
function getSoil(x, y) {
  const k = key(x, y);
  if (!soil[k]) soil[k] = { tilled: false, watered: false, crop: null };
  return soil[k];
}
function addXp(skill, n) {
  const sk = S.skills[skill]; sk.xp += n;
  let need = sk.lvl * 100;
  while (sk.xp >= need) {
    sk.xp -= need; sk.lvl++; S.maxEnergy += 10;
    S.energy = Math.min(S.maxEnergy, S.energy + 10);
    logMsg(SKILLS[skill].name + ' 升到 Lv.' + sk.lvl + '！体力上限 +10');
    tone(880, .18); need = sk.lvl * 100;
  }
}

/* ==================== 成就 ==================== */
function checkAchievements() {
  let got = 0;
  ACHIEVEMENTS.forEach(a => {
    if (S.achievements[a.id]) return;
    let ok = false;
    try { ok = !!a.check(S); } catch (e) { ok = false; }
    if (!ok) return;
    S.achievements[a.id] = true; S.gold += a.reward; got++;
    showAchievement(a);
  });
  if (got) { tone(1040, .22); save(); }
}
function showAchievement(a) {
  const box = $('achievement');
  if (!box) return;
  box.innerHTML = '<span class="ach-ico">' + a.ico + '</span>' +
    '<span class="ach-txt"><small>成就达成</small><b>' + a.name + '</b><em>' + a.desc + ' · +¥' + a.reward + '</em></span>';
  box.classList.remove('hidden');
  box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  clearTimeout(box._t);
  box._t = setTimeout(() => box.classList.add('hidden'), 3500);
}
function openAchievements() {
  const done = ACHIEVEMENTS.filter(a => S.achievements[a.id]).length;
  openModal('成就图鉴 · ' + done + '/' + ACHIEVEMENTS.length,
    '<p>达成成就会获得金币奖励，进度会自动保存。</p>' +
    '<div class="ach-grid">' + ACHIEVEMENTS.map(a => {
      const ok = !!S.achievements[a.id];
      return '<div class="ach-cell' + (ok ? ' done' : '') + '">' +
        '<span class="ai">' + (ok ? a.ico : '🔒') + '</span>' +
        '<span class="an">' + a.name + '</span>' +
        '<span class="ad">' + a.desc + '</span>' +
        '<span class="ar">' + (ok ? '✓ +¥' + a.reward : '¥' + a.reward) + '</span></div>';
    }).join('') + '</div>');
}

/* ==================== 任务 ==================== */
function rollQuests() {
  const pool = QUEST_TEMPLATES.slice();
  S.quests = [];
  for (let i = 0; i < 3; i++) {
    const t = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    S.quests.push(Object.assign({}, t, { prog: 0, done: false, claimed: false }));
  }
  S.questsClaimed = false;
}
function trackQuest(id, n = 1) {
  S.quests.forEach(q => {
    if (q.id === id && !q.done) {
      q.prog = Math.min(q.goal, q.prog + n);
      if (q.prog >= q.goal) { q.done = true; logMsg('任务完成：' + q.title + '！去社区中心领取奖励'); tone(740, .16); }
    }
  });
}
function claimQuests() {
  let total = 0, n = 0;
  S.quests.forEach(q => { if (q.done && !q.claimed) { total += q.reward; q.claimed = true; n++; } });
  if (!n) { logMsg('还没有可领取的任务奖励'); return; }
  S.gold += total; S.earnedToday += total; S.stats.earned += total; S.stats.questsDone += n;
  logMsg('领取 ' + n + ' 项任务奖励，获得 ¥' + total + '！'); tone(900, .2);
  checkAchievements(); renderUI();
}

/* ==================== 玩家动作 ==================== */
function waterArea(tx, ty) {
  const lvl = S.tools.can;
  let cells = [[tx, ty]];
  if (lvl >= 2) cells = cells.concat([[tx-1,ty],[tx+1,ty],[tx,ty-1],[tx,ty+1]]);
  if (lvl >= 3) cells = cells.concat([[tx-1,ty-1],[tx+1,ty-1],[tx-1,ty+1],[tx+1,ty+1]]);
  return cells.filter(([x, y]) => isFarm(x, y) && soil[key(x, y)] && soil[key(x, y)].tilled);
}
function doAction(x, y) {
  if (!S || modalOpen() || !started()) return;
  S.swing = performance.now();
  const tool = S.tool, f = getFeature(x, y);
  if (tool === 3 && f) { interact(x, y); return; }

  if (tool === 0) {
    if (!isFarm(x, y) || solid[y][x] || f) { logMsg('只能在空农地上锄地'); return; }
    if (!spend(3)) return;
    const s = getSoil(x, y); s.tilled = true; s.crop = null; tone(300, .06, 'triangle');
    spawnBurst(x, y, ['#8a5f3c', '#6e4a2e', '#a8785a'], 7, { up: 24, speed: 40 });
  } else if (tool === 1) {
    const cells = waterArea(x, y);
    if (!cells.length) { logMsg('这里没有可以浇水的耕地'); return; }
    if (!spend(Math.min(4, cells.length))) return;
    cells.forEach(([cx, cy]) => { soil[key(cx, cy)].watered = true; spawnBurst(cx, cy, ['#7cc4e8', '#a8dcf5', '#5aa9dc'], 5, { up: 34, g: 230, speed: 30 }); });
    tone(520, .08);
  } else if (tool === 2) {
    if (!isFarm(x, y)) { logMsg('请走到农地里播种'); return; }
    const s = getSoil(x, y), type = S.seedType;
    if (!s.tilled || s.crop) { logMsg('需要在空的耕地里播种'); return; }
    if (!cropInSeason(type)) { logMsg(CROPS[type].name + '不适合在' + seasonName() + '天种植'); return; }
    if (!S.seeds[type]) { logMsg(CROPS[type].name + '种子用完了，去杂货铺买吧'); return; }
    if (!spend(1)) return;
    S.seeds[type]--; s.crop = { type, stage: 0, perfect: true }; tone(620, .08);
    spawnBurst(x, y, ['#8fd06f', '#5aa654'], 5, { up: 30, speed: 30 });
  } else if (tool === 3) {
    const s = getSoil(x, y);
    if (s.crop && s.crop.stage >= CROPS[s.crop.type].days) {
      if (!spend(2)) return;
      const c = CROPS[s.crop.type];
      let n = 1;
      if (S.skills.farming.lvl >= 4 && Math.random() < .3) n = 2;
      // 品质：农耕等级越高越容易出优质；连续浇水（perfect）额外加成
      let q = 0;
      const chance = .12 + S.skills.farming.lvl * .04 + (s.crop.perfect ? .18 : 0);
      if (Math.random() < chance) q = Math.random() < .3 ? 2 : 1;
      addItem(s.crop.type, n, q); S.stats.harvest += n;
      if (q) S.stats.qualityHarvest += n;
      trackQuest('harvest', n); addXp('farming', 12);
      spawnText(x, y, (q ? '★' + QUALITY_LABEL[q] + ' ' : '+') + n + ' ' + c.name, q === 2 ? '#ffd24a' : q === 1 ? '#d8e6ff' : '#fff3a8');
      spawnBurst(x, y, ['#ffd24a', '#fff3a8', c.color], 10, { up: 42, g: 120, speed: 40 });
      tone(760, .12);
      if (c.regrow > 0) s.crop.stage = c.days - c.regrow;
      else s.crop = null;
    } else if (s.crop) logMsg(CROPS[s.crop.type].name + '还没成熟（' + s.crop.stage + '/' + CROPS[s.crop.type].days + ' 天）');
    else logMsg('这里没有可收获的作物');
  } else if (tool === 4) {
    if (!f || f.type !== 'tree') { logMsg('对准树木才能砍伐'); return; }
    const need = S.tools.axe >= 3 ? 1 : S.tools.axe === 2 ? 2 : 3;
    if (!spend(4)) return;
    f.hits = (f.hits || 0) + 1; tone(220, .08, 'square');
    spawnBurst(x, y, ['#c99a62', '#a87848', '#e8d2a8'], 6, { up: 30, speed: 45 });
    if (f.hits >= need) {
      const w = 4 + Math.floor(Math.random() * 4);
      addItem('wood', w); S.removed.push(key(x, y)); delFeature(x, y);
      spawnText(x, y, '+木材', '#e8d2a8'); logMsg('获得木材 ×' + w);
    }
  } else if (tool === 5) {
    if (!f || f.type !== 'rock') { logMsg('对准石头才能敲打'); return; }
    const need = S.tools.pick >= 3 ? 1 : S.tools.pick === 2 ? 2 : 3;
    if (!spend(5)) return;
    f.hits = (f.hits || 0) + 1; tone(180, .09, 'square');
    spawnBurst(x, y, ['#d6d6d6', '#aeb4b7', '#8f9599'], 6, { up: 30, speed: 45 });
    if (f.hits >= need) {
      const n = 2 + Math.floor(Math.random() * 4);
      addItem('stone', n); S.stats.stone += n;
      trackQuest('stone', n); addXp('mining', 10);
      if (Math.random() < (.3 + S.skills.mining.lvl * .05)) {
        addItem('ore', 1); S.stats.oreFound++; spawnText(x, y, '矿石!', '#9fe8ff');
      } else spawnText(x, y, '+石头', '#d6d6d6');
      S.removed.push(key(x, y)); delFeature(x, y);
    }
    checkAchievements();
  } else if (tool === 6) {
    if (ground[y] && ground[y][x] === 'water') startFishing();
    else logMsg('要对着水面才能钓鱼');
  }
  checkAchievements(); renderUI();
}
function interact(x, y) {
  const f = getFeature(x, y);
  if (!f) { logMsg('这里没有可以交互的东西'); return; }
  if (f.type === 'bed') return sleep();
  if (f.type === 'stove') return openKitchen();
  if (f.type === 'coop') return openCoop();
  if (f.type === 'bin') return shipAll();
  if (f.type === 'npc') return openDialogue(f.npc);
  if (f.type === 'board') return openQuestBoard();
  if (f.type === 'mine') return openMine();
  if (f.type === 'spring') {
    if (S.springUsed) { logMsg('泉水今天已经休息了'); return; }
    S.springUsed = true; S.energy = S.maxEnergy;
    logMsg('清泉恢复了全部体力！'); tone(660, .2); renderUI(); return;
  }
  if (f.type === 'sign') {
    return openModal('农场木牌', '<p>“锄地 → 播种 → 浇水 → 收获 → 出货箱卖钱。番茄和蓝莓收获后还会再长！”<br>“村里的任务板、矿洞和清泉都值得一看。”</p>');
  }
  logMsg('这里没什么可做的');
}

/* ==================== 天数推进 ==================== */
function sleep() {
  let grown = 0, dry = 0;
  const wetSet = new Set();
  sprinklers.forEach(([sx, sy]) => [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].forEach(([dx, dy]) => {
    wetSet.add(key(sx + dx, sy + dy));
  }));
  Object.keys(soil).forEach(k => {
    const s = soil[k]; if (!s.crop) return;
    if (!cropInSeason(s.crop.type)) {
      s.crop.dormant = true;
    } else {
      s.crop.dormant = false;
      if (s.watered || S.weather === 'rain' || wetSet.has(k)) {
        if (s.crop.stage < CROPS[s.crop.type].days) { s.crop.stage++; grown++; }
      } else { dry++; s.crop.perfect = false; }
    }
    s.watered = false;
  });
  const earned = S.earnedToday;
  const passedOut = S.minutes >= 25 * 60;
  if (passedOut) S.gold = Math.max(0, S.gold - 100);
  const oldSeason = seasonIndex();
  S.day++; S.minutes = 6 * 60;
  const newSeason = seasonIndex();
  if (newSeason !== oldSeason) logMsg('季节更替：' + SEASONS[newSeason].name + '天来了！');
  S.weather = S.forecast || randomWeather();
  if (newSeason === 3 && S.weather === 'rain') S.weather = 'snow';
  if (newSeason !== 3 && S.weather === 'snow') S.weather = 'sun';
  S.forecast = randomWeather();
  let eggs = 0;
  S.animals.forEach(c => { if (c.fed) { c.egg = true; eggs++; } c.fed = false; });
  S.energy = S.maxEnergy; S.earnedToday = 0; S.springUsed = false;
  S.gifts = {}; rollQuests();
  S.player.x = 6.5 * TILE; S.player.y = 10.5 * TILE; S.player.dir = 'down';
  S.moveTarget = null;
  checkAchievements(); save(); renderUI();
  const wText = S.weather === 'rain' ? '今天下雨，作物会自动浇水 ☂' :
                S.weather === 'snow' ? '冬雪覆盖大地，作物不会生长 ❄' :
                '今天天气晴好，记得给作物浇水 ☀';
  const fText = S.forecast === 'rain' ? '雨 ☂' : S.forecast === 'snow' ? '雪 ❄' : '晴 ☀';
  openModal(seasonName() + ' ' + dayInSeason() + ' 日 · 早晨',
    '<p>' + wText + '　明日预报：' + fText + '</p>' +
    '<div class="summary-grid">' +
    '<div>作物生长<b>' + grown + ' 株</b></div>' +
    '<div>缺水停长<b>' + dry + ' 株</b></div>' +
    '<div>鸡蛋产出<b>' + eggs + ' 枚</b></div>' +
    '<div>昨日收入<b>¥' + earned + '</b></div></div>' +
    (passedOut ? '<p style="color:#b95b4f">昨晚太晚才睡，支付了 ¥100 的医疗费。</p>' : '') +
    '<button class="full-btn" data-act="close">开始新的一天</button>');
}
function shipAll() {
  let total = 0, count = 0;
  Object.keys(S.inv).forEach(id => {
    const price = ITEMS[id] ? ITEMS[id].price : 0;
    if (!price || !S.inv[id]) return;
    const qs = S.quality[id];
    if (qs) {
      total += Math.round(price * (qs[0] * QUALITY_MUL[0] + qs[1] * QUALITY_MUL[1] + qs[2] * QUALITY_MUL[2]));
      delete S.quality[id];
    } else total += price * S.inv[id];
    count += S.inv[id]; delete S.inv[id];
  });
  if (!total) { logMsg('背包里没有可出售的东西'); return; }
  S.gold += total; S.earnedToday += total; S.stats.shipped += count; S.stats.earned += total;
  trackQuest('ship', total); addXp('farming', 5);
  logMsg('卖出 ' + count + ' 件物品，收入 ¥' + total + '！'); tone(880, .15);
  checkAchievements(); save(); renderUI();
}

/* ==================== 弹窗系统 ==================== */
let modalOpenFlag = false, modalOpts = {};
function modalOpen() { return modalOpenFlag; }
function started() { return $('startScreen').classList.contains('hidden'); }
function openModal(title, html, opts = {}) {
  $('modalTitle').textContent = title;
  $('modalBody').innerHTML = html;
  $('modal').classList.remove('hidden');
  modalOpenFlag = true; modalOpts = opts;
}
function closeModal() {
  $('modal').classList.add('hidden');
  modalOpenFlag = false;
  const cb = modalOpts.onClose; modalOpts = {};
  if (cb) cb();
}

/* 钓鱼 */
let fishState = null;
function startFishing() {
  if (!spend(5)) return;
  const zoneW = 15 + Math.random() * 9;
  fishState = {
    pos: 0, dir: 1, speed: 1.3 + Math.random() * .8,
    zone: 12 + Math.random() * (73 - zoneW), zoneW, hits: 0, misses: 0
  };
  openModal('湖畔垂钓',
    '<div class="fish-wrap"><p>红色游标进入绿色区域时点击「收线」，成功 3 次即可钓到鱼。</p>' +
    '<div class="fish-bar" id="fishBar"><div class="fish-zone" id="fishZone"></div><div class="fish-marker" id="fishMarker"></div></div>' +
    '<div class="fish-score" id="fishScore">收获 0/3 · 失误 0/3</div>' +
    '<button class="fish-btn" id="fishBtn">收线！</button></div>',
    { lock: true, onClose: () => { fishState = null; } });
  $('fishBtn').onclick = fishHit;
  $('fishZone').style.left = fishState.zone + '%';
  $('fishZone').style.width = fishState.zoneW + '%';
  updateFishUI();
}
function updateFishUI() {
  if (!fishState) return;
  const m = $('fishMarker'); if (m) m.style.left = fishState.pos + '%';
  const s = $('fishScore'); if (s) s.textContent = '收获 ' + fishState.hits + '/3 · 失误 ' + fishState.misses + '/3';
}
function fishHit() {
  if (!fishState) return;
  const f = fishState;
  if (f.pos >= f.zone && f.pos <= f.zone + f.zoneW) {
    f.hits++; tone(700 + f.hits * 80, .1);
    f.zone = Math.random() * Math.max(5, 84 - f.zoneW);
    f.speed += .22;
    $('fishZone').style.left = f.zone + '%';
    if (f.hits >= 3) {
      let n = 1;
      if (S.skills.fishing.lvl >= 3 && Math.random() < .3) n = 2;
      addItem('fish', n); S.stats.fish += n;
      trackQuest('fish', n); addXp('fishing', 28);
      fishState = null; closeModal();
      logMsg('钓到鲜鱼 ×' + n + '！'); tone(980, .2); checkAchievements(); save();
    }
  } else {
    f.misses++; tone(180, .13, 'square');
    if (f.misses >= 3) { closeModal(); logMsg('鱼跑掉了，再试一次吧'); }
  }
  updateFishUI(); renderUI();
}

/* 矿洞 */
let mineState = null;
function openMine() {
  if (!spend(3)) return;
  mineState = Array.from({ length: 12 }, (_, i) => {
    const ore = Math.random() < .28;
    return { i, ore, hp: ore ? 2 : 1, done: false };
  });
  renderMine();
}
function renderMine() {
  const left = mineState.filter(n => !n.done).length;
  openModal('废弃矿洞',
    '<div class="mine-wrap"><p>每次敲击消耗 6 点体力。灰色是岩石，金色矿脉需要敲两下。</p>' +
    '<div class="mine-grid">' + mineState.map(n =>
      '<button class="mine-btn' + (n.ore ? ' ore' : '') + '" data-mine="' + n.i + '"' + (n.done ? ' disabled' : '') + '>' +
      (n.done ? '·' : n.ore ? '💎' : '🪨') + '</button>').join('') + '</div>' +
    '<div class="fish-score">剩余矿点 ' + left + ' · 体力 ' + Math.floor(S.energy) + '</div>' +
    '<button class="full-btn" data-act="close">离开矿洞</button></div>');
}
function mineHit(i) {
  const n = mineState && mineState[i];
  if (!n || n.done) return;
  if (!spend(6)) return;
  n.hp--; tone(200, .08, 'square');
  if (n.hp <= 0) {
    n.done = true;
    if (n.ore) { addItem('ore', 1); S.stats.oreFound++; spawnText(40 * TILE, 26 * TILE, '矿石!', '#9fe8ff'); }
    else { const c = 2 + Math.floor(Math.random() * 3); addItem('stone', c); S.stats.stone += c; trackQuest('stone', c); }
    addXp('mining', 14); checkAchievements();
  }
  renderMine();
}

/* 商店 */
const SHOP_ITEMS = [
  { act: 'seed:turnip', ico: '🥬', name: '芜菁种子', desc: '4 天成熟 · 卖 ¥45', price: 12 },
  { act: 'seed:tomato', ico: '🍅', name: '番茄种子', desc: '6 天成熟 · 可复收', price: 28 },
  { act: 'seed:strawberry', ico: '🍓', name: '草莓种子', desc: '8 天成熟 · 卖 ¥145', price: 55 },
  { act: 'seed:blueberry', ico: '🫐', name: '蓝莓种子', desc: '10 天成熟 · 可复收', price: 90 },
  { act: 'seed:pumpkin', ico: '🎃', name: '南瓜种子', desc: '秋作物 · 7 天成熟', price: 65 },
  { act: 'seed:snowturnip', ico: '🥕', name: '雪菜种子', desc: '冬作物 · 5 天成熟', price: 50 },
  { act: 'feed', ico: '🌾', name: '鸡饲料', desc: '喂鸡后次日产蛋', price: 30 },
  { act: 'chicken', ico: '🐔', name: '小鸡', desc: '每天产一枚蛋 · 最多 6 只', price: 1200 },
  { act: 'snack', ico: '🍪', name: '能量饼干', desc: '回复 40 点体力', price: 60 },
  { act: 'sprinkler', ico: '⚙️', name: '洒水器', desc: '每天自动浇灌四邻耕地', price: 750 },
  { act: 'upgrade_can', ico: '🚿', name: '铜制水壶', desc: '一次浇灌十字 5 格', price: 800, max: 'can' },
  { act: 'upgrade_axe', ico: '🪓', name: '精钢斧', desc: '砍树只需 2 下', price: 900, max: 'axe' },
  { act: 'upgrade_pick', ico: '⛏️', name: '精钢镐', desc: '挖矿更快、更易出矿', price: 1000, max: 'pick' }
];
function shopHTML() {
  return '<p>欢迎光临！金币 <b>¥' + S.gold + '</b> · 当前是' + seasonName() + '天，只出售当季种子</p><div class="shop-grid">' +
    SHOP_ITEMS.filter(it => !(it.act.startsWith('seed:') && !cropInSeason(it.act.split(':')[1]))).map(it => {
      const maxed = it.max && S.tools[it.max] >= 3;
      return '<div class="shop-item"><span class="emoji">' + it.ico + '</span>' +
        '<div class="info"><div class="name">' + it.name + (it.max ? ' Lv.' + (S.tools[it.max] + 1) : '') + '</div>' +
        '<div class="desc">' + (maxed ? '已升至最高级' : it.desc) + '</div></div>' +
        '<button data-buy="' + it.act + '"' + (S.gold < it.price || maxed ? ' disabled' : '') + '>¥' + it.price + '</button></div>';
    }).join('') + '</div><button class="full-btn" data-act="sell">一键出售背包里的产物</button>';
}
function openShop() { openModal('杂货铺 · 米娅', shopHTML()); }
function buy(act) {
  const it = SHOP_ITEMS.find(i => i.act === act);
  if (!it || S.gold < it.price || (it.max && S.tools[it.max] >= 3)) return;
  S.gold -= it.price; tone(700, .1);
  if (act.startsWith('seed:')) { S.seeds[act.split(':')[1]]++; logMsg('买到 1 包种子'); }
  else if (act === 'snack') { addItem('snack', 1); logMsg('买到能量饼干，点击背包食用'); }
  else if (act === 'feed') { addItem('feed', 1); logMsg('买到饲料，到鸡舍喂养小鸡'); }
  else if (act === 'sprinkler') { addItem('sprinkler', 1); logMsg('买到洒水器，点击背包后放在空农地上'); }
  else if (act === 'chicken') {
    if (S.animals.length >= 6) { S.gold += it.price; logMsg('鸡舍最多容纳 6 只小鸡'); return; }
    const n = S.animals.length + 1;
    S.animals.push({ id: Date.now() + n, name: '小鸡' + n, color: ['#f6e7c8','#e8c98f','#d8b0a0'][n % 3], fed: false, egg: false });
    logMsg('一只新小鸡住进了鸡舍！'); checkAchievements();
  } else { S.tools[it.max]++; logMsg(it.name + '升级成功！'); }
  $('modalBody').innerHTML = shopHTML(); save(); renderUI();
}

/* 鸡舍 */
function openCoop() {
  const list = S.animals.length
    ? S.animals.map(c => '<div class="shop-item"><span class="emoji">🐔</span><div class="info">' +
        '<div class="name">' + c.name + '</div><div class="desc">' +
        (c.egg ? '状态：有一枚鸡蛋待收取' : c.fed ? '今天已喂食，明早产蛋' : '还没喂食') + '</div></div>' +
        '<button data-feed="' + c.id + '"' + (c.fed ? ' disabled' : '') + '>喂食</button>' +
        '<button data-collect="' + c.id + '"' + (c.egg ? '' : ' disabled') + '>收蛋</button></div>').join('')
    : '<p>鸡舍空着，去杂货铺买一只小鸡吧。</p>';
  openModal('鸡舍 · ' + S.animals.length + '/6 只',
    '<p>每天喂一次饲料，第二天早晨就会产蛋。饲料在杂货铺有售。</p>' + list +
    '<button class="full-btn" data-act="close">离开鸡舍</button>');
}
function feedChicken(id) {
  const c = S.animals.find(a => a.id === id);
  if (!c || c.fed) return;
  if (!takeItem('feed')) { logMsg('没有饲料了，去杂货铺买吧'); return; }
  c.fed = true; logMsg(c.name + '吃饱了，明早会产蛋'); tone(640, .12);
  openCoop(); renderUI();
}
function collectEgg(id) {
  const c = S.animals.find(a => a.id === id);
  if (!c || !c.egg) return;
  c.egg = false; addItem('egg', 1);
  logMsg('收到 ' + c.name + ' 下的鸡蛋！'); tone(780, .14);
  openCoop(); save();
}

/* 厨房 */
function openKitchen() {
  openModal('小屋厨房',
    '<p>把收获的食材做成料理，回复更多体力，也能卖个好价钱。</p>' +
    RECIPES.map(r => {
      const can = Object.entries(r.need).every(([id, n]) => (S.inv[id] || 0) >= n);
      return '<div class="shop-item"><span class="emoji">' + r.ico + '</span><div class="info">' +
        '<div class="name">' + r.name + '</div><div class="desc">' + r.desc + ' · 售价 ¥' + ITEMS[r.id].price + '</div></div>' +
        '<button data-cook="' + r.id + '"' + (can ? '' : ' disabled') + '>制作</button></div>';
    }).join('') +
    '<button class="full-btn" data-act="close">离开厨房</button>');
}
function cook(id) {
  const r = RECIPES.find(x => x.id === id);
  if (!r) return;
  if (!Object.entries(r.need).every(([k, n]) => (S.inv[k] || 0) >= n)) return;
  Object.entries(r.need).forEach(([k, n]) => takeItem(k, n));
  addItem(r.id, 1); S.stats.dishes++; logMsg('做好了 ' + r.name + '！'); tone(840, .16);
  checkAchievements(); openKitchen(); save();
}

/* 任务板 */
function openQuestBoard() {
  const done = S.quests.filter(q => q.done && !q.claimed).length;
  openModal('社区任务板',
    '<p>每天随机刷新 3 个任务，完成后回来领取奖励。</p>' +
    S.quests.map(q => '<div class="quest-row' + (q.done ? ' done' : '') + '">' +
      '<span class="qico">' + q.ico + '</span><div class="qinfo">' +
      '<div class="qname">' + q.title + ' · ' + (q.done ? '可领取' : q.prog + '/' + q.goal) + '</div>' +
      '<div class="qdesc">' + q.desc + ' · 奖励 ¥' + q.reward + '</div>' +
      '<div class="qbar"><i style="width:' + Math.round(q.prog / q.goal * 100) + '%"></i></div></div></div>').join('') +
    '<button class="full-btn" data-act="claim"' + (done ? '' : ' disabled') + '>领取奖励' + (done ? '（' + done + '）' : '') + '</button>');
}

/* NPC 对话 */
function hearts(n) {
  const v = Math.min(5, Math.floor(S.friendship[n] / 20));
  return '♥'.repeat(v) + '♡'.repeat(5 - v) + '  ' + S.friendship[n] + '/100 · ' + friendTitle(S.friendship[n]);
}
function openDialogue(id) {
  const n = NPCS[id];
  const line = n.lines[Math.floor(Math.random() * n.lines.length)];
  const gifted = S.gifts[id];
  openModal(n.name,
    '<div class="dialogue"><div class="portrait">' + n.ico + '</div>' +
    '<div><div class="speech">“' + line + '”</div>' +
    '<div class="fav-hint">🎁 喜欢：' + ITEMS[n.fav].emoji + ' ' + ITEMS[n.fav].name + '（送对好感翻倍）</div>' +
    '<div class="hearts">' + hearts(id) + '</div></div></div>' +
    '<div class="row-btns"><button class="full-btn" data-chat="' + id + '">再聊几句</button>' +
    '<button class="full-btn alt" data-gift="' + id + '"' + (gifted ? ' disabled' : '') + '>' +
    (gifted ? '今日已送礼' : '赠送礼物') + '</button></div>');
}
function giftNpc(id) {
  if (S.gifts[id]) return;
  const n = NPCS[id];
  // 优先送对方最喜欢的礼物，其次按价值从高到低
  const order = [n.fav, 'blueberry', 'pumpkin', 'snowturnip', 'strawberry', 'fish', 'egg', 'ore', 'tomato', 'turnip', 'wood', 'stone']
    .filter((v, i, a) => a.indexOf(v) === i);
  const item = order.find(k => S.inv[k] > 0);
  if (!item) { logMsg('背包里没有可以送的礼物'); return; }
  takeItem(item, 1); S.gifts[id] = true;
  const liked = item === n.fav;
  const gain = liked ? 40 : 25;
  S.friendship[id] = Math.min(100, S.friendship[id] + gain);
  trackQuest('gift', 1);
  logMsg(liked ? n.favLine : n.name + '很喜欢你的' + ITEMS[item].name + '！'); tone(820, .14);
  checkAchievements();
  if (S.friendship[id] >= 100 && !S.giftReward[id]) {
    S.giftReward[id] = true; S.gold += 300; logMsg(n.name + '回赠了你 ¥300！');
  }
  openDialogue(id); renderUI();
}

/* 菜单 / 帮助 */
function openHelp() {
  openModal('玩法指南',
    '<div class="help-list"><p><b>操作</b></p>' +
    '<div><kbd>WASD</kbd>/<kbd>方向键</kbd> 移动　<kbd>空格</kbd> 用工具　<kbd>E</kbd> 交互</div>' +
    '<div><kbd>1</kbd>-<kbd>7</kbd> 切换工具　<kbd>Q</kbd> 切换种子　<kbd>Esc</kbd> 菜单</div>' +
    '<p><b>经营循环</b></p><ul>' +
    '<li>每 28 天换一个季节，杂货铺只卖当季种子；过季作物会停止生长，换季回来可恢复。</li>' +
    '<li>农场在左下：锄地 → 播种 → 浇水 → 数天后收获 → 走到木箱按 E 卖出。</li>' +
    '<li>番茄和蓝莓收获后会重新生长，后期收益很高。</li>' +
    '<li>农场右下有鸡舍：买小鸡、每天喂饲料，第二天收鸡蛋；鸡蛋可以做菜或出售。</li>' +
    '<li>小屋里的炉灶可以烹饪，料理比食材更回体力、售价也更高。</li>' +
    '<li>村中心有任务板，每天 3 个任务；冬天湖面会结冰边缘，天气变为雪。</li>' +
    '<li>右上角杂货铺买种子、升级工具；湖边可钓鱼，东边森林有矿洞与清泉。</li>' +
    '<li>和三位村民聊天、送礼物提升好感；每位村民都有特别喜欢的礼物，送对好感翻倍，满 100 会有回礼。</li>' +
    '<li>农耕/钓鱼/采矿会升级，每次升级提升体力上限。凌晨 2 点会自动昏倒并扣钱。</li>' +
    '<li>持续浇水不断档的作物更容易结出银★/金★★优质作物，售价最高 +70%。</li>' +
    '<li>面前的格子会显示操作提示；完成里程碑可解锁成就并领取金币奖励（🏆 按钮）。</li>' +
    '</ul></div>');
}
function openMenu() {
  const done = ACHIEVEMENTS.filter(a => S.achievements[a.id]).length;
  openModal('游戏菜单',
    '<p>进度会自动保存在本机浏览器中。</p>' +
    '<button class="full-btn" data-act="close">继续游戏</button>' +
    '<button class="full-btn alt" data-act="achievements">成就图鉴（' + done + '/' + ACHIEVEMENTS.length + '）</button>' +
    '<button class="full-btn alt" data-act="save">立即存档</button>' +
    '<button class="full-btn alt" data-act="help">玩法指南</button>' +
    '<button class="full-btn danger" data-act="reset">重新开始（清空存档）</button>');
}

/* ==================== 界面 ==================== */
function renderHUD() {
  if (!S) return;
  $('dayLabel').textContent = seasonName() + ' ' + dayInSeason() + ' 日 · 第 ' + S.day + ' 天';
  $('timeLabel').textContent = clockText();
  $('weatherLabel').textContent = S.weather === 'rain' ? '雨' : S.weather === 'snow' ? '雪' : '晴';
  $('weatherIcon').textContent = S.weather === 'rain' ? '☂' : S.weather === 'snow' ? '❄' : '☀';
  $('forecastChip').textContent = '明日 ' + (S.forecast === 'rain' ? '雨 ☂' : S.forecast === 'snow' ? '雪 ❄' : '晴 ☀');
  $('goldLabel').textContent = S.gold;
  const pct = Math.max(0, S.energy / S.maxEnergy * 100);
  $('energyFill').style.width = pct + '%';
  $('energyFill').classList.toggle('low', S.energy < 30);
  $('energyText').textContent = Math.floor(S.energy) + '/' + S.maxEnergy;
  Object.keys(SKILLS).forEach(k => {
    const bar = $('skillbar-' + k);
    if (bar) bar.style.width = Math.min(100, S.skills[k].xp / (S.skills[k].lvl * 100) * 100) + '%';
  });
}
function renderUI() {
  if (!S) return;
  $('toolbar').innerHTML = TOOLS.map((t, i) => {
    const badge = i === 2 ? '<span class="badge">' + (S.seeds[S.seedType] || 0) + '</span>' : '';
    return '<button type="button" class="slot' + (S.tool === i ? ' active' : '') + '" data-tool="' + i + '" title="' + t.desc + '">' +
      '<span class="num">' + (i + 1) + '</span><span class="ico">' + t.ico + '</span><span>' + t.name + '</span>' + badge + '</button>';
  }).join('');
  $('toolDesc').textContent = TOOLS[S.tool].desc + (S.tool === 1 ? '（当前等级 Lv.' + S.tools.can + '）' : '');
  const keys = Object.keys(S.inv).filter(k => S.inv[k] > 0);
  $('inventory').innerHTML = keys.length
    ? keys.map(id => {
        const qs = S.quality[id];
        const silver = qs ? qs[1] : 0, gold = qs ? qs[2] : 0;
        const mark = gold ? '<span class="qmark gold">★' + gold + '</span>' : silver ? '<span class="qmark silver">✦' + silver + '</span>' : '';
        const tip = (ITEMS[id] ? ITEMS[id].name : id) + ' ×' + S.inv[id] +
          (gold || silver ? '（含优质 ' + (gold + silver) + ' 个，售价更高）' : '');
        return '<button type="button" class="inv-slot" data-item="' + id + '" title="' + tip + '">' +
          '<span class="ico">' + (ITEMS[id] ? ITEMS[id].emoji : '📦') + '</span>' + mark +
          '<span>' + (ITEMS[id] ? ITEMS[id].name : id) + '</span><span class="badge">×' + S.inv[id] + '</span></button>';
      }).join('')
    : '<span class="inv-empty">背包空空的，去收获或钓鱼吧～</span>';
  $('seedTabs').innerHTML = Object.keys(CROPS).map(k =>
    '<button type="button" class="seed-tab' + (S.seedType === k ? ' active' : '') + '" data-seed="' + k + '"' +
    (cropInSeason(k) ? '' : ' style="opacity:.45" title="非当季，种下后不会生长"') + '>' +
    CROPS[k].emoji + ' ' + CROPS[k].name + ' ×' + (S.seeds[k] || 0) + '</button>').join('');
  $('skillBar').innerHTML = Object.keys(SKILLS).map(k =>
    '<span class="skill-chip">' + SKILLS[k].ico + ' ' + SKILLS[k].name + ' <b>Lv.' + S.skills[k].lvl + '</b>' +
    '<span class="skill-bar"><i id="skillbar-' + k + '"></i></span></span>').join('');
  renderHUD();
}
function useInventory(id) {
  if (ITEMS[id] && ITEMS[id].energy) {
    if (!takeItem(id)) return;
    const gain = ITEMS[id].energy;
    S.energy = Math.min(S.maxEnergy, S.energy + gain); S.minutes += 20;
    logMsg('吃了' + ITEMS[id].name + '，恢复 ' + gain + ' 点体力'); tone(600, .12); renderUI(); return;
  }
  if (id === 'feed') { logMsg('走到鸡舍门口按 E 才能喂鸡'); return; }
  if (id === 'sprinkler') {
    const [x, y] = frontTile();
    if (!isFarm(x, y) || solid[y][x] || getFeature(x, y)) { logMsg('把洒水器放在空的农地上'); return; }
    if (!takeItem('sprinkler')) return;
    setFeature(x, y, { type: 'sprinkler' }); sprinklers.push([x, y]);
    logMsg('洒水器安装好了，每天早晨自动浇水'); tone(580, .12); save(); return;
  }
  logMsg(ITEMS[id] ? ITEMS[id].name + '是产物，走到木箱旁按 E 卖出' : '这个物品暂时不能使用');
}

/* ==================== 输入 ==================== */
const keys = {};
const DIRS = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
window.addEventListener('keydown', e => {
  if (!S || !started()) return;
  const k = e.key.toLowerCase();
  if (DIRS[k]) { keys[DIRS[k]] = true; S.moveTarget = null; e.preventDefault(); }
  if ([' ', 'e', 'h', 'escape', 'q'].includes(k) || /^[1-7]$/.test(k)) e.preventDefault();
  if (k === ' ') {
    if (fishState) fishHit(); else { const [x, y] = frontTile(); doAction(x, y); }
  }
  if (k === 'e' && !modalOpen()) { const [x, y] = frontTile(); interact(x, y); }
  if (/^[1-7]$/.test(k)) { S.tool = Number(k) - 1; renderUI(); }
  if (k === 'q') {
    const ids = Object.keys(CROPS);
    S.seedType = ids[(ids.indexOf(S.seedType) + 1) % ids.length]; S.tool = 2; renderUI();
  }
  if (k === 'h' && !modalOpen()) openHelp();
  if (k === 'escape') {
    if (modalOpen()) { if (!modalOpts.lock) closeModal(); }
    else openMenu();
  }
});
window.addEventListener('keyup', e => { const d = DIRS[e.key.toLowerCase()]; if (d) keys[d] = false; });
window.addEventListener('blur', () => { Object.keys(keys).forEach(k => keys[k] = false); });

canvas.addEventListener('click', e => {
  if (!S || modalOpen() || !started()) return;
  const r = canvas.getBoundingClientRect();
  const wx = (e.clientX - r.left) / r.width * VW + cam.x;
  const wy = (e.clientY - r.top) / r.height * VH + cam.y;
  const tx = Math.floor(wx / TILE), ty = Math.floor(wy / TILE);
  const px = Math.floor(S.player.x / TILE), py = Math.floor(S.player.y / TILE);
  if (Math.abs(tx - px) <= 1 && Math.abs(ty - py) <= 1) {
    if (tx !== px || ty !== py) S.player.dir = tx < px ? 'left' : tx > px ? 'right' : ty < py ? 'up' : 'down';
    const [fx, fy] = frontTile();
    if (fx !== tx || fy !== ty) S.player.dir = tx < px ? 'left' : tx > px ? 'right' : ty < py ? 'up' : 'down';
    doAction(tx, ty);
  } else {
    S.moveTarget = { x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2, t: performance.now() };
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || !S) return;
  if (b.dataset.tool !== undefined) { S.tool = Number(b.dataset.tool); renderUI(); }
  if (b.dataset.seed) { S.seedType = b.dataset.seed; S.tool = 2; renderUI(); }
  if (b.dataset.item) useInventory(b.dataset.item);
  if (b.dataset.buy) buy(b.dataset.buy);
  if (b.dataset.chat) openDialogue(b.dataset.chat);
  if (b.dataset.gift) giftNpc(b.dataset.gift);
  if (b.dataset.feed) feedChicken(Number(b.dataset.feed));
  if (b.dataset.collect) collectEgg(Number(b.dataset.collect));
  if (b.dataset.cook) cook(b.dataset.cook);
  if (b.dataset.mine !== undefined) mineHit(Number(b.dataset.mine));
  if (b.dataset.act === 'close') closeModal();
  if (b.dataset.act === 'sell') { shipAll(); $('modalBody').innerHTML = shopHTML(); }
  if (b.dataset.act === 'claim') { claimQuests(); openQuestBoard(); }
  if (b.dataset.act === 'save') { save(); toast('已存档'); }
  if (b.dataset.act === 'help') openHelp();
  if (b.dataset.act === 'achievements') openAchievements();
  if (b.dataset.act === 'reset') {
    try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* 忽略 */ }
    S = newState(); rollQuests(); closeModal(); renderUI();
    toast('已重新开始'); save();
  }
});
$('modalClose').onclick = () => { if (!modalOpts.lock) closeModal(); };
$('modal').addEventListener('click', e => { if (e.target === $('modal') && !modalOpts.lock) closeModal(); });
$('helpBtn').onclick = () => { if (!modalOpen()) openHelp(); };
$('questBtn').onclick = () => { if (!modalOpen()) openQuestBoard(); };
$('achBtn').onclick = () => { if (!modalOpen()) openAchievements(); };
$('coopBtn').onclick = () => { if (!modalOpen()) openCoop(); };
$('cookBtn').onclick = () => { if (!modalOpen()) openKitchen(); };
$('menuBtn').onclick = () => { if (!modalOpen()) openMenu(); };
$('soundBtn').onclick = () => {
  soundOn = !soundOn; $('soundBtn').textContent = soundOn ? '♪' : '×';
  toast(soundOn ? '音乐与音效已开启' : '音乐与音效已关闭');
};
$('saveBtn') && ($('saveBtn').onclick = () => { save(); toast('已存档'); });
$('newGameBtn').onclick = () => {
  S = newState(); rollQuests(); $('startScreen').classList.add('hidden');
  logMsg('欢迎来到村庄！先去农场锄一块地吧'); renderUI(); save();
};
$('continueBtn').onclick = () => {
  if (load()) { $('startScreen').classList.add('hidden'); logMsg('欢迎回来！'); renderUI(); }
  else toast('存档读取失败，请开始新游戏');
};
if (hasSave()) $('continueBtn').classList.remove('hidden');

/* ==================== 粒子 ==================== */
let particles = [];
function spawnText(tx, ty, text, color) {
  particles.push({ x: tx * TILE + 16, y: ty * TILE + 12, text, color, life: 1.1, vy: -22 });
}
// 动作粒子：小方点，带初速度与重力
function spawnBurst(tx, ty, colors, n, opt = {}) {
  for (let i = 0; i < n; i++) {
    const a = opt.a0 !== undefined ? opt.a0 + (Math.random() - .5) * (opt.spread || 1.6) : Math.random() * Math.PI * 2;
    const sp = (opt.speed || 55) * (.5 + Math.random() * .8);
    particles.push({
      x: tx * TILE + 16 + (Math.random() - .5) * 10, y: ty * TILE + 16 + (Math.random() - .5) * 8,
      dot: true, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opt.up || 0),
      g: opt.g === undefined ? 170 : opt.g,
      color: colors[i % colors.length], life: .45 + Math.random() * .3, size: 2 + Math.random() * 2
    });
  }
}

/* ==================== 更新 ==================== */
let cam = { x: 0, y: 0 }, musicClock = 0, noteIdx = 0;
const MELODY_DAY = [392, 440, 523, 440, 349, 392, 523, 587, 523, 440, 392, 349];
const MELODY_NIGHT = [294, 349, 392, 349, 262, 294, 392, 440, 392, 349, 294, 262];
const MELODY_RAIN = [349, 392, 330, 294, 330, 392, 349, 294, 262, 294, 330, 294];
function canMove(px, py) {
  const r = 9;
  return [[px-r,py-r],[px+r,py-r],[px-r,py+r],[px+r,py+r]].every(([x, y]) => {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    return tx >= 0 && ty >= 0 && tx < WW && ty < WH && !solid[ty][tx];
  });
}
function update(dt) {
  if (!S || !started()) return;
  if (fishState) {
    fishState.pos += fishState.dir * fishState.speed * dt * 18;
    if (fishState.pos > 100) { fishState.pos = 100; fishState.dir = -1; }
    if (fishState.pos < 0) { fishState.pos = 0; fishState.dir = 1; }
    updateFishUI();
  }
  musicClock += dt;
  if (musicClock > .62) {
    musicClock = 0;
    if (soundOn && !modalOpen()) {
      const mel = S.weather === 'rain' || S.weather === 'snow' ? MELODY_RAIN : isNight() ? MELODY_NIGHT : MELODY_DAY;
      tone(mel[noteIdx % mel.length], .28, 'triangle', .014); noteIdx++;
    }
  }
  // 低体力警示：每 4 秒轻响一次
  if (S.energy < S.maxEnergy * .2 && soundOn && !modalOpen()) {
    const now = performance.now();
    if (!update._lastTired || now - update._lastTired > 4000) {
      update._lastTired = now; tone(150, .18, 'sine', .03);
    }
  }
  particles.forEach(p => {
    p.life -= dt;
    if (p.dot) { p.x += p.vx * dt; p.vy += p.g * dt; p.y += p.vy * dt; }
    else p.y += p.vy * dt;
  });
  particles = particles.filter(p => p.life > 0);

  if (!modalOpen()) {
    // 村民漫游：在自家地块附近踱步
    Object.values(features).forEach(f => {
      if (f.type !== 'npc') return;
      if (f.wx === undefined) { f.wx = 0; f.wy = 0; f.wtx = 0; f.wty = 0; f.wait = 1; f.dir = 'down'; f.moving = false; }
      f.wait -= dt;
      if (f.wait <= 0 && Math.hypot(f.wtx - f.wx, f.wty - f.wy) < 1) {
        f.wtx = (Math.random() * 2 - 1) * 13; f.wty = (Math.random() * 2 - 1) * 9;
        f.wait = 1.6 + Math.random() * 3.6;
      }
      const wdx = f.wtx - f.wx, wdy = f.wty - f.wy, wd = Math.hypot(wdx, wdy);
      if (wd > 1) {
        const wsp = 11 * dt;
        f.wx += wdx / wd * wsp; f.wy += wdy / wd * wsp; f.moving = true;
        if (Math.abs(wdx) > Math.abs(wdy)) f.dir = wdx < 0 ? 'left' : 'right';
        else f.dir = wdy < 0 ? 'up' : 'down';
      } else f.moving = false;
    });
    let dx = 0, dy = 0;
    if (keys.up) dy--; if (keys.down) dy++; if (keys.left) dx--; if (keys.right) dx++;
    if (!dx && !dy && S.moveTarget) {
      const tx = S.moveTarget.x - S.player.x, ty = S.moveTarget.y - S.player.y;
      const dist = Math.hypot(tx, ty);
      if (dist < 6 || performance.now() - S.moveTarget.t > 2500) S.moveTarget = null;
      else { dx = tx / dist; dy = ty / dist; }
    }
    if (dx || dy) {
      const len = Math.hypot(dx, dy); dx /= len; dy /= len;
      if (Math.abs(dx) > Math.abs(dy)) S.player.dir = dx < 0 ? 'left' : 'right';
      else S.player.dir = dy < 0 ? 'up' : 'down';
      const sp = 132 * dt;
      if (canMove(S.player.x + dx * sp, S.player.y)) S.player.x += dx * sp;
      if (canMove(S.player.x, S.player.y + dy * sp)) S.player.y += dy * sp;
    }
    S.minutes += dt * 6;
    if (S.minutes >= 26 * 60) sleep();
  }
  const tx = Math.max(0, Math.min(WORLD_W - VW, S.player.x - VW / 2));
  const ty = Math.max(0, Math.min(WORLD_H - VH, S.player.y - VH / 2));
  cam.x += (tx - cam.x) * Math.min(1, dt * 5);
  cam.y += (ty - cam.y) * Math.min(1, dt * 5);
}

/* ==================== 绘制 ==================== */
function tileColor(g, x, y) {
  const h = hash(x, y), si = seasonIndex(), pal = SEASONS[si];
  if (g === 'grass') return h % 7 === 0 ? shade(pal.grass[h % 3], 8) : pal.grass[h % 3];
  if (g === 'farm') return pal.farm[h % 2];
  if (g === 'forest') return si === 3 ? (h % 2 ? '#cfdad5' : '#d8e2dd') : (h % 2 ? '#68a65b' : '#62a055');
  if (g === 'town') return si === 3 ? (h % 2 ? '#e2eae8' : '#e9efec') : (h % 2 ? '#9ccc83' : '#a2d089');
  if (g === 'path') return si === 3 ? (h % 3 === 0 ? '#d9d8d2' : '#cfd2cd') : (h % 3 === 0 ? '#dcc094' : '#d6b98a');
  if (g === 'sand') return h % 4 === 0 ? '#eddcb2' : '#e6d4a8';
  if (g === 'floor') return (x + y) % 2 ? '#c99f6e' : '#cfa675';
  if (g === 'wall') return '#9a6944';
  if (g === 'water') return (Math.floor(performance.now() / 400) + x + y) % 3 === 0 ? '#8ac6e2' : pal.water;
  return pal.grass[0];
}
// 颜色微调：给十六进制色加/减亮度
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
// 一簇小草：底层深、顶尖浅，随风摆动
function grassTuft(bx, by, seed, sway, dark, light) {
  ctx.fillStyle = dark;
  const heights = [5 + seed % 3, 8 + seed % 2, 6 + (seed + 1) % 3];
  for (let i = 0; i < 3; i++) {
    const ox = bx + i * 3, hh = heights[i], bend = (i === 1 ? sway : sway * .5) | 0;
    ctx.fillRect(ox, by - hh, 2, hh);
    ctx.fillRect(ox + bend, by - hh - 2, 2, 2);
  }
  ctx.fillStyle = light;
  ctx.fillRect(bx + 3, by - heights[1], 1, 3);
}
// 一朵小花：十字花瓣 + 花心
function littleFlower(fx, fy, petal, core) {
  ctx.fillStyle = '#3d7a39'; ctx.fillRect(fx, fy, 1, 4);
  ctx.fillStyle = petal;
  ctx.fillRect(fx - 2, fy - 2, 5, 3); ctx.fillRect(fx - 1, fy - 4, 3, 5);
  ctx.fillStyle = core; ctx.fillRect(fx, fy - 2, 1, 1);
}
function drawGround() {
  const x0 = Math.max(0, Math.floor(cam.x / TILE) - 1), x1 = Math.min(WW - 1, Math.floor((cam.x + VW) / TILE) + 1);
  const y0 = Math.max(0, Math.floor(cam.y / TILE) - 1), y1 = Math.min(WH - 1, Math.floor((cam.y + VH) / TILE) + 1);
  const night = isNight(), si = seasonIndex(), now = performance.now();
  const sway = Math.round(Math.sin(now / 620) * 1.5);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const g = ground[y][x], px = x * TILE, py = y * TILE, h = hash(x, y);
    ctx.fillStyle = tileColor(g, x, y); ctx.fillRect(px, py, TILE, TILE);
    if (['grass','farm','forest','town'].includes(g)) {
      // 明暗微斑，打破纯色块
      if (h % 6 === 0) {
        ctx.fillStyle = si === 3 ? 'rgba(255,255,255,.5)' : 'rgba(30,80,35,.07)';
        ctx.fillRect(px + 3, py + 3, 12, 9);
        ctx.fillRect(px + 18, py + 20, 9, 7);
      }
      // 草簇
      if (si !== 3 && g !== 'farm' && h % 3 !== 0) {
        const bx = px + 4 + h % 20, by = py + 27 - h % 4;
        grassTuft(bx, by, h, sway, 'rgba(38,92,40,.5)', 'rgba(120,180,90,.6)');
      }
      // 小花（春/夏）
      if ((si === 0 || si === 1) && h % 17 === 0 && g !== 'farm') {
        littleFlower(px + 9 + h % 12, py + 16, si === 0 ? '#f4a6c0' : '#f5d16a', '#fff3c0');
      }
      // 秋天落叶
      if (si === 2 && h % 7 === 0) {
        ctx.fillStyle = h % 2 ? 'rgba(200,100,45,.6)' : 'rgba(225,155,60,.55)';
        ctx.save(); ctx.translate(px + 8 + h % 16, py + 10 + h % 12); ctx.rotate(h % 3);
        ctx.fillRect(-3, -2, 6, 4); ctx.restore();
      }
      // 冬天雪块与冰晶
      if (si === 3) {
        if (h % 5 === 0) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(px + 12, py + 24, 8, 3, 0, 0, Math.PI * 2); ctx.fill(); }
        if (h % 11 === 0) { ctx.fillStyle = 'rgba(200,225,240,.9)'; ctx.fillRect(px + 20, py + 8, 2, 2); ctx.fillRect(px + 19, py + 9, 4, 1); }
      }
      if (g === 'town' && h % 13 === 0 && si !== 3) {
        ctx.fillStyle = si === 2 ? '#d97a3c' : h % 2 ? '#f5d16a' : '#e88fa8';
        ctx.fillRect(px + 12, py + 22, 3, 3); ctx.fillRect(px + 11, py + 21, 5, 1);
      }
      if (g === 'forest' && h % 11 === 0 && si !== 3) {
        ctx.fillStyle = si === 2 ? 'rgba(190,95,40,.35)' : 'rgba(120,80,40,.25)';
        ctx.beginPath(); ctx.ellipse(px + 18, py + 23, 5, 3, .4, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (g === 'path') {
      ctx.fillStyle = 'rgba(120,90,60,.22)';
      if (h % 3 === 0) { ctx.fillRect(px + 8, py + 10, 3, 2); ctx.fillRect(px + 21, py + 22, 2, 2); }
      if (h % 9 === 0) ctx.fillRect(px + 17, py + 6, 2, 2);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(px, py, TILE, 2);
      if (si === 3) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(px + 4, py + 16, 10, 2); }
    }
    if (g === 'sand' && h % 5 === 0) { ctx.fillStyle = 'rgba(150,120,75,.4)'; ctx.fillRect(px + 9 + h % 8, py + 18, 2, 2); }
    if (g === 'water') {
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2;
      const off = (now / 55 + x * 13 + y * 7) % 20;
      ctx.beginPath(); ctx.moveTo(px + 4 + off % 12, py + 12); ctx.lineTo(px + 14 + off % 12, py + 12); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.moveTo(px + 8 + (off + 9) % 12, py + 22); ctx.lineTo(px + 16 + (off + 9) % 12, py + 22); ctx.stroke();
      if (h % 9 === 0) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(px + 20, py + 6, 3, 3); }
      if (si === 3 && h % 6 === 0) { ctx.fillStyle = 'rgba(245,252,255,.75)'; ctx.fillRect(px + 6, py + 18, 8, 2); }
      // 岸线：浅滩色带 + 流动泡沫点
      const isLand = (nx, ny) => ny >= 0 && ny < WH && nx >= 0 && nx < WW && ground[ny][nx] !== 'water';
      ctx.fillStyle = 'rgba(170,215,230,.35)';
      if (isLand(x, y - 1)) ctx.fillRect(px, py, TILE, 5);
      if (isLand(x, y + 1)) ctx.fillRect(px, py + TILE - 5, TILE, 5);
      if (isLand(x - 1, y)) ctx.fillRect(px, py, 5, TILE);
      if (isLand(x + 1, y)) ctx.fillRect(px + TILE - 5, py, 5, TILE);
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      const fo = (now / 45 + x * 9 + y * 5) % 26;
      if (isLand(x, y - 1)) for (let i = 0; i < 3; i++) ctx.fillRect(px + 2 + (fo + i * 9) % 26, py + 1, 4, 2);
      if (isLand(x, y + 1)) for (let i = 0; i < 3; i++) ctx.fillRect(px + 2 + (fo + i * 9) % 26, py + TILE - 3, 4, 2);
      if (isLand(x - 1, y)) for (let i = 0; i < 2; i++) ctx.fillRect(px + 1, py + 2 + (fo + i * 12) % 26, 2, 4);
      if (isLand(x + 1, y)) for (let i = 0; i < 2; i++) ctx.fillRect(px + TILE - 3, py + 2 + (fo + i * 12) % 26, 2, 4);
    }
    if (g === 'floor') {
      ctx.fillStyle = (x + y) % 2 ? 'rgba(90,60,35,.12)' : 'rgba(255,240,200,.06)';
      ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      if (h % 5 === 0) { ctx.strokeStyle = 'rgba(110,70,40,.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + 5, py + 11); ctx.lineTo(px + 26, py + 11); ctx.stroke(); }
    }
    if (g === 'wall') {
      // 墙砖：错缝 + 底部踢脚 + 顶边屋檐
      ctx.fillStyle = 'rgba(60,35,20,.18)';
      for (let r = 0; r < 3; r++) {
        const wy = py + 3 + r * 9, offx = r % 2 ? 8 : 0;
        ctx.fillRect(px + offx, wy, TILE - 4, 1);
      }
      ctx.fillStyle = '#7c5234'; ctx.fillRect(px, py + TILE - 5, TILE, 5);
      ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(px + 2, py + 4, TILE - 4, 2);
      if (y === 0 || ground[y - 1][x] !== 'wall') { ctx.fillStyle = '#a8463c'; ctx.fillRect(px - 2, py - 4, TILE + 4, 8); }
      const belowFloor = y + 1 < WH && ground[y + 1][x] !== 'wall';
      if (belowFloor && h % 4 === 0) {
        ctx.fillStyle = night ? '#ffe9a8' : '#8fc3d6'; ctx.fillRect(px + 8, py + 6, 16, 14);
        ctx.fillStyle = '#6d452a'; ctx.fillRect(px + 15, py + 6, 2, 14); ctx.fillRect(px + 8, py + 12, 16, 2);
        if (night) { ctx.fillStyle = 'rgba(255,230,150,.14)'; ctx.fillRect(px - 12, py - 8, 56, 50); }
      }
    }
  }
  Object.keys(soil).forEach(k => {
    const s = soil[k]; if (!s.tilled) return;
    const [y, x] = k.split(',').map(Number);
    if (x < x0 || x > x1 || y < y0 || y > y1) return;
    const px = x * TILE, py = y * TILE;
    ctx.fillStyle = s.watered ? '#60432c' : '#9a6440'; ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
    ctx.fillStyle = s.watered ? '#4a3120' : '#7f4f31';
    for (let i = 5; i < TILE; i += 8) ctx.fillRect(px + 2, py + i, TILE - 4, 2);
    // 耕地边缘土块
    ctx.fillStyle = s.watered ? '#52361f' : '#875534';
    ctx.fillRect(px + 3, py + 3, 3, 2); ctx.fillRect(px + 25, py + 20, 3, 2);
    if (s.crop) drawCrop(px, py, s.crop);
  });
}
function isNight() { return S.minutes >= 18 * 60 || S.minutes < 6.5 * 60; }
function drawCrop(px, py, crop) {
  const c = CROPS[crop.type], st = Math.min(c.days, crop.stage), base = py + 27;
  const sway = Math.sin(performance.now() / 640 + px * .8) * (st >= c.days ? 1.8 : 1);
  const cx = px + 16 + sway;
  if (crop.dormant) ctx.globalAlpha = .55;
  ctx.fillStyle = '#3d7a39';
  if (st === 0) { ctx.fillRect(cx - 3, base - 4, 6, 4); ctx.globalAlpha = 1; return; }
  const h = 6 + st * 2;
  ctx.fillRect(cx - 1, base - h, 3, h);
  ctx.fillStyle = c.leaf;
  ctx.beginPath(); ctx.ellipse(cx - 5, base - h * .7, 6, 3, -.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 5, base - h * .65, 6, 3, .4, 0, Math.PI * 2); ctx.fill();
  if (st >= c.days) {
    if (crop.type === 'turnip' || crop.type === 'snowturnip') {
      ctx.fillStyle = c.color; ctx.beginPath(); ctx.ellipse(cx, base - 5, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8fd06f'; ctx.fillRect(cx - 1, base - 13, 2, 5);
    } else if (crop.type === 'blueberry') {
      ctx.fillStyle = c.color;
      [[-5,-5],[4,-6],[0,-11]].forEach(([ox, oy]) => { ctx.beginPath(); ctx.arc(cx + ox, base + oy, 4, 0, Math.PI * 2); ctx.fill(); });
    } else if (crop.type === 'pumpkin') {
      ctx.fillStyle = c.color; ctx.beginPath(); ctx.ellipse(cx, base - 6, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(150,80,20,.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx - 4, base - 11); ctx.lineTo(cx - 4, base - 1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 4, base - 11); ctx.lineTo(cx + 4, base - 1); ctx.stroke();
      ctx.fillStyle = '#5d8b46'; ctx.fillRect(cx - 1, base - 15, 3, 4);
    } else {
      ctx.fillStyle = c.color;
      const n = crop.type === 'strawberry' ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const ox = (i - (n - 1) / 2) * 8;
        ctx.beginPath(); ctx.arc(cx + ox, base - h + 1, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(cx - 6, base - h - 1, 2, 2);
    }
  } else if (st >= c.days - 2) {
    ctx.fillStyle = '#e9f0a0'; ctx.beginPath(); ctx.arc(cx, base - h, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawFeature(f) {
  const px = f.x * TILE, py = f.y * TILE, t = performance.now();
  if (f.type === 'tree') {
    const si = seasonIndex(), sway = Math.sin(t / 700 + f.x) * 1.5;
    const cx = px + 16 + sway, base = py + 28;
    // 地面投影
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 29, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    // 树干：主体 + 侧面暗部 + 纹理
    ctx.fillStyle = '#6e4a2e'; ctx.fillRect(px + 13, py + 17, 7, 12);
    ctx.fillStyle = '#8a5f3a'; ctx.fillRect(px + 13, py + 17, 3, 12);
    ctx.fillStyle = 'rgba(50,30,15,.4)'; ctx.fillRect(px + 17, py + 21, 1, 6);
    // 树根
    ctx.fillStyle = '#5e3f27'; ctx.fillRect(px + 10, py + 26, 4, 3); ctx.fillRect(px + 19, py + 26, 4, 3);
    // 树冠：底层暗 → 主体 → 高光团
    const pal = [
      { dark: '#2f7a38', mid: SEASONS[0].tree, hi: '#7ccb6b', dot: '#f6b9cf' },
      { dark: '#236a30', mid: SEASONS[1].tree, hi: '#63b84f', dot: '#e8c84a' },
      { dark: '#8a5420', mid: SEASONS[2].tree, hi: '#e0a349', dot: '#d9522f' },
      { dark: '#5e7d68', mid: SEASONS[3].tree, hi: '#b9d0c0', dot: '#ffffff' }
    ][si];
    const blobs = [[0, 12, 13], [-7, 10, 9], [8, 10, 9], [-3, 4, 8], [5, 4, 8], [0, 2, 9]];
    ctx.fillStyle = pal.dark;
    blobs.forEach(([ox, oy, r]) => { ctx.beginPath(); ctx.arc(cx + ox, py + oy + 2, r, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = pal.mid;
    blobs.forEach(([ox, oy, r]) => { ctx.beginPath(); ctx.arc(cx + ox, py + oy, r, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = pal.hi;
    [[-4, 6, 6], [4, 4, 5], [0, 1, 6]].forEach(([ox, oy, r]) => { ctx.beginPath(); ctx.arc(cx + ox, py + oy, r, 0, Math.PI * 2); ctx.fill(); });
    // 季节点缀：花 / 果 / 雪
    if (si === 0 && hash(f.x, f.y) % 2 === 0) {
      ctx.fillStyle = pal.dot;
      [[-7, 8], [6, 6], [0, 2], [-3, 12]].forEach(([ox, oy]) => { ctx.beginPath(); ctx.arc(cx + ox, py + oy, 2, 0, Math.PI * 2); ctx.fill(); });
    } else if (si === 1 && hash(f.x, f.y) % 3 === 0) {
      ctx.fillStyle = pal.dot;
      [[-6, 9], [7, 7], [1, 3]].forEach(([ox, oy]) => { ctx.beginPath(); ctx.arc(cx + ox, py + oy, 2, 0, Math.PI * 2); ctx.fill(); });
    } else if (si === 2 && hash(f.x, f.y) % 2 === 0) {
      ctx.fillStyle = pal.dot;
      [[-7, 10], [8, 8], [0, 4]].forEach(([ox, oy]) => { ctx.beginPath(); ctx.arc(cx + ox, py + oy, 2.5, 0, Math.PI * 2); ctx.fill(); });
    } else if (si === 3) {
      ctx.fillStyle = pal.dot;
      ctx.beginPath(); ctx.ellipse(cx, py + 1, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(px + 11, py + 26, 10, 1);
    }
    // 砍伐痕迹
    if (f.hits) { ctx.strokeStyle = '#a06a3c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 10, py + 18); ctx.lineTo(px + 21, py + 8); ctx.stroke(); }
  } else if (f.type === 'rock') {
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 28, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    // 主体 + 暗面
    ctx.fillStyle = '#6f7579'; ctx.beginPath(); ctx.moveTo(px + 4, py + 28); ctx.lineTo(px + 8, py + 13); ctx.lineTo(px + 21, py + 8); ctx.lineTo(px + 29, py + 19); ctx.lineTo(px + 28, py + 28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#949a9e'; ctx.beginPath(); ctx.moveTo(px + 21, py + 8); ctx.lineTo(px + 29, py + 19); ctx.lineTo(px + 28, py + 28); ctx.lineTo(px + 19, py + 27); ctx.lineTo(px + 18, py + 14); ctx.closePath(); ctx.fill();
    // 亮面 + 高光
    ctx.fillStyle = '#b7bdc0'; ctx.beginPath(); ctx.moveTo(px + 8, py + 13); ctx.lineTo(px + 21, py + 8); ctx.lineTo(px + 18, py + 16); ctx.lineTo(px + 10, py + 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(px + 10, py + 14); ctx.lineTo(px + 18, py + 10); ctx.lineTo(px + 15, py + 14); ctx.closePath(); ctx.fill();
    // 裂缝
    ctx.strokeStyle = 'rgba(50,55,60,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px + 18, py + 16); ctx.lineTo(px + 21, py + 23); ctx.lineTo(px + 17, py + 26); ctx.stroke();
    // 苔藓（非冬季）
    if (seasonIndex() !== 3 && hash(f.x, f.y) % 3 === 0) {
      ctx.fillStyle = 'rgba(90,150,70,.6)';
      ctx.fillRect(px + 6, py + 25, 5, 3); ctx.fillRect(px + 22, py + 24, 4, 3);
    }
    if (seasonIndex() === 3) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(px + 10, py + 9, 10, 2); }
    // 砍击痕迹
    if (f.hits) { ctx.strokeStyle = '#4a4f54'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 12, py + 16); ctx.lineTo(px + 19, py + 20); ctx.stroke(); }
  } else if (f.type === 'fence') {
    ctx.fillStyle = '#9a7046'; ctx.fillRect(px + 6, py + 10, 4, 18); ctx.fillRect(px + 22, py + 10, 4, 18);
    ctx.fillStyle = '#b68a58'; ctx.fillRect(px + 4, py + 13, 24, 4); ctx.fillRect(px + 4, py + 21, 24, 4);
  } else if (f.type === 'bed') {
    ctx.fillStyle = '#70503a'; ctx.fillRect(px + 2, py + 6, 28, 22);
    ctx.fillStyle = '#f4ead6'; ctx.fillRect(px + 4, py + 8, 24, 7);
    ctx.fillStyle = '#cf5b52'; ctx.fillRect(px + 4, py + 15, 24, 11);
    ctx.fillStyle = '#fff'; ctx.fillRect(px + 6, py + 9, 9, 5);
  } else if (f.type === 'stove') {
    ctx.fillStyle = '#6f7278'; ctx.fillRect(px + 3, py + 12, 26, 16);
    ctx.fillStyle = '#92979d'; ctx.fillRect(px + 5, py + 14, 22, 4);
    ctx.fillStyle = '#414850'; ctx.fillRect(px + 6, py + 20, 20, 6);
    ctx.fillStyle = '#e88a3c'; ctx.fillRect(px + 10, py + 21, 4, 4); ctx.fillRect(px + 18, py + 21, 4, 4);
    ctx.fillStyle = '#c9ccd0'; ctx.fillRect(px + 8, py + 6, 16, 6);
    if (Math.floor(t / 300) % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(px + 12, py + 2, 3, 5); }
  } else if (f.type === 'coop') {
    ctx.fillStyle = '#8c5f3c'; ctx.fillRect(px + 2, py + 8, 28, 20);
    ctx.fillStyle = '#b88755'; ctx.fillRect(px + 4, py + 10, 24, 4);
    ctx.fillStyle = '#4b3322'; ctx.fillRect(px + 9, py + 14, 14, 14);
    ctx.fillStyle = '#e7c98e'; ctx.fillRect(px + 11, py + 16, 10, 12);
    ctx.fillStyle = '#c98f3f'; ctx.beginPath(); ctx.moveTo(px, py + 9); ctx.lineTo(px + 16, py - 2); ctx.lineTo(px + 32, py + 9); ctx.closePath(); ctx.fill();
    if (S.animals.some(c => c.egg)) { ctx.fillStyle = '#fff3c8'; ctx.fillRect(px + 24, py + 4, 6, 6); }
  } else if (f.type === 'bin') {
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(px + 4, py + 28, 24, 3);
    ctx.fillStyle = '#6d4529'; ctx.fillRect(px + 3, py + 9, 26, 19);
    ctx.fillStyle = '#a47142'; ctx.fillRect(px + 5, py + 5, 22, 5);
    ctx.fillStyle = '#3b2719'; ctx.fillRect(px + 10, py + 6, 12, 3);
    ctx.fillStyle = '#d8b27c'; ctx.fillRect(px + 6, py + 14, 20, 2);
  } else if (f.type === 'npc') {
    const n = NPCS[f.npc], ox = f.wx || 0, oy = f.wy || 0, cx = px + 16 + ox, cy = py + 26 + oy;
    drawPerson(cx, cy, n.color, '#4b3b2b', '#f6e2c0', f.dir || 'down', !!f.moving);
    if (Math.hypot(cx - S.player.x, cy - S.player.y) < 90) {
      ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(40,30,20,.65)'; ctx.fillRect(cx - 18, cy - 38, 36, 12);
      ctx.fillStyle = '#fff'; ctx.fillText(n.name, cx, cy - 29);
    } else if (!f.moving && Math.floor(t / 2600) % 5 === 0) {
      ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,235,170,.9)'; ctx.fillText('♪', cx + 10, cy - 36 + Math.sin(t / 300) * 2);
    }
  } else if (f.type === 'board') {
    ctx.fillStyle = '#7a5230'; ctx.fillRect(px + 7, py + 16, 4, 12); ctx.fillRect(px + 21, py + 16, 4, 12);
    ctx.fillStyle = '#d6ad73'; ctx.fillRect(px + 4, py + 6, 24, 16);
    ctx.fillStyle = '#8a5c3c'; for (let i = 0; i < 4; i++) ctx.fillRect(px + 7, py + 9 + i * 3, 18 - i * 2, 1);
    if (S.quests.some(q => q.done && !q.claimed)) { ctx.fillStyle = '#ffd35e'; ctx.fillRect(px + 23, py + 4, 6, 6); }
  } else if (f.type === 'mine') {
    ctx.fillStyle = '#5d5d60'; ctx.beginPath(); ctx.arc(px + 16, py + 14, 14, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#20232a'; ctx.beginPath(); ctx.arc(px + 16, py + 16, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#3a3a3f'; ctx.fillRect(px + 2, py + 15, 28, 13);
    ctx.fillStyle = '#8b6a3c'; ctx.fillRect(px + 3, py + 12, 3, 16); ctx.fillRect(px + 26, py + 12, 3, 16);
  } else if (f.type === 'spring') {
    ctx.fillStyle = '#8fa8ae'; ctx.beginPath(); ctx.ellipse(px + 16, py + 21, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#63c0e0'; ctx.beginPath(); ctx.ellipse(px + 16, py + 19, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.fillRect(px + 12 + Math.sin(t / 300) * 2, py + 8, 2, 6);
  } else if (f.type === 'sign') {
    ctx.fillStyle = '#7a5230'; ctx.fillRect(px + 14, py + 16, 4, 12);
    ctx.fillStyle = '#c69a62'; ctx.fillRect(px + 5, py + 7, 22, 12);
    ctx.fillStyle = '#6b4529'; for (let i = 0; i < 3; i++) ctx.fillRect(px + 8, py + 10 + i * 3, 16, 1);
  } else if (f.type === 'sprinkler') {
    ctx.fillStyle = '#7f8a90'; ctx.fillRect(px + 12, py + 18, 8, 9); ctx.fillRect(px + 6, py + 15, 20, 4);
    ctx.fillStyle = '#5cc4e8'; ctx.fillRect(px + 4, py + 19, 3, 3); ctx.fillRect(px + 25, py + 19, 3, 3);
  }
}
function drawPerson(cx, cy, shirt, hair, skin, dir, moving) {
  const frame = moving ? Math.floor(performance.now() / 140) % 2 : 0;
  const bob = moving && frame ? 1 : 0;
  const step = moving ? frame : 0;
  // 影子
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(cx, cy + 1, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
  // 腿与鞋（走路交错）
  ctx.fillStyle = '#33507a';
  ctx.fillRect(cx - 7, cy - 12 + bob, 5, 10 - bob * 0); ctx.fillRect(cx + 2, cy - 12 + (1 - bob), 5, 10);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(cx - 8, cy - 3 + step, 6, 3); ctx.fillRect(cx + 2, cy - 3 + (1 - step), 6, 3);
  // 手臂
  ctx.fillStyle = shirt;
  ctx.fillRect(cx - 11, cy - 21 + bob, 3, 9 - step * 2); ctx.fillRect(cx + 8, cy - 21 + (1 - bob), 3, 9 - (1 - step) * 2);
  // 上衣主体 + 明暗
  ctx.fillStyle = shirt; ctx.fillRect(cx - 8, cy - 22 + bob, 16, 11);
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(cx + 3, cy - 22 + bob, 5, 11);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(cx - 8, cy - 22 + bob, 3, 11);
  // 领口 + 纽扣
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(cx - 2, cy - 22 + bob, 4, 3);
  ctx.fillStyle = 'rgba(60,40,20,.6)'; ctx.fillRect(cx, cy - 18 + bob, 1, 2); ctx.fillRect(cx, cy - 15 + bob, 1, 2);
  // 手
  ctx.fillStyle = skin; ctx.fillRect(cx - 11, cy - 13 + bob, 3, 3); ctx.fillRect(cx + 8, cy - 13 + (1 - bob), 3, 3);
  // 头
  ctx.fillStyle = skin; ctx.fillRect(cx - 7, cy - 33 + bob, 14, 12);
  // 头发：底色 + 顶部层次 + 高光
  ctx.fillStyle = hair; ctx.fillRect(cx - 8, cy - 35 + bob, 16, 7);
  ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(cx - 7, cy - 34 + bob, 10, 2);
  if (dir === 'left') { ctx.fillStyle = hair; ctx.fillRect(cx - 8, cy - 31 + bob, 4, 10); ctx.fillRect(cx + 4, cy - 35 + bob, 4, 4); }
  else if (dir === 'right') { ctx.fillStyle = hair; ctx.fillRect(cx + 4, cy - 31 + bob, 4, 10); ctx.fillRect(cx - 8, cy - 35 + bob, 4, 4); }
  else if (dir === 'up') { ctx.fillStyle = hair; ctx.fillRect(cx - 8, cy - 33 + bob, 16, 9); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(cx - 5, cy - 32 + bob, 10, 5); }
  else {
    // 正面：刘海 + 眼睛 + 腮红 + 嘴
    ctx.fillStyle = hair; ctx.fillRect(cx - 8, cy - 33 + bob, 16, 5); ctx.fillRect(cx - 8, cy - 32 + bob, 3, 5); ctx.fillRect(cx + 5, cy - 32 + bob, 3, 5);
    ctx.fillStyle = '#2b2b2b'; ctx.fillRect(cx - 4, cy - 28 + bob, 2, 3); ctx.fillRect(cx + 2, cy - 28 + bob, 2, 3);
    ctx.fillStyle = '#fff'; ctx.fillRect(cx - 4, cy - 28 + bob, 1, 1); ctx.fillRect(cx + 2, cy - 28 + bob, 1, 1);
    ctx.fillStyle = 'rgba(230,120,110,.45)'; ctx.fillRect(cx - 6, cy - 25 + bob, 2, 2); ctx.fillRect(cx + 4, cy - 25 + bob, 2, 2);
    ctx.fillStyle = '#a45'; ctx.fillRect(cx - 1, cy - 24 + bob, 2, 1);
  }
  // 挥工具弧光
  const since = performance.now() - (S.swing || 0);
  if (since < 220) {
    const d = facing();
    ctx.strokeStyle = 'rgba(255,245,210,.9)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx + d[0] * 12, cy - 12 + d[1] * 6, 12, 0, Math.PI * 1.3); ctx.stroke();
  }
}
function drawChickens() {
  const spots = [[9,19],[11,19],[13,19],[9,21],[11,21],[13,21]];
  S.animals.forEach((c, i) => {
    const [tx, ty] = spots[i % spots.length];
    const px = tx * TILE + 16, py = ty * TILE + 24 + Math.sin(performance.now() / 420 + i) * 2;
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(px, py + 3, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.ellipse(px, py - 2, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 6, py - 9, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8504a'; ctx.fillRect(px + 5, py - 15, 3, 3);
    ctx.fillStyle = '#e8a23c'; ctx.fillRect(px + 10, py - 9, 4, 2);
    ctx.fillStyle = '#333'; ctx.fillRect(px + 7, py - 11, 2, 2);
    if (c.egg) { ctx.fillStyle = '#fff6d5'; ctx.beginPath(); ctx.ellipse(px - 9, py + 1, 3, 4, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (c.fed) { ctx.fillStyle = '#8fd36a'; ctx.fillRect(px - 2, py - 18, 3, 3); }
  });
}
/* 面前格子的交互提示 */
function promptFor(x, y) {
  if (x < 0 || y < 0 || x >= WW || y >= WH) return null;
  const f = getFeature(x, y);
  if (f) {
    const m = {
      bed: ['🛏', '上床睡觉'], stove: ['🍳', '烹饪料理'], coop: ['🐔', '管理鸡舍'],
      bin: ['📦', '出售产物'], board: ['📋', '任务奖励'], mine: ['⛏', '进入矿洞'],
      spring: ['💧', '饮用清泉'], sign: ['🪧', '阅读木牌'], sprinkler: ['⚙', '洒水器'],
      tree: ['🪓', '砍伐树木'], rock: ['⛏', '开采石矿']
    }[f.type];
    if (f.type === 'npc') return { ico: '💬', text: '与' + NPCS[f.npc].name + '交谈' };
    if (m) return { ico: m[0], text: m[1] };
  }
  if (ground[y] && ground[y][x] === 'water') return { ico: '🎣', text: '垂钓' };
  const s = soil[key(x, y)];
  if (s && s.crop) {
    const c = CROPS[s.crop.type];
    if (s.crop.dormant) return { ico: '❄', text: c.name + ' 过季休眠' };
    if (s.crop.stage >= c.days) return { ico: c.emoji, text: '收获' + c.name };
    return { ico: '🌱', text: c.name + ' ' + s.crop.stage + '/' + c.days + ' 天' + (s.watered ? '' : ' · 缺水') };
  }
  if (isFarm(x, y) && s && s.tilled) return { ico: CROPS[S.seedType].emoji, text: '播种' + CROPS[S.seedType].name };
  if (isFarm(x, y) && !solid[y][x]) return { ico: '🪓', text: '锄地' };
  return null;
}
function drawPrompt() {
  if (modalOpenFlag || fishState || mineState) return;
  const [tx, ty] = frontTile();
  const p = promptFor(tx, ty);
  if (!p) return;
  const px = tx * TILE + TILE / 2, py = ty * TILE - 4;
  ctx.font = 'bold 12px sans-serif';
  const w = Math.max(64, ctx.measureText(p.text).width + 38), h = 25;
  const bx = px - w / 2, by = py - h - 8;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,.32)';
  ctx.beginPath(); ctx.roundRect(bx + 2, by + 3, w, h, 6); ctx.fill();
  ctx.fillStyle = 'rgba(30,22,13,.92)';
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(245,207,107,.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#f5cf6b';
  ctx.beginPath(); ctx.moveTo(px - 5, by + h); ctx.lineTo(px + 5, by + h); ctx.lineTo(px, by + h + 6); ctx.fill();
  ctx.font = '13px sans-serif'; ctx.fillText(p.ico, bx + 15, by + h / 2);
  ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#fff3d8';
  ctx.textAlign = 'left'; ctx.fillText(p.text, bx + 28, by + h / 2 + 1);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
const BUILDING_STYLE = {
  home:      { roof: '#b0503f', hi: '#d4735c', lo: '#7d3529', trim: '#8a5a38', wall: '#d9b98a' },
  home2:     { roof: '#5d7fa6', hi: '#829fc0', lo: '#3d587a', trim: '#7a6a52', wall: '#dcc9a8' },
  shop:      { roof: '#4e8f5c', hi: '#74b47e', lo: '#336440', trim: '#8a6a3c', wall: '#e6cf9e' },
  community: { roof: '#8a6ab0', hi: '#ac8ccc', lo: '#634886', trim: '#7a5a4c', wall: '#e8dcc0' },
  coop:      { roof: '#a5784a', hi: '#c79a68', lo: '#75502e', trim: '#8a6038', wall: '#d8bb8e' }
};
function drawBuildings() {
  const lamps = isNight();
  buildings.forEach(b => {
    if (b.x2 * TILE < cam.x - 60 || b.x1 * TILE > cam.x + VW + 60 || b.y1 * TILE > cam.y + VH + 60 || b.y2 * TILE < cam.y - 60) return;
    const st = BUILDING_STYLE[b.kind] || BUILDING_STYLE.home;
    const bx = b.x1 * TILE, bw = (b.x2 - b.x1 + 1) * TILE, top = b.y1 * TILE;
    const over = 8, ridgeY = top - 22;
    // 屋顶侧面（ darker 底）
    ctx.fillStyle = st.lo;
    ctx.beginPath(); ctx.moveTo(bx - over, top + 6); ctx.lineTo(bx + 2, ridgeY);
    ctx.lineTo(bx + bw - 2, ridgeY); ctx.lineTo(bx + bw + over, top + 6); ctx.closePath(); ctx.fill();
    // 屋顶正面
    ctx.fillStyle = st.roof;
    ctx.beginPath(); ctx.moveTo(bx - over, top + 3); ctx.lineTo(bx + 2, ridgeY + 2);
    ctx.lineTo(bx + bw - 2, ridgeY + 2); ctx.lineTo(bx + bw + over, top + 3); ctx.closePath(); ctx.fill();
    // 屋脊高光
    ctx.fillStyle = st.hi; ctx.fillRect(bx + 2, ridgeY, bw - 4, 3);
    // 瓦片竖纹
    ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 1;
    for (let wx = bx + 9; wx < bx + bw - 4; wx += 9) {
      ctx.beginPath(); ctx.moveTo(wx, ridgeY + 3); ctx.lineTo(wx - 2, top + 3); ctx.stroke();
    }
    // 檐口阴影
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(bx - over, top + 3, bw + over * 2, 3);
    // 檐下灯笼（夜晚点亮发光）
    [[bx + 5, top + 8], [bx + bw - 5, top + 8]].forEach(([lx, ly]) => {
      ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(lx, ly - 2); ctx.lineTo(lx, ly + 2); ctx.stroke();
      ctx.fillStyle = lamps ? '#ffd766' : '#d85a4a';
      ctx.beginPath(); ctx.arc(lx, ly + 6, 3.5, 0, Math.PI * 2); ctx.fill();
      if (lamps) { ctx.fillStyle = 'rgba(255,215,100,.16)'; ctx.beginPath(); ctx.arc(lx, ly + 6, 14, 0, Math.PI * 2); ctx.fill(); }
    });
    // 悬挂木质招牌
    const cx = bx + bw / 2, sy = ridgeY - 16;
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - 30, sy); ctx.lineTo(cx - 30, ridgeY);
    ctx.moveTo(cx + 30, sy); ctx.lineTo(cx + 30, ridgeY); ctx.stroke();
    ctx.fillStyle = 'rgba(30,20,10,.45)'; ctx.fillRect(cx - 41, sy - 1, 82, 17);
    ctx.fillStyle = '#6b4529'; ctx.fillRect(cx - 40, sy, 80, 15);
    ctx.fillStyle = '#8a5a38'; ctx.fillRect(cx - 39, sy + 1, 78, 2);
    ctx.strokeStyle = '#c99a5c'; ctx.strokeRect(cx - 40, sy, 80, 15);
    ctx.fillStyle = '#fff2d2'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b.label, cx, sy + 8); ctx.textBaseline = 'alphabetic';
    // 门口台阶
    if (b.door) {
      const dx = b.door[0] * TILE, dy = b.door[1] * TILE;
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(dx - 4, dy + TILE - 3, TILE + 8, 7);
      ctx.fillStyle = st.trim; ctx.fillRect(dx - 2, dy + TILE - 4, TILE + 4, 5);
      ctx.fillStyle = st.wall; ctx.fillRect(dx - 2, dy + TILE - 4, TILE + 4, 2);
    }
  });
}
function drawWorld() {
  drawGround();
  drawBuildings();
  // 钓鱼点
  [[33,5],[38,8],[35,3]].forEach(([x, y]) => {
    if (Math.floor(performance.now() / 500) % 3 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(x * TILE + 14, y * TILE + 14, 4, 4);
    }
  });
  const list = Object.values(features).sort((a, b) => a.y - b.y);
  const py = Math.floor(S.player.y / TILE);
  list.forEach(f => { if (f.y <= py) drawFeature(f); });
  drawPerson(S.player.x, S.player.y, '#e0b64d', '#6b4429', '#f2c9a0', S.player.dir,
    !!(keys.up || keys.down || keys.left || keys.right || S.moveTarget));
  drawChickens();
  list.forEach(f => { if (f.y > py) drawFeature(f); });
  particles.forEach(p => {
    ctx.globalAlpha = Math.min(1, p.life);
    if (p.dot) { ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }
    else {
      ctx.fillStyle = p.color; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  });
  drawPrompt();
}
function drawAtmosphere() {
  const m = S.minutes, now = performance.now();
  // 云影
  for (let i = 0; i < 4; i++) {
    const cx = ((now / 24 + i * 430) % (WORLD_W + 300)) - 150 - cam.x;
    const cy = 60 + i * 190 - cam.y;
    if (cx < -200 || cx > VW + 200 || cy < -100 || cy > VH + 100) continue;
    ctx.fillStyle = 'rgba(40,70,40,.055)';
    ctx.beginPath(); ctx.ellipse(cx, cy, 130, 34, 0, 0, Math.PI * 2); ctx.fill();
  }
  // 雨 / 雪
  if (S.weather === 'rain') {
    ctx.strokeStyle = 'rgba(200,230,255,.55)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 110; i++) {
      const x = (i * 137 + now * .3) % VW, y = (i * 83 + now * .6) % VH;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 12); ctx.stroke();
    }
  }
  if (S.weather === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 149 + now * .12 + Math.sin(now / 900 + i) * 20) % VW;
      const y = (i * 91 + now * .22) % VH;
      ctx.beginPath(); ctx.arc(x, y, i % 3 === 0 ? 2.5 : 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // 季节飘落物
  const si = seasonIndex();
  if (si !== 3) {
    for (let i = 0; i < (si === 0 ? 22 : si === 2 ? 28 : 10); i++) {
      const x = (i * 173 + now * (si === 2 ? .18 : .1)) % VW;
      const y = (i * 97 + now * (si === 2 ? .32 : .16)) % VH;
      ctx.fillStyle = SEASONS[si].petal;
      ctx.globalAlpha = .5;
      if (si === 2) { ctx.save(); ctx.translate(x, y); ctx.rotate(now / 700 + i); ctx.fillRect(-3, -2, 6, 4); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
  // 蝴蝶（春夏白天）
  if ((si === 0 || si === 1) && !isNight() && S.weather !== 'rain') {
    for (let i = 0; i < 7; i++) {
      const x = (i * 263 + now * .05 + Math.sin(now / 800 + i * 2.1) * 34) % VW;
      const y = (i * 151 + now * .038 + Math.cos(now / 900 + i) * 26) % VH;
      const flap = Math.sin(now / 90 + i) > 0, w = flap ? 4 : 2;
      ctx.fillStyle = i % 2 ? '#f2b6c9' : '#f6e28a';
      ctx.fillRect(x - w, y, w, 3); ctx.fillRect(x + 1, y, w, 3);
      ctx.fillStyle = '#5a4632'; ctx.fillRect(x, y - 1, 1, 4);
    }
  }
  // 夜幕 / 黄昏
  let alpha = 0;
  if (m >= 17 * 60) alpha = Math.min(.46, (m - 17 * 60) / (9 * 60) * .46);
  else if (m < 6.5 * 60) alpha = .26;
  if (alpha > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, 'rgba(26,30,72,' + (alpha * .7) + ')');
    g.addColorStop(1, 'rgba(30,24,60,' + alpha + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  }
  // 萤火虫
  if (isNight() && seasonIndex() !== 3) {
    for (let i = 0; i < 26; i++) {
      const wx = 30 * TILE + (hash(i, 7) % 420), wy = 12 * TILE + (hash(i, 13) % 480);
      const x = wx - cam.x + Math.sin(now / 900 + i) * 12, y = wy - cam.y + Math.cos(now / 700 + i) * 10;
      if (x < 0 || x > VW || y < 0 || y > VH) continue;
      ctx.fillStyle = 'rgba(255,240,140,' + (.35 + .35 * Math.sin(now / 400 + i)) + ')';
      ctx.fillRect(x, y, 3, 3);
    }
  }
  // 低体力：屏幕边缘红色脉动
  const er = S.energy / S.maxEnergy;
  if (er < .25) {
    const pulse = .12 + .1 * (1 + Math.sin(now / 500)) * (1 - er / .25);
    const g2 = ctx.createRadialGradient(VW / 2, VH / 2, VH * .22, VW / 2, VH / 2, VH * .8);
    g2.addColorStop(0, 'rgba(150,40,30,0)');
    g2.addColorStop(1, 'rgba(150,40,30,' + pulse + ')');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, VW, VH);
  }
}
function panel(x, y, w, h, alpha = .78) {
  ctx.fillStyle = 'rgba(43,34,24,' + alpha + ')';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, 9); else ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,.22)'; ctx.lineWidth = 1; ctx.stroke();
}
function drawMinimap() {
  const mw = 152, mh = Math.round(mw * WH / WW), x = VW - mw - 12, y = VH - mh - 12;
  panel(x, y, mw, mh, .82);
  const sx = mw / WW, sy = mh / WH;
  for (let ty = 0; ty < WH; ty++) for (let tx = 0; tx < WW; tx++) {
    const g = ground[ty][tx];
    let c = '#7dbb62';
    if (g === 'farm') c = '#96cc7a'; if (g === 'town') c = '#a7d18d';
    if (g === 'forest') c = '#5e9b52'; if (g === 'path') c = '#d6b98a';
    if (g === 'water') c = '#4b9fd4'; if (g === 'wall' || g === 'floor') c = '#b98b5b';
    if (g === 'sand') c = '#e6d4a8';
    ctx.fillStyle = c; ctx.fillRect(x + tx * sx, y + ty * sy, Math.ceil(sx), Math.ceil(sy));
  }
  Object.values(features).forEach(f => {
    if (!['npc','mine','board','bin','bed'].includes(f.type)) return;
    ctx.fillStyle = f.type === 'npc' ? '#ffd86b' : f.type === 'mine' ? '#6b7076' : '#a86f43';
    ctx.fillRect(x + f.x * sx - 1, y + f.y * sy - 1, 3, 3);
  });
  ctx.fillStyle = '#ff5b5b'; ctx.fillRect(x + S.player.x / TILE * sx - 2, y + S.player.y / TILE * sy - 2, 5, 5);
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.strokeRect(x + cam.x / TILE * sx, y + cam.y / TILE * sy, VW / TILE * sx, VH / TILE * sy);
  ctx.font = '10px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.fillText('地图', x + 6, y + 12);
}
function drawQuestTracker() {
  const w = 226, h = 30 + S.quests.length * 22, x = VW - w - 12, y = 12;
  panel(x, y, w, h, .76);
  ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffe8a8';
  ctx.fillText('📋 今日任务', x + 10, y + 18);
  S.quests.forEach((q, i) => {
    const yy = y + 36 + i * 22;
    ctx.fillStyle = q.done ? '#a8e6a0' : '#fff4de';
    ctx.font = '11px sans-serif';
    ctx.fillText((q.done ? '✓ ' : '') + q.ico + ' ' + q.title, x + 10, yy);
    ctx.textAlign = 'right'; ctx.fillStyle = q.done ? '#a8e6a0' : '#d8c8a8';
    ctx.fillText(q.done ? '可领取' : q.prog + '/' + q.goal, x + w - 10, yy);
    ctx.textAlign = 'left';
  });
}
function drawMessageLog() {
  const w = 260, h = 96, x = 12, y = VH - h - 12;
  panel(x, y, w, h, .6);
  ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
  S.log.slice(0, 4).forEach((m, i) => {
    ctx.fillStyle = 'rgba(255,255,255,' + (.9 - i * .18) + ')';
    ctx.fillText('· ' + m.text, x + 10, y + 20 + i * 19);
  });
}
function render() {
  if (!S || !started()) return;
  ctx.clearRect(0, 0, VW, VH);
  ctx.save(); ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
  drawWorld();
  ctx.restore();
  drawAtmosphere();
  drawQuestTracker();
  drawMinimap();
  drawMessageLog();
}

/* ==================== 主循环 ==================== */
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  update(dt); render(); if (S) renderHUD();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
setInterval(() => { if (S && started() && !modalOpen()) save(); }, 30000);
