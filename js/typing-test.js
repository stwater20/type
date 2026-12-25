/* 英文打字速度測試 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const SENTENCES = [
    'The bus was late this morning, so we walked to school in the rain.',
    'My grandmother keeps a small garden behind her house in the hills.',
    'Please turn off the lights before you leave the room.',
    'He opened the old box and found a letter from his brother.',
    'On weekends the night market fills with music, smoke and hungry people.',
    'She reads one chapter every evening and writes down new words.',
    'The train follows the coast, and you can see the ocean from every window.',
    'We planned to climb the mountain, but the weather changed at noon.',
    'A good cup of tea needs hot water, fresh leaves and a little time.',
    'Our team lost the first game and won the next four.',
    'The library is quiet on Mondays, which makes it a good place to study.',
    'If you want to learn a song, start with the slow parts.',
    'They painted the kitchen yellow because the winter felt too long.',
    'The dog waited by the door until everyone came home.',
    'Keep your eyes on the screen and let your fingers find the keys.',
    'Last summer I learned how to swim, cook rice and fix a bicycle.',
    'The shop on the corner sells bread, stamps and very strong coffee.',
    'Nobody noticed the small bird sitting on top of the clock.',
    'It takes about ten minutes to walk from the station to the museum.',
    'When the storm passed, the whole street came outside to help.',
    'Write the date at the top of the page and your name below it.',
    'The teacher asked a simple question, and the class went silent.',
    'I forgot my umbrella, but a stranger shared hers with me.',
    'Every morning the baker starts work while the city is still asleep.',
  ];
  let mins = 1, text = '', spans = [], start = 0, timer = 0, done = false, keys = 0, wrong = 0, prev = '', miss = {}, last = null;
  const inp = $('inp');
  const store = { get() { try { return JSON.parse(localStorage.getItem('wordblade:test')) || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem('wordblade:test', JSON.stringify(v)); } catch (e) { /* 無痕模式 */ } } };

  function passage() {
    const out = [];
    let lastS = '';
    while (out.join(' ').length < mins * 900) {
      const a = SENTENCES.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      if (a[0] === lastS) a.push(a.shift());
      out.push(...a); lastS = a[a.length - 1];
    }
    return out.join(' ');
  }
  function reset(focus) {
    clearInterval(timer); timer = 0; start = 0; done = false; keys = wrong = 0; prev = ''; miss = {};
    text = passage(); inp.value = ''; inp.disabled = false;
    const box = $('text'), frag = document.createDocumentFragment();
    box.textContent = ''; box.scrollTop = 0; spans = [];
    // 以單字為單位包起來，換行時不會把一個字拆開
    for (const word of text.split(/(?<= )/)) {
      const w = document.createElement('span'); w.style.display = 'inline';
      for (const c of word) { const s = document.createElement('span'); s.textContent = c; spans.push(s); w.appendChild(s); }
      frag.appendChild(w);
    }
    box.appendChild(frag); spans[0].className = 'cur';
    $('res').hidden = true; $('time').textContent = `${mins}:00`; $('wpm').textContent = '0'; $('acc').textContent = '100%';
    if (focus) inp.focus({ preventScroll: true });
  }
  const good = () => { let n = 0; for (let i = 0; i < prev.length; i++) if (prev[i] === text[i]) n++; return n; };
  const accuracy = () => (keys ? Math.round((1 - wrong / keys) * 1000) / 10 : 100);
  const speed = (sec) => Math.round(good() / 5 / (sec / 60));
  function tick() {
    const el = (performance.now() - start) / 1000, left = Math.max(0, mins * 60 - el);
    const s = Math.ceil(left);
    $('time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (el > 2) $('wpm').textContent = speed(el);
    $('acc').textContent = accuracy() + '%';
    if (left <= 0) finish();
  }
  function finish() {
    clearInterval(timer); done = true; inp.disabled = true;
    const w = speed(mins * 60), a = accuracy(), all = store.get(), old = all[mins] || 0;
    if (w > old) { all[mins] = w; store.set(all); }
    last = { w, a };
    $('wpm').textContent = w; $('acc').textContent = a + '%';
    $('rh').textContent = `${w} WPM，正確率 ${a}%`;
    $('rp').textContent = !old ? `這是你第一次的 ${mins} 分鐘成績，下次會拿來比較。` : w > old ? `比之前最好的 ${old} WPM 快了 ${w - old}。` : `你的 ${mins} 分鐘最佳成績是 ${old} WPM。`;
    const bad = Object.entries(miss).sort((x, y) => y[1] - x[1]).slice(0, 4);
    $('rk').textContent = bad.length ? '最常打錯：' + bad.map(([k, n]) => `${k === ' ' ? '空白' : k}（${n} 次）`).join('、') : '';
    const t = w < 25 ? ['kids', '從指法開始練'] : w < 45 ? ['teen', '用單字打怪加速'] : ['pro', '挑戰高手路線'];
    $('tr').href = '../game/?track=' + t[0]; $('tr').textContent = t[1];
    $('sh').textContent = '複製成績';
    $('res').hidden = false; $('res').focus({ preventScroll: true }); $('res').scrollIntoView({ block: 'nearest' });
  }
  inp.addEventListener('input', (e) => {
    if (done) return;
    if (/[^\x00-\x7f\u2018\u2019\u201c\u201d]/.test(inp.value)) {
      $('msg').textContent = '偵測到中文輸入，請切換成英文輸入法。'; $('msg').classList.add('bad');
      if (!e.isComposing) inp.value = prev;
      return;
    }
    $('msg').textContent = '打錯可以按 Backspace 修改。'; $('msg').classList.remove('bad');
    let v = inp.value.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
    // 一次多出很多字元代表貼上，不算成績
    if (v.length - prev.length > 20) { inp.value = prev; return; }
    v = v.slice(0, text.length);
    if (!start && v) { start = performance.now(); timer = setInterval(tick, 200); }
    for (let i = prev.length; i < v.length; i++) { keys++; if (v[i] !== text[i]) { wrong++; miss[text[i]] = (miss[text[i]] || 0) + 1; } }
    let from = 0; const min = Math.min(prev.length, v.length);
    while (from < min && prev[from] === v[from]) from++;
    for (let i = from; i <= Math.min(Math.max(prev.length, v.length), spans.length - 1); i++) spans[i].className = i < v.length ? (v[i] === text[i] ? 'ok' : 'no') : i === v.length ? 'cur' : '';
    prev = v;
    const cur = spans[Math.min(v.length, spans.length - 1)], box = $('text'), lh = parseFloat(getComputedStyle(box).lineHeight);
    box.scrollTop = Math.max(0, Math.round((cur.offsetTop - lh) / lh) * lh);
  });
  inp.addEventListener('paste', (e) => e.preventDefault());
  // 游標固定在最後面，避免點到中間後從中間插入
  const toEnd = () => { const n = inp.value.length; try { inp.setSelectionRange(n, n); } catch (e) { /* 部分瀏覽器不支援 */ } };
  for (const ev of ['focus', 'click', 'keydown']) inp.addEventListener(ev, toEnd);
  $('mins').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; mins = Number(b.dataset.m); for (const x of $('mins').children) x.setAttribute('aria-pressed', String(x === b)); reset(true); });
  $('re').addEventListener('click', () => reset(true));
  $('ag').addEventListener('click', () => { reset(true); document.querySelector('.paper').scrollIntoView({ block: 'center' }); });
  $('sh').addEventListener('click', async () => {
    const t = `我的英文打字速度是 ${last.w} WPM，正確率 ${last.a}%（${mins} 分鐘測試）\n你也測測看：https://type.sectools.tw/typing-test/`;
    try { await navigator.clipboard.writeText(t); $('sh').textContent = '已複製'; } catch (e) { window.prompt('複製這段文字：', t); }
  });
  reset(false);
})();
