/* 自訂單字頁：貼上單字 → 連結與 QR code */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const L = window.WBLists, KEY = 'wordblade:draft', hint = $('st').textContent;
  const EXAMPLE = 'library 圖書館\nhomework 功課\nclassmate 同學\nteacher 老師\nplayground 操場\ndictionary 字典\nimportant 重要的\nlook for 尋找';
  let words = [];
  function check() {
    const r = L.parse($('t').value);
    words = r.words;
    const msg = [];
    if (words.length) msg.push(`讀到 ${words.length} 個單字。`);
    if (r.over) msg.push(`一份最多 ${L.MAX_WORDS} 個，後面 ${r.over} 個沒有放進去。`);
    if (r.bad.length) msg.push(`這幾行看不懂，已略過：${r.bad.slice(0, 3).map((b) => b.slice(0, 20)).join('、')}${r.bad.length > 3 ? '……' : ''}`);
    $('st').textContent = msg.join('') || hint;
    $('st').classList.toggle('bad', r.bad.length > 0 || r.over > 0);
    $('go').disabled = !words.length;
    $('out').hidden = true;
    try { localStorage.setItem(KEY, JSON.stringify({ t: $('t').value, n: $('n').value, l: $('l').value })); } catch (e) { /* 無痕模式 */ }
  }
  function make() {
    if (!words.length) return;
    const title = $('n').value.trim(), url = L.link({ level: $('l').value, title: title || '自訂單字', words });
    $('u').value = url;
    $('pl').href = url.replace(L.SITE, '../game/');
    $('ln').href = 'https://line.me/R/share?text=' + encodeURIComponent(`${title || '英文單字'}（${words.length} 個單字）\n打開就能玩：\n${url}`);
    $('cp').textContent = '複製連結';
    // 內容太長時 QR code 會太密，手機掃不到，改請老師傳連結
    const ok = url.length <= 1400;
    $('qr').hidden = !ok; $('qr').textContent = '';
    if (ok) {
      const q = window.qrcode(0, 'L'); q.addData(url); q.make();
      const img = new Image(); img.src = q.createDataURL(6, 0); img.alt = '單字連結的 QR code'; $('qr').appendChild(img);
    }
    $('qn').textContent = ok ? '上課時可以把 QR code 投影出來給學生掃。' : '這份單字比較多，QR code 會太密掃不到，請直接傳連結。';
    $('out').hidden = false;
    $('out').scrollIntoView({ block: 'nearest' });
  }
  for (const id of ['t', 'n', 'l']) $(id).addEventListener('input', check);
  $('f').addEventListener('submit', make);
  $('ex').addEventListener('click', () => { if ($('t').value.trim() && !window.confirm('要用範例取代現在的內容嗎？')) return; $('t').value = EXAMPLE; $('n').value = '範例：學校生活'; check(); make(); });
  $('u').addEventListener('focus', () => $('u').select());
  $('cp').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('u').value); $('cp').textContent = '已複製'; }
    catch (e) { $('u').focus(); $('u').select(); }
  });
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { $('t').value = d.t; $('n').value = d.n; $('l').value = d.l; } } catch (e) { /* 沒有草稿 */ }
  check();
})();
