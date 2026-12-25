/* 單字表共用工具：解析老師貼上的單字、編成分享連結、產生每日挑戰題目 */
window.WBLists = (() => {
  'use strict';
  const SITE = 'https://type.sectools.tw/game/';
  const MAX_WORDS = 60, MAX_LEN = 40, MAX_MEANING = 30, MAX_TITLE = 24;
  const LEVELS = ['kids', 'teen', 'pro'];

  // 彎引號、長破折號、重音字母都換成一般鍵盤打得出來的字元
  const toAscii = (s) => String(s)
    .replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...')
    .replace(/[\u00c0-\u024f]/g, (c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

  function entry(w, m) {
    w = clean(toAscii(w), 200);
    if (!/^[\x20-\x7e]+$/.test(w) || !/[a-z0-9]/i.test(w) || w.length > MAX_LEN) return null;
    return { w, m: clean(m, MAX_MEANING) };
  }

  // 一行一個：「apple 蘋果」「apple,蘋果」「1. apple (n.) 蘋果」都可以
  function parse(text) {
    const words = [], bad = [], seen = new Set();
    for (const raw of String(text).split(/\r?\n/)) {
      const line = toAscii(raw).replace(/\u3000/g, ' ').trim();
      if (!line) continue;
      const body = line.replace(/^\d+\s*[.)、]\s*/, '');
      let w, m;
      const sep = body.match(/^([^\t,，=：]+?)\s*[\t,，=：]\s*(.*)$/);
      if (sep && /[^\x00-\x7f]/.test(sep[2])) { w = sep[1]; m = sep[2]; }
      else { const k = body.search(/[^\x00-\x7f]/); w = k < 0 ? body : body.slice(0, k); m = k < 0 ? '' : body.slice(k); }
      w = w.replace(/\s*[([]?\b(?:n|v|vt|vi|adj|adv|prep|conj|pron|phr)\.[)\]]?(?:\s*\/.*)?\s*$/i, '').replace(/[\s,:=([-]+$/, '');
      const e = entry(w, m);
      if (!e) { bad.push(raw.trim()); continue; }
      if (seen.has(e.w)) continue;
      seen.add(e.w); words.push(e);
    }
    return { words: words.slice(0, MAX_WORDS), bad, over: Math.max(0, words.length - MAX_WORDS) };
  }

  const b64 = (s) => { let r = ''; for (const b of new TextEncoder().encode(s)) r += String.fromCharCode(b); return btoa(r).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

  // 內容放在 # 後面，瀏覽器不會把它送到伺服器
  function link(list) {
    return SITE + '#list=' + b64([list.level, clean(list.title, MAX_TITLE), ...list.words.map((e) => e.w + '\t' + e.m)].join('\n'));
  }
  // 連結內容可能來自任何人，全部重新檢查
  function fromHash(hash) {
    const m = /^#list=([\w-]{1,12000})$/.exec(hash || '');
    if (!m) return null;
    try {
      const [level, title, ...rows] = unb64(m[1]).split('\n');
      const words = rows.slice(0, MAX_WORDS).map((r) => { const [w, mean] = r.split('\t'); return entry(w, mean); }).filter(Boolean);
      return words.length ? { level: LEVELS.includes(level) ? level : 'teen', title: clean(title, MAX_TITLE) || '自訂單字', words } : null;
    } catch (e) { return null; }
  }

  // 每日挑戰：以台灣日期當種子，同一天每個人的題目都一樣
  const today = (offset = 0) => new Date(Date.now() + 8 * 3600e3 + offset * 864e5).toISOString().slice(0, 10);
  function seeded(str) {
    let h = 2166136261;
    for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function draw(arr, n, rnd) { const a = arr.slice(), out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return out; }
  function daily(level, date = today()) {
    const W = window.WORDS, rnd = seeded(date + level);
    const plan = {
      kids: [[W.kids.w3, 5], [W.kids.w4, 5], [W.kids.w5, 5]],
      teen: [[W.teen.t1, 5], [W.teen.t2, 6], [W.teen.phrase, 4]],
      pro: [[W.pro.adv, 6], [W.pro.tech, 5], [W.pro.caps, 5]],
    }[level];
    const bosses = { kids: W.kids.boss, teen: W.teen.boss0.concat(W.teen.boss1), pro: W.pro.boss }[level];
    return { date, level, words: plan.flatMap(([p, n]) => draw(p, n, rnd)), boss: draw(bosses, 2, rnd), theme: Math.floor(rnd() * 5) };
  }

  return { SITE, MAX_WORDS, MAX_TITLE, LEVELS, parse, link, fromHash, daily, today };
})();
