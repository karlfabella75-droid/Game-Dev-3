// JavaScript: game logic, HUD, shop, power-ups and input for Brain Dash.
// Reads the question list (QS) from questions.js. The 3D world is drawn by world3d.js.
(() => {
'use strict';
const ZMAX = 140, TRAIN_LEN = 9;
// CW/CH are the effects overlay size in CSS pixels; GROUND is the runner's feet on screen.
let CW = 360, CH = 640, GROUND = 500;
const cv = document.getElementById('c');
const fxc = document.getElementById('fx'), ctx = fxc.getContext('2d');
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const xOf = lane => W3D.project(lane, 0).x;
const MAPS = [
  { name: 'Neon City', scene: 'city', sky: ['#150d38', '#5a2a6e', '#ff8a4d'], sun: '#ffb35a', horizon: '#1b1033', ground: '#0f0b1f', road: '#2a2442', edge: '#6f63a8', stripe: 'rgba(241,236,255,.55)' },
  { name: 'Deep Forest', scene: 'forest', sky: ['#102b38', '#24634d', '#91b76c'], sun: '#e8e89b', horizon: '#183d32', ground: '#152c26', road: '#234036', edge: '#7aac63', stripe: 'rgba(218,245,177,.6)' },
  { name: 'Golden Dunes', scene: 'desert', sky: ['#271844', '#a6534b', '#f4ba67'], sun: '#fff2bd', horizon: '#633c46', ground: '#473027', road: '#61402d', edge: '#d58a48', stripe: 'rgba(255,230,177,.65)' },
  { name: 'Frost Ridge', scene: 'winter', sky: ['#0b1d3c', '#3c6b92', '#c9e6ef'], sun: '#effaff', horizon: '#213b58', ground: '#1c344d', road: '#334f68', edge: '#8bb9cf', stripe: 'rgba(235,249,255,.7)' }
];

const SUBJECTS = [
  { id:'mathematics', name:'Mathematics', icon:'∑', description:'Numbers, patterns, geometry, and problem solving.', topics:['Addition and Subtraction','Multiplication and Division','Fractions','Decimals','Percentages','Algebra','Geometry','Basic Statistics','Number Sense','Measurement and Time'] },
  { id:'science', name:'Science', icon:'⚗', description:'Biology, chemistry, physics, and Earth science.', topics:['Biology','Chemistry','Physics','Human Body','Plants and Animals','Earth Science','Solar System'] },
  { id:'english', name:'English', icon:'Aa', description:'Grammar, vocabulary, reading, and writing.', topics:['Grammar','Vocabulary','Reading Comprehension','Parts of Speech','Sentence Construction','Spelling'] },
  { id:'history', name:'History', icon:'⌛', description:'Civilizations and important people and events.', topics:['Ancient Civilizations','World History','Philippine History','Important Historical Events','Historical Figures'] },
  { id:'geography', name:'Geography', icon:'◎', description:'Countries, landscapes, climate, and maps.', topics:['Countries and Capitals','Continents','Oceans','Landforms','Climate','Maps'] },
  { id:'computer', name:'Computer Studies', icon:'<>', description:'Hardware, software, code, and networks.', topics:['Computer Fundamentals','Hardware and Software','Programming','HTML and CSS','JavaScript','Database Management','Computer Networking'] },
  { id:'general', name:'General Knowledge', icon:'?', description:'Culture, sport, nature, and everyday facts.', topics:['Culture','Sports','Arts','Nature','Books','General Facts'] },
  { id:'filipino', name:'Filipino', icon:'PH', description:'Wika, gramatika, panitikan, at pagbasa.', topics:['Gramatika','Wika at Panitikan','Pagbasa at Pag-unawa','Talasalitaan','Tayutay'] },
  { id:'technology', name:'Technology', icon:'⌁', description:'Digital tools, devices, and inventions.', topics:['Computer Technology','Inventions','Internet','Digital Safety'] },
  { id:'literature', name:'Literature', icon:'📖', description:'Stories, authors, poems, and literary ideas.', topics:['Poetry','Novels','Drama','Literary Devices','Authors'] }
];

/* ---------- characters and power-ups ---------- */
const CHARS = [
  { id: 'rex', name: 'Rex', price: 0, perk: 'No special perk. A reliable runner.',
    pal: { style: 'cap', hair: '#4a2f1e', hat: '#ff7a3d', hatDark: '#c75a1f', skin: '#f0c9a0', shirt: '#3fd0c0', shirt2: '#2a9c90', vest: '#e0732f', pants: '#2b2f5c' } },
  { id: 'mika', name: 'Mika', price: 120, coin: 2, perk: 'Lucky: every coin you grab is worth 2.',
    pal: { style: 'beanie', hair: '#2a1a3a', hat: '#7a4bd6', hatDark: '#5430a6', skin: '#d9a27a', shirt: '#ff7ab8', shirt2: '#d4558f', vest: '#fff0f6', pants: '#3a2a66' } },
  { id: 'sage', name: 'Sage', price: 260, quiz: 1.5, perk: 'Scholar: right answers score 50% more.',
    pal: { style: 'glasses', hair: '#1b1330', hat: '#1b1330', hatDark: '#1b1330', skin: '#f0c9a0', shirt: '#6aa0ff', shirt2: '#4a78d0', vest: '#f2c14e', pants: '#23305f' } },
  { id: 'bolt', name: 'Bolt', price: 420, shield: true, perk: 'Armored: every run starts with a shield.',
    pal: { style: 'helmet', hair: '#1b1330', hat: '#ff5d73', hatDark: '#b23a4c', skin: '#8a5a3c', shirt: '#f2c14e', shirt2: '#c9962a', vest: '#1b1330', pants: '#1b1330' } },
  { id: 'nova', name: 'Nova', price: 650, lives: 4, perk: 'Royal: you start with four lives, not three.',
    pal: { style: 'crown', hair: '#e8e0ff', hat: '#f2c14e', hatDark: '#c9962a', skin: '#f0c9a0', shirt: '#b79cff', shirt2: '#8a68e0', vest: '#3fd0c0', pants: '#1f1a3d' } },
  { id: 'echo', name: 'Echo', price: 780, magnetBoost: 1.35, perk: 'Magnet runner: magnet power-ups last 35% longer.',
    pal: { style: 'headphones', hair: '#312449', hat: '#3fd0c0', hatDark: '#238c83', skin: '#c98762', shirt: '#536de8', shirt2: '#3446a5', vest: '#ff7ab8', pants: '#242747' } },
  { id: 'ember', name: 'Ember', price: 920, scoreBoost: 1.3, perk: 'Hot streak: double-score power-ups last 30% longer.',
    pal: { style: 'bandana', hair: '#291c24', hat: '#ff5d73', hatDark: '#bd334c', skin: '#e5a078', shirt: '#ff8a4d', shirt2: '#c75139', vest: '#f2c14e', pants: '#4a2636' } },
  { id: 'pip', name: 'Pip', price: 1100, clue: true, perk: 'Quick study: start each run with a clue power-up.',
    pal: { style: 'antenna', hair: '#273048', hat: '#b79cff', hatDark: '#7656bf', skin: '#efc39c', shirt: '#f2c14e', shirt2: '#c9962a', vest: '#3fd0c0', pants: '#293253' } },
  { id: 'frost', name: 'Frost', price: 1350, slowBoost: 1.3, perk: 'Cool head: slow-motion power-ups last 30% longer.',
    pal: { style: 'visor', hair: '#1c2a43', hat: '#8bd8ff', hatDark: '#4285ad', skin: '#c99070', shirt: '#6aa0ff', shirt2: '#3f67b5', vest: '#e6f4f4', pants: '#233652' } }
];
const UPGRADE_DEFS = [
  { id: 'magnet', name: 'Magnet', desc: '+2 seconds per level; pulls coins from farther away.', color: '#ff5d73' },
  { id: 'shield', name: 'Shield', desc: '+1 shield charge at run start and on pickup per level.', color: '#3fd0c0' },
  { id: 'x2', name: 'Double score', desc: '+2 seconds per level.', color: '#f2c14e' },
  { id: 'slow', name: 'Slow-mo', desc: '+2 seconds and stronger slowdown per level.', color: '#5aa8ff' },
  { id: 'clue', name: 'Clue', desc: 'Reveal one extra wrong answer per level, up to three.', color: '#b79cff' }
];
const MAX_UPGRADE = 3;
const ACHIEVEMENTS = [
  { id: 'first-run', name: 'First Run', desc: 'Complete your first run.', goal: 1, reward: 10, value: s => s.runs },
  { id: 'coin-collector', name: 'Coin Collector', desc: 'Collect 100 coins across runs.', goal: 100, reward: 25, value: s => s.coins },
  { id: 'quiz-master', name: 'Quiz Master', desc: 'Answer 25 quiz questions correctly.', goal: 25, reward: 40, value: s => s.correct },
  { id: 'perfect-streak', name: 'Perfect Streak', desc: 'Get 10 correct answers in one streak.', goal: 10, reward: 50, value: s => s.streak },
  { id: 'long-distance', name: 'Long Distance Runner', desc: 'Travel 5,000 distance units.', goal: 5000, reward: 50, value: s => s.distance },
  { id: 'obstacle-dodger', name: 'Obstacle Dodger', desc: 'Pass 100 obstacles without a hit.', goal: 100, reward: 35, value: s => s.dodged },
  { id: 'million-points', name: 'Million Point Challenge', desc: 'Score 1,000,000 points in one run.', goal: 1000000, reward: 250, value: s => s.score }
];
const PU = {
  magnet: { name: 'Magnet', chip: 'Magnet', color: '#ff5d73', dur: 9, desc: 'Pulls coins toward you for 9 seconds.' },
  shield: { name: 'Shield', chip: 'Shield', color: '#3fd0c0', desc: 'Absorbs crashes and wrong answers. Upgrades add charges.' },
  x2: { name: 'Double score', chip: '2x score', color: '#f2c14e', dur: 10, desc: 'Every point counts twice for 10 seconds.' },
  slow: { name: 'Slow-mo', chip: 'Slow-mo', color: '#5aa8ff', dur: 7, desc: 'The world slows down for 7 seconds.' },
  clue: { name: 'Clue', chip: 'Clue ready', color: '#b79cff', desc: 'Crosses out wrong answers at the next quiz gate. Upgrades can reveal both.' }
};
const PUTYPES = Object.keys(PU);
const DIFFICULTY = {
  easy: { speed: 19, ramp: 0.1, gateGap: 22, spawnGap: 1.18, gateSpeed: 0.48 },
  normal: { speed: 22, ramp: 0.14, gateGap: 18, spawnGap: 1, gateSpeed: 0.55 },
  hard: { speed: 24, ramp: 0.16, gateGap: 16, spawnGap: 0.92, gateSpeed: 0.62 },
  expert: { speed: 26, ramp: 0.18, gateGap: 14, spawnGap: 0.86, gateSpeed: 0.68 }
};

/* ---------- game modes, adventure worlds and rewards ---------- */
const MODES = {
  endless: { name: 'Endless Dash', tag: 'Classic run', icon: '∞', level: 2, desc: 'Run as far as you can. Three lives, rising speed and a quiz gate every few seconds.' },
  timed: { name: 'Time Attack', tag: '60 or 120 seconds', icon: '⏱', level: 3, desc: 'Answer as many questions as you can before the clock runs out. Right answers add time, wrong answers take it away.' },
  survival: { name: 'Survival', tag: 'A wave every 30 s', icon: '≋', level: 4, desc: 'A new wave arrives every 30 seconds. The world speeds up and the questions get harder. How long can you last?' },
  adventure: { name: 'Adventure', tag: '5 worlds · 15 stages', icon: '★', level: 5, desc: 'Clear three stages in each world. Every world has its own subject, its own map and a boss exam at the end.' }
};
const MODE_KEYS = Object.keys(MODES);
const WORLDS = [
  { id: 1, name: 'Knowledge Academy', subject: 'mix', map: 0, desc: 'A mix of every subject to warm up.' },
  { id: 2, name: 'Science Laboratory', subject: 'science', map: 3, desc: 'Experiments, the human body and the stars.' },
  { id: 3, name: 'Math Kingdom', subject: 'mathematics', map: 2, desc: 'Numbers, shapes and puzzles.' },
  { id: 4, name: 'Geography Explorer', subject: 'geography', map: 1, desc: 'Countries, oceans and climates.' },
  { id: 5, name: 'Brain Master', subject: 'mix', map: 0, desc: 'The final test of every subject.' }
];
const STAGE_GOALS = [5, 7, 10];                      // correct answers needed; the third stage of each world is the boss exam
const STAGE_DIFF = ['easy', 'normal', 'hard'];
const SURVIVAL_TIERS = { a: ['easy', 'normal'], b: ['easy', 'normal', 'hard'], c: ['easy', 'normal', 'hard', 'expert'] };
const DAILY_MISSIONS = [
  { id: 'runs2', name: 'Play 2 runs', key: 'runs', goal: 2, reward: 20 },
  { id: 'correct8', name: 'Answer 8 questions correctly', key: 'correct', goal: 8, reward: 30 },
  { id: 'coins100', name: 'Collect 100 coins', key: 'coins', goal: 100, reward: 40 }
];
const WEEKLY_GOAL = { name: 'Answer 60 questions correctly this week', goal: 60, reward: 150 };
const nat = v => Math.max(0, Number(v) | 0);
const str = v => typeof v === 'string' ? v.slice(0, 10) : '';
const stageKey = (w, s) => w + '-' + (s + 1);
const starsOf = (w, s) => SAVE.adventure.stars[stageKey(w, s)] || 0;
const worldDone = w => starsOf(w, 2) > 0;
const stageUnlocked = (w, s) => s > 0 ? starsOf(w, s - 1) > 0 : (w === 1 || worldDone(w - 1));
function nextStage() {
  for (let w = 1; w <= 5; w++) for (let s = 0; s < 3; s++) if (stageUnlocked(w, s) && starsOf(w, s) === 0) return { w, s };
  return { w: 5, s: 2 };   // everything cleared: replay the final boss stage
}
const comboMultiplier = streak => streak >= 10 ? 3 : streak >= 6 ? 2 : streak >= 3 ? 1.5 : 1;
function modesFrom(s) {
  const src = s.modes && typeof s.modes === 'object' ? s.modes : {};
  const rec = k => { const o = src[k] && typeof src[k] === 'object' ? src[k] : {}; return { runs: nat(o.runs), best: nat(o.best), correct: nat(o.correct), asked: nat(o.asked), coins: nat(o.coins), bestWave: nat(o.bestWave), best60: nat(o.best60), best120: nat(o.best120) }; };
  const out = Object.fromEntries(MODE_KEYS.map(k => [k, rec(k)]));
  if (!s.modes) out.endless.runs = nat(s.stats && s.stats.runs);   // saves from before game modes were all Endless runs
  return out;
}
function adventureFrom(s) {
  const a = s.adventure && typeof s.adventure === 'object' ? s.adventure : {};
  const stars = a.stars && typeof a.stars === 'object' ? a.stars : {};
  const bonus = a.bonus && typeof a.bonus === 'object' ? a.bonus : {};
  return {
    stars: Object.fromEntries(Object.entries(stars).filter(([k]) => /^[1-5]-[1-3]$/.test(k)).map(([k, v]) => [k, Math.min(3, nat(v))]).filter(([, v]) => v > 0)),
    bonus: Object.fromEntries(Object.entries(bonus).filter(([k, v]) => /^[1-5]$/.test(k) && v === true))
  };
}

/* ---------- save ---------- */
const SAVE_KEY = 'quizdash-save';
function loadSave() {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { /* ignore */ }
  if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
  let best = 0; try { const o = JSON.parse(localStorage.getItem('quizdash-best') || 'null'); if (o && o.score) best = o.score; } catch (e) { /* ignore */ }
  const owned = Array.isArray(s.owned) ? s.owned.filter(id => CHARS.some(c => c.id === id)) : [];
  if (!owned.includes('rex')) owned.unshift('rex');
  const settings = s.settings && typeof s.settings === 'object' ? s.settings : {};
  const bounded = (v, fallback) => Number.isFinite(Number(v)) ? Math.max(0, Math.min(1, Number(v))) : fallback;
  return {
    coins: Math.max(0, Number(s.coins) | 0), owned, sel: owned.includes(s.sel) ? s.sel : 'rex', best: Math.max(0, Number(s.best) | 0, Number(best) | 0),
    difficulty: ['easy', 'normal', 'hard', 'expert'].includes(s.difficulty) ? s.difficulty : 'normal',
    subject: typeof s.subject === 'string' ? s.subject : 'geography',
    topic: typeof s.topic === 'string' ? s.topic : 'All topics',
    tutorialSeen: s.tutorialSeen === true,
    customSubjects: Array.isArray(s.customSubjects) ? s.customSubjects.filter(x => x && typeof x.name === 'string' && Array.isArray(x.questions) && !/^\s*mobile\s*legends?\s*$/i.test(x.name)).slice(0, 100) : [],
    learningStats: s.learningStats && typeof s.learningStats === 'object' ? s.learningStats : {},
    settings: { music: settings.music !== false, sfx: settings.sfx !== false, shake: settings.shake !== false, reducedMotion: settings.reducedMotion === true, musicVolume: bounded(settings.musicVolume, 0.18), sfxVolume: bounded(settings.sfxVolume, 0.35), fullscreen: settings.fullscreen !== false, swipe: ['relaxed', 'normal', 'sensitive'].includes(settings.swipe) ? settings.swipe : 'normal', quality: settings.quality === 'low' ? 'low' : 'high' },
    upgrades: Object.fromEntries(UPGRADE_DEFS.map(u => [u.id, Math.max(0, Math.min(MAX_UPGRADE, Number(s.upgrades && s.upgrades[u.id]) | 0))])),
    stats: { runs: Math.max(0, Number(s.stats && s.stats.runs) | 0), coins: Math.max(0, Number(s.stats && s.stats.coins) | 0), correct: Math.max(0, Number(s.stats && s.stats.correct) | 0), streak: Math.max(0, Number(s.stats && s.stats.streak) | 0), distance: Math.max(0, Number(s.stats && s.stats.distance) | 0), dodged: Math.max(0, Number(s.stats && s.stats.dodged) | 0) },
    daily: { date: String(s.daily && s.daily.date || ''), runs: nat(s.daily && s.daily.runs), correct: nat(s.daily && s.daily.correct), asked: nat(s.daily && s.daily.asked), coins: nat(s.daily && s.daily.coins), claimed: Array.isArray(s.daily && s.daily.claimed) ? s.daily.claimed.filter(x => typeof x === 'string').slice(0, 10) : [] },
    mode: MODE_KEYS.includes(s.mode) ? s.mode : 'endless',
    timeLimit: [60, 120].includes(Number(s.timeLimit)) ? Number(s.timeLimit) : 60,
    modes: modesFrom(s),
    adventure: adventureFrom(s),
    login: { last: str(s.login && s.login.last), streak: nat(s.login && s.login.streak) },
    weekly: { key: str(s.weekly && s.weekly.key), correct: nat(s.weekly && s.weekly.correct), runs: nat(s.weekly && s.weekly.runs), claimed: !!(s.weekly && s.weekly.claimed) },
    achievements: Array.isArray(s.achievements) ? s.achievements.filter(id => ACHIEVEMENTS.some(a => a.id === id)) : []
  };
}
const SWIPE_PX = { relaxed: 40, normal: 26, sensitive: 16 };
let SAVE = loadSave();
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* ignore */ } }
const curChar = () => CHARS.find(c => c.id === SAVE.sel) || CHARS[0];

/* ---------- audio: bundled clips (sounds.js) + looping song; starts only after a user gesture ---------- */
let audio = null, sfxGain = null, musicGain = null, musicSource = null, decodePromise = null;
const decoded = {};
const SFX_MAP = { jump: ['jump', 0.7], slide: ['slide', 0.7], coin: ['coin', 0.8], correct: ['correct', 0.75], wrong: ['wrong', 0.6], power: ['boost', 0.85], buy: ['buy', 0.8], achievement: ['achievement', 0.85], gameover: ['gameover', 0.8] };
function tone(freq, duration, wave, volume) {
  if (!audio || !SAVE.settings.sfx && wave !== 'music') return;
  const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
  osc.type = wave === 'music' ? 'triangle' : wave;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain); gain.connect(audio.destination); osc.start(now); osc.stop(now + duration + 0.02);
}
function base64ToBytes(dataUri) {
  const bin = atob(dataUri.slice(dataUri.indexOf(',') + 1)); const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}
function decodeClips() {
  if (decodePromise || !audio || !window.BD_SOUNDS) return decodePromise;
  decodePromise = Promise.all(Object.keys(BD_SOUNDS).map(name =>
    audio.decodeAudioData(base64ToBytes(BD_SOUNDS[name])).then(buf => { decoded[name] = buf; }).catch(() => {})
  ));
  return decodePromise;
}
function applyVolumes() {
  if (sfxGain) sfxGain.gain.value = SAVE.settings.sfxVolume * 1.4;
  if (musicGain) musicGain.gain.value = SAVE.settings.musicVolume * 2;
}
function playClip(name, volume, rate) {
  if (!audio || !decoded[name]) return false;
  const src = audio.createBufferSource(), gain = audio.createGain();
  src.buffer = decoded[name]; src.playbackRate.value = rate || 1; gain.gain.value = volume;
  src.connect(gain); gain.connect(sfxGain); src.start();
  return true;
}
function sfxFallback(name) {
  const v = SAVE.settings.sfxVolume;
  const seq = { jump: [440, 0.09], slide: [220, 0.1], coin: [880, 0.08], correct: [660, 0.22], wrong: [150, 0.25], power: [740, 0.2], buy: [520, 0.18], achievement: [990, 0.3], gameover: [110, 0.45] };
  const n = seq[name]; if (n) tone(n[0], n[1], name === 'wrong' || name === 'gameover' ? 'sawtooth' : 'square', v * 0.12);
}
function sfx(name) {
  if (!audio || !SAVE.settings.sfx) return;
  const m = SFX_MAP[name];
  if (m && playClip(m[0], m[1], 0.97 + Math.random() * 0.06)) return;
  sfxFallback(name);
}
function startMusic() {
  if (!audio || musicSource || !SAVE.settings.music || !decoded.music) return;
  musicSource = audio.createBufferSource(); musicSource.buffer = decoded.music; musicSource.loop = true;
  musicSource.connect(musicGain); musicSource.start();
}
function stopMusic() {
  if (musicSource) { try { musicSource.stop(); } catch (e) { /* already stopped */ } musicSource.disconnect(); musicSource = null; }
}
function activateAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!audio) {
    audio = new Ctx();
    sfxGain = audio.createGain(); sfxGain.connect(audio.destination);
    musicGain = audio.createGain(); musicGain.connect(audio.destination);
    decodeClips().then(startMusic);
  }
  if (audio.state === 'suspended') audio.resume();
  applyVolumes();
  if (decoded.music) startMusic();
}
document.addEventListener('visibilitychange', () => {
  if (!audio) return;
  if (document.hidden) audio.suspend(); else audio.resume();
});

/* ---------- icons shared by HUD, guide and 3D pickups ---------- */
function drawOrb(g, x, y, r, type) {
  const c = PU[type].color, u = r;
  const gl = g.createRadialGradient(x, y, r * 0.3, x, y, r * 1.9); gl.addColorStop(0, c + '88'); gl.addColorStop(1, c + '00');
  g.fillStyle = gl; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1, r * 0.12); g.stroke();
  g.save(); g.translate(x, y); g.fillStyle = '#120f24'; g.strokeStyle = '#120f24';
  if (type === 'magnet') {
    g.lineWidth = u * 0.3; g.beginPath(); g.arc(0, u * 0.05, u * 0.42, 0, Math.PI);
    g.moveTo(u * 0.42, u * 0.05); g.lineTo(u * 0.42, -u * 0.5); g.moveTo(-u * 0.42, u * 0.05); g.lineTo(-u * 0.42, -u * 0.5); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(-u * 0.57, -u * 0.52, u * 0.3, u * 0.17); g.fillRect(u * 0.27, -u * 0.52, u * 0.3, u * 0.17);
  } else if (type === 'shield') {
    g.beginPath(); g.moveTo(-u * 0.5, -u * 0.5); g.lineTo(u * 0.5, -u * 0.5); g.lineTo(u * 0.5, u * 0.1);
    g.quadraticCurveTo(u * 0.5, u * 0.6, 0, u * 0.8); g.quadraticCurveTo(-u * 0.5, u * 0.6, -u * 0.5, u * 0.1); g.closePath(); g.fill();
  } else if (type === 'x2') {
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? u * 0.32 : u * 0.7; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill();
  } else if (type === 'slow') {
    g.lineWidth = u * 0.15; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, u * 0.58, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(0, -u * 0.38); g.lineTo(0, 0); g.lineTo(u * 0.28, u * 0.16); g.stroke();
  } else {
    g.beginPath(); g.arc(0, -u * 0.12, u * 0.42, 0, 7); g.fill();
    g.fillRect(-u * 0.2, u * 0.28, u * 0.4, u * 0.14); g.fillRect(-u * 0.14, u * 0.46, u * 0.28, u * 0.1);
  }
  g.restore();
}
const ICON = {};
function iconURL(t) {
  if (!ICON[t]) { const c = document.createElement('canvas'); c.width = c.height = 48; drawOrb(c.getContext('2d'), 24, 24, 17, t); ICON[t] = c.toDataURL(); }
  return ICON[t];
}
const COIN_SVG = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#f2c14e"/><circle cx="6" cy="6" r="2.6" fill="#ffe28a"/></svg>';

/* ---------- run state ---------- */
let G = null, lastLives = '', lastLabel = '', chipSig = '', view = 'run', fullscreenNoteTimer = 0;
let tutorialStep = 0, tutorialStartsRun = false;
const TUTORIAL_STEPS = [
  { icon: '↔', title: 'Move between lanes', copy: 'Swipe left or right to switch lanes, or tap the left or right third of the screen. On a keyboard, use the arrow keys or A and D. Answer lanes are A on the left, B in the middle, and C on the right.', control: 'MOVE  ←  →  ·  A / D' },
  { icon: '↕', title: 'Jump and slide', copy: 'Barriers are coming! Swipe up to jump over low obstacles and down to slide under high ones. You can also use Up / W / Space to jump and Down / S to slide.', control: 'JUMP  ↑  ·  SLIDE  ↓' },
  { icon: 'A  B  C', title: 'Choose the right answer', copy: 'Read the question, then run through the lane marked with the correct answer before the quiz gate reaches you. Correct answers earn points and coins; a wrong lane costs a life.', control: 'READ  ·  PICK A LANE  ·  SCORE' },
  { icon: '✦', title: 'Collect and keep going', copy: 'Run through glowing orbs to activate power-ups. Need a breather? Tap Pause or press P / Escape. Choose a subject and difficulty on the dashboard before each run.', control: 'POWER-UPS  ·  PAUSE  ·  DASH!' }
];
function reset(pool, cfg) {
  const ch = curChar(), lives = ch.lives || 3, difficulty = cfg.difficulty || SAVE.difficulty, tuning = DIFFICULTY[difficulty];
  const mapIndex = Number.isInteger(cfg.map) ? cfg.map : rnd(0, MAPS.length - 1);
  const intro = SAVE.settings.reducedMotion ? 0 : 1.1;   // ready-to-run pose before the world starts moving
  G = { state: 'play', t: 0, dist: 0, intro, introTotal: intro, sinceIntro: 0, speed: tuning.speed, difficulty, score: 0, coins: 0, lives, maxLives: lives, streak: 0, bestStreak: 0, correct: 0, asked: 0, dodged: 0, ch, result: null, map: MAPS[mapIndex],
    mode: cfg.mode || 'endless', world: cfg.world || null, stage: cfg.stage || 0, goal: cfg.goal || 0, timeLimit: cfg.timeLimit || 0, timeLeft: cfg.timeLimit || 0,
    wave: 1, poolTier: 'a', bonusT: 0, wrongTopics: [], stageWon: false,
    p: { x: 1, lane: 1, jy: 0, vy: 0, slide: 0, landT: 0, inv: 0 }, obs: [], cn: [], pk: [], gate: null, nextSpawn: 30, nextPU: 55, sinceGate: 0,
    shake: 0, flash: 0, goodFlash: 0, challengeT: 0, challengeAsked: 0, fx: [], cardT: 0, pool: shuffle(pool), pc: 0, pu: { magnet: 0, x2: 0, slow: 0 }, shield: ch.shield ? shieldCapacity() : 0, clue: ch.clue ? clueCharges() : 0 };
  lastLives = ''; chipSig = '\u0000'; lastLabel = '';
  W3D.startRun(ch, mapIndex, G.map.scene);
  $('mapName').textContent = G.map.name;
  $('card').hidden = true; $('pause').hidden = true; $('tutorial').hidden = true;
}
function subjectForCategory(category) {
  const c = String(category || '').toLowerCase();
  if (c.includes('geograph') || c === 'oceans' || c === 'landforms') return 'geography';
  if (c === 'space') return 'science';
  if (c.includes('math')) return 'mathematics';
  if (c.includes('science') || c === 'nature' || c === 'biology' || c === 'chemistry' || c === 'physics') return 'science';
  if (c.includes('history')) return 'history';
  if (c.includes('computer')) return 'computer';
  if (c.includes('filipino') || c === 'gramatika' || c === 'tayutay' || c.includes('talasalitaan')) return 'filipino';
  if (c.includes('literature') || c === 'poetry' || c === 'drama' || c.includes('literary') || c === 'authors') return 'literature';
  if (c.includes('tech') || c === 'technology' || c === 'inventions' || c === 'internet') return 'technology';
  if (c.includes('english') || c === 'grammar' || c === 'vocabulary') return 'english';
  if (c === 'arts' || c === 'culture' || c === 'books') return 'general';
  if (c === 'sports') return 'general';
  return 'general';
}
function builtInQuestions() {
  return QS.map((q, index) => {
    let topic = q[6] || q[0];
    if (!q[6]) {
      const text = q[1].toLowerCase();
      switch (q[0]) {
        case 'Geography':
          topic = /ocean/.test(text) ? 'Oceans' : /continent/.test(text) ? 'Continents' :
            /river|rainforest|reef|desert|mountain|islands/.test(text) ? 'Landforms' : 'Countries and Capitals';
          break;
        case 'Space': topic = 'Solar System'; break;
        case 'Science':
          topic = /symbol|chemical formula|metal|hardest natural/.test(text) ? 'Chemistry' :
            /bones|organ|blood cells|vitamin/.test(text) ? 'Human Body' :
            /cell/.test(text) ? 'Biology' : 'Physics';
          break;
        case 'Nature': topic = 'Plants and Animals'; break;
        case 'Math':
          topic = /pi|hexagon/.test(text) ? 'Geometry' :
            /minutes|days/.test(text) ? 'Measurement and Time' : 'Number Sense';
          break;
        case 'History':
          topic = /titanic/.test(text) ? 'Important Historical Events' : 'World History';
          break;
        case 'Arts': topic = 'Arts'; break;
        case 'Books': topic = 'Books'; break;
        case 'Sports': topic = 'Sports'; break;
        case 'Tech':
          topic = /telephone/.test(text) ? 'Inventions' : 'Computer Technology';
          break;
        case 'Culture': topic = 'Culture'; break;
      }
    }
    return {
      cat: q[0], question: q[1], answer: q[2], wrong1: q[3], wrong2: q[4],
      subject: subjectForCategory(q[0]), topic,
      difficulty: q[5] || ['easy','easy','normal','normal','hard','expert'][index % 6]
    };
  });
}
function availableTopics(subject, difficulty = SAVE.difficulty) {
  const builtIn = builtInQuestions().filter(q => q.subject === subject && q.difficulty === difficulty).map(q => q.topic);
  const custom = SAVE.customSubjects.find(s => s.id === subject);
  const customTopics = custom ? (custom.questions || []).filter(q => (q.difficulty || 'normal') === difficulty).map(q => q.topic).filter(topic => topic && topic !== 'All topics') : [];
  const configured = SUBJECTS.find(s => s.id === subject);
  const topics = configured ? configured.topics.filter(topic => builtIn.includes(topic)) : customTopics;
  return [...new Set(topics)];
}
function questionPool(opts = {}) {
  const selected = opts.subject || SAVE.subject;
  const topic = opts.topic !== undefined ? opts.topic : SAVE.topic;
  const difficulties = opts.difficulties || [SAVE.difficulty];
  const builtIn = builtInQuestions();
  const custom = [];
  for (const subject of SAVE.customSubjects) {
    if (subject.id !== selected) continue;
    for (const q of subject.questions || []) {
      const wrong = q.answers.map((answer, index) => ({ answer, index })).filter(x => x.index !== q.correct).map(x => x.answer);
      custom.push({
      cat: subject.name, question: q.question, answer: q.answers[q.correct], wrong1: wrong[0],
      wrong2: wrong[1],
      subject: subject.id, topic: q.topic || 'All topics', difficulty: q.difficulty || 'normal'
      });
    }
  }
  const subjectPool = selected === 'mix' ? builtIn : selected.startsWith('custom-') ? custom : builtIn.filter(q => q.subject === selected);
  const topicPool = topic && topic !== 'All topics' ? subjectPool.filter(q => q.topic === topic) : subjectPool;
  const pool = topicPool.filter(q => difficulties.includes(q.difficulty));
  return pool.map(q => [q.cat, q.question, q.answer, q.wrong1, q.wrong2, q.explanation || '', q.topic]);
}
function nextQuestion() {
  if (G.pc >= G.pool.length) { G.pool = shuffle(questionPool()); G.pc = 0; }
  return G.pool[G.pc++];
}
const addScore = n => { const v = n * (G.pu.x2 > 0 ? 2 : 1) * (G.bonusT > 0 ? 2 : 1); G.score += v; return v; };
const upgradeLevel = type => SAVE.upgrades[type] || 0;
const shieldCapacity = () => 1 + upgradeLevel('shield');
const clueCharges = () => 1 + upgradeLevel('clue');
function powerDuration(type) {
  const duration = PU[type].dur + upgradeLevel(type) * 2;
  const perk = type === 'magnet' ? G.ch.magnetBoost || 1 : type === 'x2' ? G.ch.scoreBoost || 1 : type === 'slow' ? G.ch.slowBoost || 1 : 1;
  return duration * perk;
}

/* ---------- spawning ---------- */
const addObs = (t, lane, z) => G.obs.push({ t, lane, z, len: t === 'block' ? TRAIN_LEN : 0, hit: false, hue: rnd(0, 99) });
const occupies = (o, z, pad) => z > o.z - pad && z < o.z + o.len + pad;
const addCoins = (lane, z, n) => { for (let i = 0; i < n; i++) G.cn.push({ lane, z: z + i * 4, got: false }); };
function spawnPattern() {
  const z = ZMAX, early = G.t < 10, r = Math.random();
  if (G.asked > 0 && G.asked % 4 === 0 && G.challengeAsked !== G.asked) {
    addObs('block', 0, z); addObs('block', 2, z); addCoins(1, z + 2, 5);
    G.challengeAsked = G.asked; G.challengeT = 6.5;
    pop(CW / 2, CH * 0.42, 'CHALLENGE SECTION!', '#f2c14e');
    return;
  }
  if (early ? r < 0.5 : r < 0.3) {
    const lane = rnd(0, 2); addObs(pick(early ? ['barrier', 'overhead'] : ['barrier', 'overhead', 'block']), lane, z);
    addCoins((lane + rnd(1, 2)) % 3, z + 2, 4);
  } else if (!early && r < 0.5) {
    const gap = rnd(0, 2); for (let l = 0; l < 3; l++) if (l !== gap) addObs('block', l, z);
    addCoins(gap, z - 2, 6);
  } else if (!early && r < 0.65) {
    for (let l = 0; l < 3; l++) addObs('barrier', l, z);
    addCoins(1, z + 10, 4);
  } else if (!early && r < 0.8) {
    for (let l = 0; l < 3; l++) addObs('overhead', l, z);
    addCoins(1, z + 10, 4);
  } else addCoins(rnd(0, 2), z, 7);
  G.pk = G.pk.filter(k => !G.obs.some(o => o.lane === k.lane && occupies(o, k.z, 8)));
}
function spawnPU() {
  const lanes = [0, 1, 2].filter(l => !G.obs.some(o => o.lane === l && occupies(o, ZMAX, 10)) && !G.cn.some(c => Math.round(c.lane) === l && Math.abs(c.z - ZMAX) < 8));
  if (!lanes.length) { G.nextPU = G.dist + 15; return; }
  let t = pick(PUTYPES);
  if (t === 'shield' && G.shield >= shieldCapacity()) t = pick(['magnet', 'x2', 'slow', 'clue']);
  if (t === 'clue' && G.clue >= clueCharges() * 2) t = pick(['magnet', 'x2', 'slow']);
  G.pk.push({ type: t, lane: pick(lanes), z: ZMAX, got: false });
}
function applyClue(gate) {
  const remaining = [0, 1, 2].filter(i => i !== gate.correct && !gate.out.includes(i));
  if (!remaining.length) return;
  const removeCount = Math.min(remaining.length, 1 + upgradeLevel('clue'));
  gate.out.push(...shuffle(remaining).slice(0, removeCount));
  gate.out.forEach(i => document.querySelectorAll('.opt')[i].classList.add('out'));
  pop(CW / 2, GROUND - 90, removeCount > 1 ? 'Two wrong answers removed' : 'One wrong answer removed', PU.clue.color);
}
function spawnGate() {
  const q = nextQuestion(), opts = shuffle([{ t: q[2], ok: true }, { t: q[3], ok: false }, { t: q[4], ok: false }]);
  const builtInSubject = SUBJECTS.find(subject => subject.id === SAVE.subject);
  const customSubject = SAVE.customSubjects.find(subject => subject.id === SAVE.subject);
  const cat = G.world ? G.world.name : builtInSubject ? builtInSubject.name : customSubject ? customSubject.name : q[0];
  const gate = { z: ZMAX, cat, topic: q[6] || SAVE.topic,
    q: q[1], explanation: q[5] || '', opts: opts.map(o => o.t), correct: opts.findIndex(o => o.ok), done: false, out: [], early: false };
  G.gate = gate; G.asked++;
  G.obs = G.obs.filter(o => o.z + o.len < ZMAX - 4); // keep the gate clear
  document.querySelectorAll('.opt').forEach((c, i) => { c.querySelector('span').textContent = gate.opts[i]; c.classList.remove('good', 'bad', 'out'); });
  $('cCat').textContent = gate.cat + ' · ' + gate.topic + ' · ' + G.difficulty.toUpperCase(); $('cQ').textContent = gate.q; $('cRes').textContent = ''; $('cRes').className = 'res';
  const questionLength = gate.q.length;
  $('card').className = 'card' + (questionLength >= 55 ? ' long' : questionLength >= 38 ? ' medium' : '');
  $('card').hidden = false; G.cardT = 0;
  if (G.clue > 0) { G.clue--; applyClue(gate); }
}

/* ---------- effects ---------- */
function pop(x, y, text, color) { G.fx.push({ k: 't', x, y, vy: -40, life: 1, text, color }); }
function spark(x, y, color, n) {
  if (SAVE.settings.reducedMotion) return;
  W3D.burst(G.p.x, Math.max(0.1, G.p.jy / 40 + (GROUND - y) / 60), color, n);
}

/* ---------- rules ---------- */
function applyPU(type) {
  const p = G.p, x = xOf(p.x, 1), c = PU[type].color;
  spark(x, GROUND - 40, c, 18); pop(x, GROUND - 80, PU[type].name, c);
  if (type === 'magnet' || type === 'x2' || type === 'slow') G.pu[type] = Math.max(G.pu[type], powerDuration(type));
  else if (type === 'shield') G.shield = shieldCapacity();
  else if (G.gate && !G.gate.done) applyClue(G.gate);
  else G.clue = Math.min(G.clue + clueCharges(), clueCharges() * 2);
}
function hurt(force) {
  if (G.state !== 'play') return;
  const p = G.p;
  if (!force && p.inv > 0) return;
  if (G.shield > 0) {
    G.shield--; p.inv = 1.2; G.shake = SAVE.settings.shake && !SAVE.settings.reducedMotion ? 6 : 0;
    spark(xOf(p.x, 1), GROUND - 40, '#3fd0c0', 22); pop(xOf(p.x, 1), GROUND - 80, G.shield ? 'Shield charge used' : 'Shield broke', '#3fd0c0');
    return;
  }
  if (G.mode === 'timed') {
    // Time Attack has no lives: a crash costs three seconds instead.
    G.timeLeft = Math.max(0, G.timeLeft - 3); p.inv = 1.2; G.shake = SAVE.settings.shake && !SAVE.settings.reducedMotion ? 8 : 0;
    pop(xOf(p.x, 1), GROUND - 70, '-3 s', '#ff5d73'); spark(xOf(p.x, 1), GROUND - 30, '#ff5d73', 10);
    return;
  }
  G.lives--; p.inv = 1.6; G.shake = SAVE.settings.shake && !SAVE.settings.reducedMotion ? 12 : 0; G.flash = SAVE.settings.reducedMotion ? 0.12 : 0.35;
  pop(xOf(p.x, 1), GROUND - 70, '-1 life', '#ff5d73'); spark(xOf(p.x, 1), GROUND - 30, '#ff5d73', 14);
  if (G.lives <= 0) endRun();
}
function resolveGate() {
  const g = G.gate, p = G.p, lane = Math.max(0, Math.min(2, Math.round(p.x)));
  g.done = true; G.sinceGate = 0;
  const cells = document.querySelectorAll('.opt'), res = $('cRes');
  $('card').classList.add('done'); cells[g.correct].classList.add('good');
  if (lane === g.correct) {
    G.streak++; G.correct++; G.bestStreak = Math.max(G.bestStreak, G.streak);
    G.goodFlash = SAVE.settings.reducedMotion ? 0.08 : 0.2;
    const timed = G.mode === 'timed', combo = timed ? comboMultiplier(G.streak) : 1;
    const award = Math.round(addScore((100 + 25 * (G.streak - 1)) * (G.ch.quiz || 1) * combo)); G.coins += 10;
    let note = 'Correct! +' + award + ' points, +10 coins';
    if (timed) {
      G.timeLeft += 3; note += ', +3 s';
      if (g.early) { G.timeLeft += 1; addScore(50); note += ', quick answer +1 s'; }
      if (combo > 1) note += ' · x' + combo + ' combo';
    }
    res.textContent = note; res.className = 'res ok'; sfx('correct');
    if (G.mode === 'adventure' && G.correct >= G.goal) G.stageWon = true;
    pop(xOf(p.x, 1), GROUND - 80, '+' + award, '#5ee08a'); spark(xOf(p.x, 1), GROUND - 40, '#5ee08a', 24);
    addCoins(g.correct, 6, 8);
    if (!timed && G.streak % 5 === 0 && G.lives < G.maxLives) { G.lives++; res.textContent += ' · extra life!'; }
  } else {
    G.streak = 0; G.wrongTopics.push(g.topic); cells[lane].classList.add('bad');
    res.textContent = 'Not quite. The answer was ' + g.opts[g.correct] + '.' + (g.explanation ? ' ' + g.explanation : ''); res.className = 'res no'; sfx('wrong');
    if (G.mode === 'timed') { G.timeLeft = Math.max(0, G.timeLeft - 4); res.textContent += ' (-4 s)'; pop(xOf(p.x, 1), GROUND - 80, '-4 s', '#ff5d73'); }
    else hurt(true);
  }
  const key = (G.world ? G.world.subject : SAVE.subject) + '|' + (G.world ? g.topic : SAVE.topic) + '|' + G.difficulty;
  const record = SAVE.learningStats[key] || { correct:0, incorrect:0, answered:0 };
  record.answered++;
  if (lane === g.correct) record.correct++; else record.incorrect++;
  SAVE.learningStats[key] = record;
  persist();
  G.cardT = 2.4;
  if (G.stageWon) endRun();
}
function endRun() {
  if (G.state === 'over') return;
  G.state = 'over';
  const mode = G.mode, sc = Math.floor(G.score), wave = G.wave || 1;
  const acc = G.asked ? Math.round(G.correct / G.asked * 100) : 0;
  const rec = SAVE.modes[mode];
  let isBest = false, modeLine = '', won = false, reward = 0;
  rollDaily(); rollWeekly();
  if (mode === 'endless') {
    isBest = sc > SAVE.best; if (isBest) SAVE.best = sc;
    modeLine = 'Distance ' + Math.floor(G.dist) + ' m · ' + acc + '% accuracy';
  } else if (mode === 'timed') {
    const key = 'best' + G.timeLimit; isBest = sc > (rec[key] || 0); if (isBest) rec[key] = sc;
    modeLine = G.correct + ' answered in ' + G.timeLimit + ' s · ' + acc + '% accuracy';
  } else if (mode === 'survival') {
    isBest = wave > (rec.bestWave || 0); if (isBest) rec.bestWave = wave;
    modeLine = 'Reached wave ' + wave + ' · ' + G.correct + ' correct';
  } else if (mode === 'adventure') {
    won = G.stageWon;
    if (won) {
      const stars = 1 + (G.lives === G.maxLives ? 1 : 0) + (acc >= 80 ? 1 : 0);
      const key = stageKey(G.world.id, G.stage), before = SAVE.adventure.stars[key] || 0;
      if (stars > before) { SAVE.adventure.stars[key] = stars; reward = (before ? 0 : 30) + 10 * (stars - before); }
      modeLine = G.world.name + ' · stage cleared with ' + stars + (stars === 1 ? ' star' : ' stars') + (reward ? ' · +' + reward + ' coins' : '');
      const worldFull = [0, 1, 2].every(s => starsOf(G.world.id, s) > 0);
      if (worldFull && !SAVE.adventure.bonus[G.world.id]) { SAVE.adventure.bonus[G.world.id] = true; reward += 100; modeLine += ' · World complete! +100 bonus coins'; }
    } else {
      modeLine = G.world.name + ' · ' + G.correct + ' of ' + G.goal + ' correct. Try the stage again to clear it.';
    }
  }
  rec.runs = (rec.runs || 0) + 1; rec.best = Math.max(rec.best || 0, sc); rec.correct = (rec.correct || 0) + G.correct; rec.asked = (rec.asked || 0) + G.asked; rec.coins = (rec.coins || 0) + G.coins;
  SAVE.stats.runs++; SAVE.stats.coins += G.coins; SAVE.stats.correct += G.correct;
  SAVE.daily.runs++; SAVE.daily.correct += G.correct; SAVE.daily.asked += G.asked; SAVE.daily.coins += G.coins;
  SAVE.weekly.runs++; SAVE.weekly.correct += G.correct;
  SAVE.stats.streak = Math.max(SAVE.stats.streak, G.bestStreak);
  SAVE.stats.distance += Math.floor(G.dist); SAVE.stats.dodged += G.dodged;
  const progress = { runs: SAVE.stats.runs, coins: SAVE.stats.coins, correct: SAVE.stats.correct, streak: SAVE.stats.streak, distance: SAVE.stats.distance, dodged: SAVE.stats.dodged, score: SAVE.best };
  const earned = ACHIEVEMENTS.filter(a => !SAVE.achievements.includes(a.id) && a.value(progress) >= a.goal);
  for (const a of earned) { SAVE.achievements.push(a.id); SAVE.coins += a.reward; }
  SAVE.coins += G.coins + reward;
  persist();
  if (earned.length || won) sfx('achievement'); sfx('gameover');
  $('pause').hidden = true;
  const counts = {};
  G.wrongTopics.forEach(t => { counts[t] = (counts[t] || 0) + 1; });
  const topics = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
  G.result = { mode, sc, isBest, coins: G.coins, correct: G.correct, asked: G.asked, streak: G.bestStreak, distance: Math.floor(G.dist), achievements: earned,
    acc, xp: G.coins + G.correct * 5 + 10, modeLine, topics, won: won || isBest };
  const mine = G;
  setTimeout(() => { if (G === mine) showMenu(); }, 800);
}
// Survival: a new wave every 30 seconds brings coins, speed, a double-score window and harder questions.
function onWave(wave) {
  G.wave = wave; G.coins += 5;
  pop(CW / 2, CH * 0.36, 'WAVE ' + wave, '#c4f25e'); sfx('power');
  if (wave % 5 === 0) { G.bonusT = 12; pop(CW / 2, CH * 0.42, 'DOUBLE SCORE · 12 s', '#f2c14e'); }
  const tier = wave <= 2 ? 'a' : wave <= 4 ? 'b' : 'c';
  if (tier !== G.poolTier) {
    G.poolTier = tier;
    const fresh = questionPool({ subject: SAVE.subject, topic: SAVE.topic, difficulties: SURVIVAL_TIERS[tier] });
    if (fresh.length) { G.pool = shuffle(fresh); G.pc = 0; }
  }
}

/* ---------- update ---------- */
function update(dt) {
  const g = G, p = g.p;
  if (g.intro > 0) {
    g.intro = Math.max(0, g.intro - dt);
    if (g.intro === 0) pop(CW / 2, CH * 0.42, 'GO!', '#c4f25e');
    return;
  }
  g.sinceIntro += dt;
  const tuning = DIFFICULTY[g.difficulty];
  g.t += dt;
  g.bonusT = Math.max(0, g.bonusT - dt);
  if (g.mode === 'timed') { g.timeLeft -= dt; if (g.timeLeft <= 0) { g.timeLeft = 0; endRun(); return; } }
  if (g.mode === 'survival') { const wave = 1 + Math.floor(g.t / 30); if (wave !== g.wave) onWave(wave); }
  g.challengeT = Math.max(0, g.challengeT - dt);
  for (const k in g.pu) if (g.pu[k] > 0) g.pu[k] = Math.max(0, g.pu[k] - dt);
  const approaching = g.gate && !g.gate.done && g.gate.z > 30;
  g.speed = Math.min(36, tuning.speed + g.t * tuning.ramp + (g.mode === 'survival' ? (g.wave - 1) * 0.8 : 0));
  const slowFactor = Math.max(0.4, 0.6 - upgradeLevel('slow') * 0.06);
  const gateSpeed = tuning.gateSpeed;
  const v = g.speed * Math.min(approaching ? gateSpeed : 1, g.pu.slow > 0 ? slowFactor : 1) * dt;
  g.dist += v; addScore(v * 0.12); g.sinceGate += dt;

  p.x += (p.lane - p.x) * Math.min(1, dt * 20);
  p.landT = Math.max(0, p.landT - dt);
  if (p.jy > 0 || p.vy > 0) {
    const wasAirborne = p.jy > 1;
    p.vy -= 900 * dt; p.jy += p.vy * dt;
    if (p.jy <= 0) {
      p.jy = 0; p.vy = 0;
      if (wasAirborne) { p.landT = 0.22; spark(xOf(p.x, 1), GROUND - 3, '#c4f25e', 8); }
    }
  }
  if (p.slide > 0) p.slide -= dt;
  if (p.inv > 0) p.inv -= dt;

  for (const o of g.obs) o.z -= v;
  for (const c of g.cn) c.z -= v;
  for (const k of g.pk) k.z -= v;
  if (g.gate) g.gate.z -= v;
  // Time Attack's quick-answer bonus: already in the right lane when the gate is 40 units away.
  if (g.gate && !g.gate.done && !g.gate.early && g.gate.z <= 40 && Math.round(p.lane) === g.gate.correct) g.gate.early = true;
  g.obs = g.obs.filter(o => o.z + o.len > -12);
  g.cn = g.cn.filter(c => c.z > -8 && !c.got);
  if (G.pu.magnet > 0) {
    const magnetRange = 45 + upgradeLevel('magnet') * 12;
    for (const c of G.cn) if (c.z < magnetRange && c.z > -3) c.lane += (p.x - c.lane) * Math.min(1, dt * (7 + upgradeLevel('magnet')));
  }

  if (!g.gate) {
    if (g.sinceGate > (g.asked === 0 ? 9 : tuning.gateGap)) spawnGate();
    else if (g.dist >= g.nextSpawn) { spawnPattern(); g.nextSpawn = g.dist + (Math.max(15, 24 - (g.speed - 30) * 0.25) + rnd(0, 8)) * tuning.spawnGap; }
    if (g.dist >= g.nextPU) { spawnPU(); g.nextPU = g.dist + rnd(80, 130); }
  }

  for (const o of g.obs) {
    if (o.hit || o.z > 2 || o.z + o.len < -2 || Math.abs(p.x - o.lane) > 0.55) continue;
    if (o.t === 'block' || (o.t === 'barrier' && p.jy < 26) || (o.t === 'overhead' && p.slide <= 0)) {
      o.hit = true; hurt(false);
      if (g.state !== 'play') return;
    }
  }
  for (const o of g.obs) if (!o.hit && !o.counted && o.z + o.len <= -2) { o.counted = true; g.dodged++; }
  for (const c of g.cn) {
    if (!c.got && Math.abs(c.z) < 2 && Math.abs(p.x - c.lane) < 0.6) { c.got = true; g.coins += g.ch.coin || 1; addScore(5); sfx('coin'); pop(xOf(p.x, 1), GROUND - 42, '+' + (g.ch.coin || 1), '#f2c14e'); spark(xOf(p.x, 1), GROUND - 30, '#f2c14e', 4); }
  }
  for (const k of g.pk) if (!k.got && Math.abs(k.z) < 2.5 && Math.abs(p.x - k.lane) < 0.6) { k.got = true; sfx('power'); applyPU(k.type); }
  g.pk = g.pk.filter(k => k.z > -8 && !k.got);
  if (g.gate && !g.gate.done && g.gate.z <= 0.5) resolveGate();
  if (g.gate && g.gate.z < -10) { g.gate = null; g.nextSpawn = g.dist + 10; }
  if (g.cardT > 0) { g.cardT -= dt; if (g.cardT <= 0) $('card').hidden = true; }
}

/* ---------- 2D overlay: popups, weather, flashes ---------- */
function sizeOverlay() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  CW = fxc.clientWidth || window.innerWidth; CH = fxc.clientHeight || window.innerHeight;
  fxc.width = Math.round(CW * dpr); fxc.height = Math.round(CH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  W3D.resize();
}
function drawFx(dt) {
  G.fx = G.fx.filter(f => f.life > 0);
  for (const f of G.fx) {
    f.life -= dt * 0.8; f.y += f.vy * dt; f.vy *= 0.96;
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.6)); ctx.font = '400 22px "Lilita One", sans-serif'; ctx.textAlign = 'center';
    ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#171a36'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
    ctx.globalAlpha = 1;
  }
}
function drawWeather(scene) {
  if (SAVE.settings.reducedMotion || scene === 'city') return;
  for (let i = 0; i < 34; i++) {
    const phase = (G.t * (scene === 'winter' ? 0.22 : 0.4) + i * 0.137) % 1;
    const y = phase * CH, x = (i * 83.7 + Math.sin(G.t * 0.7 + i * 2.1) * 22 + CW * 4) % CW;
    ctx.globalAlpha = 0.25 + (i % 4) * 0.13;
    ctx.fillStyle = scene === 'winter' ? '#ffffff' : scene === 'forest' ? (i % 2 ? '#d6f08f' : '#ffd36b') : '#ffe6b8';
    ctx.beginPath(); ctx.ellipse(x, y, scene === 'desert' ? 6 : 3, scene === 'winter' ? 3 : 1.6, scene === 'forest' ? G.t + i : 0, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function render(dt) {
  const g = G, step = g.state === 'play' || g.state === 'over' ? dt : 0;
  W3D.render(g, dt, { PU, reduced: SAVE.settings.reducedMotion, shake: SAVE.settings.shake });
  g.shake = Math.max(0, g.shake - dt * 30);
  GROUND = W3D.project(g.p.x, 0).y;
  ctx.clearRect(0, 0, CW, CH);
  drawWeather(g.map.scene);
  drawFx(step);
  if (g.pu.slow > 0) { ctx.fillStyle = 'rgba(70,140,255,.12)'; ctx.fillRect(0, 0, CW, CH); }
  if (g.pu.x2 > 0) { ctx.strokeStyle = 'rgba(255,200,40,' + (0.55 + 0.3 * Math.sin(g.t * 6)) + ')'; ctx.lineWidth = 8; ctx.strokeRect(0, 0, CW, CH); }
  if (g.flash > 0) { ctx.fillStyle = 'rgba(255,40,70,' + g.flash + ')'; ctx.fillRect(0, 0, CW, CH); g.flash = Math.max(0, g.flash - step); }
  if (g.goodFlash > 0) { ctx.fillStyle = 'rgba(60,240,130,' + g.goodFlash + ')'; ctx.fillRect(0, 0, CW, CH); g.goodFlash = Math.max(0, g.goodFlash - step); }
}

/* ---------- hud ---------- */
function heart(on) { return '<svg width="24" height="22" viewBox="0 0 24 22"><path d="M12 21C5 15 1 11.5 1 7.2 1 3.9 3.5 1.5 6.6 1.5c2 0 3.9 1 5.4 3 1.5-2 3.4-3 5.4-3C20.5 1.5 23 3.9 23 7.2 23 11.5 19 15 12 21z" fill="' + (on ? '#ff4766' : '#3a3f66') + '" stroke="#171a36" stroke-width="2"/></svg>'; }
function chips() {
  const items = [];
  for (const k of ['magnet', 'x2', 'slow']) if (G.pu[k] > 0) items.push({ k, txt: PU[k].chip + ' ' + Math.ceil(G.pu[k]) + 's' });
  if (G.shield) items.push({ k: 'shield', txt: PU.shield.chip + (G.shield > 1 ? ' x' + G.shield : '') });
  if (G.clue) items.push({ k: 'clue', txt: PU.clue.chip + (G.clue > 1 ? ' x' + G.clue : '') });
  const sig = items.map(i => i.txt).join('|'); if (sig === chipSig) return; chipSig = sig;
  const box = $('chips'); box.innerHTML = '';
    for (const it of items) {
    const s = document.createElement('span'); s.className = 'chip'; s.style.setProperty('--c', PU[it.k].color);
    const im = document.createElement('img'); im.src = iconURL(it.k); im.alt = '';
    s.appendChild(im); s.appendChild(document.createTextNode(it.txt)); box.appendChild(s);
  }
}
function hudLabel() {
  if (G.mode === 'timed') return 'Time Attack · ' + G.correct + ' answered';
  if (G.mode === 'survival') return 'Survival · Wave ' + G.wave;
  if (G.mode === 'adventure') return G.world.name + ' · ' + stageKey(G.world.id, G.stage) + ' · ' + G.correct + '/' + G.goal + ' correct';
  return G.map.name;
}
function hud() {
  $('hScore').textContent = Math.floor(G.score); $('hCoins').textContent = G.coins; $('hStreak').textContent = 'x' + G.streak;
  if (G.mode === 'timed') {
    const secs = Math.ceil(G.timeLeft), sig = 'T' + secs;
    if (lastLives !== sig) { lastLives = sig; $('hLives').innerHTML = '<span class="timerBox' + (secs <= 10 ? ' low' : '') + '">' + secs + ' s</span>'; }
  } else {
    const sig = G.lives + '/' + G.maxLives;
    if (lastLives !== sig) { lastLives = sig; let h = ''; for (let i = 0; i < G.maxLives; i++) h += heart(G.lives > i); $('hLives').innerHTML = h; }
  }
  const label = hudLabel();
  if (label !== lastLabel) { lastLabel = label; $('mapName').textContent = label; }
  chips();
}

/* ---------- menu, shop, guide ---------- */
const MORE_VIEWS = ['custom', 'guide', 'settings', 'stats'];
function setView(v) {
  view = v;
  $('menu').dataset.view = v;
  $('moreSheet').hidden = true;
  $('tab-more').classList.toggle('active', MORE_VIEWS.includes(v));
  for (const n of ['run','learning','shop','custom','achievements','guide','settings','stats','modes','adventure','missions']) { if ($('view-' + n)) $('view-' + n).hidden = n !== v; if ($('tab-' + n)) $('tab-' + n).setAttribute('aria-selected', n === v ? 'true' : 'false'); }
  if (v === 'learning') renderLearning();
  if (v === 'custom') renderCustomSubjects();
  if (v === 'stats') { renderStats(); renderModeRecords(); }
  if (v === 'modes') renderModes();
  if (v === 'adventure') renderAdventure();
  if (v === 'missions') renderMissions();
  if (v === 'shop') renderShop();
  if (v === 'achievements') renderAchievements();
  if (v === 'settings') renderSettings();
}
// Player progress, all derived from saved stats. XP = coins earned + 5 per correct answer + 10 per run.
const DAILY_GOAL = 10;
const xpForLevel = l => 60 * (l - 1) * (l - 1);
function dayKeyOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function todayKey() { return dayKeyOf(new Date()); }
function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKeyOf(d); }
function weekKey() { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKeyOf(d); }   // weeks start on Monday
function rollDaily() { if (SAVE.daily.date !== todayKey()) SAVE.daily = { date: todayKey(), runs: 0, correct: 0, asked: 0, coins: 0, claimed: [] }; }
function rollWeekly() { if (SAVE.weekly.key !== weekKey()) SAVE.weekly = { key: weekKey(), correct: 0, runs: 0, claimed: false }; }
function loginInfo() {
  const next = SAVE.login.last === yesterdayKey() ? SAVE.login.streak + 1 : 1;
  return { claimable: SAVE.login.last !== todayKey(), next, reward: 20 + 5 * Math.min(next, 7) };
}
function levelInfo() {
  const xp = SAVE.stats.coins + SAVE.stats.correct * 5 + SAVE.stats.runs * 10;
  let level = 1; while (xpForLevel(level + 1) <= xp) level++;
  const lo = xpForLevel(level), span = xpForLevel(level + 1) - lo;
  return { level, into: xp - lo, span, pct: (xp - lo) / span };
}
function accuracyPct() {
  const wrong = Object.values(SAVE.learningStats).reduce((n, r) => n + (r.incorrect || 0), 0);
  const total = SAVE.stats.correct + wrong;
  return total ? Math.round(SAVE.stats.correct / total * 100) + '%' : '-';
}
function renderProfile(ch) {
  const info = levelInfo();
  rollDaily();
  $('heroImg').src = W3D.portrait(ch); $('heroImg').alt = ch.name;
  $('pAvatar').src = W3D.portrait(ch); $('pAvatar').alt = '';
  $('pName').textContent = SAVE.profileName || 'Player';
  $('pLevel').textContent = 'Level ' + info.level;
  $('pXp').style.width = Math.round(info.pct * 100) + '%';
  $('pXpText').textContent = info.into + ' / ' + info.span + ' XP to level ' + (info.level + 1);
  $('pCoins').textContent = SAVE.coins;
  $('pBest').textContent = SAVE.best || 0;
  $('pGames').textContent = SAVE.stats.runs;
  $('pAcc').textContent = accuracyPct();
  $('pStreak').textContent = SAVE.stats.streak;
  $('dailyBar').style.width = Math.min(100, Math.round(SAVE.daily.correct / DAILY_GOAL * 100)) + '%';
  $('dailyText').textContent = SAVE.daily.correct + ' / ' + DAILY_GOAL + ' correct · ' + SAVE.daily.runs + ' runs';
}
function refreshHub() {
  const ch = curChar();
  const subject = $('subject');
  const topic = $('topic');
  if (subject) {
    subject.innerHTML = SUBJECTS.map(s => '<option value="' + s.id + '">' + s.icon + ' ' + s.name + '</option>').concat(SAVE.customSubjects.map(s => '<option value="' + s.id + '">' + escapeHtml(s.name) + '</option>')).join('');
  }
  if (subject) subject.value = SAVE.subject;
  if (topic) {
    const topics = ['All topics'].concat(availableTopics(SAVE.subject));
    topic.innerHTML = topics.map(t => '<option value="' + t + '">' + t + '</option>').join('');
    if (!topics.includes(SAVE.topic)) SAVE.topic = 'All topics';
    topic.value = SAVE.topic;
  }
  $('wallet').textContent = SAVE.coins;
  $('heroName').textContent = ch.name; $('heroPerk').textContent = ch.perk;
  renderProfile(ch);
  $('bestLine').textContent = SAVE.best ? 'Best score ' + SAVE.best : 'No runs yet. Your best score will show here.';
  $('difficulty').value = SAVE.difficulty;
  rollWeekly();
  $('modeName').textContent = MODES[SAVE.mode].name; $('modeIcon').textContent = MODES[SAVE.mode].icon;
  $('learnSelects').hidden = SAVE.mode === 'adventure';
  const next = nextStage(), started = Object.keys(SAVE.adventure.stars).length > 0;
  $('contAdvBtn').hidden = !started; $('contAdvBtn').textContent = 'Continue Adventure · ' + WORLDS[next.w - 1].name + ' ' + stageKey(next.w, next.s);
  $('missionDot').hidden = !claimableCount();
  const r = G && G.result;
  $('result').hidden = !r; $('goBtn').textContent = r ? 'Play again' : 'Play';
  if (r) {
    $('rTitle').textContent = r.mode === 'adventure' ? (r.won ? 'Stage clear!' : 'Stage failed') : MODES[r.mode].name + ' complete';
    $('rScore').textContent = r.sc; $('rCoins').textContent = '+' + r.coins; $('rCorrect').textContent = r.correct + '/' + r.asked; $('rStreak').textContent = r.streak;
    $('rDistance').textContent = r.distance + 'm'; $('rAcc').textContent = r.acc + '%'; $('rXp').textContent = '+' + r.xp;
    $('rMode').textContent = r.modeLine; $('rTopics').textContent = r.topics.length ? 'Practise next: ' + r.topics.join(', ') : '';
    $('rBadge').hidden = !r.isBest;
    $('achievementMsg').textContent = r.achievements.length ? 'Achievement unlocked: ' + r.achievements.map(a => a.name + ' (+' + a.reward + ')').join(', ') : '';
  }
}
function showMenu() {
  $('game').hidden = true; $('menu').hidden = false; $('pause').hidden = true;
  ctx.clearRect(0, 0, CW, CH);
  document.body.classList.remove('game-active');
  refreshHub(); setView('run');
}
function shopMsg(t) { $('shopMsg').textContent = t; }
function renderShop() {
  const box = $('shopGrid'); box.innerHTML = '';
  for (const ch of CHARS) {
    const owned = SAVE.owned.includes(ch.id), sel = SAVE.sel === ch.id;
    const card = document.createElement('article'); card.className = 'char' + (sel ? ' sel' : '') + (owned ? '' : ' locked');
    const pv = document.createElement('div'); pv.className = 'pv'; const shot = document.createElement('img'); shot.src = W3D.portrait(ch); shot.alt = ch.name; pv.appendChild(shot);
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = sel ? 'Equipped' : owned ? 'Owned' : 'Locked';
    const nm = document.createElement('h3'); nm.textContent = ch.name;
    const pk = document.createElement('p'); pk.textContent = ch.perk;
    const btn = document.createElement('button'); btn.className = 'buy';
    if (sel) { btn.textContent = 'Equipped'; btn.disabled = true; btn.classList.add('equip'); }
    else if (owned) {
      btn.textContent = 'Equip'; btn.classList.add('equip');
      btn.addEventListener('click', () => { SAVE.sel = ch.id; persist(); renderShop(); refreshHub(); shopMsg(ch.name + ' is ready to run.'); });
    } else if (SAVE.coins >= ch.price) {
      btn.innerHTML = 'Buy ' + COIN_SVG + ch.price;
      btn.addEventListener('click', () => {
        if (SAVE.coins < ch.price || !window.confirm('Unlock ' + ch.name + ' for ' + ch.price + ' coins?')) return;
        SAVE.coins -= ch.price; SAVE.owned.push(ch.id); SAVE.sel = ch.id; persist(); renderShop(); refreshHub(); shopMsg(ch.name + ' unlocked and equipped.');
        activateAudio(); sfx('buy');
      });
    } else {
      btn.textContent = 'Need ' + (ch.price - SAVE.coins) + ' more';
      btn.addEventListener('click', () => shopMsg('You need ' + (ch.price - SAVE.coins) + ' more coins to unlock ' + ch.name + '.'));
    }
    const head = document.createElement('div'); head.className = 'chead'; head.appendChild(nm);
    if (!owned) { const pr = document.createElement('span'); pr.className = 'price'; pr.innerHTML = COIN_SVG + ch.price; head.appendChild(pr); }
    card.append(pv, tag, head, pk, btn); box.appendChild(card);
  }
  renderUpgrades();
}
function renderUpgrades() {
  const box = $('upgradeGrid'); box.innerHTML = '';
  for (const def of UPGRADE_DEFS) {
    const level = upgradeLevel(def.id), cost = 180 * (level + 1);
    const card = document.createElement('article'); card.className = 'upgrade';
    const top = document.createElement('div'); top.className = 'upgradeHead';
    const name = document.createElement('h3'); name.textContent = def.name;
    const rank = document.createElement('span'); rank.textContent = 'LV ' + level + ' / ' + MAX_UPGRADE; rank.style.color = def.color;
    top.append(name, rank);
    const desc = document.createElement('p'); desc.textContent = def.desc;
    const meter = document.createElement('div'); meter.className = 'upgradeMeter'; meter.setAttribute('aria-label', 'Upgrade level ' + level + ' of ' + MAX_UPGRADE);
    for (let i = 0; i < MAX_UPGRADE; i++) {
      const pip = document.createElement('i'); if (i < level) pip.style.background = def.color; meter.appendChild(pip);
    }
    const button = document.createElement('button'); button.className = 'buy';
    if (level >= MAX_UPGRADE) {
      button.textContent = 'Fully upgraded'; button.disabled = true;
    } else if (SAVE.coins < cost) {
      button.textContent = 'Need ' + (cost - SAVE.coins) + ' more'; button.disabled = true;
    } else {
      button.textContent = 'Upgrade · ' + cost + ' coins';
      button.addEventListener('click', () => {
        if (upgradeLevel(def.id) >= MAX_UPGRADE || SAVE.coins < cost) return;
        if (!window.confirm('Upgrade ' + def.name + ' to level ' + (level + 1) + ' for ' + cost + ' coins?')) return;
        SAVE.coins -= cost; SAVE.upgrades[def.id]++; persist(); refreshHub(); renderShop();
        shopMsg(def.name + ' upgraded to level ' + SAVE.upgrades[def.id] + '.');
        activateAudio(); sfx('buy');
      });
    }
    card.append(top, desc, meter, button); box.appendChild(card);
  }
}
function renderAchievements() {
  const box = $('achievementGrid'); box.innerHTML = '';
  const stats = { ...SAVE.stats, score: SAVE.best };
  for (const a of ACHIEVEMENTS) {
    const done = SAVE.achievements.includes(a.id), value = Math.min(a.goal, a.value(stats));
    const card = document.createElement('article'); card.className = 'achievement' + (done ? ' unlocked' : '');
    const name = document.createElement('h3'); name.textContent = a.name;
    const desc = document.createElement('p'); desc.textContent = a.desc;
    const progress = document.createElement('span'); progress.className = 'progress'; progress.textContent = done ? 'Completed' : Math.floor(value).toLocaleString() + ' / ' + a.goal.toLocaleString();
    const reward = document.createElement('span'); reward.className = 'reward'; reward.textContent = done ? 'Earned' : '+' + a.reward + ' coins';
    card.append(name, desc, progress, reward); box.appendChild(card);
  }
}
// ----- game modes -----
function bestText(key) {
  const rec = SAVE.modes[key];
  if (key === 'endless') return SAVE.best ? 'Best score ' + SAVE.best : 'No best yet';
  if (key === 'timed') return 'Best 60 s: ' + (rec.best60 || 0) + ' · 120 s: ' + (rec.best120 || 0);
  if (key === 'survival') return 'Best wave ' + (rec.bestWave || 0);
  const total = Object.values(SAVE.adventure.stars).reduce((a, b) => a + b, 0);
  return total + ' / 45 stars';
}
function lockFor(key) {
  if (key === 'timed' && SAVE.stats.runs < 2) return 'Play 2 runs to unlock';
  if (key === 'survival' && SAVE.modes.endless.runs < 1) return 'Finish one Endless run to unlock';
  return '';
}
function renderModes() {
  const m = MODES[SAVE.mode];
  $('modeFeature').innerHTML = '<small>Selected mode</small><h2>' + m.icon + ' ' + m.name + '</h2><p>' + m.desc + '</p><b class="fBest">' + bestText(SAVE.mode) + '</b>';
  const grid = $('modeGrid'); grid.innerHTML = '';
  for (const key of MODE_KEYS) {
    const info = MODES[key], lock = lockFor(key);
    const card = document.createElement('article');
    card.className = 'modeCard' + (lock ? ' locked' : '') + (SAVE.mode === key ? ' sel' : '');
    card.innerHTML = '<div class="mIcon">' + info.icon + '</div><h3>' + info.name + '</h3><small class="mTag">' + info.tag + '</small><p>' + info.desc + '</p>' +
      '<div class="dots" aria-label="Intensity ' + info.level + ' of 5">' + [1, 2, 3, 4, 5].map(i => '<i' + (i <= info.level ? ' class="on"' : '') + '></i>').join('') + '</div>' +
      '<span class="mBest">' + bestText(key) + '</span>' + (lock ? '<span class="lockNote">' + lock + '</span>' : '');
    const actions = document.createElement('div'); actions.className = 'mActions';
    if (key === 'timed') {
      for (const t of [60, 120]) {
        const b = document.createElement('button'); b.className = 'buy'; b.textContent = 'Play ' + t + ' s'; b.disabled = !!lock;
        b.addEventListener('click', () => startRun({ mode: 'timed', timeLimit: t })); actions.appendChild(b);
      }
    } else if (key === 'adventure') {
      const b = document.createElement('button'); b.className = 'buy'; b.textContent = 'Open map'; b.addEventListener('click', () => setView('adventure')); actions.appendChild(b);
    } else {
      const b = document.createElement('button'); b.className = 'buy'; b.textContent = 'Play'; b.disabled = !!lock;
      b.addEventListener('click', () => startRun({ mode: key })); actions.appendChild(b);
    }
    card.appendChild(actions); grid.appendChild(card);
  }
}
function renderModeRecords() {
  const box = $('modeRecords'); box.innerHTML = '';
  for (const key of MODE_KEYS) {
    const rec = SAVE.modes[key], acc = rec.asked ? Math.round(rec.correct / rec.asked * 100) : 0;
    const row = document.createElement('div'); row.className = 'modeRecord';
    row.innerHTML = '<b>' + MODES[key].name + '</b><span>' + rec.runs + ' runs · ' + acc + '% accuracy</span><em>' + bestText(key) + '</em>';
    box.appendChild(row);
  }
}
// ----- adventure -----
function renderAdventure() {
  const total = Object.values(SAVE.adventure.stars).reduce((a, b) => a + b, 0);
  $('advProgress').textContent = total + ' / 45 stars';
  const list = $('worldList'); list.innerHTML = '';
  for (const w of WORLDS) {
    const open = w.id === 1 || worldDone(w.id - 1);
    const subject = w.subject === 'mix' ? 'Mixed subjects' : (SUBJECTS.find(s => s.id === w.subject) || { name: w.subject }).name;
    const here = [0, 1, 2].reduce((n, s) => n + starsOf(w.id, s), 0);
    const card = document.createElement('article');
    card.className = 'world' + (open ? '' : ' locked') + (worldDone(w.id) ? ' done' : '');
    card.innerHTML = '<header><div><h3>' + w.name + '</h3><p>' + w.desc + '</p><small>' + subject + ' · ' + MAPS[w.map].name + '</small></div><b>' + here + '/9 ★</b></header>' +
      (open ? '' : '<p class="lockNote">Clear the boss exam in the previous world to open this one.</p>');
    for (let s = 0; s < 3; s++) {
      const unlocked = open && stageUnlocked(w.id, s), stars = starsOf(w.id, s);
      const row = document.createElement('div'); row.className = 'stage' + (unlocked ? '' : ' locked');
      row.innerHTML = '<div><span class="stageName">' + (s === 2 ? 'Boss exam' : 'Stage ' + (s + 1)) + '</span><small>Get ' + STAGE_GOALS[s] + ' correct · ' + STAGE_DIFF[s] + '</small></div>' +
        '<span class="stars" aria-label="' + stars + ' of 3 stars">' + [1, 2, 3].map(i => '<i' + (i <= stars ? ' class="on"' : '') + '>★</i>').join('') + '</span>';
      const b = document.createElement('button'); b.className = 'buy';
      b.textContent = !unlocked ? 'Locked' : stars ? 'Replay' : 'Play'; b.disabled = !unlocked;
      b.addEventListener('click', () => startRun({ mode: 'adventure', world: w.id, stage: s }));
      row.appendChild(b); card.appendChild(row);
    }
    list.appendChild(card);
  }
}
// ----- rewards: login, daily missions, weekly challenge -----
function claimableCount() {
  rollDaily(); rollWeekly();
  const daily = DAILY_MISSIONS.filter(m => (SAVE.daily[m.key] || 0) >= m.goal && !SAVE.daily.claimed.includes(m.id)).length;
  const weekly = SAVE.weekly.correct >= WEEKLY_GOAL.goal && !SAVE.weekly.claimed ? 1 : 0;
  return daily + weekly + (loginInfo().claimable ? 1 : 0);
}
function missionMsg(t) { $('missionMsg').textContent = t; }
function claimLogin() {
  const info = loginInfo();
  if (!info.claimable) return;
  SAVE.login = { last: todayKey(), streak: info.next }; SAVE.coins += info.reward; persist();
  missionMsg('Login reward claimed: +' + info.reward + ' coins. Day ' + info.next + ' streak!');
  refreshHub(); renderMissions();
}
function claimDaily(id) {
  const m = DAILY_MISSIONS.find(x => x.id === id);
  if (!m || SAVE.daily.claimed.includes(id) || (SAVE.daily[m.key] || 0) < m.goal) return;
  SAVE.daily.claimed.push(id); SAVE.coins += m.reward; persist();
  missionMsg('Mission complete: +' + m.reward + ' coins.'); refreshHub(); renderMissions();
}
function claimWeekly() {
  if (SAVE.weekly.claimed || SAVE.weekly.correct < WEEKLY_GOAL.goal) return;
  SAVE.weekly.claimed = true; SAVE.coins += WEEKLY_GOAL.reward; persist();
  missionMsg('Weekly challenge complete: +' + WEEKLY_GOAL.reward + ' coins.'); refreshHub(); renderMissions();
}
function renderMissions() {
  rollDaily(); rollWeekly();
  const info = loginInfo(), filled = Math.min(7, info.claimable ? info.next - 1 : SAVE.login.streak);
  const login = $('loginPanel'); login.innerHTML = '';
  login.insertAdjacentHTML('beforeend', '<h2>Login reward</h2><p class="hint">Come back each day to grow your streak. ' + (info.claimable ? 'Day ' + info.next + ' pays ' + info.reward + ' coins.' : 'Today\'s reward is claimed. Come back tomorrow.') + '</p>' +
    '<div class="streakDays">' + [1, 2, 3, 4, 5, 6, 7].map(i => '<span' + (i <= filled ? ' class="on"' : '') + '>' + i + '</span>').join('') + '</div>');
  const claim = document.createElement('button'); claim.className = 'go'; claim.textContent = info.claimable ? 'Claim +' + info.reward + ' coins' : 'Claimed today';
  claim.disabled = !info.claimable; claim.addEventListener('click', claimLogin); login.appendChild(claim);
  const list = $('missionList'); list.innerHTML = '';
  for (const m of DAILY_MISSIONS) list.appendChild(missionRow(m.name, SAVE.daily[m.key] || 0, m.goal, m.reward, SAVE.daily.claimed.includes(m.id), () => claimDaily(m.id)));
  const weekly = $('weeklyBox'); weekly.innerHTML = '';
  weekly.appendChild(missionRow(WEEKLY_GOAL.name, SAVE.weekly.correct, WEEKLY_GOAL.goal, WEEKLY_GOAL.reward, SAVE.weekly.claimed, claimWeekly));
}
function missionRow(name, value, goal, reward, claimed, onClaim) {
  const row = document.createElement('article'); row.className = 'mission' + (claimed ? ' done' : '');
  const pct = Math.min(100, Math.round(value / goal * 100));
  const top = document.createElement('div'); top.className = 'missionTop';
  const title = document.createElement('b'); title.textContent = name;
  const count = document.createElement('span'); count.textContent = Math.min(value, goal) + ' / ' + goal;
  top.append(title, count);
  const bar = document.createElement('div'); bar.className = 'progressBar'; bar.innerHTML = '<i style="width:' + pct + '%"></i>';
  const button = document.createElement('button'); button.className = 'buy';
  const ready = value >= goal && !claimed;
  button.textContent = claimed ? 'Claimed' : ready ? 'Claim +' + reward : 'In progress';
  button.disabled = !ready; if (ready) button.addEventListener('click', onClaim);
  row.append(top, bar, button);
  return row;
}
function renderSettings() {
  $('musicVolume').value = SAVE.settings.musicVolume; $('sfxVolume').value = SAVE.settings.sfxVolume;
  $('musicEnabled').checked = SAVE.settings.music; $('sfxEnabled').checked = SAVE.settings.sfx;
  $('shakeEnabled').checked = SAVE.settings.shake; $('reducedMotion').checked = SAVE.settings.reducedMotion;
  $('fullscreenEnabled').checked = SAVE.settings.fullscreen; $('swipeSetting').value = SAVE.settings.swipe; $('qualitySetting').value = SAVE.settings.quality;
  $('saveText').hidden = true;
}
function renderLearning() {
  const grid = $('subjectGrid'); grid.innerHTML = '';
  for (const subject of SUBJECTS) {
    const button = document.createElement('button'); button.className = 'subjectCard' + (SAVE.subject === subject.id ? ' selected' : '');
    button.innerHTML = '<strong>' + subject.icon + ' ' + subject.name + '</strong><span>' + subject.description + '</span>';
    button.addEventListener('click', () => { SAVE.subject = subject.id; SAVE.topic = 'All topics'; persist(); refreshHub(); renderLearning(); });
    grid.appendChild(button);
  }
  const subject = SUBJECTS.find(s => s.id === SAVE.subject);
  if (subject) {
    $('learningTitle').textContent = subject.name;
    $('learningDescription').textContent = subject.description;
    const pills = $('topicPills'); pills.innerHTML = '';
    for (const topic of ['All topics'].concat(availableTopics(subject.id))) {
      const button = document.createElement('button'); button.textContent = topic; button.className = topic === SAVE.topic ? 'selected' : '';
      button.addEventListener('click', () => { SAVE.topic = topic; persist(); refreshHub(); renderLearning(); });
      pills.appendChild(button);
    }
  }
}
function renderStats() {
  const total = SAVE.stats.correct + (Object.values(SAVE.learningStats).reduce((n,r) => n + (r.incorrect || 0),0));
  const correct = SAVE.stats.correct;
  const streak = SAVE.stats.streak;
  const accuracy = total ? Math.round(correct / total * 100) : 0;
  $('statGrid').innerHTML = '<article class="statCard"><small>Answered</small><b>' + total + '</b></article><article class="statCard"><small>Correct</small><b>' + correct + '</b></article><article class="statCard"><small>Accuracy</small><b>' + accuracy + '%</b></article><article class="statCard"><small>Runs</small><b>' + SAVE.stats.runs + '</b></article><article class="statCard"><small>Highest streak</small><b>' + streak + '</b></article><article class="statCard"><small>Distance</small><b>' + SAVE.stats.distance + '</b></article>';
  const box = $('subjectStats'); box.innerHTML = '';
  for (const subject of SUBJECTS) {
    const records = Object.entries(SAVE.learningStats).filter(([key]) => key.startsWith(subject.id + '|')).map(([,r]) => r);
    const answered = records.reduce((n,r) => n + (r.answered || 0),0);
    const right = records.reduce((n,r) => n + (r.correct || 0),0);
    const percent = answered ? Math.round(right / answered * 100) : 0;
    box.insertAdjacentHTML('beforeend','<div class="progressRow"><span><b>' + subject.name + '</b><em>' + percent + '%</em></span><div class="progressBar"><i style="width:' + percent + '%"></i></div></div>');
  }
}
let editingCustomSubject = null;
let editingCustomQuestion = null;
function renderCustomSubjects() {
  const box = $('customSubjectList'); box.innerHTML = '';
  if (!SAVE.customSubjects.length) box.innerHTML = '<p class="hint">No custom subjects yet. Create one to add questions.</p>';
  for (const subject of SAVE.customSubjects) {
    const card = document.createElement('article'); card.className = 'customCard';
    card.innerHTML = '<h3>' + escapeHtml(subject.name) + '</h3><p>' + escapeHtml(subject.description || 'No description') + '</p><p>' + subject.questions.length + ' questions</p>';
    const actions = document.createElement('div'); actions.className = 'customCardActions';
    const use = document.createElement('button'); use.textContent = 'Use'; use.addEventListener('click', () => { SAVE.subject = subject.id; SAVE.topic = 'All topics'; persist(); refreshHub(); setView('run'); });
    const add = document.createElement('button'); add.textContent = 'Add question'; add.addEventListener('click', () => openCustomEditor(subject));
    const remove = document.createElement('button'); remove.textContent = 'Delete'; tapTwice(remove, () => { SAVE.customSubjects = SAVE.customSubjects.filter(s => s.id !== subject.id); if (SAVE.subject === subject.id) { SAVE.subject = 'geography'; SAVE.topic = 'All topics'; } persist(); refreshHub(); renderCustomSubjects(); });
    actions.append(use, add, remove); card.appendChild(actions); box.appendChild(card);
    for (let i = 0; i < subject.questions.length; i++) {
      const row = document.createElement('div'); row.className = 'customQuestionRow';
      const text = document.createElement('span'); text.textContent = subject.questions[i].question;
      const edit = document.createElement('button'); edit.textContent = 'Edit'; edit.addEventListener('click', () => openCustomEditor(subject, i));
      const removeQuestion = document.createElement('button'); removeQuestion.textContent = 'Delete'; tapTwice(removeQuestion, () => { subject.questions.splice(i,1); persist(); refreshHub(); renderCustomSubjects(); });
      row.append(text, edit, removeQuestion); card.appendChild(row);
    }
  }
}
// Two taps to delete, so no browser confirm() popup is needed (some in-app browsers block it).
function tapTwice(button, action) {
  let armed = false, timer = 0; const label = button.textContent;
  button.addEventListener('click', () => {
    if (!armed) {
      armed = true; button.textContent = 'Tap again'; button.style.background = 'var(--hot)';
      timer = setTimeout(() => { armed = false; button.textContent = label; button.style.background = ''; }, 6000);
      return;
    }
    clearTimeout(timer); action();
  });
}
function escapeHtml(value) { const d = document.createElement('div'); d.textContent = String(value); return d.innerHTML; }
function openCustomEditor(subject, questionIndex) {
  editingCustomSubject = subject.id; editingCustomQuestion = Number.isInteger(questionIndex) ? questionIndex : null;
  const q = editingCustomQuestion !== null ? subject.questions[editingCustomQuestion] : null;
  $('customEditor').hidden = false; $('customEditorTitle').textContent = q ? 'Edit question' : 'New question';
  $('customQuestion').value = q ? q.question : ''; $('customAnswerA').value = q ? q.answers[0] : ''; $('customAnswerB').value = q ? q.answers[1] : ''; $('customAnswerC').value = q ? q.answers[2] : '';
  $('customCorrect').value = q ? String(q.correct) : '0'; $('customTopic').value = q ? q.topic : ''; $('customDifficulty').value = q ? q.difficulty : 'normal'; $('customExplanation').value = q ? q.explanation : '';
}
function renderGuide() {
  const ul = $('puList');
  for (const t of PUTYPES) {
    const li = document.createElement('li'), im = document.createElement('img'), sp = document.createElement('span'), b = document.createElement('b');
    im.src = iconURL(t); im.alt = ''; b.textContent = PU[t].name; sp.appendChild(b); sp.appendChild(document.createTextNode(PU[t].desc));
    li.append(im, sp); ul.appendChild(li);
  }
}

/* ---------- loop ---------- */
function showFullscreenFallback() {
  const note = $('fullscreenNote');
  note.textContent = 'Fullscreen is unavailable; continuing in windowed mode.';
  note.hidden = false;
  clearTimeout(fullscreenNoteTimer);
  fullscreenNoteTimer = setTimeout(() => { note.hidden = true; }, 6500);
}
function requestRunFullscreen() {
  $('fullscreenNote').hidden = true;
  if (!SAVE.settings.fullscreen || document.fullscreenElement) return;
  try {
    if (!document.documentElement.requestFullscreen) throw new Error('Fullscreen is not supported');
    Promise.resolve(document.documentElement.requestFullscreen()).catch(showFullscreenFallback);
  } catch (error) {
    showFullscreenFallback();
  }
}
// cfg = { mode, timeLimit, world, stage }. The Play button passes a click event, so anything that is not a plain config uses the saved mode.
function startRun(cfg) {
  const req = cfg && typeof cfg === 'object' ? cfg : {};
  const mode = MODE_KEYS.includes(req.mode) ? req.mode : SAVE.mode;
  if (mode !== 'adventure') SAVE.difficulty = $('difficulty').value;
  const run = { mode, difficulty: SAVE.difficulty, timeLimit: 0, world: null, stage: 0, goal: 0, map: null, pool: [] };
  if (mode === 'adventure') {
    let w = req.world, s = req.stage;
    if (!Number.isInteger(w) || !Number.isInteger(s) || w < 1 || w > 5 || s < 0 || s > 2 || !stageUnlocked(w, s)) ({ w, s } = nextStage());
    run.world = WORLDS[w - 1]; run.stage = s; run.goal = STAGE_GOALS[s]; run.difficulty = STAGE_DIFF[s]; run.map = run.world.map;
    run.pool = questionPool({ subject: run.world.subject, topic: 'All topics', difficulties: [STAGE_DIFF[s]] });
  } else if (mode === 'timed') {
    run.timeLimit = [60, 120].includes(Number(req.timeLimit)) ? Number(req.timeLimit) : SAVE.timeLimit;
    SAVE.timeLimit = run.timeLimit;
    run.pool = questionPool();
  } else if (mode === 'survival') {
    run.pool = questionPool({ difficulties: SURVIVAL_TIERS.a }); if (!run.pool.length) run.pool = questionPool();
  } else {
    run.pool = questionPool();
  }
  if (!run.pool.length) {
    alert('There are no questions for this subject, topic, and difficulty yet. Choose another topic or difficulty, or add questions in Custom Subjects.');
    return;
  }
  SAVE.mode = mode;
  requestRunFullscreen();
  persist(); activateAudio();
  $('menu').hidden = true; $('game').hidden = false; document.body.classList.add('game-active'); sizeOverlay();
  reset(run.pool, run); hud();
  if (SAVE.stats.runs === 0 && !SAVE.tutorialSeen) {
    G.state = 'pause';
    showTutorial(true);
  }
}
function renderTutorialStep() {
  const step = TUTORIAL_STEPS[tutorialStep];
  $('tutorialKicker').textContent = 'RUN GUIDE · ' + String(tutorialStep + 1).padStart(2, '0') + ' / ' + String(TUTORIAL_STEPS.length).padStart(2, '0');
  $('tutorialIcon').textContent = step.icon;
  $('tutorialTitle').textContent = step.title;
  $('tutorialCopy').textContent = step.copy;
  $('tutorialControl').textContent = step.control;
  $('tutorialProgress').style.width = ((tutorialStep + 1) / TUTORIAL_STEPS.length * 100) + '%';
  document.querySelector('.tutorial-progress').setAttribute('aria-valuenow', String(tutorialStep + 1));
  $('tutorialBack').disabled = tutorialStep === 0;
  $('tutorialNext').textContent = tutorialStep === TUTORIAL_STEPS.length - 1 ? (tutorialStartsRun ? 'Start first run' : 'Got it') : 'Next';
  $('tutorialTitle').textContent = tutorialStartsRun && tutorialStep === 0 ? 'Your first run' : step.title;
}
function showTutorial(startsRun) {
  tutorialStartsRun = startsRun;
  tutorialStep = 0;
  renderTutorialStep();
  document.body.classList.add('tutorial-open');
  document.body.classList.toggle('tutorial-run', startsRun);
  $('tutorial').hidden = false;
  (startsRun ? $('tutorialNext') : $('tutorialSkip')).focus();
}
function finishTutorial() {
  if ($('tutorial').hidden) return;
  SAVE.tutorialSeen = true;
  persist();
  $('tutorial').hidden = true;
  document.body.classList.remove('tutorial-open', 'tutorial-run');
  if (tutorialStartsRun && G) G.state = 'play';
  (tutorialStartsRun ? $('pauseBtn') : $('tutorialBtn')).focus();
}
function advanceTutorial(direction) {
  const next = tutorialStep + direction;
  if (next < 0) return;
  if (next >= TUTORIAL_STEPS.length) { finishTutorial(); return; }
  tutorialStep = next;
  renderTutorialStep();
}
function pauseGame() { if (G && G.state === 'play' && !$('game').hidden) { G.state = 'pause'; $('pause').hidden = false; } }
function resumeGame() { if (G && G.state === 'pause') { G.state = 'play'; $('pause').hidden = true; } }
let last = 0, padsOk = true;
// Some browsers and embedded viewers block gamepad access; reading it then throws every frame.
function readGamepad(ts) {
  if (!padsOk || !G || G.state !== 'play' || !navigator.getGamepads) return;
  let pads = null;
  try { pads = navigator.getGamepads(); } catch (err) { padsOk = false; return; }
  const pad = pads && pads[0];
  if (!pad) return;
  if (!frame.pad || ts - frame.pad > 180) {
    if (pad.axes[0] < -0.5) goLeft(); else if (pad.axes[0] > 0.5) goRight();
    else if (pad.buttons[12] && pad.buttons[12].pressed) jump();
    else if (pad.buttons[13] && pad.buttons[13].pressed) slide();
    frame.pad = ts;
  }
}
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  try {
    readGamepad(ts);
    if (G && !$('game').hidden) { if (G.state === 'play') update(dt); render(dt); hud(); }
    else if (!$('menu').hidden) W3D.lobby(ts / 1000, curChar(), dt, SAVE.settings.reducedMotion);
  } catch (err) {
    console.error(err);
  }
}
requestAnimationFrame(frame);
const has3D = W3D.init(cv, drawOrb);
if (has3D) W3D.setQuality(SAVE.settings.quality); else $('noWebgl').hidden = false;
// Hide the loader only after the first frame is drawn, so no blank frame shows.
requestAnimationFrame(() => requestAnimationFrame(() => { $('loader').hidden = true; }));
window.addEventListener('resize', sizeOverlay);
document.addEventListener('fullscreenchange', sizeOverlay);
sizeOverlay();
requestAnimationFrame(frame);

/* ---------- input ---------- */
const playing = () => G && G.state === 'play' && !$('game').hidden;
function goLeft() { if (playing() && G.p.lane > 0) { G.p.lane--; } }
function goRight() { if (playing() && G.p.lane < 2) { G.p.lane++; } }
function jump() { if (!playing()) return; const p = G.p; if (p.jy <= 0.01) { p.vy = 340; p.jy = 0.01; p.slide = 0; p.landT = 0; spark(xOf(p.x, 1), GROUND - 3, '#c4f25e', 8); sfx('jump'); } }
function slide() { if (!playing()) return; const p = G.p; if (p.jy > 0.5) { p.vy = -520; p.slide = 0.38; } else p.slide = 0.55; spark(xOf(p.x, 1), GROUND - 4, '#f2c14e', 5); sfx('slide'); }
$('goBtn').addEventListener('click', () => startRun());
$('modeBtn').addEventListener('click', () => setView('modes'));
$('missionBtn').addEventListener('click', () => setView('missions'));
$('contAdvBtn').addEventListener('click', () => startRun({ mode: 'adventure' }));
document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => setView('run')));
$('tutorialBtn').addEventListener('click', () => showTutorial(false));
$('replayTutorialBtn').addEventListener('click', () => { setView('run'); showTutorial(false); });
$('fullscreenEnabled').addEventListener('change', () => { SAVE.settings.fullscreen = $('fullscreenEnabled').checked; persist(); });
$('swipeSetting').addEventListener('change', () => { SAVE.settings.swipe = $('swipeSetting').value; persist(); });
$('qualitySetting').addEventListener('change', () => { SAVE.settings.quality = $('qualitySetting').value; persist(); W3D.setQuality(SAVE.settings.quality); });
$('exportSaveBtn').addEventListener('click', () => {
  const text = JSON.stringify(SAVE, null, 1);
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'brain-dash-save.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    $('saveText').hidden = true; $('saveMsg').textContent = 'Save file downloaded. Keep it somewhere safe.';
  } catch (e) {
    $('saveText').value = text; $('saveText').hidden = false;
    $('saveMsg').textContent = 'Downloads are blocked here. Copy the text below and keep it somewhere safe.';
  }
});
$('importSaveBtn').addEventListener('click', () => $('importSaveFile').click());
$('importSaveFile').addEventListener('change', () => {
  const file = $('importSaveFile').files[0]; $('importSaveFile').value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let data = null; try { data = JSON.parse(String(reader.result)); } catch (e) { data = null; }
    if (!data || typeof data !== 'object' || Array.isArray(data) || !('coins' in data || 'owned' in data || 'stats' in data)) { $('saveMsg').textContent = 'That file is not a Brain Dash save.'; return; }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { $('saveMsg').textContent = 'Could not save on this device. Storage may be full or blocked.'; return; }
    $('saveMsg').textContent = 'Save restored. Reloading...'; setTimeout(() => location.reload(), 700);
  };
  reader.onerror = () => { $('saveMsg').textContent = 'Could not read that file.'; };
  reader.readAsText(file);
});
tapTwice($('resetProgressBtn'), () => {
  try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem('quizdash-best'); } catch (e) { /* ignore */ }
  location.reload();
});
$('tutorialNext').addEventListener('click', () => advanceTutorial(1));
$('tutorialBack').addEventListener('click', () => advanceTutorial(-1));
$('tutorialSkip').addEventListener('click', finishTutorial);
$('changeBtn').addEventListener('click', () => setView('shop'));
$('tab-more').addEventListener('click', () => { $('moreSheet').hidden = !$('moreSheet').hidden; });
$('resultClose').addEventListener('click', () => { $('result').hidden = true; if (G) G.result = null; $('goBtn').textContent = 'Play'; });
$('pauseBtn').addEventListener('click', pauseGame);
$('resumeBtn').addEventListener('click', resumeGame);
$('quitBtn').addEventListener('click', () => { if (G && G.state === 'pause') endRun(); });
for (const n of ['run','learning','shop','custom','achievements','guide','settings','stats']) if ($('tab-' + n)) $('tab-' + n).addEventListener('click', () => setView(n));
$('difficulty').addEventListener('change', () => { SAVE.difficulty = $('difficulty').value; refreshHub(); persist(); });
$('subject').addEventListener('change', () => { SAVE.subject = $('subject').value; SAVE.topic = 'All topics'; persist(); refreshHub(); });
$('topic').addEventListener('change', () => { SAVE.topic = $('topic').value; persist(); });
$('newSubjectBtn').addEventListener('click', () => {
  $('newSubjectForm').hidden = false; $('newSubjectName').value = ''; $('newSubjectDesc').value = ''; $('newSubjectMsg').textContent = '';
  $('newSubjectName').focus();
});
$('cancelSubject').addEventListener('click', () => { $('newSubjectForm').hidden = true; });
$('createSubject').addEventListener('click', () => {
  const name = $('newSubjectName').value.trim();
  if (!name) { $('newSubjectMsg').textContent = 'Give your subject a name first.'; return; }
  const id = 'custom-' + Date.now();
  SAVE.customSubjects.push({ id, name: name.slice(0, 40), description: $('newSubjectDesc').value.trim().slice(0, 120), topics: [], questions: [] });
  SAVE.subject = id; SAVE.topic = 'All topics';
  persist(); $('newSubjectForm').hidden = true; refreshHub(); renderCustomSubjects();
  openCustomEditor(SAVE.customSubjects[SAVE.customSubjects.length - 1]);
});
$('saveCustomQuestion').addEventListener('click', () => {
  const subject = SAVE.customSubjects.find(s => s.id === editingCustomSubject);
  const question = $('customQuestion').value.trim();
  const answers = [$('customAnswerA').value.trim(), $('customAnswerB').value.trim(), $('customAnswerC').value.trim()];
  if (!subject || !question || answers.some(a => !a)) { alert('Add a question and all three answers.'); return; }
  const record = { question, answers, correct: Number($('customCorrect').value), topic: $('customTopic').value.trim() || 'All topics', difficulty: $('customDifficulty').value, explanation: $('customExplanation').value.trim() };
  if (editingCustomQuestion !== null) subject.questions[editingCustomQuestion] = record; else subject.questions.push(record);
  persist(); $('customEditor').hidden = true; renderCustomSubjects(); refreshHub();
});
$('cancelCustomQuestion').addEventListener('click', () => { $('customEditor').hidden = true; });
$('exportSubjectsBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(SAVE.customSubjects, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = 'quiz-dash-custom-subjects.json'; link.click(); URL.revokeObjectURL(url);
});
$('importSubjectsBtn').addEventListener('click', () => $('importSubjectsFile').click());
$('importSubjectsFile').addEventListener('change', async () => {
  const file = $('importSubjectsFile').files[0]; if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data)) throw new Error('Invalid backup');
    let imported = 0;
    for (const subject of data) {
      if (!subject || typeof subject.name !== 'string' || !Array.isArray(subject.questions)) continue;
      const questions = subject.questions.filter(q => q && typeof q.question === 'string' && Array.isArray(q.answers) && q.answers.length === 3 && Number.isInteger(q.correct));
      SAVE.customSubjects.push({ id: 'custom-' + Date.now() + '-' + imported, name: subject.name, description: subject.description || '', topics: Array.isArray(subject.topics) ? subject.topics : [], questions });
      imported++;
    }
    persist(); refreshHub(); renderCustomSubjects(); alert(imported + ' subject(s) imported.');
  } catch (error) { alert('Could not import: ' + error.message); }
});
$('musicVolume').addEventListener('input', () => { SAVE.settings.musicVolume = Number($('musicVolume').value); persist(); applyVolumes(); });
$('sfxVolume').addEventListener('input', () => { SAVE.settings.sfxVolume = Number($('sfxVolume').value); persist(); applyVolumes(); });
$('musicEnabled').addEventListener('change', () => {
  SAVE.settings.music = $('musicEnabled').checked; persist();
  if (SAVE.settings.music) activateAudio(); else stopMusic();
});
$('sfxEnabled').addEventListener('change', () => { SAVE.settings.sfx = $('sfxEnabled').checked; persist(); });
$('shakeEnabled').addEventListener('change', () => { SAVE.settings.shake = $('shakeEnabled').checked; persist(); });
$('reducedMotion').addEventListener('change', () => {
  SAVE.settings.reducedMotion = $('reducedMotion').checked; persist();
  document.documentElement.classList.toggle('reduced-motion', SAVE.settings.reducedMotion);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (!$('tutorial').hidden) {
    if (k === 'tab') {
      const buttons = Array.from($('tutorial').querySelectorAll('button:not(:disabled)'));
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (k === 'enter' || k === ' ' || k === 'arrowright') { e.preventDefault(); advanceTutorial(1); }
    else if (k === 'arrowleft') { e.preventDefault(); advanceTutorial(-1); }
    else if (k === 'escape') { e.preventDefault(); finishTutorial(); }
    return;
  }
  if (G && !$('game').hidden && (k === 'p' || k === 'escape')) { e.preventDefault(); if (G.state === 'pause') resumeGame(); else pauseGame(); return; }
  if (!playing()) return;
  if (k === 'arrowleft' || k === 'a') { e.preventDefault(); goLeft(); }
  else if (k === 'arrowright' || k === 'd') { e.preventDefault(); goRight(); }
  else if (k === 'arrowup' || k === 'w' || k === ' ') { e.preventDefault(); jump(); }
  else if (k === 'arrowdown' || k === 's') { e.preventDefault(); slide(); }
});
let sw = null;
cv.addEventListener('pointerdown', e => { sw = { x: e.clientX, y: e.clientY, t: performance.now(), used: false }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } });
cv.addEventListener('pointermove', e => {
  if (!sw || sw.used) return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX[SAVE.settings.swipe]) return;
  sw.used = true;
  if (Math.abs(dx) > Math.abs(dy)) { if (dx > 0) goRight(); else goLeft(); } else { if (dy < 0) jump(); else slide(); }
});
// Tap zones: a short tap with no swipe works as a control on touch screens, trackpads and mice.
// Left third = lane left, right third = lane right, bottom middle = slide, top middle = jump.
cv.addEventListener('pointerup', e => {
  const s = sw; sw = null;
  if (!s || s.used || performance.now() - s.t > 350 || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 12 || !playing()) return;
  const r = cv.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
  if (fx < 0.33) goLeft(); else if (fx > 0.67) goRight(); else if (fy > 0.6) slide(); else jump();
});
cv.addEventListener('pointercancel', () => { sw = null; });

renderGuide();
document.documentElement.classList.toggle('reduced-motion', SAVE.settings.reducedMotion);
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
showMenu();
})();
