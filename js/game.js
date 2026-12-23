/* Word Blade 字刃勇者 — 英文打字冒險遊戲（國小／國中／高手三路線） */
(() => {
  'use strict';

  // ---------- 工具 ----------
  const $ = (s) => document.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const TAU = Math.PI * 2;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };

  const store = {
    get(k, d) {
      try { const v = localStorage.getItem('wordblade:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('wordblade:' + k, JSON.stringify(v)); } catch (e) { /* 無痕模式等 */ }
    },
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const settings = Object.assign({ track: 'kids', meaning: true, sound: true, vk: 'auto', fx: reducedMotion ? 'low' : 'high' }, store.get('settings2', {}));
  const saveSettings = () => store.set('settings2', settings);
  const fxHigh = () => settings.fx === 'high';

  // ---------- 路線與關卡 ----------
  const THEMES = [
    { sky: ['#2b3a72', '#f0a56b'], far: '#3c4b7d', mid: '#28474f', ground: '#1f3529', top: '#5c9a4f', deco: 'trees', amb: 'fireflies', sun: '#ffd28a', stars: false, atmo: 'rays',
      mon: { slime: '#7fd65a', bat: '#8d6bd8', ghost: '#cfe3ff', wisp: '#ffcf5a' } },
    { sky: ['#121838', '#40396e'], far: '#28295a', mid: '#20383c', ground: '#18282a', top: '#3f6b55', deco: 'swamp', amb: 'fireflies', sun: '#e6ecff', stars: true, atmo: 'fog',
      mon: { slime: '#5fbf8f', bat: '#6f5fc4', ghost: '#bba8ff', wisp: '#9dff8a' } },
    { sky: ['#0c2036', '#3a7099'], far: '#264d6e', mid: '#355f80', ground: '#24435e', top: '#c4ecff', deco: 'crystals', amb: 'snow', sun: '#e6f6ff', stars: true, atmo: 'aurora',
      mon: { slime: '#7fd8ff', bat: '#5b7fd8', ghost: '#e8f8ff', wisp: '#7fe0ff' } },
    { sky: ['#260d18', '#b0452a'], far: '#4d1f25', mid: '#3a171b', ground: '#251212', top: '#ff7a3d', deco: 'lava', amb: 'embers', sun: '#ffb070', stars: false, atmo: 'heat',
      mon: { slime: '#ff8a4a', bat: '#d84a5b', ghost: '#ffc9a8', wisp: '#ffd04a' } },
    { sky: ['#0a091d', '#3d1f55'], far: '#1e1a3c', mid: '#17132e', ground: '#141128', top: '#7a5cc0', deco: 'castle', amb: 'ash', sun: '#f2e6ff', stars: true, atmo: 'storm',
      mon: { slime: '#b07fff', bat: '#e05a8a', ghost: '#d7c8ff', wisp: '#ff6bd6' } },
  ];

  const STAGE_META = [
    { name: '晨光森林', en: 'DAWNLEAF FOREST', types: ['slime', 'slime', 'bat'], boss: { name: '史萊姆王', en: 'SLIME KING', kind: 'slime' } },
    { name: '月影沼澤', en: 'MOONLIT MIRE', types: ['slime', 'ghost', 'bat'], boss: { name: '沼澤幽后', en: 'BOG WRAITH', kind: 'ghost' } },
    { name: '冰晶洞窟', en: 'CRYSTAL CAVERN', types: ['slime', 'bat', 'wisp', 'ghost'], boss: { name: '冰霜魔像', en: 'FROST GOLEM', kind: 'golem' } },
    { name: '熔岩山脈', en: 'MAGMA PEAKS', types: ['slime', 'bat', 'wisp', 'wisp'], boss: { name: '熔岩巨像', en: 'MAGMA COLOSSUS', kind: 'golem' } },
    { name: '暗影城堡', en: 'SHADOW KEEP', types: ['ghost', 'bat', 'wisp', 'slime'], boss: { name: '暗影魔王', en: 'SHADOW LORD', kind: 'lord' } },
  ];

  const TRACKS = {
    kids: {
      id: 'kids', badge: '國小', name: '小勇者訓練營', color: '#8be36b',
      hp: 6, base: 6.4, spc: 0.85, gap: 2.9, cap: 3, mul: 0.8, font: 1.28, cs: false, vk: true, target: 15, ult: 3.0,
      starAcc: [80, 92], shieldPool: 'kids.letters', splitPool: 'kids.letters',
      mods: { split: [2, 0.12], shield: [3, 0.1], dash: [4, 0.08] },
      stages: [
        { pools: [['kids.home', 1]], count: 12, sub: '基本列字母暖身：手指放好 a s d f、j k l，跟著螢幕鍵盤打', boss: { hp: 2, pool: 'kids.boss' } },
        { pools: [['kids.letters', 0.5], ['kids.w3', 0.5]], count: 14, sub: '全部 26 個字母，加上三個字母的小單字', boss: { hp: 2, pool: 'kids.boss' } },
        { pools: [['kids.w3', 0.5], ['kids.w4', 0.5]], count: 15, sub: '動物、顏色、身體部位的常用單字', boss: { hp: 3, pool: 'kids.boss' } },
        { pools: [['kids.w4', 0.4], ['kids.w5', 0.6]], count: 16, sub: '五個字母的單字：食物、家人、天氣', boss: { hp: 3, pool: 'kids.boss' } },
        { pools: [['kids.w5', 0.5], ['kids.w6', 0.5]], count: 18, sub: '學校、季節與更長的單字，挑戰小勇者畢業', boss: { hp: 4, pool: 'kids.boss' } },
      ],
    },
    teen: {
      id: 'teen', badge: '國中', name: '會考單字挑戰', color: '#b59bff',
      hp: 5, base: 4.6, spc: 0.48, gap: 2.1, cap: 4, mul: 1, font: 1, cs: false, vk: false, target: 32, ult: 1.9,
      starAcc: [88, 96], shieldPool: 'kids.w3', splitPool: 'kids.w3',
      mods: { split: [1, 0.12], shield: [2, 0.12], dash: [2, 0.1] },
      stages: [
        { pools: [['teen.t1', 1]], count: 14, sub: '會考基礎單字（四到五個字母）', boss: { hp: 3, pool: 'teen.boss0' } },
        { pools: [['teen.t1', 0.4], ['teen.t2', 0.6]], count: 15, sub: '會考常用單字（六到八個字母）', boss: { hp: 3, pool: 'teen.boss0' } },
        { pools: [['teen.t2', 0.6], ['teen.phrase', 0.4]], count: 16, sub: '單字加常用片語，記得打空白鍵', boss: { hp: 3, pool: 'teen.boss1' } },
        { pools: [['teen.t2', 0.3], ['teen.t3', 0.45], ['teen.phrase', 0.25]], count: 17, sub: '會考進階單字與片語', boss: { hp: 4, pool: 'teen.boss1' } },
        { pools: [['teen.t3', 0.7], ['teen.phrase', 0.3]], count: 18, sub: '長單字大集合，最後用英文諺語打倒魔王', boss: { hp: 5, pool: 'teen.boss1' } },
      ],
    },
    pro: {
      id: 'pro', badge: '高手', name: '高手殿堂', color: '#ff7a59',
      hp: 4, base: 3.5, spc: 0.3, gap: 1.5, cap: 5, mul: 1.5, font: 0.96, cs: true, vk: false, target: 55, ult: 1.3,
      starAcc: [92, 98], shieldPool: 'pro.caps', splitPool: 'kids.w4',
      mods: { split: [0, 0.12], shield: [1, 0.14], dash: [0, 0.14] },
      stages: [
        { pools: [['pro.adv', 1]], count: 15, sub: '進階字彙：ephemeral、serendipity……', boss: { hp: 3, pool: 'pro.boss' } },
        { pools: [['pro.adv', 0.5], ['pro.tech', 0.5]], count: 16, sub: '程式與資安術語', boss: { hp: 3, pool: 'pro.boss' } },
        { pools: [['pro.tech', 0.5], ['pro.caps', 0.5]], count: 17, sub: '大小寫、撇號與標點符號要打得一模一樣', boss: { hp: 4, pool: 'pro.boss' } },
        { pools: [['pro.adv', 0.4], ['pro.caps', 0.6]], count: 18, sub: '專有名詞、縮寫與數字', boss: { hp: 4, pool: 'pro.boss' } },
        { pools: [['pro.adv', 0.35], ['pro.tech', 0.3], ['pro.caps', 0.35]], count: 20, sub: '全部混合，最終用名言決戰暗影魔王', boss: { hp: 5, pool: 'pro.boss' } },
      ],
    },
  };
  const TRACK_IDS = ['kids', 'teen', 'pro'];
  const track = () => TRACKS[(G && G.track) || settings.track];
  const pool = (ref) => { const [a, b] = ref.split('.'); return WORDS[a][b]; };

  const LANE_OF = { slime: [0], ghost: [1, 2], bat: [2, 3], wisp: [1, 2, 3] };
  const LANE_H = [0, 0.15, 0.3, 0.45];
  const LABEL_K = { slime: 1.6, ghost: 2.45, bat: 2.25, wisp: 2.05 };
  const SPECIALS = {
    heal:   { icon: '♥', color: '#ff7aa8', label: '+1 生命' },
    freeze: { icon: '❄', color: '#7fe0ff', label: '時間凍結' },
    bomb:   { icon: '✸', color: '#ff6b4a', label: '全體爆破' },
  };

  // ---------- 進度 ----------
  function progress(t) {
    const all = store.get('progress', {});
    const p = all[t] || {};
    return { stars: p.stars || [0, 0, 0, 0, 0], best: p.best || [0, 0, 0, 0, 0], cleared: p.cleared || 0 };
  }
  function saveProgress(t, p) { const all = store.get('progress', {}); all[t] = p; store.set('progress', all); }

  // ---------- 音效（WebAudio 合成） ----------
  const SFX = {
    ac: null,
    init() {
      if (!this.ac) { try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ac = null; } }
      if (this.ac && this.ac.state === 'suspended') this.ac.resume();
    },
    ok() { return settings.sound && this.ac && !(G && G.demo); },
    tone(f, dur, type = 'square', vol = 0.05, slide = 0, delay = 0) {
      if (!this.ok()) return;
      const t = this.ac.currentTime + delay;
      const o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ac.destination); o.start(t); o.stop(t + dur + 0.02);
    },
    noise(dur, vol = 0.15, freq = 900, delay = 0, sweepTo = 0) {
      if (!this.ok()) return;
      const t = this.ac.currentTime + delay;
      const len = Math.floor(this.ac.sampleRate * dur);
      const buf = this.ac.createBuffer(1, len, this.ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ac.createBufferSource(); src.buffer = buf;
      const flt = this.ac.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.setValueAtTime(freq, t);
      if (sweepTo) flt.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
      const g = this.ac.createGain(); g.gain.value = vol;
      src.connect(flt).connect(g).connect(this.ac.destination); src.start(t);
    },
    key(combo) { this.tone(660 + Math.min(combo, 40) * 12 + rand(-20, 20), 0.045, 'square', 0.025); },
    hit() { this.noise(0.06, 0.08, 2400); },
    kill() { this.tone(523, 0.07, 'square', 0.04); this.tone(784, 0.12, 'square', 0.04, 0, 0.06); this.noise(0.15, 0.08, 1200); },
    perfect() { this.tone(1318, 0.1, 'triangle', 0.05); this.tone(1760, 0.18, 'triangle', 0.05, 0, 0.07); },
    miss() { this.tone(140, 0.14, 'sawtooth', 0.05, -60); },
    hurt() { this.noise(0.3, 0.25, 600); this.tone(180, 0.3, 'sawtooth', 0.06, -120); },
    power() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.06, 0, i * 0.06)); },
    clang() { this.tone(1400, 0.18, 'triangle', 0.06, -300); this.tone(2100, 0.12, 'square', 0.02); this.noise(0.12, 0.12, 5000); },
    ready() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.1, 'square', 0.035, 0, i * 0.05)); },
    ult() { this.noise(0.9, 0.3, 300, 0, 6000); this.tone(120, 0.9, 'sawtooth', 0.08, 400); this.noise(0.8, 0.35, 900, 0.55); this.tone(70, 0.8, 'sine', 0.25, -30, 0.55); },
    boom() { this.noise(0.6, 0.35, 500); this.tone(90, 0.5, 'sine', 0.2, -50); },
    boss() { this.tone(110, 0.9, 'sawtooth', 0.06, -40); this.tone(82, 1.2, 'sine', 0.12, 0, 0.2); this.noise(1.2, 0.1, 200, 0.1, 800); },
    phrase() { this.noise(0.25, 0.2, 900); this.tone(330, 0.2, 'square', 0.05, 200); },
    pop() { this.noise(0.25, 0.12, 3000, 0, 400); },
    clear() { [523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.07, 0, i * 0.11)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.07, 0, i * 0.18)); },
  };

  // ---------- 畫布 ----------
  const canvas = $('#game');
  let ctx = canvas.getContext('2d');
  let W = 0, H = 0, S = 1, DPR = 1, hudBottom = 0, vkTop = Infinity;
  let vignette = null;
  function resize() {
    const r = canvas.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    S = clamp(Math.min(W / 1000, H / 600), 0.62, 1.35);
    skyCache = null; vignette = null;
    measureLayout();
  }
  function measureLayout() {
    const top = canvas.getBoundingClientRect().top;
    const hudEl = $('#hud'), vkEl = $('#vkbd');
    hudBottom = hudEl && !hudEl.hidden ? hudEl.getBoundingClientRect().bottom - top : 0;
    vkTop = vkEl && !vkEl.hidden ? vkEl.getBoundingClientRect().top - top : Infinity;
  }
  const groundY = () => Math.min(H * 0.8, vkTop - 16);
  const heroX = () => Math.max(46 * S + 10, W * 0.1);
  const laneY = (lane) => groundY() - LANE_H[lane] * (groundY() * 0.88);
  const monFont = () => Math.round(clamp(19 * S, 14, 24) * track().font);

  // ---------- 場景 ----------
  let theme = THEMES[0];
  let skyCache = null;
  const starField = Array.from({ length: 90 }, () => [Math.random(), Math.random() * 0.6, Math.random() * 1.4 + 0.3, Math.random() * TAU]);
  let amb = [];
  let scroll = 0;
  const bolt = { t: 6, flash: 0, x: 0, seed: 0 };
  const hero = { attackT: 0, hurtT: 0, deadT: 0, dead: false, slash: 0, ultT: 0 };

  function setTheme(i) { const nt = THEMES[i % THEMES.length]; if (nt !== theme) { theme = nt; skyCache = null; amb = []; } }

  function ridge(x, seed) {
    return Math.sin(x * 0.0042 + seed) * 0.5 + Math.sin(x * 0.0113 + seed * 2.1) * 0.3 + Math.sin(x * 0.027 + seed * 3.7) * 0.2;
  }

  function drawBackground(dt, t) {
    if (!skyCache) {
      skyCache = ctx.createLinearGradient(0, 0, 0, groundY());
      skyCache.addColorStop(0, theme.sky[0]); skyCache.addColorStop(1, theme.sky[1]);
    }
    ctx.fillStyle = skyCache; ctx.fillRect(-50, -50, W + 100, H + 100);
    if (theme.stars) {
      for (const s of starField) {
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.5 + s[3]);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(s[0] * W, s[1] * H, s[2], s[2]);
      }
      ctx.globalAlpha = 1;
    }
    if (fxHigh() && theme.atmo === 'aurora') drawAurora(t);
    const sx = W * 0.74, sy = H * 0.24, sr = 34 * S;
    const glow = ctx.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 4);
    glow.addColorStop(0, rgba(theme.sun, 0.35)); glow.addColorStop(1, rgba(theme.sun, 0));
    ctx.fillStyle = glow; ctx.fillRect(sx - sr * 4, sy - sr * 4, sr * 8, sr * 8);
    ctx.fillStyle = theme.sun; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    if (theme.stars) { ctx.fillStyle = theme.sky[0]; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(sx + sr * 0.35, sy - sr * 0.2, sr * 0.85, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    if (theme.atmo === 'storm') drawStorm(dt);

    const gy = groundY();
    ctx.fillStyle = theme.far;
    ctx.beginPath(); ctx.moveTo(-50, gy);
    for (let x = -50; x <= W + 58; x += 8) ctx.lineTo(x, gy - H * 0.28 - ridge(x + scroll * 0.15, 1.3) * H * 0.1);
    ctx.lineTo(W + 50, gy); ctx.closePath(); ctx.fill();
    if (theme.deco === 'castle') drawCastleFar(gy);
    if (fxHigh() && theme.atmo === 'rays') drawRays(t, sx, sy);
    ctx.fillStyle = theme.mid;
    ctx.beginPath(); ctx.moveTo(-50, gy);
    for (let x = -50; x <= W + 58; x += 8) ctx.lineTo(x, gy - H * 0.12 - ridge(x + scroll * 0.4, 4.2) * H * 0.05);
    ctx.lineTo(W + 50, gy); ctx.closePath(); ctx.fill();
    drawDeco(gy, t);
    ctx.fillStyle = theme.ground; ctx.fillRect(-50, gy, W + 100, H - gy + 50);
    ctx.fillStyle = theme.top; ctx.fillRect(-50, gy, W + 100, Math.max(3, 5 * S));
    ctx.fillStyle = rgba(theme.top, 0.18);
    const step = 60 * S, off = scroll % step;
    for (let x = -off; x < W; x += step) ctx.fillRect(x, gy + 14 * S, step * 0.45, 3 * S);
    for (let x = -((scroll + step / 2) % step); x < W; x += step) ctx.fillRect(x, gy + 34 * S, step * 0.3, 3 * S);
    if (theme.deco === 'lava') {
      ctx.fillStyle = rgba('#ff7a3d', 0.25 + 0.1 * Math.sin(t * 3));
      for (let x = -(scroll % (step * 3)); x < W; x += step * 3) ctx.fillRect(x, gy + 52 * S, step * 1.2, 4 * S);
    }
    if (fxHigh() && theme.atmo === 'fog') drawFog(t, gy);
    if (fxHigh() && theme.atmo === 'heat') {
      const g = ctx.createLinearGradient(0, gy - H * 0.3, 0, H);
      g.addColorStop(0, 'rgba(255,90,40,0)'); g.addColorStop(1, `rgba(255,90,40,${0.18 + 0.05 * Math.sin(t * 2)})`);
      ctx.fillStyle = g; ctx.fillRect(0, gy - H * 0.3, W, H);
    }
    updateAmbient(dt, t);
  }

  function drawRays(t, sx, sy) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const a = 2.15 + i * 0.13 + Math.sin(t * 0.3 + i) * 0.03;
      const len = H * 1.1, w = 0.035 + (i % 2) * 0.02;
      const g = ctx.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
      g.addColorStop(0, 'rgba(255,220,160,0.10)'); g.addColorStop(1, 'rgba(255,220,160,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a - w) * len, sy + Math.sin(a - w) * len);
      ctx.lineTo(sx + Math.cos(a + w) * len, sy + Math.sin(a + w) * len);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function drawAurora(t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      ctx.strokeStyle = k ? 'rgba(120,255,200,0.07)' : 'rgba(120,200,255,0.07)';
      for (let j = 0; j < 4; j++) {
        ctx.lineWidth = (40 - j * 8) * S;
        ctx.beginPath();
        for (let x = -20; x <= W + 20; x += 20) {
          const y = H * (0.16 + k * 0.08) + Math.sin(x * 0.004 + t * 0.4 + k * 2) * H * 0.05 + Math.sin(x * 0.011 - t * 0.6) * H * 0.02;
          if (x < 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawFog(t, gy) {
    for (let i = 0; i < 4; i++) {
      const x = ((t * (12 + i * 6) * S + i * W * 0.37) % (W * 1.6)) - W * 0.3;
      const g = ctx.createRadialGradient(x, gy - 10 * S, 0, x, gy - 10 * S, W * 0.35);
      g.addColorStop(0, 'rgba(180,200,220,0.13)'); g.addColorStop(1, 'rgba(180,200,220,0)');
      ctx.fillStyle = g; ctx.fillRect(x - W * 0.35, gy - H * 0.25, W * 0.7, H * 0.35);
    }
  }
  function drawStorm(dt) {
    bolt.t -= dt; bolt.flash = Math.max(0, bolt.flash - dt * 3);
    if (bolt.t <= 0) { bolt.t = rand(5, 11); bolt.flash = 1; bolt.x = rand(0.3, 0.95) * W; bolt.seed = Math.random() * 1000; }
    if (bolt.flash > 0) {
      ctx.fillStyle = `rgba(200,180,255,${bolt.flash * (fxHigh() ? 0.25 : 0.08)})`; ctx.fillRect(-50, -50, W + 100, H + 100);
      if (fxHigh() && bolt.flash > 0.5) {
        ctx.strokeStyle = `rgba(240,230,255,${bolt.flash})`; ctx.lineWidth = 2.5 * S;
        ctx.beginPath(); let x = bolt.x; ctx.moveTo(x, 0);
        for (let i = 1; i < 9; i++) { x += Math.sin(bolt.seed + i * 7.3) * 26 * S; ctx.lineTo(x, i * H * 0.055); }
        ctx.stroke();
      }
    }
  }

  function drawCastleFar(gy) {
    ctx.fillStyle = '#120f26';
    const base = gy - H * 0.2, cx = W * 1.3 - ((scroll * 0.15 + W * 0.6) % (W * 1.6));
    for (const [dx, w, h] of [[-90, 40, 0.2], [-50, 60, 0.13], [0, 46, 0.27], [46, 60, 0.12], [90, 36, 0.19]]) {
      const x = cx + dx * S * 1.4, hh = H * h;
      ctx.fillRect(x - w * S / 2, base - hh, w * S, hh + H * 0.2);
      ctx.beginPath(); ctx.moveTo(x - w * S / 2 - 4, base - hh); ctx.lineTo(x, base - hh - 40 * S); ctx.lineTo(x + w * S / 2 + 4, base - hh); ctx.fill();
    }
    ctx.fillStyle = '#ffcf5a';
    for (const dx of [-90, 0, 90]) ctx.fillRect(cx + dx * S * 1.4 - 3 * S, base - H * 0.08, 6 * S, 9 * S);
  }

  function drawDeco(gy, t) {
    const sp = 150 * S, off = (scroll * 0.6) % sp;
    for (let i = -1, x = -off - sp; x < W + sp; x += sp, i++) {
      const idx = Math.floor((scroll * 0.6) / sp) + i;
      const k = Math.abs((Math.sin(idx * 12.9898) * 43758.5453) % 1), xx = x + k * 50 * S;
      switch (theme.deco) {
        case 'trees': {
          ctx.fillStyle = '#1d3a32';
          const th = (60 + k * 50) * S, sway = Math.sin(t * 1.2 + idx) * 2 * S;
          ctx.fillRect(xx - 3 * S, gy - th * 0.3, 6 * S, th * 0.3);
          for (let j = 0; j < 3; j++) {
            const w = (28 - j * 6) * S, y0 = gy - th * 0.25 - j * th * 0.22;
            ctx.beginPath(); ctx.moveTo(xx - w, y0); ctx.lineTo(xx + sway * (j + 1) * 0.5, y0 - th * 0.38); ctx.lineTo(xx + w, y0); ctx.fill();
          }
          break;
        }
        case 'swamp': {
          ctx.strokeStyle = '#162a2a'; ctx.lineWidth = 4 * S; ctx.lineCap = 'round';
          const th = (70 + k * 40) * S;
          ctx.beginPath(); ctx.moveTo(xx, gy); ctx.lineTo(xx + 4 * S, gy - th);
          ctx.moveTo(xx + 2 * S, gy - th * 0.6); ctx.lineTo(xx + 22 * S, gy - th * 0.85);
          ctx.moveTo(xx + 3 * S, gy - th * 0.75); ctx.lineTo(xx - 16 * S, gy - th * 0.95); ctx.stroke();
          ctx.lineWidth = 2 * S;
          for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(xx + 40 * S + j * 6 * S, gy); ctx.lineTo(xx + 38 * S + j * 7 * S + Math.sin(t + j) * 2 * S, gy - (18 + j * 5) * S); ctx.stroke(); }
          break;
        }
        case 'crystals': {
          for (let j = 0; j < 3; j++) {
            const ch = (30 + k * 40 - j * 10) * S, cw = (9 - j * 2) * S, cx = xx + j * 13 * S;
            ctx.fillStyle = j === 1 ? `rgba(160,230,255,${0.45 + 0.15 * Math.sin(t * 2 + idx)})` : 'rgba(110,190,235,0.45)';
            ctx.beginPath(); ctx.moveTo(cx - cw, gy); ctx.lineTo(cx - cw * 0.7, gy - ch); ctx.lineTo(cx, gy - ch - cw * 1.4); ctx.lineTo(cx + cw * 0.7, gy - ch); ctx.lineTo(cx + cw, gy); ctx.fill();
          }
          break;
        }
        case 'lava': {
          ctx.fillStyle = '#2e1214';
          const rh = (24 + k * 30) * S;
          ctx.beginPath(); ctx.moveTo(xx - 26 * S, gy); ctx.lineTo(xx - 12 * S, gy - rh); ctx.lineTo(xx + 6 * S, gy - rh * 0.8); ctx.lineTo(xx + 24 * S, gy); ctx.fill();
          ctx.strokeStyle = rgba('#ff7a3d', 0.5 + 0.3 * Math.sin(t * 3 + idx)); ctx.lineWidth = 2 * S;
          ctx.beginPath(); ctx.moveTo(xx - 10 * S, gy - rh * 0.9); ctx.lineTo(xx - 4 * S, gy - rh * 0.4); ctx.lineTo(xx - 8 * S, gy); ctx.stroke();
          break;
        }
        case 'castle': {
          ctx.fillStyle = '#100d22';
          ctx.fillRect(xx - 3 * S, gy - 46 * S, 6 * S, 46 * S);
          ctx.fillStyle = rgba('#ffcf5a', 0.5 + 0.3 * Math.sin(t * 5.5 + idx));
          ctx.beginPath(); ctx.arc(xx, gy - 50 * S, 5 * S, 0, TAU); ctx.fill();
          break;
        }
      }
    }
  }

  function updateAmbient(dt, t) {
    const want = Math.floor((theme.amb === 'snow' ? 70 : theme.amb === 'fireflies' ? 26 : 45) * (fxHigh() ? 1 : 0.4));
    while (amb.length < want) amb.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random(), p: Math.random() * TAU });
    if (amb.length > want) amb.length = want;
    ctx.save();
    if (theme.amb !== 'snow') ctx.globalCompositeOperation = 'lighter';
    for (const a of amb) {
      switch (theme.amb) {
        case 'snow': a.y += (20 + a.s * 40) * S * dt; a.x += Math.sin(t + a.p) * 12 * dt - 30 * S * dt; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(a.x, a.y, 1 + a.s * 2, 0, TAU); ctx.fill(); break;
        case 'fireflies': a.x += Math.sin(t * 0.7 + a.p) * 14 * dt - 8 * dt; a.y += Math.cos(t * 0.9 + a.p) * 10 * dt; ctx.fillStyle = rgba('#e8ff8a', 0.25 + 0.5 * Math.max(0, Math.sin(t * 2 + a.p))); ctx.beginPath(); ctx.arc(a.x, a.y, 1.5 + a.s * 1.5, 0, TAU); ctx.fill(); break;
        case 'embers': a.y -= (25 + a.s * 50) * S * dt; a.x += Math.sin(t * 2 + a.p) * 15 * dt - 20 * dt; ctx.fillStyle = rgba('#ff9a4a', 0.4 + 0.4 * a.s); ctx.fillRect(a.x, a.y, 2 + a.s * 2, 2 + a.s * 2); break;
        default: a.y += (8 + a.s * 12) * dt; a.x -= (15 + a.s * 20) * dt; ctx.fillStyle = rgba('#b48cff', 0.15 + 0.3 * a.s); ctx.fillRect(a.x, a.y, 2, 2);
      }
      if (a.y > H + 10) { a.y = -10; a.x = Math.random() * W; }
      if (a.y < -10) { a.y = H + 10; a.x = Math.random() * W; }
      if (a.x < -10) a.x = W + 10;
      if (a.x > W + 10) a.x = -10;
    }
    ctx.restore();
  }

  // ---------- 角色繪製 ----------
  function ellipse(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); }
  function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function eyes(x, y, r, pupil = '#1a1530', white = '#ffffff') {
    const er = r * 0.19;
    for (const dx of [-er * 1.3, er * 1.3]) {
      ctx.fillStyle = white; ctx.beginPath(); ctx.arc(x + dx, y, er, 0, TAU); ctx.fill();
      ctx.fillStyle = pupil; ctx.beginPath(); ctx.arc(x + dx - er * 0.35, y + er * 0.1, er * 0.55, 0, TAU); ctx.fill();
    }
  }

  function drawSlime(x, y, r, col, t, flash) {
    const sq = 1 + Math.sin(t * 7) * 0.08;
    const w = r * 1.15 * sq, h = r * 0.95 / sq;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(x, y + 2, w * 0.95, r * 0.18);
    const g = ctx.createLinearGradient(x, y - h * 1.5, x, y);
    g.addColorStop(0, flash ? '#ffffff' : col); g.addColorStop(1, flash ? '#ffffff' : rgba(col, 0.78));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - w, y);
    ctx.bezierCurveTo(x - w, y - h * 1.9, x + w, y - h * 1.9, x + w, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ellipse(x - w * 0.42, y - h * 1.0, w * 0.17, h * 0.13);
    eyes(x - w * 0.22, y - h * 0.68, r);
    return y - h * 0.75;
  }
  function drawGhost(x, y, r, col, t, flash) {
    const fy = y + Math.sin(t * 3) * r * 0.25 - r * 0.6;
    ctx.globalAlpha *= 0.92;
    ctx.fillStyle = flash ? '#ffffff' : col;
    ctx.beginPath(); ctx.arc(x, fy - r * 0.3, r, Math.PI, 0);
    ctx.lineTo(x + r, fy + r * 0.7);
    const n = 4;
    for (let i = 0; i < n; i++) {
      const x0 = x + r - (2 * r / n) * i, x1 = x0 - 2 * r / n;
      ctx.quadraticCurveTo((x0 + x1) / 2, fy + r * 0.7 + (i % 2 ? -1 : 1) * r * 0.25 + Math.sin(t * 6 + i) * r * 0.1, x1, fy + r * 0.7);
    }
    ctx.closePath(); ctx.fill(); ctx.globalAlpha /= 0.92;
    ctx.fillStyle = '#231a3d';
    ellipse(x - r * 0.42, fy - r * 0.35, r * 0.15, r * 0.22); ellipse(x + r * 0.05, fy - r * 0.35, r * 0.15, r * 0.22);
    ellipse(x - r * 0.18, fy + r * 0.05, r * 0.12, r * 0.14);
    return fy - r * 0.1;
  }
  function drawBat(x, y, r, col, t, flash) {
    const fy = y + Math.sin(t * 4) * r * 0.3 - r * 0.8;
    const flap = Math.sin(t * 18);
    ctx.fillStyle = flash ? '#ffffff' : col;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(x, fy);
      ctx.lineTo(x + s * r * 1.9, fy - r * 0.7 * flap - r * 0.2);
      ctx.lineTo(x + s * r * 1.5, fy + r * 0.35);
      ctx.lineTo(x + s * r * 1.0, fy + r * 0.1);
      ctx.lineTo(x + s * r * 0.6, fy + r * 0.5);
      ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(x, fy, r * 0.62, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, fy - r * 0.3); ctx.lineTo(x - r * 0.35, fy - r * 0.95); ctx.lineTo(x - r * 0.1, fy - r * 0.5);
    ctx.moveTo(x + r * 0.5, fy - r * 0.3); ctx.lineTo(x + r * 0.35, fy - r * 0.95); ctx.lineTo(x + r * 0.1, fy - r * 0.5); ctx.fill();
    eyes(x - r * 0.08, fy - r * 0.05, r * 0.9, '#c4223a', '#ffe6a8');
    return fy;
  }
  function drawWisp(x, y, r, col, t, flash) {
    const fy = y + Math.sin(t * 2.5) * r * 0.3 - r * 0.7;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, fy, 0, x, fy, r * 2.4);
    g.addColorStop(0, rgba(col, 0.45)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r * 2.4, fy - r * 2.4, r * 4.8, r * 4.8);
    for (let i = 5; i >= 1; i--) {
      ctx.fillStyle = rgba(col, 0.5 - i * 0.07);
      ctx.beginPath(); ctx.arc(x + i * r * 0.42, fy + Math.sin(t * 8 + i) * r * 0.15, r * (0.85 - i * 0.12), 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = flash ? '#ffffff' : col; ctx.beginPath(); ctx.arc(x, fy, r * 0.78, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(x - r * 0.2, fy - r * 0.2, r * 0.35, 0, TAU); ctx.fill();
    eyes(x - r * 0.15, fy, r * 0.85);
    return fy;
  }
  function drawCrown(x, y, w) {
    ctx.fillStyle = '#ffcf4a';
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w, y - w * 0.8); ctx.lineTo(x - w * 0.5, y - w * 0.35); ctx.lineTo(x, y - w * 1.0);
    ctx.lineTo(x + w * 0.5, y - w * 0.35); ctx.lineTo(x + w, y - w * 0.8); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff4a6b'; ctx.beginPath(); ctx.arc(x, y - w * 0.3, w * 0.16, 0, TAU); ctx.fill();
  }
  function drawShield(x, y, r, t) {
    const w = r * 0.85, h = r * 1.15, bx = x - r * 1.05, by = y + Math.sin(t * 3) * r * 0.05;
    ctx.fillStyle = '#9aa8d8';
    ctx.beginPath(); ctx.moveTo(bx - w / 2, by - h / 2); ctx.lineTo(bx + w / 2, by - h / 2); ctx.lineTo(bx + w / 2, by + h * 0.1);
    ctx.quadraticCurveTo(bx + w / 2, by + h / 2, bx, by + h * 0.62); ctx.quadraticCurveTo(bx - w / 2, by + h / 2, bx - w / 2, by + h * 0.1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.stroke();
    ctx.fillStyle = '#ffb547'; ctx.fillRect(bx - r * 0.06, by - h * 0.32, r * 0.12, h * 0.7); ctx.fillRect(bx - w * 0.3, by - h * 0.08, w * 0.6, r * 0.12);
  }
  function drawGolem(x, y, r, col, t, flash, accent) {
    const bob = Math.sin(t * 2) * r * 0.03, sw = Math.sin(t * 2) * r * 0.08;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(x, y + 3, r * 0.9, r * 0.12);
    ctx.fillStyle = flash ? '#ffffff' : col;
    rr(x - r * 0.55, y - r * 0.55, r * 0.4, r * 0.55, r * 0.06); ctx.fill();
    rr(x + r * 0.15, y - r * 0.55, r * 0.4, r * 0.55, r * 0.06); ctx.fill();
    rr(x - r * 0.75, y - r * 1.6 + bob, r * 1.5, r * 1.1, r * 0.15); ctx.fill();
    rr(x - r * 1.15, y - r * 1.45 + bob + sw, r * 0.38, r * 1.0, r * 0.1); ctx.fill();
    rr(x + r * 0.77, y - r * 1.45 + bob - sw, r * 0.38, r * 1.0, r * 0.1); ctx.fill();
    rr(x - r * 0.4, y - r * 2.15 + bob, r * 0.8, r * 0.6, r * 0.12); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; rr(x - r * 0.75, y - r * 1.0 + bob, r * 1.5, r * 0.5, r * 0.1); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = accent;
    rr(x - r * 0.3, y - r * 1.95 + bob, r * 0.18, r * 0.1, 2); ctx.fill();
    rr(x + r * 0.02, y - r * 1.95 + bob, r * 0.18, r * 0.1, 2); ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.6 + 0.3 * Math.sin(t * 4)); ctx.lineWidth = r * 0.05;
    ctx.beginPath(); ctx.moveTo(x - r * 0.3, y - r * 1.5 + bob); ctx.lineTo(x - r * 0.05, y - r * 1.25 + bob); ctx.lineTo(x - r * 0.2, y - r * 1.05 + bob);
    ctx.moveTo(x + r * 0.35, y - r * 1.45 + bob); ctx.lineTo(x + r * 0.2, y - r * 1.2 + bob); ctx.stroke();
    ctx.restore();
    return y - r * 1.2;
  }
  function drawLord(x, y, r, col, t, flash, accent) {
    const fy = y - r * 0.15 + Math.sin(t * 1.8) * r * 0.08;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, fy - r * 1.2, 0, x, fy - r * 1.2, r * 2.2);
    g.addColorStop(0, rgba(accent, 0.28)); g.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r * 2.2, fy - r * 3.4, r * 4.4, r * 4.4);
    ctx.restore();
    ctx.fillStyle = flash ? '#ffffff' : '#1c1435';
    ctx.beginPath(); ctx.moveTo(x - r * 0.35, fy - r * 1.8);
    ctx.quadraticCurveTo(x - r * 1.2, fy - r * 0.8, x - r * 1.1, fy);
    for (let i = 0; i < 5; i++) {
      const x0 = x - r * 1.1 + i * r * 0.44;
      ctx.quadraticCurveTo(x0 + r * 0.22, fy - r * 0.18 + Math.sin(t * 5 + i) * r * 0.08, x0 + r * 0.44, fy);
    }
    ctx.quadraticCurveTo(x + r * 1.2, fy - r * 0.8, x + r * 0.35, fy - r * 1.8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : col; rr(x - r * 0.12, fy - r * 1.55, r * 0.24, r * 1.2, r * 0.05); ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : '#2a1f4d'; ctx.beginPath(); ctx.arc(x, fy - r * 1.95, r * 0.46, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#d9cfff'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * r * 0.3, fy - r * 2.25); ctx.quadraticCurveTo(x + s * r * 0.75, fy - r * 2.5, x + s * r * 0.6, fy - r * 2.95); ctx.stroke(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = accent;
    ellipse(x - r * 0.2, fy - r * 1.95, r * 0.1, r * 0.06); ellipse(x + r * 0.12, fy - r * 1.95, r * 0.1, r * 0.06);
    ctx.restore();
    return fy - r * 1.3;
  }

  function drawHero(t) {
    const x = heroX(), y = groundY(), s = S;
    const combo = G && !G.demo ? G.combo : 0;
    ctx.save();
    if (fxHigh() && combo >= 25 && !hero.dead) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const blue = combo >= 50;
      const g = ctx.createRadialGradient(x, y - 36 * s, 6 * s, x, y - 36 * s, 60 * s);
      g.addColorStop(0, blue ? 'rgba(127,224,255,0.35)' : 'rgba(255,150,60,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 60 * s, y - 100 * s, 120 * s, 120 * s);
      ctx.restore();
    }
    if (hero.ultT > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const k = hero.ultT;
      const g = ctx.createRadialGradient(x, y - 40 * s, 0, x, y - 40 * s, 140 * s);
      g.addColorStop(0, `rgba(255,230,160,${0.6 * k})`); g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 140 * s, y - 180 * s, 280 * s, 280 * s);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(x, y + 2, 22 * s, 5 * s);
    if (hero.dead) {
      const k = clamp(hero.deadT / 0.5, 0, 1);
      ctx.translate(x, y); ctx.rotate(-k * Math.PI / 2 * 0.95); ctx.translate(-x, -y);
    }
    const walking = G && !hero.dead && (G.phase === 'play' || G.phase === 'boss' || G.demo);
    const bob = walking ? Math.sin(t * 10) * 1.5 * s : Math.sin(t * 2) * 1 * s;
    const step = walking ? Math.sin(t * 10) * 4 * s : 0;
    const flash = hero.hurtT > 0 && Math.floor(hero.hurtT * 20) % 2 === 0;
    const lift = hero.ultT > 0 ? Math.sin(hero.ultT * Math.PI) * 18 * s : 0;
    ctx.translate(0, -lift);
    ctx.fillStyle = '#c4423a';
    ctx.beginPath(); ctx.moveTo(x - 6 * s, y - 44 * s + bob);
    ctx.quadraticCurveTo(x - 24 * s, y - 34 * s + Math.sin(t * 6) * 3 * s, x - 28 * s + Math.sin(t * 8) * 3 * s, y - 12 * s);
    ctx.lineTo(x - 8 * s, y - 16 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a3f66';
    rr(x - 9 * s + step, y - 19 * s, 7 * s, 19 * s, 2 * s); ctx.fill();
    rr(x + 2 * s - step, y - 19 * s, 7 * s, 19 * s, 2 * s); ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : '#cfd6f2';
    rr(x - 12 * s, y - 46 * s + bob, 24 * s, 30 * s, 6 * s); ctx.fill();
    ctx.fillStyle = '#ffb547'; ctx.fillRect(x - 12 * s, y - 24 * s + bob, 24 * s, 4 * s);
    ctx.fillStyle = '#2f3a7a'; rr(x - 5 * s, y - 42 * s + bob, 10 * s, 17 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#8a95c8'; ctx.beginPath(); ctx.arc(x - 12 * s, y - 32 * s + bob, 9 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffb547'; ctx.beginPath(); ctx.arc(x - 12 * s, y - 32 * s + bob, 3.5 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : '#e8ecff'; ctx.beginPath(); ctx.arc(x, y - 56 * s + bob, 12 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1b2148'; rr(x + 1 * s, y - 59 * s + bob, 11 * s, 4 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#ff6b4a';
    ctx.beginPath(); ctx.moveTo(x - 2 * s, y - 67 * s + bob);
    ctx.quadraticCurveTo(x - 14 * s, y - 80 * s + bob, x - 22 * s + Math.sin(t * 7) * 2 * s, y - 66 * s + bob);
    ctx.quadraticCurveTo(x - 10 * s, y - 70 * s + bob, x - 4 * s, y - 63 * s + bob); ctx.fill();
    const ang = hero.ultT > 0 ? -1.6 + (1 - hero.ultT) * 2.4 : -1.15 + Math.sin(clamp(hero.attackT, 0, 1) * Math.PI) * 1.75;
    const px = x + 8 * s, py = y - 36 * s + bob;
    ctx.save();
    ctx.translate(px, py); ctx.rotate(ang);
    ctx.fillStyle = '#5a3a1e'; rr(-6 * s, -2 * s, 9 * s, 4 * s, 1 * s); ctx.fill();
    ctx.fillStyle = '#ffb547'; ctx.fillRect(2 * s, -6 * s, 3 * s, 12 * s);
    const glowA = 0.25 + Math.min(1, combo / 30) * 0.35;
    ctx.fillStyle = combo >= 50 ? `rgba(127,224,255,${glowA})` : `rgba(255,214,140,${glowA})`; rr(4 * s, -5 * s, 40 * s, 10 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#f2f5ff';
    ctx.beginPath(); ctx.moveTo(5 * s, -2.5 * s); ctx.lineTo(38 * s, -2.5 * s); ctx.lineTo(44 * s, 0); ctx.lineTo(38 * s, 2.5 * s); ctx.lineTo(5 * s, 2.5 * s); ctx.fill();
    ctx.restore();
    if (hero.slash > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = combo >= 50 ? `rgba(127,224,255,${hero.slash})` : `rgba(255,190,90,${hero.slash})`;
      ctx.lineWidth = 5 * s * hero.slash; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(px, py, 46 * s, -1.2, 0.7); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  const swordTip = () => {
    const s = S, x = heroX(), y = groundY();
    return { x: x + 8 * s + 40 * s * Math.cos(0.3), y: y - 36 * s + 40 * s * Math.sin(0.3) - 12 * s };
  };

  // ---------- 遊戲狀態 ----------
  let G = null;
  let lastWords = [];
  let monsterId = 0;

  // 清單模式：每日挑戰、老師的自訂單字、錯字複習，共用同一套關卡
  let curList = null;

  function stageCfg() {
    const tr = TRACKS[G.track];
    if (G.list) {
      const L = G.list, meta = STAGE_META[L.theme];
      return {
        theme: L.theme, name: L.title, en: L.en, count: L.words.length, pools: null, types: meta.types, si: -1,
        boss: Object.assign({}, meta.boss, { hp: L.boss.length }), pace: 1, label: L.label,
      };
    }
    if (G.demo) return { theme: G.demoTheme || 0, name: '', en: '', count: 9999, pools: [['kids.w3', 0.5], ['kids.w4', 0.5]], types: ['slime', 'bat', 'ghost', 'wisp'], boss: null, pace: 0.9, si: 0, label: '' };
    if (G.mode === 'adventure') {
      const st = tr.stages[G.stage], meta = STAGE_META[G.stage];
      return {
        theme: G.stage, name: meta.name, en: meta.en, count: st.count, pools: st.pools, types: meta.types, si: G.stage,
        boss: Object.assign({}, meta.boss, st.boss), pace: 1 + G.stage * 0.07, label: `第 ${G.stage + 1} 關`,
      };
    }
    const n = G.wave, si = Math.min(4, Math.floor((n - 1) / 3)), ti = Math.floor((n - 1) / 5) % 5, meta = STAGE_META[ti];
    const st = tr.stages[si];
    return {
      theme: ti, name: meta.name, en: meta.en, count: 7 + Math.min(n, 13), pools: st.pools, types: meta.types, si,
      boss: n % 5 === 0 ? Object.assign({}, meta.boss, { hp: st.boss.hp + Math.floor(n / 10), pool: st.boss.pool }) : null,
      pace: 1 + Math.min(1.2, (n - 1) * 0.05), label: `第 ${n} 波`,
    };
  }

  const shuffleUnless = (L) => (L.kind === 'daily' ? L.words.slice() : shuffle(L.words));
  function newGame(trackId, mode, stage = 0, demo = false) {
    const tr = TRACKS[trackId];
    G = {
      list: mode === 'list' && !demo ? curList : null, queue: mode === 'list' && !demo ? shuffleUnless(curList) : null,
      missedWords: new Map(), track: trackId, mode, demo, stage, wave: 1, demoTheme: 0,
      hp: tr.hp, maxHp: tr.hp, score: 0, combo: 0, maxCombo: 0,
      correct: 0, wrong: 0, words: 0, perfects: 0, activeTime: 0, miss: {}, hurt: 0,
      monsters: [], projectiles: [], particles: [], floaters: [], shards: [], waves: [],
      target: null, spawnT: 0.8, toSpawn: 0, phase: 'intro', phaseT: 0, boss: null,
      freezeT: 0, shake: 0, paused: false, cfg: null, demoT: 0,
      adapt: 1, keyTimes: [], ult: 0, ultT: 0, ultFired: false, hitStop: 0, flash: 0, zoom: 1, fireworkT: 0,
    };
    hero.dead = false; hero.deadT = 0; hero.hurtT = 0; hero.ultT = 0;
    beginSection();
  }

  function beginSection() {
    G.cfg = stageCfg();
    setTheme(G.cfg.theme);
    G.toSpawn = G.cfg.count;
    G.monsters = G.monsters.filter((m) => !m.dead && m.doomed);
    G.target = null; G.boss = null;
    if (G.demo) { G.phase = 'play'; return; }
    G.phase = 'intro'; G.phaseT = 0;
    showBanner(G.cfg.label, G.cfg.boss && G.mode === 'endless' ? '魔王來襲' : G.cfg.name, G.cfg.en);
    renderHud(true);
  }

  function chooseWord(pools) {
    const live = G.monsters.filter((m) => !m.dead && !m.doomed);
    const usedFirst = new Set(live.map((m) => m.word[m.typed] || m.word[0]));
    if (G.queue) {
      const k = G.queue.findIndex((e) => !usedFirst.has(e.w[0]));
      return G.queue.length ? G.queue.splice(Math.max(0, k), 1)[0] : pick(G.list.words);
    }
    const tot = pools.reduce((a, p) => a + p[1], 0);
    let best = null;
    for (let i = 0; i < 60; i++) {
      let r = Math.random() * tot, k = 0;
      while (k < pools.length - 1 && r > pools[k][1]) { r -= pools[k][1]; k++; }
      const e = pick(pool(pools[k][0]));
      if (!best) best = e;
      if (usedFirst.has(e.w[0]) || lastWords.includes(e.w)) continue;
      best = e; break;
    }
    lastWords.push(best.w); if (lastWords.length > 24) lastWords.shift();
    return best;
  }

  function makeMonster(o) {
    return Object.assign({
      id: ++monsterId, type: 'slime', lane: 0, word: '', meaning: '', typed: 0,
      p: 0, v: 0.1, t: rand(0, 10), flash: 0, shakeT: 0, doomed: false, doomT: 0, dead: false,
      special: null, r: 20, isBoss: false, cy: 0, missed: false, split: false, shieldOn: false, next: null, dash: false, dashed: false,
    }, o);
  }

  function travelTime(len) { const tr = TRACKS[G.track]; return (tr.base + len * tr.spc * 1.7) / G.cfg.pace; }

  function spawnMonster() {
    const cfg = G.cfg, tr = TRACKS[G.track];
    let type = null, lane = -1;
    for (const ty of shuffle(cfg.types)) {
      for (const l of shuffle(LANE_OF[ty])) {
        if (!G.monsters.some((m) => !m.dead && !m.isBoss && m.lane === l && m.p < 0.28)) { type = ty; lane = l; break; }
      }
      if (type) break;
    }
    if (!type) return false;
    const e = chooseWord(cfg.pools);
    const m = makeMonster({ type, lane, word: e.w, meaning: e.m, v: 1 / travelTime(e.w.length) });
    if (!G.demo) {
      const si = cfg.si, md = tr.mods;
      if (type === 'slime' && si >= md.split[0] && Math.random() < md.split[1]) { m.split = true; m.r = 25; }
      else if (si >= md.shield[0] && Math.random() < md.shield[1]) {
        const sw = pick(pool(tr.shieldPool));
        m.shieldOn = true; m.next = { w: e.w, m: e.m }; m.word = sw.w; m.meaning = '先打破盾牌';
        m.v = 1 / travelTime(e.w.length + sw.w.length);
      } else if (Math.random() < 0.085) {
        const opts = ['freeze', 'bomb']; if (G.hp < G.maxHp) opts.push('heal', 'heal');
        m.special = pick(opts);
      }
      if (type === 'bat' && si >= md.dash[0] && Math.random() < md.dash[1]) m.dash = true;
    }
    G.monsters.push(m);
    return true;
  }

  function spawnMinis(m) {
    const tr = TRACKS[G.track];
    for (let i = 0; i < 2; i++) {
      const used = new Set(G.monsters.filter((o) => !o.dead && !o.doomed).map((o) => o.word[0]));
      let e = pick(pool(tr.splitPool));
      for (let k = 0; k < 20 && used.has(e.w[0]); k++) e = pick(pool(tr.splitPool));
      G.monsters.push(makeMonster({ type: 'slime', lane: 0, word: e.w, meaning: e.m, r: 13, p: Math.max(0, m.p - 0.02 - i * 0.07), v: 1 / travelTime(e.w.length + 3) }));
    }
  }

  function spawnBoss() {
    const b = G.cfg.boss;
    const all = G.list ? G.list.boss : pool(b.pool);
    const phrases = G.list ? all.slice() : shuffle(all).slice(0, b.hp);
    while (phrases.length < b.hp) phrases.push(pick(all));
    const tr = TRACKS[G.track];
    const total = phrases.reduce((a, p) => a + p.w.length, 0);
    const T = (total * tr.spc * 1.25 + b.hp * 2.5 + 6) / Math.sqrt(G.cfg.pace);
    const boss = makeMonster({
      type: b.kind, word: phrases[0].w, meaning: phrases[0].m, phrases, pi: 0, hp: b.hp, maxHp: b.hp,
      p: -0.35, v: 1 / T, t: 0, r: 58, isBoss: true, name: b.name,
    });
    G.boss = boss; G.monsters.push(boss);
    showBossBar();
  }

  const monsterX = (m) => {
    const start = m.isBoss ? W - 130 * S : W + 34 * S, end = heroX() + (m.isBoss ? 80 : 42) * S;
    return lerp(start, end, m.p);
  };

  // ---------- 輸入 ----------
  function inPlay() { return G && !G.demo && !G.paused && (G.phase === 'play' || G.phase === 'boss' || G.phase === 'bossIntro'); }

  const sameKey = (a, b) => a === b || (!TRACKS[G.track].cs && a != null && a.toLowerCase() === b);
  function handleChar(chRaw) {
    if (!G) return;
    const tr = TRACKS[G.track];
    const ch = tr.cs ? chRaw : chRaw.toLowerCase();
    if (!/^[\x20-\x7e]$/.test(ch)) return;
    if (G.target && (G.target.dead || G.target.doomed)) G.target = null;
    let m = G.target;
    if (!m) {
      if (ch === ' ') return;
      let best = null;
      for (const o of G.monsters) {
        if (o.dead || o.doomed || o.p < -0.02) continue;
        if (sameKey(o.word[o.typed], ch) && (!best || o.p > best.p)) best = o;
      }
      if (!best) { miss(null, null, ch); return; }
      m = G.target = best;
    }
    if (sameKey(m.word[m.typed], ch)) {
      m.typed++;
      if (!G.demo) {
        G.correct++; G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo);
        G.keyTimes.push(G.activeTime);
        G.score += Math.round(10 * comboMult() * tr.mul);
        addUlt(tr.ult);
      }
      SFX.key(G.combo);
      vkPress(ch);
      spawnShard(m, m.typed - 1);
      const done = m.typed >= m.word.length;
      fire(m, done);
      if (done) completeWord(m);
      if (!G.demo && [10, 25, 50, 100, 150, 200, 300].includes(G.combo)) {
        floater(heroX() + 20 * S, groundY() - 110 * S, `${G.combo} COMBO!`, G.combo >= 50 ? '#7fe0ff' : '#ffb547', 26, true);
        SFX.power();
      }
      bumpCombo();
    } else {
      miss(m.word[m.typed], m, ch);
    }
  }

  function comboMult() { return 1 + Math.min(3, Math.floor(G.combo / 10) * 0.5); }

  function addUlt(n) {
    if (G.ult >= 100) return;
    G.ult = Math.min(100, G.ult + n);
    if (G.ult >= 100) {
      SFX.ready();
      floater(heroX() + 60 * S, groundY() - 140 * S, '必殺技就緒！按 Enter', '#ffe08a', 18, true);
    }
  }

  function miss(expected, m, typed) {
    if (G.demo) return;
    G.wrong++;
    if (expected) { const k = expected === ' ' ? '空白' : expected; G.miss[k] = (G.miss[k] || 0) + 1; }
    const hadCombo = G.combo >= 5;
    G.combo = 0;
    SFX.miss();
    if (m) { m.shakeT = 0.3; m.missed = true; floater(monsterX(m), m.cy - 50 * S, 'MISS', '#ff6b4a', 16); }
    else floater(heroX() + 30 * S, groundY() - 90 * S, 'MISS', '#ff6b4a', 15);
    if (hadCombo) floater(heroX() + 20 * S, groundY() - 120 * S, '連擊中斷', '#9aa3cc', 14);
    vkPress(typed, true);
    renderHud();
  }

  function releaseTarget() {
    if (G && G.target) { G.target.typed = 0; G.target = null; }
  }

  function fire(m, final) {
    hero.attackT = 1; hero.slash = 0.9;
    const tip = swordTip();
    G.projectiles.push({ m, sx: tip.x, sy: tip.y, x: tip.x, y: tip.y, t: 0, dur: m.isBoss ? 0.16 : 0.11, final, trail: [], blue: G.combo >= 50 });
  }

  function spawnShard(m, i) {
    if (!fxHigh() || m.lx == null) return;
    const ch = m.word[i];
    if (ch === ' ') return;
    G.shards.push({ ch, x: m.lx + i * m.cw + m.cw / 2, y: m.ly - m.fs * 0.35, m, t: 0, dur: 0.3, rot: rand(-1, 1), fs: m.fs });
  }

  function completeWord(m) {
    const tr = TRACKS[G.track];
    const mult = comboMult();
    if (m.isBoss) {
      G.target = null;
      m.hp--; m.pi++;
      if (!G.demo) G.score += Math.round(400 * mult * tr.mul);
      SFX.phrase();
      G.shake = 0.35; G.hitStop = 0.1; G.flash = 0.25;
      m.p = Math.max(0, m.p - 0.12);
      burst(monsterX(m), m.cy, '#ffb547', 30, 280);
      floater(monsterX(m), m.cy - 70 * S, `-1 ${m.name}`, '#ffb547', 22, true);
      if (m.hp <= 0) {
        m.doomed = true; G.words++; G.hitStop = 0.25;
        for (const o of G.monsters) if (o !== m && !o.dead && !o.doomed) { o.doomed = true; o.doomT = 0.2; }
      } else { m.word = m.phrases[m.pi].w; m.meaning = m.phrases[m.pi].m; m.typed = 0; m.missed = false; }
      showBossBar();
      return;
    }
    if (m.shieldOn) {
      // 盾牌破了，換成真正的單字，鎖定不放
      m.shieldOn = false; m.missed = false; m.word = m.next.w; m.meaning = m.next.m; m.typed = 0; m.p = Math.max(0, m.p - 0.03);
      SFX.clang(); G.hitStop = 0.04;
      for (let i = 0; i < 16; i++) G.particles.push({ x: monsterX(m) - m.r * S, y: m.cy, vx: rand(-260, 60) * S, vy: rand(-260, 40) * S, life: rand(0.3, 0.6), t: 0, color: pick(['#9aa8d8', '#e8ecff', '#ffb547']), size: rand(3, 6) * S });
      floater(monsterX(m), m.cy - 50 * S, '破盾！', '#e8ecff', 16);
      return;
    }
    G.target = null;
    m.doomed = true;
    if (!G.demo) {
      noteWord(m);
      G.words++;
      G.score += Math.round(m.word.length * 20 * mult * tr.mul);
      if (!m.missed && m.word.length >= 3) {
        G.perfects++;
        G.score += Math.round(m.word.length * 10 * tr.mul);
        addUlt(4);
        floater(monsterX(m), m.cy - 58 * S, 'PERFECT', '#7fe0ff', 15, true);
        SFX.perfect();
      }
    }
    if (m.special) triggerSpecial(m);
  }

  // 錯字本：打錯的單字記下來，之後完整打對一次就扣一次
  function noteWord(m) {
    if (m.word.length < 2) return;
    if (m.missed) G.missedWords.set(m.word, { w: m.word, m: m.meaning });
    const book = store.get('wrong', []);
    const i = book.findIndex((e) => e.w === m.word);
    if (m.missed) {
      if (i >= 0) book[i].n = Math.min(3, book[i].n + 1);
      else { book.push({ w: m.word, m: m.meaning, n: 1 }); if (book.length > 60) book.shift(); }
    } else if (i < 0) return;
    else if (--book[i].n <= 0) book.splice(i, 1);
    store.set('wrong', book);
  }

  function triggerSpecial(m) {
    const sp = SPECIALS[m.special];
    floater(monsterX(m), m.cy - 76 * S, sp.label, sp.color, 22, true);
    SFX.power();
    if (m.special === 'heal') {
      G.hp = Math.min(G.maxHp, G.hp + 1);
      burst(heroX(), groundY() - 40 * S, sp.color, 24, 160);
    } else if (m.special === 'freeze') {
      G.freezeT = 4;
    } else if (m.special === 'bomb') {
      SFX.boom(); G.shake = 0.6; G.flash = 0.35;
      for (const o of G.monsters) {
        if (o === m || o.dead || o.doomed || o.isBoss) continue;
        o.doomed = true; o.doomT = 0.25;
        G.words++; G.score += Math.round(o.word.length * 15 * TRACKS[G.track].mul);
        burst(monsterX(o), o.cy, '#ff6b4a', 30, 320);
      }
      if (G.boss && !G.boss.doomed) G.boss.p = Math.max(0, G.boss.p - 0.1);
    }
    renderHud();
  }

  function castUltimate() {
    if (!G || G.ult < 100 || G.ultT > 0 || !(G.phase === 'play' || G.phase === 'boss')) return;
    G.ult = 0; G.ultT = 1.2; G.ultFired = false; hero.ultT = 1;
    if (G.target) { G.target.typed = 0; G.target = null; }
    SFX.ult();
    showBanner('ULTIMATE', '字刃風暴', 'WORD STORM', 'ult');
    renderHud();
  }
  function ultStrike() {
    G.ultFired = true;
    G.waves.push({ t: 0 });
    G.shake = 0.9; G.flash = 0.6; G.hitStop = 0.08;
    const tr = TRACKS[G.track];
    let n = 0;
    for (const o of G.monsters) {
      if (o.dead || o.doomed || o.isBoss) continue;
      o.doomed = true; o.doomT = 0.1 + n * 0.04; n++;
      G.words++; G.score += Math.round(o.word.length * 20 * tr.mul);
    }
    if (G.boss && !G.boss.doomed && !G.boss.dead && G.phase === 'boss') {
      G.boss.typed = G.boss.word.length;
      completeWord(G.boss);
    }
    if (n) floater(W * 0.5, H * 0.45, `${n} HIT!`, '#ffe08a', 34, true);
  }

  function killMonster(m) {
    m.dead = true;
    const col = theme.mon[m.type] || '#ffffff';
    if (m.isBoss) {
      for (let i = 0; i < 6; i++) setTimeout(() => { if (G && !G.demo) { burst(monsterX(m) + rand(-60, 60) * S, m.cy + rand(-70, 50) * S, pick(['#ffb547', '#ff6b4a', col, '#ffffff']), 40, 400); SFX.boom(); G.flash = 0.3; } }, i * 150);
      G.shake = 0.9;
      dissolve(m, col, 120);
    } else {
      dissolve(m, col, fxHigh() ? 28 : 12);
      burst(monsterX(m), m.cy, '#ffe0a0', 8, 140);
      SFX.kill();
      if (!G.demo) G.hitStop = Math.max(G.hitStop, 0.035);
      if (!G.demo) floater(monsterX(m), m.cy - 30 * S, '+' + Math.round(m.word.length * 20 * comboMult() * TRACKS[G.track].mul), '#ffe0a0', 16);
      if (m.split && !G.demo) { spawnMinis(m); floater(monsterX(m), m.cy - 52 * S, '分裂！', '#8be36b', 15); }
    }
  }

  function reachHero(m) {
    if (G.demo) { m.dead = true; burst(monsterX(m), m.cy, theme.mon[m.type], 14, 150); return; }
    if (G.target === m) G.target = null;
    const dmg = m.isBoss ? 2 : 1;
    G.hp -= dmg; G.combo = 0; G.hurt += dmg;
    G.adapt = Math.max(0.65, G.adapt * 0.88);
    hero.hurtT = 0.6; G.shake = 0.5;
    SFX.hurt();
    burst(heroX() + 10 * S, groundY() - 40 * S, '#ff4a5a', 26, 260);
    floater(heroX(), groundY() - 100 * S, `-${dmg} ♥`, '#ff4a5a', 22, true);
    const h = $('#hp'); h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit');
    if (m.isBoss) { m.p = 0.4; m.typed = 0; }
    else { m.dead = true; burst(monsterX(m), m.cy, theme.mon[m.type], 18, 200); }
    if (G.hp <= 0) { G.hp = 0; gameOver(); }
    renderHud();
  }

  // ---------- 特效 ----------
  function burst(x, y, color, n, speed) {
    if (!fxHigh()) n = Math.ceil(n * 0.45);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = rand(0.3, 1) * speed * S;
      G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * S, life: rand(0.4, 0.9), t: 0, color, size: rand(2, 5) * S });
    }
  }
  function dissolve(m, col, n) {
    const x = monsterX(m), r = m.r * S;
    for (let i = 0; i < n; i++) {
      const px = x + rand(-r, r), py = m.cy + rand(-r, r) * 0.9;
      G.particles.push({ x: px, y: py, vx: (px - x) * rand(3, 7) + rand(40, 120) * S, vy: rand(-220, -40) * S, life: rand(0.5, 1.0), t: 0, color: Math.random() < 0.8 ? col : '#ffffff', size: rand(3, 6) * S, grav: 0.6 });
    }
  }
  function floater(x, y, text, color, size, big = false) {
    G.floaters.push({ x, y, text, color, size, t: 0, life: big ? 1.3 : 1.0, big });
  }
  function firework() {
    const x = rand(0.2, 0.9) * W, y = rand(0.12, 0.45) * H, c = pick(['#ffb547', '#7fe0ff', '#ff7aa8', '#8be36b', '#b59bff']);
    const n = fxHigh() ? 46 : 18;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, v = rand(140, 220) * S;
      G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.9, 1.4), t: 0, color: c, size: rand(2, 4) * S, grav: 0.25 });
    }
    SFX.pop();
  }

  // ---------- 主迴圈 ----------
  let last = performance.now();
  function frame(now) {
    let dt = (now - last) / 1000; last = now;
    if (dt > 0.05) dt = 0.05;
    if (G && G.paused) dt = 0;
    update(dt);
    render(dt);
    requestAnimationFrame(frame);
  }

  function update(dt) {
    if (!G) return;
    hero.attackT = Math.max(0, hero.attackT - dt / 0.14);
    hero.slash = Math.max(0, hero.slash - dt * 5);
    hero.hurtT = Math.max(0, hero.hurtT - dt);
    if (hero.dead) hero.deadT += dt;
    G.shake = Math.max(0, G.shake - dt * 1.6);
    G.flash = Math.max(0, G.flash - dt * 2.5);
    for (const f of G.floaters) { f.t += dt; f.y -= 40 * S * dt; }
    G.floaters = G.floaters.filter((f) => f.t < f.life);
    if (!G.demo) { renderHud(); updateVk(); }

    // 打擊停頓：世界凍結一瞬間
    if (G.hitStop > 0) { G.hitStop -= dt; return; }

    // 必殺技：慢動作 → 斬擊
    let ts = 1;
    if (G.ultT > 0) {
      G.ultT = Math.max(0, G.ultT - dt);
      hero.ultT = G.ultT / 1.2;
      ts = 0.12;
      if (!G.ultFired && G.ultT < 0.6) ultStrike();
    }
    const dtW = dt * ts;

    G.freezeT = Math.max(0, G.freezeT - dt);
    const moving = G.phase === 'play' || G.phase === 'boss' || G.demo;
    if (moving && !hero.dead) scroll += 60 * S * dtW;
    G.phaseT += dt;
    if (G.phase === 'play' || G.phase === 'boss') G.activeTime += dt;

    // 依玩家速度調整節奏
    if (!G.demo && (G.phase === 'play' || G.phase === 'boss') && G.activeTime > 8) {
      while (G.keyTimes.length && G.keyTimes[0] < G.activeTime - 12) G.keyTimes.shift();
      const cps = G.keyTimes.length / Math.min(12, G.activeTime);
      const ratio = cps / (TRACKS[G.track].target * 5 / 60);
      const desired = clamp(Math.pow(Math.max(ratio, 0.01), 0.6), 0.7, 1.55);
      G.adapt += (desired - G.adapt) * Math.min(1, dt * 0.15);
    }

    const zoomTarget = G.phase === 'bossIntro' && fxHigh() ? 1.06 : G.ultT > 0 && fxHigh() ? 1.04 : 1;
    G.zoom += (zoomTarget - G.zoom) * Math.min(1, dt * 4);

    switch (G.phase) {
      case 'intro':
        if (G.phaseT > 2.0) {
          if (G.cfg.boss && G.mode === 'endless') startBossIntro();
          else { G.phase = 'play'; G.phaseT = 0; }
        }
        break;
      case 'play': {
        G.spawnT -= dtW * G.adapt;
        const live = G.monsters.filter((m) => !m.dead && !m.doomed).length;
        const cap = TRACKS[G.track].cap + (G.adapt > 1.25 ? 1 : 0);
        if (G.toSpawn > 0 && G.spawnT <= 0 && live < cap) {
          if (spawnMonster()) { G.toSpawn--; G.spawnT = TRACKS[G.track].gap * rand(0.75, 1.25) / G.cfg.pace; }
          else G.spawnT = 0.3;
        }
        if (G.demo && G.toSpawn < 100) G.toSpawn = 9999;
        if (G.toSpawn === 0 && G.monsters.every((m) => m.dead)) {
          if (G.cfg.boss) startBossIntro(); else nextSection();
        }
        break;
      }
      case 'bossIntro':
        if (G.boss && G.boss.p < 0) G.boss.p = Math.min(0, G.boss.p + dt * 0.16);
        if (G.phaseT > 2.6) { G.phase = 'boss'; G.phaseT = 0; G.spawnT = 3; $('#cine').classList.remove('on'); }
        break;
      case 'boss': {
        G.spawnT -= dtW * G.adapt;
        const live = G.monsters.filter((m) => !m.dead && !m.doomed && !m.isBoss).length;
        if (G.boss && !G.boss.doomed && G.spawnT <= 0 && live < Math.max(1, TRACKS[G.track].cap - 2)) {
          if (spawnMonster()) G.spawnT = TRACKS[G.track].gap * 2.4 * rand(0.8, 1.2) / G.cfg.pace; else G.spawnT = 0.5;
        }
        if (G.boss && G.boss.dead && G.monsters.every((m) => m.dead || m.doomed)) {
          for (const m of G.monsters) if (!m.dead) m.doomed = true;
          G.phase = 'cleared'; G.phaseT = 0; G.fireworkT = 0.3; hideBossBar(); SFX.clear();
        }
        break;
      }
      case 'cleared':
        G.fireworkT -= dt;
        if (G.fireworkT <= 0 && G.phaseT < 2.2) { firework(); G.fireworkT = rand(0.18, 0.35); }
        if (G.phaseT > 2.4) stageCleared();
        break;
      default: break;
    }

    for (const m of G.monsters) {
      if (m.dead) continue;
      m.t += dtW;
      m.flash = Math.max(0, m.flash - dt);
      m.shakeT = Math.max(0, m.shakeT - dt);
      if (m.doomed) {
        m.doomT += dt;
        if (m.doomT > (m.isBoss ? 0.6 : 0.45)) killMonster(m);
        continue;
      }
      const canMove = G.freezeT <= 0 && G.phase !== 'over' && G.phase !== 'cleared' && G.phase !== 'done' && !(m.isBoss && G.phase === 'bossIntro');
      const dashMul = m.dash && m.p > 0.45 ? 2.3 : 1;
      if (canMove) m.p += m.v * G.adapt * dashMul * dtW;
      if (m.dash && m.p > 0.45 && !m.dashed) { m.dashed = true; if (!G.demo) floater(monsterX(m), m.cy - 40 * S, '衝刺！', '#ff6b4a', 14); }
      if (m.p >= 1) reachHero(m);
    }
    G.monsters = G.monsters.filter((m) => !m.dead || m === G.boss);

    for (const pr of G.projectiles) {
      pr.t += dt;
      const k = Math.min(1, pr.t / pr.dur), e = k * k;
      const tx = monsterX(pr.m), ty = pr.m.cy || groundY() - 30 * S;
      pr.trail.push([pr.x, pr.y]); if (pr.trail.length > 6) pr.trail.shift();
      pr.x = lerp(pr.sx, tx, e); pr.y = lerp(pr.sy, ty, e) - Math.sin(k * Math.PI) * 30 * S;
      if (k >= 1) {
        pr.done = true;
        pr.m.flash = 0.08;
        if (!pr.m.isBoss && !pr.m.doomed) pr.m.p = Math.max(0, pr.m.p - 0.006);
        for (let i = 0; i < 6; i++) G.particles.push({ x: tx, y: ty, vx: rand(40, 220) * S, vy: rand(-160, 160) * S, life: rand(0.15, 0.35), t: 0, color: pr.blue ? '#bff0ff' : '#ffd28a', size: rand(1.5, 3) * S });
        SFX.hit();
        if (pr.final && pr.m.doomed && !pr.m.dead) killMonster(pr.m);
      }
    }
    G.projectiles = G.projectiles.filter((p) => !p.done);

    for (const s of G.shards) s.t += dt;
    G.shards = G.shards.filter((s) => s.t < s.dur);
    for (const w of G.waves) w.t += dt;
    G.waves = G.waves.filter((w) => w.t < 0.7);

    if (fxHigh() && !G.demo && G.combo >= 25 && !hero.dead && Math.random() < 0.6) {
      G.particles.push({ x: heroX() + rand(-14, 14) * S, y: groundY() - rand(10, 60) * S, vx: rand(-20, 20) * S, vy: rand(-90, -40) * S, life: rand(0.3, 0.6), t: 0, color: G.combo >= 50 ? '#7fe0ff' : '#ff9a4a', size: rand(2, 4) * S, grav: -0.1 });
    }
    for (const p of G.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * S * dt * (p.grav == null ? 1 : p.grav); p.vx *= 0.98; }
    G.particles = G.particles.filter((p) => p.t < p.life);
    if (G.particles.length > 900) G.particles.splice(0, G.particles.length - 900);

    if (G.demo) demoAI(dt);
  }

  function demoAI(dt) {
    G.demoT -= dt;
    if (G.demoT > 0) return;
    G.demoT = rand(0.09, 0.2);
    let m = G.target;
    if (!m || m.dead || m.doomed) {
      m = null;
      for (const o of G.monsters) if (!o.dead && !o.doomed && o.p > 0.3 && (!m || o.p > m.p)) m = o;
      if (!m) return;
    }
    handleChar(m.word[m.typed]);
  }

  function startBossIntro() {
    G.phase = 'bossIntro'; G.phaseT = 0;
    spawnBoss();
    showBanner('WARNING', G.cfg.boss.name, G.cfg.boss.en, 'boss');
    if (fxHigh()) $('#cine').classList.add('on');
    SFX.boss();
  }

  function nextSection() {
    if (G.mode === 'endless') { G.wave++; beginSection(); }
  }

  // ---------- 繪製 ----------
  const LABEL_FONT = (fs) => `800 ${fs}px "JetBrains Mono", ui-monospace, monospace`;
  const UI_FONT = '"Noto Sans TC", "JetBrains Mono", system-ui, sans-serif';

  function render(dt) {
    const t = performance.now() / 1000;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.save();
    if (G && G.shake > 0 && fxHigh()) {
      const a = G.shake * 10 * S;
      ctx.translate(rand(-a, a), rand(-a, a));
    }
    if (G && G.zoom > 1.001) {
      const fx = G.boss && G.phase === 'bossIntro' ? monsterX(G.boss) : heroX();
      const fy = groundY() - 60 * S;
      ctx.translate(fx, fy); ctx.scale(G.zoom, G.zoom); ctx.translate(-fx, -fy);
    }
    const pdt = G && (G.hitStop > 0 || G.paused) ? 0 : dt;
    drawBackground(pdt, t);
    if (G) {
      if (G.phase === 'bossIntro' || G.ultT > 0) {
        ctx.fillStyle = `rgba(5,6,20,${G.ultT > 0 ? 0.45 * hero.ultT : 0.35})`; ctx.fillRect(-50, -50, W + 100, H + 100);
      }
      const list = G.monsters.filter((m) => !m.dead).sort((a, b) => b.lane - a.lane);
      for (const m of list) drawMonster(m);
      drawHero(t);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const pr of G.projectiles) {
        ctx.strokeStyle = pr.blue ? 'rgba(127,224,255,0.55)' : 'rgba(255,181,71,0.5)'; ctx.lineWidth = 4 * S; ctx.lineCap = 'round';
        ctx.beginPath();
        pr.trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.lineTo(pr.x, pr.y); ctx.stroke();
        ctx.strokeStyle = '#fff2d0'; ctx.lineWidth = 3 * S;
        ctx.beginPath(); ctx.arc(pr.x - 6 * S, pr.y, 10 * S, -1.1, 1.1); ctx.stroke();
      }
      for (const w of G.waves) {
        const k = w.t / 0.7, x = lerp(heroX(), W + 200 * S, k);
        ctx.strokeStyle = `rgba(255,230,160,${1 - k})`; ctx.lineWidth = 26 * S * (1 - k * 0.5);
        ctx.beginPath(); ctx.arc(x - 120 * S, groundY() - 120 * S, 200 * S, -0.9, 0.9); ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 8 * S;
        ctx.beginPath(); ctx.arc(x - 120 * S, groundY() - 120 * S, 200 * S, -0.8, 0.8); ctx.stroke();
      }
      for (const p of G.particles) {
        ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
        ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      for (const s of G.shards) {
        const k = s.t / s.dur, e = k * k;
        const tx = monsterX(s.m), ty = s.m.cy;
        const x = lerp(s.x, tx, e), y = lerp(s.y, ty, e) - Math.sin(k * Math.PI) * 26 * S;
        ctx.save(); ctx.translate(x, y); ctx.rotate(s.rot * k * 6);
        ctx.globalAlpha = 1 - k * 0.6;
        ctx.font = LABEL_FONT(Math.max(8, Math.round(s.fs * (1 - k * 0.4))));
        ctx.textAlign = 'center'; ctx.fillStyle = '#ffd28a'; ctx.fillText(s.ch, 0, 0);
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      const labeled = list.filter((m) => !m.doomed && m !== G.target);
      for (const m of labeled) drawLabel(m, false);
      if (G.target && !G.target.dead && !G.target.doomed) drawLabel(G.target, true);
      for (const f of G.floaters) {
        const k = f.t / f.life;
        const sc = f.big ? (k < 0.12 ? lerp(1.6, 1, k / 0.12) : 1) : 1;
        ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        ctx.font = `900 ${Math.round(f.size * S * sc)}px ${UI_FONT}`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,12,30,0.85)'; ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1; ctx.textAlign = 'left';
      if (G.freezeT > 0) { ctx.fillStyle = `rgba(127,224,255,${0.12 * Math.min(1, G.freezeT)})`; ctx.fillRect(-50, -50, W + 100, H + 100); }
    }
    ctx.restore();
    if (fxHigh()) {
      if (!vignette) {
        vignette = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.75);
        vignette.addColorStop(0, 'rgba(5,6,20,0)'); vignette.addColorStop(1, 'rgba(5,6,20,0.45)');
      }
      ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H);
    }
    if (G && G.flash > 0) { ctx.fillStyle = `rgba(255,248,230,${G.flash * (fxHigh() ? 0.5 : 0.2)})`; ctx.fillRect(0, 0, W, H); }
    if (G && hero.hurtT > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
      g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(1, `rgba(255,40,60,${hero.hurtT * 0.5})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  }

  function drawMonster(m) {
    const x = monsterX(m) + (m.shakeT > 0 ? Math.sin(m.shakeT * 80) * 3 * S : 0);
    const y = m.isBoss ? groundY() : laneY(m.lane);
    const r = m.r * S;
    const col = theme.mon[m.type] || '#ffffff';
    const flash = m.flash > 0;
    ctx.save();
    if (m.doomed) {
      const k = Math.min(1, m.doomT / 0.45);
      ctx.globalAlpha = Math.max(0, 1 - k);
      ctx.translate(x, y); ctx.scale(1 + k * 0.4, 1 - k * 0.3); ctx.translate(-x, -y);
    }
    if (m.special) {
      const sp = SPECIALS[m.special];
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const cy0 = y - r * 0.8 - (m.type === 'slime' ? 0 : r * 0.4);
      const g = ctx.createRadialGradient(x, cy0, r * 0.4, x, cy0, r * 2.4);
      g.addColorStop(0, rgba(sp.color, 0.4 + 0.15 * Math.sin(m.t * 6))); g.addColorStop(1, rgba(sp.color, 0));
      ctx.fillStyle = g; ctx.fillRect(x - r * 2.4, cy0 - r * 2.4, r * 4.8, r * 4.8);
      ctx.restore();
    }
    if (m.dash && m.p > 0.45 && !m.doomed) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,90,70,0.5)'; ctx.lineWidth = 2 * S;
      for (let i = 0; i < 4; i++) { const yy = y - r * (0.4 + i * 0.3) - r * 0.5; ctx.beginPath(); ctx.moveTo(x + r * 1.4, yy); ctx.lineTo(x + r * (2.6 + i * 0.4), yy); ctx.stroke(); }
      ctx.restore();
    }
    let cy;
    if (m.isBoss) {
      const ti = G.cfg ? G.cfg.theme : 0;
      const accent = ti === 3 ? '#ffb070' : ti === 2 ? '#a8f0ff' : '#ff4a6b';
      if (m.type === 'slime') { cy = drawSlime(x, y, r, col, m.t * 0.6, flash); drawCrown(x + r * 0.1, y - r * 1.25, r * 0.42); }
      else if (m.type === 'ghost') { cy = drawGhost(x, y - r * 0.4, r, col, m.t, flash); drawCrown(x - r * 0.1, y - r * 2.1 + Math.sin(m.t * 3) * r * 0.25, r * 0.32); }
      else if (m.type === 'golem') cy = drawGolem(x, y, r, ti === 2 ? '#7fa8c8' : '#5a3a34', m.t, flash, accent);
      else cy = drawLord(x, y, r, '#8a6bd8', m.t, flash, '#ff4a6b');
    } else if (m.type === 'slime') {
      cy = drawSlime(x, y, r, col, m.t, flash);
      if (m.split) { ctx.strokeStyle = 'rgba(20,30,20,0.45)'; ctx.lineWidth = 2 * S; ctx.setLineDash([4 * S, 3 * S]); ctx.beginPath(); ctx.moveTo(x + r * 0.15, y - r * 1.35); ctx.lineTo(x + r * 0.15, y); ctx.stroke(); ctx.setLineDash([]); }
    } else if (m.type === 'ghost') cy = drawGhost(x, y, r, col, m.t, flash);
    else if (m.type === 'bat') cy = drawBat(x, y, r, col, m.t, flash);
    else cy = drawWisp(x, y, r, col, m.t, flash);
    if (m.shieldOn) drawShield(x, cy, r, m.t);
    ctx.restore();
    m.cy = cy;
    const k = m.isBoss ? { slime: 1.9, ghost: 2.9, golem: 2.4, lord: 3.1 }[m.type] : LABEL_K[m.type] * (m.r / 20) + (m.r < 20 ? 0.4 : 0);
    m.labelY = y - r * k - (m.type === 'ghost' || m.type === 'bat' ? Math.sin(m.t * 3) * r * 0.2 : 0) - 8 * S;
    if (G.freezeT > 0 && !m.doomed) {
      ctx.fillStyle = 'rgba(180,240,255,0.35)';
      ctx.beginPath(); ctx.arc(x, cy, r * 1.2, 0, TAU); ctx.fill();
    }
  }

  function drawLabel(m, isTarget) {
    const word = m.word;
    let fs = m.isBoss ? Math.round(monFont() * 1.08) : monFont();
    ctx.font = LABEL_FONT(fs);
    let cw = ctx.measureText('M').width;
    const maxW = W - 40 * S - 20;
    if (cw * (word.length + 1.6) > maxW) {
      fs = Math.max(10, Math.floor(fs * maxW / (cw * (word.length + 1.6))));
      ctx.font = LABEL_FONT(fs);
      cw = ctx.measureText('M').width;
    }
    const sp = m.special ? SPECIALS[m.special] : m.shieldOn ? { icon: '⛨', color: '#c9d3f0' } : null;
    const iconW = sp ? cw * 1.6 : 0;
    const w = cw * word.length + iconW;
    const padX = 9 * S, h = fs * 1.5;
    let lx = monsterX(m) - w / 2;
    const z = G.zoom > 1.001 ? G.zoom : 1, zx = G.boss && G.phase === 'bossIntro' ? monsterX(G.boss) : heroX();
    lx = Math.max(zx - zx / z + padX + 4, Math.min(lx, zx + (W - zx) / z - w - padX - 4));
    const ly = Math.max(m.labelY, hudBottom + fs * (settings.meaning ? 2.2 : 1.3) + (m.isBoss ? 34 : 0));
    const boxX = lx - padX, boxY = ly - fs * 1.08, boxW = w + padX * 2;
    if (isTarget && fxHigh()) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,181,71,0.12)'; rr(boxX - 5, boxY - 5, boxW + 10, h + 10, 10 * S); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = isTarget ? 'rgba(34,22,4,0.94)' : 'rgba(10,14,34,0.82)';
    rr(boxX, boxY, boxW, h, 7 * S); ctx.fill();
    if (isTarget) { ctx.strokeStyle = '#ffb547'; ctx.lineWidth = 2; ctx.stroke(); }
    else if (m.isBoss) { ctx.strokeStyle = 'rgba(255,107,74,0.7)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    else if (m.dash) { ctx.strokeStyle = 'rgba(255,107,74,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (sp) { ctx.fillStyle = sp.color; ctx.fillText(sp.icon, lx, ly); }
    const tx = lx + iconW;
    m.lx = tx; m.ly = ly; m.cw = cw; m.fs = fs;
    for (let i = 0; i < word.length; i++) {
      const c = word[i], x = tx + i * cw;
      if (i < m.typed) ctx.fillStyle = '#ffb547';
      else if (i === m.typed && isTarget) ctx.fillStyle = '#ffffff';
      else ctx.fillStyle = isTarget ? 'rgba(255,255,255,0.75)' : '#e8ecff';
      if (c === ' ') {
        if (i === m.typed && isTarget) { ctx.fillStyle = 'rgba(255,181,71,0.8)'; ctx.fillRect(x + cw * 0.15, ly + 3, cw * 0.7, 2.5); }
        else if (i >= m.typed) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + cw * 0.3, ly - 1, cw * 0.4, 2); }
        continue;
      }
      ctx.fillText(c, x, ly);
      if (i === m.typed && isTarget) { ctx.fillStyle = '#ffb547'; ctx.fillRect(x, ly + 4, cw * 0.9, 2.5); }
    }
    if (settings.meaning && m.meaning) {
      const mfs = Math.max(11, Math.round(fs * 0.62));
      ctx.font = `500 ${mfs}px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = isTarget ? 'rgba(255,214,150,0.95)' : 'rgba(220,226,255,0.78)';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,14,34,0.75)';
      const mw = ctx.measureText(m.meaning).width;
      const mx = clamp(boxX + boxW / 2, mw / 2 + 6, W - mw / 2 - 6);
      ctx.strokeText(m.meaning, mx, boxY - mfs * 0.35);
      ctx.fillText(m.meaning, mx, boxY - mfs * 0.35);
      ctx.textAlign = 'left';
    }
  }

  // ---------- 螢幕鍵盤 ----------
  const VK_ROWS = ['1234567890-=', 'qwertyuiop', "asdfghjkl;'", 'zxcvbnm,./'];
  const FINGER = {};
  ['1qaz', '2wsx', '3edc', '45rtfgvb', '67yuhjnm', '8ik,', '9ol.', "0-=p;'/"].forEach((s, i) => { for (const c of s) FINGER[c] = i; });
  FINGER[' '] = 8;
  const FINGER_NAMES = ['左手小指', '左手無名指', '左手中指', '左手食指', '右手食指', '右手中指', '右手無名指', '右手小指', '大拇指'];
  const FINGER_COLORS = ['#ff8fa3', '#ffb86b', '#ffe06b', '#8be38b', '#6bd6ff', '#9d8bff', '#d98bff', '#ff8bd0', '#c9cff0'];
  const SHIFTED = { '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', '_': '-', '+': '=', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/' };
  const vkEl = $('#vkbd'), vkHint = $('#vkHint');
  const vkKeys = {};
  (function buildVk() {
    const rows = $('#vkRows');
    const mk = (label, cls, color) => { const k = document.createElement('div'); k.className = 'vk-key' + (cls ? ' ' + cls : ''); k.textContent = label; k.style.setProperty('--fc', color); return k; };
    VK_ROWS.forEach((row, ri) => {
      const r = document.createElement('div'); r.className = 'vk-row';
      if (ri === 3) { vkKeys.shiftL = mk('Shift', 'wide', FINGER_COLORS[0]); r.appendChild(vkKeys.shiftL); }
      for (const c of row) { const k = mk(c, c === 'f' || c === 'j' ? 'home' : '', FINGER_COLORS[FINGER[c]]); r.appendChild(k); vkKeys[c] = k; }
      if (ri === 3) { vkKeys.shiftR = mk('Shift', 'wide', FINGER_COLORS[7]); r.appendChild(vkKeys.shiftR); }
      rows.appendChild(r);
    });
    const r = document.createElement('div'); r.className = 'vk-row';
    vkKeys[' '] = mk('space', 'space', FINGER_COLORS[8]); r.appendChild(vkKeys[' ']); rows.appendChild(r);
  })();
  const baseKey = (c) => (SHIFTED[c] || c.toLowerCase());
  const needsShift = (c) => !!SHIFTED[c] || (TRACKS[G.track].cs && c >= 'A' && c <= 'Z');
  let vkState = '';
  function vkWanted() {
    if (!G || G.demo || window.matchMedia('(pointer: coarse)').matches || W < 560) return false;
    return settings.vk === 'on' || (settings.vk === 'auto' && TRACKS[G.track].vk);
  }
  function updateVk() {
    if (vkEl.hidden) return;
    let next = null;
    const cands = new Set();
    if (G.target && !G.target.dead && !G.target.doomed) next = G.target.word[G.target.typed];
    else for (const o of G.monsters) if (!o.dead && !o.doomed && o.p >= 0) cands.add(o.word[o.typed]);
    const key = (next || '') + '|' + [...cands].join('');
    if (key === vkState) return;
    vkState = key;
    for (const k of Object.values(vkKeys)) k.classList.remove('next', 'cand', 'shift-on');
    for (const c of cands) { const b = vkKeys[baseKey(c)]; if (b) b.classList.add('cand'); }
    if (next != null) {
      const b = vkKeys[baseKey(next)], f = FINGER[baseKey(next)];
      if (b) b.classList.add('next');
      let shiftTxt = '';
      if (needsShift(next)) { const left = f != null && f < 4; (left ? vkKeys.shiftR : vkKeys.shiftL).classList.add('shift-on'); shiftTxt = `＋ ${left ? '右' : '左'}手小指按 Shift`; }
      const label = next === ' ' ? '空白鍵' : `<b>${esc(next)}</b>`;
      vkHint.innerHTML = f != null
        ? `下一個：${label}<span class="finger" style="background:${FINGER_COLORS[f]}">${FINGER_NAMES[f]}</span> ${shiftTxt}`
        : `下一個：${label}`;
    } else {
      vkHint.textContent = cands.size ? '打出亮起來的字母，鎖定那隻怪物' : '手指放在基本列：a s d f ・ j k l ;';
    }
  }
  function vkPress(ch, bad) {
    if (vkEl.hidden || !ch) return;
    const k = vkKeys[baseKey(ch)];
    if (!k) return;
    k.classList.add('press'); setTimeout(() => k.classList.remove('press'), 90);
    if (bad && k.animate) k.animate([{ background: 'rgba(255,80,80,0.6)' }, { background: 'transparent' }], { duration: 300 });
  }
  function syncVk() {
    const want = vkWanted();
    if (vkEl.hidden === !want) return;
    vkEl.hidden = !want; vkState = '';
    measureLayout(); skyCache = null;
  }

  // ---------- HUD ----------
  const hud = {
    el: $('#hud'), hp: $('#hp'), stage: $('#stageName'), prog: $('#progFill'), ult: $('#ult'), ultFill: $('#ultFill'), ultLabel: $('#ultLabel'),
    score: $('#score'), combo: $('#combo'), wpm: $('#wpm'), acc: $('#acc'), cache: {},
  };
  function wpm() { return G.activeTime > 2 ? Math.round((G.correct / 5) / (G.activeTime / 60)) : 0; }
  function acc() { const tot = G.correct + G.wrong; return tot ? Math.round((G.correct / tot) * 1000) / 10 : 100; }
  function setText(el, key, v) { if (hud.cache[key] !== v) { hud.cache[key] = v; el.textContent = v; } }
  function renderHud(force) {
    if (!G || G.demo) return;
    if (force) hud.cache = {};
    const hearts = G.hp + '/' + G.maxHp;
    if (hud.cache.hp !== hearts) {
      hud.cache.hp = hearts;
      hud.hp.innerHTML = `<span class="on">${'♥'.repeat(Math.max(0, G.hp))}</span><span class="off">${'♥'.repeat(Math.max(0, G.maxHp - G.hp))}</span>`;
    }
    setText(hud.stage, 'stage', G.cfg ? `${TRACKS[G.track].badge}・${G.cfg.label}・${G.cfg.name}` : '');
    const total = G.cfg ? G.cfg.count : 1;
    const remaining = G.toSpawn + G.monsters.filter((m) => !m.dead && !m.isBoss && !m.doomed).length;
    const prog = G.phase === 'bossIntro' || G.phase === 'boss' || G.phase === 'cleared' ? 100 : clamp(((total - remaining) / total) * 100, 0, 100);
    const pv = prog.toFixed(1) + '%';
    if (hud.cache.prog !== pv) { hud.cache.prog = pv; hud.prog.style.width = pv; }
    const uv = String(Math.floor(G.ult));
    if (hud.cache.ult !== uv) {
      hud.cache.ult = uv; hud.ultFill.style.width = uv + '%';
      const full = G.ult >= 100;
      hud.ult.classList.toggle('full', full);
      hud.ultLabel.textContent = full ? '必殺技就緒・按 Enter' : `必殺技 ${uv}%`;
    }
    setText(hud.score, 'score', G.score.toLocaleString());
    setText(hud.combo, 'combo', String(G.combo));
    hud.combo.classList.toggle('hot', G.combo >= 10 && G.combo < 50);
    hud.combo.classList.toggle('blaze', G.combo >= 50);
    setText(hud.wpm, 'wpm', String(wpm()));
    setText(hud.acc, 'acc', acc() + '%');
  }
  function bumpCombo() {
    if (G.demo) return;
    hud.combo.classList.remove('bump'); void hud.combo.offsetWidth; hud.combo.classList.add('bump');
  }

  const bannerEl = $('#banner');
  let bannerTimer = 0;
  function showBanner(eyebrow, title, sub, kind = '') {
    $('#bEyebrow').textContent = eyebrow; $('#bTitle').textContent = title; $('#bSub').textContent = sub || '';
    bannerEl.className = kind;
    bannerEl.hidden = true; void bannerEl.offsetWidth; bannerEl.hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => { bannerEl.hidden = true; }, 2300);
  }
  function showBossBar() {
    if (!G.boss) return;
    $('#bossbar').hidden = false;
    $('#bossName').textContent = G.boss.name;
    $('#bossPips').innerHTML = Array.from({ length: G.boss.maxHp }, (_, i) => `<i class="${i < G.boss.hp ? '' : 'gone'}"></i>`).join('');
  }
  function hideBossBar() { $('#bossbar').hidden = true; }

  const toastEl = $('#toast');
  let toastTimer = 0;
  function toast(msg, ms = 2600) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (toastEl.hidden = true), ms);
  }

  // ---------- 畫面流程 ----------
  const homeEl = $('#home'), mapEl = $('#map'), settingsEl = $('#settings'), pauseEl = $('#pause'), resultEl = $('#result'), introEl = $('#intro'), shareEl = $('#share');
  const kb = $('#kb');
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  let screen = 'home';
  let mapSel = 0;

  function focusKb() { try { kb.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  function hideAll() { for (const el of [homeEl, mapEl, pauseEl, resultEl, introEl, shareEl]) el.hidden = true; }

  function startDemo(themeIdx = 0) {
    newGame('kids', 'endless', 0, true);
    G.demoTheme = themeIdx; G.cfg = stageCfg(); setTheme(themeIdx);
    hud.el.hidden = true; hideBossBar(); $('#cine').classList.remove('on');
    $('#tapHint').hidden = true; bannerEl.hidden = true;
    syncVk(); measureLayout();
  }

  function startGame(trackId, mode, stage) {
    SFX.init();
    if (mode !== 'list') { settings.track = trackId; saveSettings(); }
    const firstTime = !store.get('played', false);
    store.set('played', true);
    newGame(trackId, mode, stage);
    hideAll(); screen = 'game';
    hud.el.hidden = false; hideBossBar();
    syncVk(); measureLayout(); renderHud(true);
    $('#tapHint').hidden = !isTouch;
    if (firstTime) toast(isTouch ? '打出怪物頭上的英文，勇者就會攻擊' : '直接用鍵盤打出怪物頭上的英文，勇者就會攻擊', 6000);
    focusKb();
  }

  function showHome() {
    screen = 'home'; hideAll(); homeEl.hidden = false;
    if (!G || !G.demo) startDemo(0);
    for (const id of TRACK_IDS) {
      const p = progress(id);
      document.querySelector(`[data-stars="${id}"]`).textContent = `★ ${p.stars.reduce((a, b) => a + b, 0)} / 15`;
    }
    document.querySelectorAll('.track-card').forEach((c) => c.classList.toggle('sel', c.dataset.track === settings.track));
    renderTiles();
    const sel = document.querySelector(`.track-card[data-track="${settings.track}"]`);
    if (sel) sel.focus({ preventScroll: true });
  }

  // 每日挑戰的連續天數：昨天或今天有完成才算延續
  function streak() {
    const d = store.get('daily', {});
    return d.last === WBLists.today() || d.last === WBLists.today(-1) ? d.streak || 0 : 0;
  }
  const dailyBest = (level) => { const d = store.get('daily', {}); return d.last === WBLists.today() && d.best ? d.best[level] || 0 : 0; };
  const niceDate = (d) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

  function renderTiles() {
    const n = streak(), done = store.get('daily', {}).last === WBLists.today();
    $('#dailySub').textContent = done ? `今天完成了，連續 ${n} 天` : n ? `連續 ${n} 天，今天還沒打` : '每天一組新題目，大家都一樣';
    const w = store.get('wrong', []).length;
    $('#btnReviewHome').hidden = !w;
    $('#reviewSub').textContent = `${w} 個打錯過的單字`;
  }

  function makeDaily(level) {
    const d = WBLists.daily(level);
    return { kind: 'daily', level, date: d.date, title: '每日挑戰', en: 'DAILY CHALLENGE', label: niceDate(d.date), words: d.words, boss: d.boss, theme: d.theme };
  }
  function makeCustom(c) {
    const boss = c.words.slice().sort((a, b) => b.w.length - a.w.length).slice(0, 3);
    return { kind: 'custom', level: c.level, title: c.title, en: 'CUSTOM WORDS', label: '自訂單字', words: c.words, boss, theme: c.words.length % 5 };
  }
  function makeReview(entries) {
    const words = entries.slice(-20).map((e) => ({ w: e.w, m: e.m }));
    // 錯字本裡有大小寫或標點的字，就用高手規則來判定
    const level = words.some((e) => /[^a-z ]/.test(e.w)) ? 'pro' : settings.track === 'pro' ? 'teen' : settings.track;
    return { kind: 'review', level, title: '錯字複習', en: 'WORD REVIEW', label: '複習', words, boss: words.slice().sort((a, b) => b.w.length - a.w.length).slice(0, 2), theme: 1 };
  }

  function showIntro(list) {
    curList = list;
    if (!G || !G.demo) startDemo(list.theme); else { G.demoTheme = list.theme; setTheme(list.theme); }
    screen = 'intro'; hideAll(); introEl.hidden = false;
    const daily = list.kind === 'daily';
    $('#inEyebrow').textContent = list.en;
    $('#inTitle').textContent = daily ? `${list.label} 每日挑戰` : list.title;
    const n = streak(), best = daily ? dailyBest(list.level) : 0;
    $('#inSub').textContent = daily
      ? `今天所有人都是同一組題目，${list.words.length} 個單字加一隻魔王。${best ? `你今天的最高分是 ${best.toLocaleString()}。` : ''}${n ? `已經連續 ${n} 天。` : ''}`
      : `${list.words.length} 個單字，先看過一遍再開始。`;
    $('#inLevels').hidden = !daily;
    document.querySelectorAll('#inLevels button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.level === list.level)));
    const ul = $('#inWords');
    ul.hidden = daily; ul.textContent = '';
    if (!daily) for (const e of list.words) {
      const li = document.createElement('li'), b = document.createElement('b'), m = document.createElement('span');
      b.textContent = e.w; m.textContent = e.m; li.append(b, m); ul.appendChild(li);
    }
    $('#btnIntroGo').focus({ preventScroll: true });
  }
  const startList = () => startGame(curList.level, 'list', 0);

  function showMap(trackId, sel) {
    if (trackId) { settings.track = trackId; saveSettings(); }
    if (!G || !G.demo) startDemo(0);
    const tr = TRACKS[settings.track];
    const p = progress(tr.id);
    screen = 'map'; hideAll(); mapEl.hidden = false;
    mapEl.style.setProperty('--tc', tr.color);
    $('#mapBadge').textContent = tr.badge; $('#mapTitle').textContent = tr.name;
    const lock = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    $('#stagePath').innerHTML = STAGE_META.map((m, i) => {
      const th = THEMES[i], unlocked = i <= p.cleared, st = p.stars[i];
      const stars = [0, 1, 2].map((k) => `<span class="${k < st ? 'on' : 'off'}">★</span>`).join('');
      return `<li><button type="button" class="stage-node${unlocked ? '' : ' locked'}" data-stage="${i}" aria-label="第 ${i + 1} 關 ${m.name}${unlocked ? '' : '（未解鎖）'}">
        <span class="stage-orb" style="--c1:${th.top};--c2:${th.sky[0]}">${unlocked ? i + 1 : lock}</span>
        <span class="sn-text"><span class="sn-name">${m.name}</span><span class="sn-stars">${stars}</span><span class="sn-boss">BOSS・${m.boss.name}</span></span>
      </button></li>`;
    }).join('');
    const eb = store.get(`endless:${tr.id}`, null);
    $('#endlessBest').textContent = eb && eb.score ? `最高分 ${eb.score.toLocaleString()}・第 ${eb.wave} 波` : '一波接一波，拼最高分';
    selectStage(sel != null ? sel : Math.min(p.cleared, 4), true);
  }

  function selectStage(i, focus) {
    const tr = TRACKS[settings.track], p = progress(tr.id);
    mapSel = clamp(i, 0, 4);
    document.querySelectorAll('.stage-node').forEach((n) => n.classList.toggle('sel', Number(n.dataset.stage) === mapSel));
    const meta = STAGE_META[mapSel], st = tr.stages[mapSel], unlocked = mapSel <= p.cleared;
    $('#mdEyebrow').textContent = `STAGE ${mapSel + 1} ・ ${meta.en}`;
    $('#mdName').textContent = meta.name;
    $('#mdSub').textContent = `${st.sub}。魔王：${meta.boss.name}（${st.boss.hp} 句）`;
    const samples = [];
    for (const [ref] of st.pools) samples.push(...shuffle(pool(ref)).slice(0, 3));
    $('#mdWords').innerHTML = shuffle(samples).slice(0, 5).map((e) => `<kbd>${esc(e.w)}</kbd>`).join('');
    $('#mdBest').innerHTML = p.best[mapSel] ? `最高分 <b>${p.best[mapSel].toLocaleString()}</b>　${'★'.repeat(p.stars[mapSel])}${'☆'.repeat(3 - p.stars[mapSel])}` : unlocked ? '還沒挑戰過' : '通過前一關就能解鎖';
    const btn = $('#btnPlay');
    btn.disabled = !unlocked;
    btn.innerHTML = unlocked ? `開始第 ${mapSel + 1} 關 <kbd>Enter</kbd>` : '尚未解鎖';
    btn.style.opacity = unlocked ? '' : '0.5';
    if (G && G.demo) { G.demoTheme = mapSel; setTheme(mapSel); }
    if (focus) { const n = document.querySelector(`.stage-node[data-stage="${mapSel}"]`); if (n) n.focus({ preventScroll: true }); }
  }

  function togglePause(force) {
    if (!G || G.demo || G.phase === 'over' || G.phase === 'done') return;
    G.paused = force != null ? force : !G.paused;
    pauseEl.hidden = !G.paused;
    if (G.paused) $('#btnResume').focus(); else focusKb();
  }

  function stageCleared() {
    G.phase = 'done';
    if (G.mode === 'endless') {
      G.hp = Math.min(G.maxHp, G.hp + 1);
      floater(heroX(), groundY() - 100 * S, '+1 ♥', '#ff7aa8', 22, true);
      G.wave++; beginSection();
      return;
    }
    const tr = TRACKS[G.track];
    if (G.list) { listCleared(); return; }
    G.score += Math.round((G.hp * 150 + (G.hurt ? 0 : 500)) * tr.mul);
    const a = acc();
    const stars = 1 + (a >= tr.starAcc[0] ? 1 : 0) + (a >= tr.starAcc[1] && G.hurt <= 1 ? 1 : 0);
    const p = progress(G.track);
    const prevBest = p.best[G.stage];
    G.isNewBest = G.score > prevBest && prevBest > 0;
    p.stars[G.stage] = Math.max(p.stars[G.stage], stars);
    p.best[G.stage] = Math.max(prevBest, G.score);
    p.cleared = Math.max(p.cleared, G.stage + 1);
    saveProgress(G.track, p);
    G.best = p.best[G.stage];
    const final = G.stage >= 4;
    const badges = [];
    if (!G.hurt) badges.push('無傷通關 +500');
    if (G.perfects >= 5) badges.push(`PERFECT × ${G.perfects}`);
    if (G.maxCombo >= 50) badges.push(`${G.maxCombo} 連擊大師`);
    if (wpm() >= tr.target * 1.2) badges.push('疾風之指');
    if (final) badges.push(`${tr.badge}路線全破！`);
    showResult({
      eyebrow: final ? 'VICTORY' : `STAGE ${G.stage + 1} CLEAR`,
      title: final ? `你擊敗了${STAGE_META[4].boss.name}！` : `${STAGE_META[G.stage].name} 已解放`,
      stars, badges, next: !final,
    });
  }

  function listCleared() {
    const tr = TRACKS[G.track], L = G.list;
    G.score += Math.round((G.hp * 150 + (G.hurt ? 0 : 500)) * tr.mul);
    const a = acc(), badges = [];
    const stars = 1 + (a >= tr.starAcc[0] ? 1 : 0) + (a >= tr.starAcc[1] && G.hurt <= 1 ? 1 : 0);
    if (!G.hurt) badges.push('無傷通關 +500');
    if (L.kind === 'daily') {
      // 跨過午夜才打完，仍算在開始的那一天
      const d = store.get('daily', {}), prevDay = new Date(Date.parse(L.date) - 864e5).toISOString().slice(0, 10);
      const same = d.last === L.date;
      const best = same && d.best ? d.best : {};
      const prev = best[G.track] || 0;
      G.isNewBest = prev > 0 && G.score > prev;
      best[G.track] = Math.max(prev, G.score);
      const n = same ? d.streak : d.last === prevDay ? (d.streak || 0) + 1 : 1;
      store.set('daily', { last: L.date, streak: n, best });
      G.best = best[G.track]; G.streak = n;
      badges.push(`連續 ${n} 天`);
    }
    showResult({ eyebrow: 'CLEAR', title: L.kind === 'daily' ? '今天的挑戰完成了' : `「${L.title}」全部打完`, stars, badges, next: false });
  }

  function gameOver() {
    G.phase = 'over'; hero.dead = true; hero.deadT = 0;
    G.target = null;
    hideBossBar(); $('#cine').classList.remove('on');
    SFX.lose();
    setTimeout(() => {
      if (!G || G.phase !== 'over') return;
      G.phase = 'done';
      if (G.mode === 'endless') {
        const key = `endless:${G.track}`, b = store.get(key, { score: 0, wave: 0 });
        G.isNewBest = G.score > b.score;
        if (G.isNewBest) store.set(key, { score: G.score, wave: G.wave, wpm: wpm() });
        G.best = Math.max(b.score, G.score);
      } else {
        G.best = G.list ? (G.list.kind === 'daily' ? dailyBest(G.track) : 0) : progress(G.track).best[G.stage];
        G.isNewBest = false;
      }
      showResult({
        eyebrow: 'GAME OVER',
        title: G.list ? '差一點，再試一次' : G.mode === 'endless' ? `撐到第 ${G.wave} 波` : `倒在${STAGE_META[G.stage].name}`,
        stars: 0, badges: [], next: false,
      });
    }, 1400);
  }

  function countUp(el, to, suffix = '', dur = 900) {
    const t0 = performance.now(), isFloat = !Number.isInteger(to);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      const v = to * e;
      el.textContent = (isFloat ? v.toFixed(1) : Math.round(v).toLocaleString()) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function showResult({ eyebrow, title, stars, badges, next }) {
    $('#resEyebrow').textContent = eyebrow;
    $('#resTitle').textContent = title;
    $('#resStars').innerHTML = stars ? [0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : 'off'}">★</span>`).join('') : '';
    if (G.isNewBest) badges.push('新紀錄！');
    $('#resBadges').innerHTML = badges.map((b) => `<span>${esc(b)}</span>`).join('');
    countUp($('#rScore'), G.score);
    countUp($('#rWpm'), wpm());
    countUp($('#rAcc'), acc(), '%');
    countUp($('#rCombo'), G.maxCombo);
    countUp($('#rWords'), G.words);
    $('#rBest').textContent = Math.max(G.best || 0, G.score).toLocaleString();
    G.result = { title, stars };
    $('#btnMenu').textContent = G.list ? '回首頁' : '回地圖';
    const mw = [...G.missedWords.values()];
    $('#btnReview').hidden = mw.length < 2;
    $('#btnReview').textContent = `複習打錯的 ${mw.length} 個單字`;
    const weak = Object.entries(G.miss).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const vkTip = settings.vk === 'off' || (settings.vk === 'auto' && !TRACKS[G.track].vk) ? '<br>可以在設定打開螢幕鍵盤，跟著顏色用對手指。' : '';
    $('#resWeak').innerHTML = weak.length
      ? `最常打錯：${weak.map(([k, n]) => `<kbd>${esc(k)}</kbd>×${n}`).join(' ')}${vkTip}`
      : (G.correct > 20 ? '零失誤，完美的手指！' : '');
    const btnNext = $('#btnNext');
    btnNext.hidden = !next;
    $('#btnAgain').classList.toggle('btn-primary', !next);
    $('#btnAgain').classList.toggle('btn-ghost', !!next);
    $('#btnAgain').innerHTML = next ? '重玩本關' : '再玩一次 <kbd>Enter</kbd>';
    resultEl.hidden = false; hud.el.hidden = false;
    vkEl.hidden = true;
    (next ? btnNext : $('#btnAgain')).focus();
  }

  // ---------- 分享成績 ----------
  function shareInfo() {
    const L = G.list, tr = TRACKS[G.track];
    const what = L ? (L.kind === 'daily' ? `每日挑戰 ${L.label}（${tr.badge}）` : L.title) : G.mode === 'endless' ? `無盡模式第 ${G.wave} 波（${tr.badge}）` : `${STAGE_META[G.stage].name}（${tr.badge}）`;
    const url = L && L.kind === 'daily' ? `${WBLists.SITE}?daily=${G.track}` : L && L.kind === 'custom' ? WBLists.link(L) : `${WBLists.SITE}?track=${G.track}`;
    const stars = G.result.stars ? '★'.repeat(G.result.stars) + '☆'.repeat(3 - G.result.stars) + ' ' : '';
    const text = `字刃勇者 ${what}\n${stars}${G.score.toLocaleString()} 分，${wpm()} WPM，正確率 ${acc()}%${G.streak > 1 ? `，連續 ${G.streak} 天` : ''}\n${L && L.kind === 'daily' ? '同一組題目，換你打打看：' : '換你打打看：'}`;
    return { what, url, text };
  }
  let shareBlob = null;
  async function openShare() {
    const info = shareInfo(), c = $('#shareCard'), prev = ctx;
    const x = c.getContext('2d'), cw = c.width, ch = c.height;
    // 用目前的戰場畫面當背景
    const k = Math.max(cw / canvas.width, ch / canvas.height), sw = cw / k, sh = ch / k;
    x.drawImage(canvas, 0, Math.max(0, (canvas.height - sh) * 0.8), sw, sh, 0, 0, cw, ch);
    ctx = prev;
    const g = x.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, 'rgba(13,19,48,0.92)'); g.addColorStop(0.62, 'rgba(13,19,48,0.78)'); g.addColorStop(1, 'rgba(13,19,48,0.45)');
    x.fillStyle = g; x.fillRect(0, 0, cw, ch);
    const put = (t, px, py, font, color, max) => { x.font = font; x.fillStyle = color; x.fillText(t, px, py, max); };
    x.textAlign = 'left';
    put('WORD', 64, 104, '700 52px Silkscreen, monospace', '#eef1ff'); const ww = x.measureText('WORD ').width;
    put('BLADE', 64 + ww, 104, '700 52px Silkscreen, monospace', '#ffb547');
    put(info.what, 64, 186, `900 44px ${UI_FONT}`, '#eef1ff', cw - 128);
    if (G.result.stars) put('★'.repeat(G.result.stars), 64, 256, `900 52px ${UI_FONT}`, '#ffb547');
    [[G.score.toLocaleString(), '分數'], [String(wpm()), 'WPM'], [acc() + '%', '正確率'], [String(G.maxCombo), '最大連擊']].forEach(([v, l], i) => {
      const px = 64 + [0, 370, 600, 890][i];
      put(v, px, 386, '800 76px "JetBrains Mono", monospace', '#ffffff', 270);
      put(l, px, 430, `700 26px ${UI_FONT}`, '#c9cff0');
    });
    if (G.streak > 1) put(`連續 ${G.streak} 天`, 64, 510, `900 34px ${UI_FONT}`, '#ffb547');
    x.textAlign = 'right'; put('type.sectools.tw', cw - 64, 580, '700 32px "JetBrains Mono", monospace', '#ffffff'); x.textAlign = 'left';
    $('#btnLine').href = 'https://line.me/R/share?text=' + encodeURIComponent(info.text + '\n' + info.url);
    $('#btnCopy').textContent = '複製文字與連結';
    shareEl.hidden = false; $('#btnCopy').focus();
    shareBlob = null; $('#btnNative').hidden = true;
    shareBlob = await new Promise((done) => c.toBlob(done, 'image/png'));
    $('#btnNative').hidden = !navigator.share;
  }
  function closeShare() { shareEl.hidden = true; $('#btnShare').focus(); }
  async function nativeShare() {
    const { text, url } = shareInfo(), data = { text: text + '\n' + url };
    const file = shareBlob && new File([shareBlob], 'word-blade.png', { type: 'image/png' });
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
    try { await navigator.share(data); } catch (e) { /* 使用者取消 */ }
  }
  async function copyShare() {
    const { text, url } = shareInfo();
    try { await navigator.clipboard.writeText(text + '\n' + url); $('#btnCopy').textContent = '已複製'; }
    catch (e) { window.prompt('複製這段文字：', text + ' ' + url); }
  }
  function saveCard() {
    if (!shareBlob) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(shareBlob); a.download = 'word-blade.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  // ---------- 設定 ----------
  function renderSettings() {
    $('#optMeaning').checked = settings.meaning;
    $('#optSound').checked = settings.sound;
    document.querySelectorAll('#vkSeg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.vk === settings.vk)));
    document.querySelectorAll('#fxSeg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.fx === settings.fx)));
    $('#btnSound2').classList.toggle('muted', !settings.sound);
  }
  let settingsReturn = null;
  function openSettings() { settingsReturn = document.activeElement; renderSettings(); settingsEl.hidden = false; $('#btnCloseSettings').focus(); }
  function closeSettings() { settingsEl.hidden = true; if (settingsReturn && settingsReturn.focus) settingsReturn.focus(); }

  // ---------- 事件 ----------
  // 這條路線還沒過關過就直接開打第一關，少一個畫面
  function pickTrack(id) {
    SFX.init();
    if (progress(id).cleared) showMap(id); else startGame(id, 'adventure', 0);
  }
  $('#btnDaily').addEventListener('click', () => showIntro(makeDaily(settings.track)));
  $('#btnReviewHome').addEventListener('click', () => showIntro(makeReview(store.get('wrong', []))));
  $('#inLevels').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showIntro(makeDaily(b.dataset.level)); });
  const leaveIntro = () => { if (location.hash || location.search) history.replaceState(null, '', location.pathname); showHome(); };
  $('#btnIntroGo').addEventListener('click', startList);
  $('#btnIntroBack').addEventListener('click', leaveIntro);
  $('#btnReview').addEventListener('click', () => { const w = [...G.missedWords.values()]; showIntro(makeReview(w)); });
  $('#btnShare').addEventListener('click', openShare);
  $('#btnNative').addEventListener('click', nativeShare);
  $('#btnCopy').addEventListener('click', copyShare);
  $('#btnSaveCard').addEventListener('click', saveCard);
  $('#btnCloseShare').addEventListener('click', closeShare);
  document.querySelectorAll('.track-card').forEach((c) => {
    c.addEventListener('click', () => pickTrack(c.dataset.track));
    const th = { kids: 0, teen: 1, pro: 4 }[c.dataset.track];
    const preview = () => { if (G && G.demo) { G.demoTheme = th; setTheme(th); } };
    c.addEventListener('mouseenter', preview);
    c.addEventListener('focus', preview);
  });
  $('#stagePath').addEventListener('click', (e) => {
    const n = e.target.closest('.stage-node'); if (!n) return;
    const i = Number(n.dataset.stage);
    if (i === mapSel && !n.classList.contains('locked')) startGame(settings.track, 'adventure', i);
    else selectStage(i);
  });
  $('#btnPlay').addEventListener('click', () => { if (mapSel <= progress(settings.track).cleared) startGame(settings.track, 'adventure', mapSel); });
  $('#btnEndless').addEventListener('click', () => startGame(settings.track, 'endless', 0));
  $('#btnBack').addEventListener('click', showHome);
  $('#btnSettings').addEventListener('click', openSettings);
  $('#btnSettings2').addEventListener('click', openSettings);
  $('#btnCloseSettings').addEventListener('click', closeSettings);
  settingsEl.addEventListener('click', (e) => { if (e.target === settingsEl) closeSettings(); });
  $('#vkSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; settings.vk = b.dataset.vk; saveSettings(); renderSettings(); });
  $('#fxSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; settings.fx = b.dataset.fx; saveSettings(); renderSettings(); vignette = null; });
  $('#optMeaning').addEventListener('change', (e) => { settings.meaning = e.target.checked; saveSettings(); });
  $('#optSound').addEventListener('change', (e) => { settings.sound = e.target.checked; saveSettings(); renderSettings(); if (settings.sound) SFX.init(); });
  $('#btnSound2').addEventListener('click', () => { settings.sound = !settings.sound; saveSettings(); renderSettings(); SFX.init(); focusKb(); toast(settings.sound ? '音效開啟' : '音效關閉'); });
  $('#btnPause').addEventListener('click', () => togglePause());
  $('#btnResume').addEventListener('click', () => togglePause(false));
  $('#btnRestart').addEventListener('click', () => startGame(G.track, G.mode, G.stage));
  const backToMap = () => { if (G && G.list) { startDemo(G.list.theme); leaveIntro(); return; } const th = G && G.cfg ? G.cfg.theme : 0; const st = G && G.mode === 'adventure' ? G.stage : undefined; startDemo(th); showMap(null, st); };
  $('#btnQuit').addEventListener('click', backToMap);
  $('#btnMenu').addEventListener('click', backToMap);
  $('#btnAgain').addEventListener('click', () => startGame(G.track, G.mode, G.stage));
  $('#btnNext').addEventListener('click', () => { if (G) startGame(G.track, 'adventure', Math.min(4, G.stage + 1)); });
  $('#tapHint').addEventListener('click', () => { focusKb(); $('#tapHint').hidden = true; });
  canvas.addEventListener('pointerdown', () => { if (screen === 'game') focusKb(); });

  // ---------- 鍵盤 ----------
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === 'Process') { if (screen === 'game') toast('偵測到中文輸入法，請切換成英文輸入（按 Shift 或切換輸入法）'); return; }
    const onControl = e.target instanceof HTMLElement && e.target.matches('button, input, summary, a');

    if (!settingsEl.hidden) { if (k === 'Escape') { e.preventDefault(); closeSettings(); } return; }

    if (!shareEl.hidden) { if (k === 'Escape') { e.preventDefault(); closeShare(); } return; }
    if (screen === 'intro') {
      if (k === 'Escape') { e.preventDefault(); leaveIntro(); }
      else if (k === 'Enter' && !onControl) { e.preventDefault(); startList(); }
      return;
    }

    if (screen === 'home') {
      if (['1', '2', '3'].includes(k)) { e.preventDefault(); pickTrack(TRACK_IDS[Number(k) - 1]); return; }
      if (k === 'ArrowLeft' || k === 'ArrowRight') {
        e.preventDefault();
        const i = (TRACK_IDS.indexOf(settings.track) + (k === 'ArrowRight' ? 1 : 2)) % 3;
        settings.track = TRACK_IDS[i]; saveSettings(); showHome(); return;
      }
      if (k === 'Enter' && !onControl) { e.preventDefault(); pickTrack(settings.track); }
      return;
    }
    if (screen === 'map') {
      if (k === 'Escape') { e.preventDefault(); showHome(); return; }
      if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); selectStage(mapSel - 1, true); return; }
      if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); selectStage(mapSel + 1, true); return; }
      if (k === 'Enter' && (!onControl || e.target.classList.contains('stage-node'))) {
        e.preventDefault(); if (mapSel <= progress(settings.track).cleared) startGame(settings.track, 'adventure', mapSel);
      }
      return;
    }
    // 遊戲中
    if (k === 'Escape') {
      e.preventDefault();
      if (G && !G.demo && (inPlay() || G.paused || G.phase === 'intro')) togglePause();
      return;
    }
    if (k === 'Enter') {
      if (!pauseEl.hidden || !resultEl.hidden) {
        if (onControl) return;
        e.preventDefault();
        if (!pauseEl.hidden) togglePause(false);
        else (!$('#btnNext').hidden ? $('#btnNext') : $('#btnAgain')).click();
        return;
      }
      e.preventDefault();
      if (inPlay()) castUltimate();
      return;
    }
    if (!pauseEl.hidden || !resultEl.hidden) return;
    if (k === 'Backspace') { if (inPlay()) { e.preventDefault(); releaseTarget(); } return; }
    if (k.length === 1 && G && !G.demo && !G.paused) {
      e.preventDefault();
      if (!inPlay()) return;
      if (/[^\x00-\x7f]/.test(k)) { toast('請切換成英文輸入法'); return; }
      handleChar(k);
    }
  });
  kb.addEventListener('input', () => {
    const v = kb.value; kb.value = '';
    if (!inPlay()) return;
    if (/[^\x00-\x7f]/.test(v)) { toast('請切換成英文輸入法'); return; }
    for (const ch of v) handleChar(ch);
  });
  kb.addEventListener('compositionend', () => { kb.value = ''; });
  window.addEventListener('blur', () => { if (inPlay()) togglePause(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && inPlay()) togglePause(true); });

  // ---------- 路線插圖 ----------
  function drawTrackArt() {
    const arts = { kids: ['slime', '#8be36b'], teen: ['ghost', '#b59bff'], pro: ['lord', '#ff7a59'] };
    document.querySelectorAll('.track-card').forEach((card) => {
      const cv = card.querySelector('.track-art');
      const c2 = cv.getContext('2d');
      const [kind, color] = arts[card.dataset.track];
      const prev = ctx; ctx = c2;
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * 0.6, 4, w / 2, h * 0.6, h * 0.7);
      g.addColorStop(0, rgba(color, 0.45)); g.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      if (kind === 'slime') { drawSlime(w / 2, h * 0.88, 34, color, 0.3, false); drawCrown(w / 2 + 4, h * 0.88 - 44, 13); }
      else if (kind === 'ghost') drawGhost(w / 2, h * 0.92, 30, color, 0.5, false);
      else drawLord(w / 2, h * 1.02, 30, '#8a6bd8', 0.4, false, '#ff4a6b');
      ctx = prev;
    });
  }

  // 測試／除錯用：在主控台輸入 __wordblade.G 查看狀態
  window.__wordblade = { get G() { return G; }, TRACKS, progress };

  // ---------- 啟動 ----------
  window.addEventListener('resize', () => { resize(); syncVk(); });
  if (window.visualViewport) {
    const fit = () => {
      $('#app').style.height = Math.round(window.visualViewport.height) + 'px';
      window.scrollTo(0, 0);
      resize();
    };
    window.visualViewport.addEventListener('resize', fit);
    fit();
  }
  resize();
  renderSettings();
  drawTrackArt();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawTrackArt);
  startDemo(0);
  // 分享連結：#list=自訂單字、?daily=國中、?track=國小、?review
  function route() {
    const q = new URLSearchParams(location.search), shared = WBLists.fromHash(location.hash);
    if (shared) showIntro(makeCustom(shared));
    else if (location.hash.startsWith('#list=')) { showHome(); toast('這個單字連結不完整，請再跟分享的人要一次', 5000); }
    else if (q.has('daily')) showIntro(makeDaily(TRACK_IDS.includes(q.get('daily')) ? q.get('daily') : settings.track));
    else if (TRACK_IDS.includes(q.get('track'))) showMap(q.get('track'));
    else showHome();
  }
  route();
  window.addEventListener('hashchange', route);
  requestAnimationFrame((t) => { last = t; frame(t); });
})();
