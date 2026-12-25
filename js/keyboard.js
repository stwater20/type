/* 鍵盤工坊：選零件 → 合成敲擊聲 → 試打評測 → 傳給別人評分。聲音全部即時合成，沒有錄音檔。 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const SITE = 'https://type.sectools.tw/';
  const SVG = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // ---------- 零件 ----------
  // fx：pitch 音高（負＝低沉）、decay 餘音、ping 金屬音、loud 音量、scratch 摩擦聲、rattle 大鍵晃動聲
  const PARTS = [
    { id: 'layout', name: '配列', opts: [['60%', '只留主鍵區，桌面最空'], ['65%', '多了方向鍵'], ['75%', '再加上 F 鍵列'], ['80%', '少了數字區的完整鍵盤']] },
    { id: 'case', name: '外殼', opts: [
      ['塑膠', '輕，聲音偏空', { decay: 0.22, loud: 0.1 }], ['鋁合金', '紮實，帶一點金屬味', { pitch: 0.2, ping: 0.3, loud: 0.04 }],
      ['聚碳酸酯', '半透明，聲音低而圓', { pitch: -0.26, decay: 0.04 }], ['木頭', '溫和，餘音短', { pitch: -0.16, decay: -0.14, loud: -0.04 }]] },
    { id: 'plate', name: '定位板', opts: [
      ['PC', '軟，低沉', { pitch: -0.24, loud: -0.03 }], ['POM', '軟而滑順', { pitch: -0.17, decay: -0.06, scratch: -0.05 }], ['FR4', '不軟不硬', {}],
      ['鋁', '硬，清脆', { pitch: 0.24, ping: 0.12, loud: 0.05 }], ['黃銅', '最硬，聲音亮', { pitch: 0.32, ping: 0.25, loud: 0.06 }]] },
    { id: 'mount', name: '結構', opts: [
      ['船型', '螺絲直接鎖底殼，聲音偏雜', { decay: 0.12, ping: 0.08, loud: 0.05 }], ['上鎖', '定位板鎖在上蓋，回饋一致', { pitch: 0.06 }], ['Gasket', '用軟墊夾住，有彈性', { pitch: -0.08, ping: -0.18, decay: -0.06, loud: -0.06 }]] },
    { id: 'foam', name: '填充', opts: [
      ['不填', '保留空腔的共鳴', { decay: 0.14, ping: 0.06 }], ['夾心棉', '減少雜音', { decay: -0.12, ping: -0.12, loud: -0.05 }], ['塞好塞滿', '最乾淨也最悶', { decay: -0.28, ping: -0.24, loud: -0.13, pitch: -0.05 }]] },
    { id: 'tape', name: '電路板背面', opts: [['不貼', '原本的聲音', {}], ['貼膠帶', '擋掉高頻，變得圓潤', { pitch: -0.14, ping: -0.08, decay: -0.03 }]] },
    { id: 'sw', name: '軸體', opts: [
      ['線性', '一路順到底', {}], ['段落', '中途有一個頓點', { pitch: -0.04, scratch: 0.05 }], ['有聲段落', '每下都有喀一聲', { pitch: 0.3, loud: 0.26, scratch: 0.06 }], ['靜音線性', '底部有軟墊', { loud: -0.36, pitch: -0.08, decay: -0.12, ping: -0.1 }]] },
    { id: 'force', name: '觸發力道', opts: [['35 g', '很輕，容易誤觸'], ['45 g', '最常見'], ['55 g', '稍重，打起來踏實'], ['65 g', '重，久打會累']] },
    { id: 'lube', name: '潤軸', opts: [['沒潤', '有彈簧聲和摩擦聲', { scratch: 0.32, ping: 0.08, loud: 0.03 }], ['手工潤', '滑順安靜', { scratch: -0.12, pitch: -0.07, loud: -0.03 }]] },
    { id: 'stab', name: '衛星軸', opts: [['沒調', '空白鍵和 Enter 會晃', { rattle: 0.8 }], ['調好', '大鍵也乾淨', { rattle: 0.05 }]] },
    { id: 'caps', name: '鍵帽', opts: [
      ['ABS 薄帽', '光滑，聲音高', { pitch: 0.16, decay: 0.04, loud: 0.04 }], ['PBT 厚帽', '微磨砂，聲音低', { pitch: -0.12 }], ['PBT 高帽', '又高又厚，聲音大', { pitch: -0.2, loud: 0.09, decay: 0.05 }]] },
    { id: 'light', name: '燈光', opts: [['關', '乾淨'], ['單色', '跟著配色走'], ['彩虹', '慢慢流動']] },
  ];
  // bg 桌墊、shell 外殼、a 字母鍵、m 功能鍵、x 點綴鍵
  const THEMES = [
    { n: '奶茶', bg: '#e9dccb', shell: '#b99a7c', a: '#fbf5ec', m: '#d9bfa3', x: '#a5553a' },
    { n: '夜航', bg: '#141b33', shell: '#0b1022', a: '#2b3761', m: '#1d2647', x: '#ffb547' },
    { n: '抹茶', bg: '#dbe5cd', shell: '#5f7850', a: '#f6f6e9', m: '#90ab7b', x: '#3d5a34' },
    { n: '老電腦', bg: '#c9c5b8', shell: '#a39e8d', a: '#ece8da', m: '#b4af9f', x: '#4a6a8c' },
    { n: '莓果', bg: '#f3d6dc', shell: '#7d2f49', a: '#fff3f3', m: '#e08ba0', x: '#7d2f49' },
    { n: '炭火', bg: '#231f1f', shell: '#121010', a: '#3c3736', m: '#2a2625', x: '#ef5b35' },
    { n: '海鹽', bg: '#cfe0e6', shell: '#f4f7f8', a: '#ffffff', m: '#8fb3c2', x: '#e2725b' },
    { n: '薰衣草', bg: '#2c2540', shell: '#463a63', a: '#e9e2f7', m: '#8d7bb8', x: '#ffd27a' },
  ];
  const PAINT = ['#ffffff', '#1f1f24', '#e5484d', '#f5a524', '#f7d94c', '#4cb782', '#3e8bff', '#9b6bff'];
  const DEFAULT = { p: [1, 2, 0, 2, 1, 1, 0, 1, 1, 1, 1, 0], t: 0, k: {} };

  // 現成組合，不懂零件的人從這裡開始
  // 順序同 PARTS：配列 外殼 定位板 結構 填充 背面 軸體 力道 潤軸 衛星軸 鍵帽 燈光
  const PRESETS = [
    { n: '咖啡店', d: '低沉乾淨', t: 0, p: [1, 2, 0, 2, 1, 1, 0, 1, 1, 1, 1, 0] },
    { n: '麻將桌', d: '清脆大聲', t: 2, p: [3, 1, 4, 0, 0, 0, 2, 2, 1, 1, 0, 0] },
    { n: '深夜宿舍', d: '幾乎沒聲音', t: 1, p: [1, 2, 1, 2, 2, 1, 3, 1, 1, 1, 1, 1] },
    { n: '木頭書桌', d: '厚實短促', t: 7, p: [0, 3, 0, 2, 2, 1, 1, 2, 1, 1, 2, 0] },
    { n: '學校電腦教室', d: '空空的、會晃', t: 3, p: [3, 0, 2, 0, 0, 0, 1, 3, 0, 0, 0, 0] },
    { n: '宅宅房間', d: '亮、有燈光', t: 5, p: [2, 1, 3, 1, 1, 0, 0, 0, 1, 1, 0, 2] },
  ];
  // 客人訂單：need 用評審同一套分數，lock 是不能換的零件
  const ORDERS = [
    { who: '圖書館志工', say: '我坐在閱覽區，聲音要小，但完全沒聲音我又會打錯。', need: [['quiet', 1, 78], ['quiet', -1, 94]], lock: {} },
    { who: '夜班護理師', say: '半夜寫紀錄不能吵到病人，可是太悶的聲音會讓我想睡。', need: [['quiet', 1, 62], ['bright', 1, 45]], lock: {} },
    { who: '國文老師', say: '我只喜歡木頭。聲音要沉，別太吵。', need: [['deep', 1, 82], ['quiet', 1, 60]], lock: { case: 3 } },
    { who: '麻將館老闆', say: '就是要那個脆！但不要叮叮噹噹的雜音。', need: [['bright', 1, 88]], lock: {} },
    { who: '預算很緊的學生', say: '我只有塑膠外殼，幫我弄得低沉一點。', need: [['deep', 1, 72]], lock: { case: 0, mount: 0 } },
    { who: '直播主', say: '觀眾想聽到按鍵聲，要亮，但我不要有聲段落軸。', need: [['bright', 1, 80], ['quiet', -1, 45]], lock: { sw: 0 } },
    { who: '遠距工程師', say: '開會都在打字，同事一直叫我靜音。但我離不開鋁殼。', need: [['quiet', 1, 82]], lock: { case: 1 } },
    { who: '小說家', say: '要像雨打在屋頂上，低低的、不刺耳，也不能太安靜。', need: [['deep', 1, 75], ['quiet', -1, 62]], lock: {} },
    { who: '黃銅收藏家', say: '黃銅定位板不能換。其他隨你，給我低沉的聲音。', need: [['deep', 1, 62]], lock: { plate: 4 } },
    { who: '剛搬家的室友', say: '我有鍵盤強迫症，要清脆，可是室友在睡覺。', need: [['bright', 1, 55], ['quiet', 1, 55]], lock: {} },
  ];
  const TASTE_NAME = { deep: '低沉', bright: '清脆', quiet: '安靜' };

  // ---------- 配列 ----------
  const K = (s) => s.split(' ');
  const row = (...parts) => parts.flat();
  const chars = (labels, codes) => K(labels).map((l, i) => [l, K(codes)[i], 1]);
  const NUM = chars('1 2 3 4 5 6 7 8 9 0 - =', 'Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal');
  const QW = chars('Q W E R T Y U I O P [ ]', 'KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight');
  const AS = chars("A S D F G H J K L ; '", 'KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote');
  const ZX = chars('Z X C V B N M , . /', 'KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash');
  const F = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => ['F' + (a + i), 'F' + (a + i), 1]);
  const k = (l, c, w = 1) => [l, c, w], gap = (w) => [null, null, w];
  const mods3 = [k('Ctrl', 'ControlLeft', 1.25), k('Win', 'MetaLeft', 1.25), k('Alt', 'AltLeft', 1.25), k('', 'Space', 6.25)];
  const R1 = (first) => row([first], NUM, [k('Back', 'Backspace', 2)]);
  const R2 = row([k('Tab', 'Tab', 1.5)], QW, [k('\\', 'Backslash', 1.5)]);
  const R3 = row([k('Caps', 'CapsLock', 1.75)], AS, [k('Enter', 'Enter', 2.25)]);
  const R4 = row([k('Shift', 'ShiftLeft', 2.25)], ZX, [k('Shift', 'ShiftRight', 2.75)]);
  const R4s = row([k('Shift', 'ShiftLeft', 2.25)], ZX, [k('Shift', 'ShiftRight', 1.75), k('↑', 'ArrowUp')]);
  const R5 = row(mods3, [k('Alt', 'AltRight', 1.25), k('Fn', 'Fn', 1.25), k('Menu', 'ContextMenu', 1.25), k('Ctrl', 'ControlRight', 1.25)]);
  const R5s = row(mods3, [k('Alt', 'AltRight'), k('Fn', 'Fn'), k('Ctrl', 'ControlRight'), k('←', 'ArrowLeft'), k('↓', 'ArrowDown'), k('→', 'ArrowRight')]);
  const ESC = k('Esc', 'Escape'), TICK = k('`', 'Backquote');
  const side = [k('Home', 'Home'), k('PgUp', 'PageUp'), k('PgDn', 'PageDown'), k('End', 'End')];
  const LAYOUTS = [
    [R1(ESC), R2, R3, R4, R5],
    [row(R1(ESC), [side[0]]), row(R2, [side[1]]), row(R3, [side[2]]), row(R4s, [side[3]]), R5s],
    [row([ESC], F(1, 12), [k('Prt', 'PrintScreen'), k('Pau', 'Pause'), k('Del', 'Delete')]), row(R1(TICK), [side[0]]), row(R2, [side[1]]), row(R3, [side[2]]), row(R4s, [side[3]]), R5s],
    [row([ESC, gap(1)], F(1, 4), [gap(0.5)], F(5, 8), [gap(0.5)], F(9, 12), [gap(0.25), k('Prt', 'PrintScreen'), k('Scr', 'ScrollLock'), k('Pau', 'Pause')]),
      row(R1(TICK), [gap(0.25), k('Ins', 'Insert'), side[0], side[1]]), row(R2, [gap(0.25), k('Del', 'Delete'), side[3], side[2]]), R3,
      row(R4, [gap(1.25), k('↑', 'ArrowUp')]), row(R5, [gap(0.25), k('←', 'ArrowLeft'), k('↓', 'ArrowDown'), k('→', 'ArrowRight')])],
  ].map((rows, li) => {
    const keys = []; let width = 0;
    rows.forEach((r, ri) => {
      let x = 0; const y = ri + (li >= 2 && ri ? 0.25 : 0);
      for (const [label, code, w] of r) {
        if (code) keys.push({ label, code, x, y, w, alpha: /^(Key|Digit|Minus|Equal|Bracket|Semicolon|Quote|Comma|Period|Slash|Backquote|Backslash|Space)/.test(code) });
        x += w;
      }
      width = Math.max(width, x);
    });
    return { keys, w: width, h: rows.length + (li >= 2 ? 0.25 : 0), index: new Map(keys.map((q, i) => [q.code, i])) };
  });
  const CHAR = { Space: ' ', Comma: ',', Period: '.' };
  const charOf = (code) => CHAR[code] || (/^Key/.test(code) ? code[3].toLowerCase() : '');

  // ---------- 聲學模型：聲音與評分共用同一組數字 ----------
  const pi = (id) => PARTS.findIndex((p) => p.id === id);
  const FORCE = pi('force'), SW = pi('sw'), LAYOUT = pi('layout'), LIGHT = pi('light');
  const SOUND_PARTS = PARTS.map((p, i) => (p.opts.some((o) => o[2]) ? i : -1)).filter((i) => i >= 0);
  function acoustics(p) {
    const a = { pitch: 0.12, decay: 0.42, ping: 0.12, loud: 0.5, scratch: 0.14, rattle: 0 };
    for (const i of SOUND_PARTS) { const fx = PARTS[i].opts[p[i]][2]; for (const q in fx) a[q] += fx[q]; }
    a.pitch = clamp(a.pitch, -1, 1);
    for (const q of ['decay', 'ping', 'loud', 'scratch', 'rattle']) a[q] = clamp(a[q], 0, 1);
    a.sw = p[SW];
    a.clean = 1 - (a.ping * 0.35 + a.scratch * 0.25 + a.rattle * 0.2 + a.decay * 0.2);
    return a;
  }
  const TASTE = {
    deep: (a) => -a.pitch * 0.6 + a.clean * 0.4 - (a.sw === 2 ? 0.2 : 0),
    bright: (a) => a.pitch * 0.55 + a.clean * 0.3 + a.loud * 0.15,
    quiet: (a) => -a.loud * 0.8 + a.clean * 0.2,
  };
  // 把所有組法都算過一次，分數代表「在所有組法裡的位置」
  const RANGE = (() => {
    const r = {}; for (const t in TASTE) r[t] = [Infinity, -Infinity];
    const p = DEFAULT.p.slice();
    (function walk(n) {
      if (n === SOUND_PARTS.length) { const a = acoustics(p); for (const t in TASTE) { const v = TASTE[t](a); if (v < r[t][0]) r[t][0] = v; if (v > r[t][1]) r[t][1] = v; } return; }
      const i = SOUND_PARTS[n]; for (let o = 0; o < PARTS[i].opts.length; o++) { p[i] = o; walk(n + 1); }
    })(0);
    return r;
  })();
  const taste = (t, p) => { const [lo, hi] = RANGE[t]; return Math.round(((TASTE[t](acoustics(p)) - lo) / (hi - lo)) * 100); };

  // ---------- 合成 ----------
  let ac = null, master = null, out = null, bank = null, bankKey = '', volume = 0.8;
  try { const v = parseFloat(localStorage.getItem('wordblade:kbvol')); if (v >= 0 && v <= 1) volume = v; } catch (e) { /* 無痕模式 */ }
  const SR = 44100;
  function synth(a, kind, up, seed) {
    const n = Math.floor(SR * (0.16 + a.decay * 0.1 + a.ping * 0.2)), out = new Float32Array(n);
    let s = seed * 7919 + 17; const rnd = () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; };
    const shift = (kind === 2 ? -0.42 : kind === 1 ? -0.18 : 0) + (up ? 0.28 : 0) + rnd() * 0.035, P = a.pitch + shift;
    const f0 = 330 * 2 ** (P * 0.9), fT = 1750 * 2 ** (P * 0.85), tau = 0.007 + a.decay * 0.03, silent = a.sw === 3 ? 0.45 : 1;
    const modes = [[f0, 0.9, tau], [f0 * 1.83, 0.5, tau * 0.7], [f0 * 2.91, 0.28, tau * 0.5], [fT, 0.42 * silent, 0.0055], [fT * 1.62, 0.26 * silent, 0.0035], [fT * 2.37, (0.12 + 0.12 * Math.max(0, a.pitch)) * silent, 0.0025]];
    if (a.ping > 0.02) modes.push([3300 + 500 * a.pitch, a.ping * 0.075, 0.07], [4710 + 400 * a.pitch, a.ping * 0.045, 0.05]);
    const at = Math.floor(SR * 0.004), hits = [[0, 1]];
    if (kind && a.rattle > 0.1) hits.push([0.011, a.rattle * 0.45], [0.021, a.rattle * 0.3]);
    for (const [d, g] of hits) for (const [f, amp, t] of modes) {
      const w = (2 * Math.PI * f) / SR, ph = rnd() * 0.4, off = at + Math.floor(d * SR), end = Math.min(n, off + Math.floor(t * 7 * SR));
      for (let i = off; i < end; i++) { const x = (i - off) / SR; out[i] += Math.sin(w * (i - off) + ph) * amp * g * Math.exp(-x / t) * Math.min(1, (i - off) / 18); }
    }
    // 撞擊的雜訊：越低沉濾得越多
    const cut = 1 - Math.exp((-2 * Math.PI * 2600 * 2 ** (P * 1.1)) / SR); let lp = 0, prev = 0;
    for (let i = 0; i < n; i++) {
      const x = (i - at) / SR, w = rnd(); lp += cut * (w - lp);
      if (x >= 0) out[i] += lp * 0.75 * silent * Math.exp(-x / 0.0045);
      const slide = Math.exp(-Math.abs(x + 0.001) / 0.012); out[i] += (w - prev) * a.scratch * 0.07 * slide; prev = w;
    }
    if (a.sw === 2) for (let i = 0; i < SR * 0.012; i++) { const x = i / SR; out[i] += Math.sin(2 * Math.PI * 4300 * x) * 0.55 * Math.exp(-x / 0.0016) + rnd() * 0.3 * Math.exp(-x / 0.001); }
    if (a.sw === 1 && !up) for (let i = 0; i < SR * 0.01; i++) { const x = i / SR; out[i] += Math.sin(2 * Math.PI * 900 * x) * 0.22 * Math.exp(-x / 0.002); }
    let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v));
    const g = ((0.12 + a.loud * 0.72) * (up ? 0.42 : 1)) / (peak || 1);
    for (let i = 0; i < n; i++) out[i] *= g * Math.min(1, (n - i) / 400);
    return out;
  }
  // 三種鍵（一般、大鍵、空白鍵）× 按下放開 × 三個變化，避免每一下都一模一樣
  function getBank() {
    const key = build.p.join();
    if (bankKey !== key) { const a = acoustics(build.p); bank = [0, 1, 2].map((kind) => [0, 1].map((up) => [1, 2, 3].map((s) => ({ data: synth(a, kind, up, s + kind * 5 + up * 11) })))); bankKey = key; }
    return bank;
  }
  function audio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ac = new AC({ latencyHint: 'interactive' }); master = ac.createDynamicsCompressor(); master.threshold.value = -8; 
      out = ac.createGain(); out.gain.value = volume ** 1.6; master.connect(out); out.connect(ac.destination);
      // 很短的桌面反射，聲音才不會像貼在耳朵上
      const ir = ac.createBuffer(2, Math.floor(ac.sampleRate * 0.14), ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { lp += 0.35 * (Math.random() * 2 - 1 - lp); d[i] = lp * Math.exp(-i / (ac.sampleRate * 0.028)); } }
      const cv = ac.createConvolver(), wet = ac.createGain(); cv.buffer = ir; wet.gain.value = 0.22; master.connect(cv); cv.connect(wet); wet.connect(out);
    }
    if (ac.state !== 'running') ac.resume();
    return ac;
  }
  const kindOf = (key) => (key.code === 'Space' ? 2 : key.w >= 2 ? 1 : 0);
  let vary = 0;
  const pickSound = (key, up) => { const set = getBank()[kindOf(key)][up ? 1 : 0]; return set[vary++ % 3]; };
  const rateOf = (key) => 1 + (Math.abs(key.x + key.w / 2 - lay().w / 2) / lay().w - 0.25) * 0.09;
  function play(key, up) {
    if (!audio()) return;
    const s = pickSound(key, up);
    if (!s.buf) { s.buf = ac.createBuffer(1, s.data.length, SR); s.buf.copyToChannel(s.data, 0); }
    const src = ac.createBufferSource(), vel = ac.createGain(); src.buffer = s.buf; src.playbackRate.value = rateOf(key) * (0.99 + Math.random() * 0.02); vel.gain.value = 0.86 + Math.random() * 0.22;
    if (ac.createStereoPanner) { const pan = ac.createStereoPanner(); pan.pan.value = ((key.x + key.w / 2) / lay().w - 0.5) * 0.7; src.connect(vel).connect(pan).connect(master); } else src.connect(vel).connect(master);
    src.start();
  }

  // ---------- 狀態、編碼 ----------
  let build = structuredClone(DEFAULT), take = null, paint = null, mode = 'build', group = 'sw', order = null;
  const slots = [build, null]; let cur = 0;
  const setBuild = (b) => { build = b; slots[cur] = b; };
  const lay = () => LAYOUTS[build.p[LAYOUT]];
  const toB64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const fromB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const MAX_EV = 260;
  const encBuild = (b) => { const ks = Object.entries(b.k).slice(0, 110); return toB64([b.t, ...b.p, ...ks.flatMap(([i, c]) => [Number(i), c])]); };
  // 連結可能來自任何人：每個數字都檢查範圍
  function decBuild(s) {
    const b = fromB64(s), n = PARTS.length;
    if (b.length < n + 1 || b[0] >= THEMES.length) return null;
    const p = [...b.slice(1, n + 1)]; if (p.some((v, i) => v >= PARTS[i].opts.length)) return null;
    const kk = {}; for (let i = n + 1; i + 1 < b.length; i += 2) if (b[i] < LAYOUTS[p[LAYOUT]].keys.length && b[i + 1] < PAINT.length) kk[b[i]] = b[i + 1];
    return { p, t: b[0], k: kk };
  }
  function encTake(t) { let last = 0; const out = [clamp(Math.round(t.acc), 0, 100), clamp(t.wpm, 0, 255)]; for (const e of t.ev) { const d = clamp(Math.round((e.t - last) / 8), 0, 255); last += d * 8; out.push(e.i, d, clamp(Math.round(e.d / 8), 1, 255)); } return toB64(out); }
  function decTake(s, b) {
    const a = fromB64(s), ev = []; let t = 0; const n = LAYOUTS[b.p[LAYOUT]].keys.length;
    for (let i = 2; i + 2 < a.length && ev.length < MAX_EV; i += 3) { t += a[i + 1] * 8; if (a[i] < n) ev.push({ i: a[i], t, d: a[i + 2] * 8 }); }
    return ev.length ? { ev, acc: Math.min(100, a[0]), wpm: a[1] } : null;
  }
  const save = () => { if (order) return; try { localStorage.setItem('wordblade:keyboard', encBuild(build)); } catch (e) { /* 無痕模式 */ } };

  // ---------- 畫鍵盤 ----------
  const lum = (h) => { const c = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const inkOn = (h) => (lum(h) > 0.22 ? '#1d1a1a' : '#f6f3ee');
  const isAccent = (q) => q.code === 'Enter' || q.code === 'Escape';
  const capColor = (q, i) => { const T = THEMES[build.t]; return build.k[i] != null ? PAINT[build.k[i]] : isAccent(q) ? T.x : q.alpha ? T.a : T.m; };
  let nodes = [];
  function drawBoard() {
    const L = lay(), board = $('board'), T = THEMES[build.t], root = document.documentElement.style;
    root.setProperty('--night', T.bg); root.setProperty('--ink', inkOn(T.bg)); root.setProperty('--shell', T.shell); root.setProperty('--amber', T.x); root.setProperty('--amber-ink', inkOn(T.x));
    document.documentElement.dataset.tone = lum(T.bg) > 0.22 ? 'light' : 'dark';
    board.style.setProperty('--w', L.w); board.style.setProperty('--h', L.h);
    board.className = `board case-${build.p[pi('case')]} light-${build.p[LIGHT]} caps-${build.p[pi('caps')]}`;
    const keys = $('keys'); keys.textContent = '';
    nodes = L.keys.map((q, i) => {
      const c = capColor(q, i), n = el('div', 'key' + (q.label.length > 1 ? ' small' : ''));
      n.style.cssText = `--x:${q.x};--y:${q.y};--kw:${q.w};--c:${c};--l:${inkOn(c)}`; n.dataset.i = i;
      n.appendChild(el('span', '', q.label)); keys.appendChild(n); return n;
    });
  }

  // ---------- 剖面圖 ----------
  const GROUPS = [
    { id: 'look', n: '外觀', parts: ['layout', 'light'] }, { id: 'caps', n: '鍵帽', parts: ['caps'] }, { id: 'sw', n: '軸體', parts: ['sw', 'force', 'lube', 'stab'] },
    { id: 'inner', n: '內部', parts: ['plate', 'foam', 'tape'] }, { id: 'case', n: '外殼', parts: ['case', 'mount'] },
  ];
  const mix = (h, t, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + parseInt(t.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  function drawStack() {
    const box = $('stack'), T = THEMES[build.t], S = 12.5; box.textContent = '';
    const P = (id) => build.p[pi(id)];
    const pt = (x, y, z) => `${(62 + (x - y) * 0.866 * S).toFixed(1)},${(150 + (x + y) * 0.46 * S - z * S).toFixed(1)}`;
    const poly = (g, pts, fill) => { const e = document.createElementNS(SVG, 'polygon'); e.setAttribute('points', pts.join(' ')); e.setAttribute('fill', fill); g.appendChild(e); return e; };
    const slab = (g, x, y, z, w, d, h, c) => {
      poly(g, [pt(x, y + d, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x, y + d, z + h)], mix(c, '#000000', 0.22));
      poly(g, [pt(x + w, y, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x + w, y, z + h)], mix(c, '#000000', 0.4));
      poly(g, [pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x, y + d, z + h)], c);
    };
    const layer = (id) => { const g = document.createElementNS(SVG, 'g'); g.setAttribute('class', 'layer' + (group === id ? ' on' : '')); g.dataset.g = id; box.appendChild(g); return g; };
    const cs = layer('case'), shell = [T.shell, mix(T.shell, '#c9ced6', 0.45), mix(T.shell, T.bg, 0.45), '#8a5a35'][P('case')];
    slab(cs, 0, 0, 0, 10, 4.4, 1, shell); slab(cs, 0.4, 0.4, 1, 9.2, 3.6, 0.01, mix(shell, '#000000', 0.45));
    const inn = layer('inner');
    slab(inn, 0.4, 0.4, 2.5, 9.2, 3.6, 0.18, P('tape') ? '#d8c48f' : '#2f6b4f');
    if (P('foam')) slab(inn, 0.4, 0.4, 3.4, 9.2, 3.6, P('foam') === 2 ? 0.7 : 0.35, '#4a4a50');
    slab(inn, 0.4, 0.4, 4.7, 9.2, 3.6, 0.2, ['#dfe6ea', '#f3efe4', '#3c5a4a', '#b9bfc7', '#cfa04a'][P('plate')]);
    const grid = (g, z, size, h, col) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 8; x++) slab(g, 0.5 + x * 1.15 + (1 - size) / 2, 0.5 + y * 1.15 + (1 - size) / 2, z, size, size, h, col(x, y)); };
    grid(layer('sw'), 6.1, 0.62, 0.55, () => ['#d8483f', '#9a6a48', '#3d78c9', '#d99bb0'][P('sw')]);
    const ch = P('caps') === 2 ? 1.05 : P('caps') ? 0.7 : 0.55;
    grid(layer('caps'), 8.4, 1.02, ch, (x, y) => (x === 7 && y === 1 ? T.x : x === 0 || x === 7 ? T.m : T.a));
  }
  function pickGroup(id, focus) { group = id; if (id !== 'look') paint = null; drawTabs(); drawStack(); drawParts(); drawPaint(); if (focus) $('tab_' + id).focus(); }
  function drawTabs() {
    const box = $('tabs'); box.textContent = '';
    GROUPS.forEach((g, n) => {
      const b = el('button', 'tab'); b.type = 'button'; b.id = 'tab_' + g.id; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(g.id === group)); b.setAttribute('aria-controls', 'parts'); b.tabIndex = g.id === group ? 0 : -1;
      const now = g.id === 'look' ? THEMES[build.t].n : PARTS[pi(g.parts[0])].opts[build.p[pi(g.parts[0])]][0];
      b.append(el('b', '', g.n), el('span', '', now)); b.addEventListener('click', () => pickGroup(g.id));
      b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); pickGroup(GROUPS[(n + d + GROUPS.length) % GROUPS.length].id, true); });
      box.appendChild(b);
    });
  }

  // ---------- 零件選項 ----------
  // 換成這個零件後，聲音會往哪個方向變
  function hint(pIdx, n) {
    const p = build.p.slice(); p[pIdx] = n; const a = acoustics(build.p), b = acoustics(p);
    return [[(b.pitch - a.pitch) / 0.08, '更清脆', '更低沉'], [(b.loud - a.loud) / 0.05, '更大聲', '更安靜'], [(b.clean - a.clean) / 0.03, '更乾淨', '雜音變多']]
      .filter((x) => Math.abs(x[0]) >= 1).sort((x, y) => Math.abs(y[0]) - Math.abs(x[0])).slice(0, 2).map((x) => (x[0] > 0 ? x[1] : x[2])).join('、');
  }
  function drawParts() {
    const box = $('parts'), G = GROUPS.find((g) => g.id === group); box.textContent = ''; box.setAttribute('aria-labelledby', 'tab_' + group);
    const add = (name, opts, now, pick) => {
      const f = el('div', 'part'); f.setAttribute('role', 'group'); f.setAttribute('aria-label', name); f.appendChild(el('h3', '', name));
      const row = el('div', 'opts' + (opts[0].d == null ? ' slim' : ''));
      opts.forEach((o, i) => {
        const b = el('button', 'opt'); b.type = 'button'; b.append(el('b', '', o.n)); if (o.d != null) b.append(el('span', '', o.d)); if (o.hint) b.append(el('em', '', o.hint));
        if (o.color) { b.classList.add('swatch'); b.style.setProperty('--sw', o.color); b.style.setProperty('--sw2', o.color2); }
        b.setAttribute('aria-pressed', String(i === now)); b.disabled = !!o.off;
        b.addEventListener('click', () => { pick(i); const again = [...box.querySelectorAll('.part')].find((x) => x.getAttribute('aria-label') === name); if (again) again.querySelectorAll('button')[i].focus({ preventScroll: true }); });
        row.appendChild(b);
      });
      f.appendChild(row); box.appendChild(f);
    };
    if (group === 'look') add('配色', THEMES.map((t) => ({ n: t.n, color: t.a, color2: t.x })), build.t, (i) => { build.t = i; change(); });
    for (const id of G.parts) {
      const i = pi(id), P = PARTS[i], lock = order ? order.lock[id] : undefined;
      add(P.name, P.opts.map((o, n) => ({ n: o[0], d: lock != null && n !== lock ? '客人不給換' : o[1], hint: n === build.p[i] ? '' : hint(i, n), off: lock != null && n !== lock })), build.p[i], (n) => { if (id === 'layout' && build.p[i] !== n) build.k = {}; build.p[i] = n; change(); demo(); });
    }
  }
  function drawPaint() {
    $('paintbox').hidden = group !== 'look';
    const box = $('paint'); box.textContent = '';
    PAINT.forEach((c, i) => { const b = el('button', 'dot'); b.type = 'button'; b.style.setProperty('--sw', c); b.setAttribute('aria-label', '顏色 ' + ['白', '黑', '紅', '橘', '黃', '綠', '藍', '紫'][i]); b.setAttribute('aria-pressed', String(paint === i)); b.addEventListener('click', () => { paint = paint === i ? null : i; drawPaint(); }); box.appendChild(b); });
    $('board').classList.toggle('painting', paint != null);
    $('paintHint').textContent = paint == null ? '選一個顏色，再點鍵盤上的鍵' : '點鍵上色，同色再點一次就恢復。按同一個顏色結束。';
    $('unpaint').hidden = !Object.keys(build.k).length;
  }
  function drawPresets() {
    const box = $('presets'); box.textContent = ''; const L = build.p[LAYOUT];
    PRESETS.forEach((q) => {
      const on = q.t === build.t && q.p.every((v, i) => i === LAYOUT || v === build.p[i]), b = el('button', 'preset'); b.type = 'button'; b.setAttribute('aria-pressed', String(on));
      b.append(el('b', '', q.n), el('span', '', q.d)); b.disabled = !!order;
      b.addEventListener('click', () => { const p = q.p.slice(); if (window.innerWidth < 600) p[LAYOUT] = L; setBuild({ p, t: q.t, k: {} }); change(); demo(); }); box.appendChild(b);
    });
  }
  // 目前這把按一下的聲波
  function drawWave() {
    const c = $('wave'), x = c.getContext('2d'), d = getBank()[0][0][0].data, w = c.width, h = c.height, n = Math.floor(SR * 0.09);
    x.clearRect(0, 0, w, h); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink');
    for (let i = 0; i < w; i += 5) { let m = 0; const a = Math.floor((i / w) * n), b = Math.floor(((i + 5) / w) * n); for (let j = a; j < b; j++) m = Math.max(m, Math.abs(d[j] || 0)); const bar = Math.max(2, Math.sqrt(m) * h); x.fillRect(i, (h - bar) / 2, 3, bar); }
  }

  // ---------- A／B 比較 ----------
  function drawSlots() { $('slotA').setAttribute('aria-pressed', String(cur === 0)); $('slotB').setAttribute('aria-pressed', String(cur === 1)); $('slotA').disabled = $('slotB').disabled = $('dice').disabled = !!order; $('slotHint').textContent = slots[1] ? '兩把來回切，差別最明顯' : '按 B 會複製一把，改了再切回來聽'; }
  function pickSlot(n) { if (n === cur) { demo(); return; } if (!slots[n]) slots[n] = structuredClone(build); cur = n; build = slots[n]; change(); demo(); }

  // ---------- 客人訂單 ----------
  const dayNo = () => Math.floor((Date.now() + 8 * 3600e3) / 864e5);
  const orderLog = () => { try { const o = JSON.parse(localStorage.getItem('wordblade:kborder')); return o && Number.isFinite(o.last) && Number.isFinite(o.n) ? o : { last: 0, n: 0 }; } catch (e) { return { last: 0, n: 0 }; } };
  let offer = ORDERS[dayNo() % ORDERS.length], daily = true;
  const okNeed = ([t, dir, v], p) => (dir > 0 ? taste(t, p) >= v : taste(t, p) <= v);
  const needText = ([t, dir, v]) => `${TASTE_NAME[t]} ${v} 分${dir > 0 ? '以上' : '以下'}`;
  function drawOffer() {
    const log = orderLog(), done = daily && log.last === dayNo();
    $('ofHead').textContent = daily ? '今天的客人' : '下一位客人'; $('ofWho').textContent = offer.who; $('ofSay').textContent = `「${offer.say}」`;
    $('ofNeed').textContent = offer.need.map(needText).join('，') + (Object.keys(offer.lock).length ? `。${Object.entries(offer.lock).map(([id, n]) => `${PARTS[pi(id)].name}固定用${PARTS[pi(id)].opts[n][0]}`).join('，')}` : '');
    $('ofLog').textContent = log.n ? `你已經交了 ${log.n} 把${done ? '，今天這位很滿意' : ''}` : '每天會來一位新客人'; $('ofGo').textContent = order ? '進行中' : done ? '再做一次' : '接單'; $('ofGo').disabled = !!order;
  }
  function drawOrder() {
    $('orderBar').hidden = !order; if (!order) return;
    $('obWho').textContent = order.who; const box = $('obNeed'); box.textContent = '';
    for (const n of order.need) { const good = okNeed(n, build.p), li = el('li', good ? 'yes' : ''); li.append(el('b', '', `${TASTE_NAME[n[0]]} ${taste(n[0], build.p)}`), el('span', '', `要 ${n[2]} ${n[1] > 0 ? '以上' : '以下'}`)); box.appendChild(li); }
    $('obGo').disabled = !order.need.every((n) => okNeed(n, build.p));
  }
  let mine = null;
  function endOrder() { order = null; setBuild(mine); mine = null; change(); }
  function startOrder() {
    stopReplay(); mine = structuredClone(build); order = offer; for (const id in order.lock) build.p[pi(id)] = order.lock[id];
    // 一開始就達標太無聊，換成最普通的零件
    if (order.need.every((n) => okNeed(n, build.p))) { const p = PRESETS[4].p.slice(); p[LAYOUT] = build.p[LAYOUT]; for (const id in order.lock) p[pi(id)] = order.lock[id]; build.p = p; }
    change(); $('presets').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function deliver() {
    const log = orderLog(), first = daily && log.last !== dayNo(); log.n++; if (first) log.last = dayNo();
    try { localStorage.setItem('wordblade:kborder', JSON.stringify(log)); } catch (e) { /* 無痕模式 */ }
    const who = order.who; daily = false; const rest = ORDERS.filter((o) => o !== offer); offer = rest[Math.floor(Math.random() * rest.length)];
    endOrder(); $('tkMsg').textContent = `${who}很滿意，這是你交的第 ${log.n} 把。你自己的鍵盤放回來了，下面還有客人在等。`;
  }

  const words = (a) => {
    const tone = a.pitch < -0.45 ? '低沉' : a.pitch < -0.1 ? '偏低' : a.pitch < 0.25 ? '適中' : a.pitch < 0.55 ? '偏脆' : '清脆';
    const body = a.sw === 2 ? '喀喀響' : a.clean > 0.82 ? '乾淨' : a.clean > 0.7 ? '帶點共鳴' : '雜音多';
    return `${tone}、${body}${a.loud < 0.25 ? '、很安靜' : a.loud > 0.75 ? '、很大聲' : ''}`;
  };
  function drawMeter() {
    const a = acoustics(build.p); $('tone').textContent = words(a);
    for (const [id, v] of [['mPitch', (a.pitch + 1) / 2], ['mLoud', a.loud], ['mClean', 1 - (a.clean - 0.4) / 0.6]]) $(id).style.left = clamp(v * 100, 2, 98) + '%';
  }
  function change() { take = null; $('tkMsg').textContent = ''; $('result').hidden = true; drawBoard(); drawTabs(); drawStack(); drawParts(); drawPaint(); drawPresets(); drawMeter(); drawWave(); drawSlots(); drawOffer(); drawOrder(); save(); }

  // ---------- 敲 ----------
  const held = new Map();
  let demoTimers = [];
  function press(i) { if (held.has(i)) return; const q = lay().keys[i]; held.set(i, performance.now()); nodes[i].classList.add('down'); play(q, false); $('tryHint').hidden = true; if (mode === 'take') recDown(i, q); }
  function release(i) { if (!held.has(i)) return; const t0 = held.get(i); held.delete(i); if (nodes[i]) nodes[i].classList.remove('down'); if (lay().keys[i]) play(lay().keys[i], true); if (rec) { const e = rec.ev.findLast((x) => x.i === i && x.t0 === t0); if (e) e.d = performance.now() - t0; } }
  function releaseAll() { for (const i of [...held.keys()]) { held.delete(i); if (nodes[i]) nodes[i].classList.remove('down'); } }
  function stopReplay() { demoTimers.forEach(clearTimeout); demoTimers = []; nodes.forEach((n) => n.classList.remove('down')); $('replay').textContent = '重播我敲的'; $('rvPlay').textContent = '播放'; }
  function replay(ev, done) {
    stopReplay(); audio();
    for (const e of ev) { const q = lay().keys[e.i], n = nodes[e.i]; if (!q) continue; demoTimers.push(setTimeout(() => { n.classList.add('down'); play(q, false); }, e.t), setTimeout(() => { n.classList.remove('down'); play(q, true); }, e.t + e.d)); }
    demoTimers.push(setTimeout(() => { stopReplay(); if (done) done(); }, ev[ev.length - 1].t + 400));
  }
  // 換零件後自動敲幾下，馬上聽出差別
  function demo() { const L = lay(); replay(['KeyK', 'KeyJ', 'KeyD', 'Space', 'KeyF', 'Enter'].map((c, n) => ({ i: L.index.get(c), t: n * 125, d: 65 }))); }

  const typingIn = (t) => t instanceof HTMLElement && t.matches('input, textarea, select');
  window.addEventListener('keydown', (e) => {
    if (typingIn(e.target) || e.ctrlKey && e.key !== 'Control' || e.metaKey && e.key !== 'Meta') return;
    if (mode === 'take' && e.code === 'Escape') { e.preventDefault(); cancelTake(); return; }
    const onBtn = e.target instanceof HTMLElement && e.target.matches('button, a, summary');
    if (onBtn && (e.code === 'Space' || e.code === 'Enter')) return;
    const L = lay(), i = L.index.has(e.code) ? L.index.get(e.code) : e.code === 'Backquote' ? L.index.get('Escape') : undefined;
    if (i == null) return;
    // Tab 與 F 鍵保留瀏覽器原本的功能
    if (!/^(Tab|F\d+|PrintScreen|Page|Home|End)/.test(e.code)) e.preventDefault();
    if (!e.repeat) press(i);
  });
  window.addEventListener('keyup', (e) => { const L = lay(), i = L.index.has(e.code) ? L.index.get(e.code) : e.code === 'Backquote' ? L.index.get('Escape') : undefined; if (i != null) release(i); });
  window.addEventListener('blur', releaseAll);
  const touches = new Map();
  $('keys').addEventListener('pointerdown', (e) => {
    const n = e.target.closest('.key'); if (!n) return; e.preventDefault(); const i = Number(n.dataset.i);
    if (paint != null && mode === 'build') { if (build.k[i] === paint) delete build.k[i]; else build.k[i] = paint; drawBoard(); drawPaint(); save(); play(lay().keys[i], false); return; }
    touches.set(e.pointerId, i); press(i);
  });
  for (const ev of ['pointerup', 'pointercancel']) window.addEventListener(ev, (e) => { if (touches.has(e.pointerId)) { release(touches.get(e.pointerId)); touches.delete(e.pointerId); } });
  // 滑鼠點完按鈕就放掉焦點，空白鍵才不會又按到按鈕
  document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && e.detail > 0) b.blur(); });

  // ---------- 試打 ----------
  const LINES = ['the quiet morning is a good time to write', 'she keeps a small lamp beside the window', 'rain on the roof sounds like slow typing', 'every keyboard has a voice of its own', 'we took the last train and talked all night', 'warm tea, soft light and nothing to do', 'the old clock is five minutes late again', 'find a rhythm and let your hands follow'];
  const SEC = 20;
  let rec = null, tick = 0;
  function startTake() {
    stopReplay(); paint = null; drawPaint(); $('tryHint').hidden = true; mode = 'take'; $('result').hidden = true;
    rec = { ev: [], text: LINES.slice().sort(() => Math.random() - 0.5).join(' '), pos: 0, hit: 0, bad: 0, t0: 0 };
    document.body.classList.add('taking'); $('takeBar').hidden = false; $('tkTime').textContent = SEC; drawLine(); $('stage').scrollIntoView({ block: 'start' });
  }
  function drawLine() { const box = $('tkText'); box.textContent = ''; const s = Math.max(0, rec.pos - 14); box.append(el('span', 'ok', rec.text.slice(s, rec.pos)), el('b', '', rec.text[rec.pos] === ' ' ? '␣' : rec.text[rec.pos]), rec.text.slice(rec.pos + 1, rec.pos + 44)); }
  function recDown(i, q) {
    const now = performance.now();
    if (!rec.t0) { rec.t0 = now; tick = setInterval(() => { const left = SEC - (performance.now() - rec.t0) / 1000; $('tkTime').textContent = Math.max(0, Math.ceil(left)); if (left <= 0) endTake(); }, 100); }
    if (rec.ev.length < MAX_EV) rec.ev.push({ i, t: now - rec.t0, t0: held.get(i), d: 60 });
    const c = charOf(q.code); if (!c) return;
    if (c === rec.text[rec.pos]) { rec.pos++; rec.hit++; drawLine(); } else rec.bad++;
  }
  function leaveTake() { clearInterval(tick); mode = 'build'; document.body.classList.remove('taking'); $('takeBar').hidden = true; }
  function cancelTake() { leaveTake(); rec = null; }
  function endTake() {
    leaveTake(); releaseAll(); const r = rec; rec = null;
    if (r.ev.length < 8) { $('tkMsg').textContent = '敲得太少，評審聽不出來，再試一次。'; return; }
    $('tkMsg').textContent = '';
    take = { ev: r.ev.map(({ i, t, d }) => ({ i, t, d })), wpm: Math.round(r.hit / 5 / (SEC / 60)), acc: r.hit + r.bad ? (r.hit / (r.hit + r.bad)) * 100 : 0 };
    showResult();
  }
  // 節奏：間隔越平均越高分，超過一秒的停頓不算
  function rhythm(ev) {
    const d = []; for (let i = 1; i < ev.length; i++) { const x = ev[i].t - ev[i - 1].t; if (x > 15 && x < 1000) d.push(x); }
    if (d.length < 5) return 0;
    const m = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / d.length);
    return Math.round(clamp(1.15 - sd / m, 0, 1) * 100);
  }
  const typistFit = (p) => 100 - [26, 0, 6, 24][p[FORCE]] - (p[pi('lube')] ? 0 : 14) - (p[pi('stab')] ? 0 : 14);
  const typist = (p, t) => Math.round(typistFit(p) * 0.4 + rhythm(t.ev) * 0.3 + clamp(t.acc, 0, 100) * 0.3);
  const JUDGES = [
    { id: 'deep', n: '低沉派', s: (p) => taste('deep', p), say: ['這聲音飄在桌面上，沒有重量。', '有點底了，還可以再沉。', '厚實，每一下都落得很穩。', '就是這個聲音，我可以聽一整天。'] },
    { id: 'bright', n: '清脆派', s: (p) => taste('bright', p), say: ['太悶了，像隔著棉被敲。', '有一點亮度，但不夠俐落。', '脆，而且不刺耳。', '像洗麻將一樣過癮。'] },
    { id: 'quiet', n: '圖書館管理員', s: (p) => taste('quiet', p), say: ['請你到外面使用。', '隔壁桌已經在看你了。', '可以，坐角落的話。', '你有在打字嗎？我沒聽到。'] },
    { id: 'typist', n: '速記員', s: typist, say: ['手感和節奏都在扯後腿。', '能用，打久了會累。', '順手，節奏也穩。', '這把我想直接帶去上班。'] },
  ];
  const lineOf = (j, s) => j.say[s < 40 ? 0 : s < 65 ? 1 : s < 85 ? 2 : 3];
  // 真的把每個零件換一次來算，找出加最多分的那個
  function advice(j, now) {
    let best = null;
    build.p.forEach((cur, i) => { if (i === LAYOUT || i === LIGHT) return; PARTS[i].opts.forEach((o, n) => { if (n === cur) return; const p = build.p.slice(); p[i] = n; const g = j.s(p, take) - now; if (g >= 2 && (!best || g > best.g)) best = { g, i, n }; }); });
    return best;
  }
  const nameOf = () => `${THEMES[build.t].n} ${PARTS[LAYOUT].opts[build.p[LAYOUT]][0]}`;
  function showResult() {
    const list = $('judges'); list.textContent = '';
    const sc = JUDGES.map((j) => ({ j, s: j.s(build.p, take) })), top = sc.reduce((a, b) => (b.s > a.s ? b : a));
    $('rsTitle').textContent = `最合${top.j.n}的胃口，${top.s} 分`;
    $('rsSub').textContent = `${nameOf()}，聲音${words(acoustics(build.p))}。你打了 ${take.wpm} WPM，正確率 ${Math.round(take.acc)}%，節奏 ${rhythm(take.ev)} 分。`;
    for (const { j, s } of sc) {
      const li = el('li'), h = el('div', 'jd-h'), bar = el('i', 'jd-bar'); h.append(el('b', '', j.n), el('strong', '', s)); bar.style.setProperty('--v', s + '%');
      li.append(h, bar, el('p', '', lineOf(j, s)));
      const ad = advice(j, s);
      if (ad) { const b = el('button', 'link', `${PARTS[ad.i].name}換成${PARTS[ad.i].opts[ad.n][0]}，加 ${ad.g} 分`); b.type = 'button'; b.addEventListener('click', () => { const t = take; build.p[ad.i] = ad.n; change(); take = t; showResult(); demo(); }); li.appendChild(b); }
      else li.appendChild(el('span', 'note', s >= 85 ? '零件已經沒得挑了' : '零件夠好了，剩下靠手'));
      list.appendChild(li);
    }
    top.j.line = lineOf(top.j, top.s); $('result').hidden = false; $('rvLink').hidden = true; $('ask').textContent = '產生評分連結';
    $('result').scrollIntoView({ block: 'start' });
  }

  // ---------- 分享、匯出 ----------
  async function copy(text, btn, label) { try { await navigator.clipboard.writeText(text); btn.textContent = '已複製'; setTimeout(() => (btn.textContent = label), 1800); } catch (e) { window.prompt('複製這段文字：', text); } }
  const lineUrl = (t) => 'https://line.me/R/share?text=' + encodeURIComponent(t);
  function download(blob, name) { const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  function wav() {
    const len = Math.ceil(((take.ev[take.ev.length - 1].t + 900) / 1000) * SR), mix = new Float32Array(len);
    for (const e of take.ev) for (const up of [false, true]) {
      const q = lay().keys[e.i], d = pickSound(q, up).data, r = rateOf(q), at = Math.floor(((e.t + (up ? e.d : 0)) / 1000) * SR);
      for (let i = 0; i * r < d.length - 1 && at + i < len; i++) { const x = i * r, n = Math.floor(x); mix[at + i] += d[n] + (d[n + 1] - d[n]) * (x - n); }
    }
    let peak = 1; for (const v of mix) peak = Math.max(peak, Math.abs(v));
    const v = new DataView(new ArrayBuffer(44 + len * 2)), str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + len * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, len * 2, true);
    for (let i = 0; i < len; i++) v.setInt16(44 + i * 2, (mix[i] / peak) * 32000, true);
    download(new Blob([v.buffer], { type: 'audio/wav' }), 'keyboard.wav');
  }
  function card() {
    const c = el('canvas'); c.width = 1200; c.height = 900; const x = c.getContext('2d'), T = THEMES[build.t], L = lay(), ink = inkOn(T.bg), ui = '"Noto Sans TC", "Microsoft JhengHei", sans-serif';
    const box = (a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); x.fill(); };
    x.fillStyle = T.bg; x.fillRect(0, 0, 1200, 900);
    const u = 1040 / (L.w + 0.8), bx = 80, by = 80, bh = (L.h + 0.8) * u; box(bx, by + 10, 1040, bh, 22, 'rgba(0,0,0,.28)'); box(bx, by, 1040, bh, 22, T.shell);
    L.keys.forEach((q, i) => { const col = capColor(q, i), kx = bx + (q.x + 0.4) * u, ky = by + (q.y + 0.4) * u, w = q.w * u - 4, h = u - 4; box(kx, ky, w, h, 7, col); box(kx, ky, w, h, 7, 'rgba(0,0,0,.2)'); box(kx + 5, ky + 3, w - 10, h - 12, 6, col); x.fillStyle = inkOn(col); x.font = `700 ${q.label.length > 1 ? 13 : 20}px ${ui}`; x.fillText(q.label, kx + 11, ky + (q.label.length > 1 ? 20 : 25)); });
    let y = by + bh + 78; const sc = JUDGES.map((j) => [j.n, j.s(build.p, take)]);
    x.fillStyle = ink; x.font = `900 46px ${ui}`; x.fillText($('rsTitle').textContent, 80, y, 1040);
    x.font = `400 26px ${ui}`; x.fillText(`${nameOf()}，${words(acoustics(build.p))}`, 80, y + 46, 1040);
    sc.forEach(([n, s], i) => { x.fillStyle = ink; x.font = `800 54px "JetBrains Mono", monospace`; x.fillText(s, 80 + i * 260, y + 136); x.font = `700 24px ${ui}`; x.fillText(n, 80 + i * 260, y + 172); });
    x.font = `700 22px "JetBrains Mono", monospace`; x.textAlign = 'right'; x.fillText('type.sectools.tw', 1120, 870);
    c.toBlob((b) => download(b, 'keyboard.png'), 'image/png');
  }
  $('go').addEventListener('click', startTake); $('again').addEventListener('click', startTake); $('tkStop').addEventListener('click', cancelTake);
  $('replay').addEventListener('click', () => { if (demoTimers.length) stopReplay(); else { replay(take.ev); $('replay').textContent = '停止'; } });
  $('wav').addEventListener('click', wav); $('card').addEventListener('click', card);
  $('hear').addEventListener('click', demo);
  $('dice').addEventListener('click', () => { if (order) return; const L = build.p[LAYOUT]; setBuild({ p: PARTS.map((p) => Math.floor(Math.random() * p.opts.length)), t: Math.floor(Math.random() * THEMES.length), k: {} }); if (window.innerWidth < 600) build.p[LAYOUT] = L; change(); demo(); });
  $('stack').addEventListener('click', (e) => { const g = e.target.closest('.layer'); if (g) pickGroup(g.dataset.g); });
  $('slotA').addEventListener('click', () => pickSlot(0)); $('slotB').addEventListener('click', () => pickSlot(1));
  $('ofGo').addEventListener('click', startOrder); $('obGo').addEventListener('click', deliver); $('obQuit').addEventListener('click', endOrder);
  $('vol').value = Math.round(volume * 100);
  $('vol').addEventListener('input', () => { volume = $('vol').value / 100; if (out) out.gain.value = volume ** 1.6; try { localStorage.setItem('wordblade:kbvol', volume); } catch (e) { /* 無痕模式 */ } });
  $('vol').addEventListener('change', demo);
  $('unpaint').addEventListener('click', () => { build.k = {}; drawBoard(); drawPaint(); save(); });
  $('ask').addEventListener('click', () => {
    const url = `${SITE}#kb=${encBuild(build)}.${encTake(take)}`, text = `我組了一把鍵盤，聽聽看我敲的聲音，幫我打個分數：\n${url}`;
    $('rvLink').hidden = false; $('rvUrl').value = url; $('rvLine').href = lineUrl(text); $('rvCopy').onclick = () => copy(text, $('rvCopy'), '複製連結'); $('ask').textContent = '重新產生';
  });

  // ---------- 別人來評分 ----------
  const ITEMS = [['sound', '聲音'], ['look', '外觀'], ['hand', '敲打節奏']];
  const cleanText = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
  let raw = '';
  function openReview(b, t, kbPart) {
    setBuild(b); take = t; raw = kbPart; $('tryHint').hidden = true; mode = 'review'; document.body.dataset.view = 'review'; drawBoard(); drawMeter(); $('review').hidden = false;
    $('rvDesc').textContent = PARTS.filter((p) => p.id !== 'light').map((p) => `${p.name} ${p.opts[b.p[PARTS.indexOf(p)]][0]}`).join('，');
    $('rvPlay').hidden = !t;
  }
  function openReply(b, t, d) {
    openReview(b, t, ''); document.body.dataset.view = 'reply'; $('rvForm').hidden = true; $('reply').hidden = false; $('rvHead').textContent = `${d.name || '有人'}評了你的鍵盤`;
    const l = $('rpScores'); l.textContent = ''; ITEMS.forEach(([, n], i) => { const li = el('li'); li.append(el('strong', '', d.s[i]), el('span', '', `${n}（滿分 10）`)); l.appendChild(li); });
    $('rpText').textContent = d.text ? `「${d.text}」` : '';
  }
  ITEMS.forEach(([id]) => $('r_' + id).addEventListener('input', () => ($('o_' + id).textContent = $('r_' + id).value)));
  $('rvPlay').addEventListener('click', () => { if (demoTimers.length) stopReplay(); else { replay(take.ev); $('rvPlay').textContent = '停止'; } });
  $('rvForm').addEventListener('submit', (e) => {
    e.preventDefault(); const s = ITEMS.map(([id]) => Number($('r_' + id).value)), name = cleanText($('rvName').value, 16), text = cleanText($('rvText').value, 120);
    const url = `${SITE}#rv=${raw}~${toB64(new TextEncoder().encode([s.join(','), name, text].join('\n')))}`, msg = `我聽完你的鍵盤了，評分在這裡：\n${url}`;
    $('rpLink').hidden = false; $('rpUrl').value = url; $('rpLine').href = lineUrl(msg); $('rpCopy').onclick = () => copy(msg, $('rpCopy'), '複製回覆連結'); $('rpLink').scrollIntoView({ block: 'nearest' });
  });
  $('mine').addEventListener('click', () => { history.replaceState(null, '', location.pathname); location.reload(); });

  function route() {
    const m = /^#(kb|rv)=([\w-]{1,400})(?:\.([\w-]{1,1200}))?(?:~([\w-]{1,1200}))?$/.exec(location.hash);
    try {
      const b = m && decBuild(m[2]);
      if (b) {
        const t = m[3] ? decTake(m[3], b) : null;
        if (m[1] === 'rv' && m[4]) { const [s, name, text] = new TextDecoder().decode(fromB64(m[4])).split('\n'), n = s.split(',').map(Number); if (n.length === 3 && n.every((v) => v >= 1 && v <= 10)) { openReply(b, t, { s: n, name: cleanText(name, 16), text: cleanText(text, 120) }); return; } }
        openReview(b, t, location.hash.slice(4).split('~')[0]); return;
      }
    } catch (e) { /* 連結壞掉就當作沒有 */ }
    const broken = m || /^#(kb|rv)=/.test(location.hash);
    if (window.innerWidth < 600) build.p[LAYOUT] = 0;
    try { setBuild(decBuild(localStorage.getItem('wordblade:keyboard')) || build); } catch (e) { /* 沒有存檔 */ }
    change();
    if (broken) $('tkMsg').textContent = '這個連結不完整，請對方再傳一次。你也可以自己組一把。';
  }
  window.addEventListener('hashchange', () => location.reload());
  window.__kb = { ORDERS, PRESETS, okNeed, words, pi, get order() { return order; }, get build() { return build; }, get take() { return take; }, LAYOUTS, PARTS, acoustics, taste, synth, encTake, decTake };
  route();
})();
