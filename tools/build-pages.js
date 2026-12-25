// 產生說明頁與工具頁。改了單字庫或這裡的文字後執行：node tools/build-pages.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), SITE = 'https://type.sectools.tw/';
global.window = {}; (0, eval)(fs.readFileSync(path.join(root, 'js/words.js'), 'utf8'));
const W = window.WORDS;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const NAV = [['', '鍵盤工坊'], ['game', '打字遊戲'], ['elementary', '國小英打'], ['junior-high', '國中單字'], ['typing-test', '速度測試'], ['custom', '自訂單字']];
const FONTS = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700;800&family=Noto+Sans+TC:wght@400;700;900&family=Silkscreen:wght@400;700&display=swap';

const words = (list) => `<ul class="words">${list.map((e) => `<li><b>${esc(e.w)}</b><span>${esc(e.m)}</span></li>`).join('')}</ul>`;
const faqHtml = (faq) => faq.map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join('\n');

function page({ slug, title, h1, desc, lead, body, faq, app, css = '', wrapFaq = false, scripts = '', head = '', after = '', image = 'og-image.png' }) {
  const url = SITE + (slug && slug + '/'), up = slug ? '../' : '';
  const ld = slug ? [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: '鍵盤工坊', item: SITE }, { '@type': 'ListItem', position: 2, name: h1, item: url }] }] : [];
  if (app) ld.push({ '@context': 'https://schema.org', '@type': 'WebApplication', name: app, url, description: desc, inLanguage: 'zh-TW', applicationCategory: 'EducationalApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'TWD' } });
  if (faq) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
  const html = `<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head}<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0d1330">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${slug ? 'Word Blade 字刃勇者' : '鍵盤工坊'}">
<meta property="og:locale" content="zh_TW">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}${image}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
<link rel="stylesheet" href="${up}pages.css">${css}
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="${up || './'}">鍵盤工坊</a>
  <nav aria-label="網站">${NAV.slice(1).map(([s, t]) => `<a href="${up}${s}/"${s === slug ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
</div></header>
<main class="wrap">
<h1>${h1}</h1>
<p class="lead">${lead}</p>
${body}
${after}${wrapFaq ? '<section class="about faq">' : ''}${faq ? `<h2>常見問題</h2>\n${faqHtml(faq)}` : ''}${wrapFaq ? '</section>' : ''}
</main>
<footer class="foot"><div class="wrap">${slug ? '<a href="../">鍵盤工坊</a><a href="../game/">打字遊戲</a>' : '<a href="game/">打字遊戲</a>'}<span>由 <a href="https://sectools.tw/">SecTools.tw</a> 製作</span><a href="https://sectools.tw/support">小額贊助</a></div></footer>
${scripts}
</body>
</html>
`;
  fs.mkdirSync(path.join(root, slug), { recursive: true });
  fs.writeFileSync(path.join(root, slug, 'index.html'), html);
}

// ---------- 國小 ----------
const COL = ['#ff8fa3', '#ffb86b', '#ffe06b', '#8be38b', '#6bd6ff', '#9d8bff', '#d98bff', '#ff8bd0'];
const FING = ['1qaz', '2wsx', '3edc', '45rtfgvb', '67yuhjnm', '8ik,', '9ol.', "0p;/"];
const key = (c) => `<i style="--c:${COL[FING.findIndex((s) => s.includes(c))]}"${'fj'.includes(c) ? ' class="f"' : ''}>${c}</i>`;
const board = ['1234567890', 'qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'].map((r) => `<div>${[...r].map(key).join('')}</div>`).join('');
page({
  slug: 'elementary', h1: '國小英打練習，從第一個字母開始',
  title: '國小英打練習｜指法圖、字母到單字的免費打字遊戲',
  desc: '給國小學生的免費英打練習。附彩色指法圖、五關練習順序和 160 個常用單字表，用打怪遊戲從基本列字母練到六個字母的單字。',
  lead: '孩子剛學英打時，最難的是記住每個鍵用哪根手指。這裡把手指分成八種顏色，遊戲畫面會亮出下一個鍵，照著顏色按就好。',
  body: `<div class="row"><a class="btn main" href="../game/?track=kids">開始國小路線</a><a class="btn" href="../game/?daily=kids">玩今天的挑戰</a></div>
<h2>哪根手指按哪個鍵</h2>
<p>兩手食指放在 F 和 J，這兩個鍵上有小凸起，不用看也摸得到。其他手指依序放在旁邊，按完別的鍵就回到原位。</p>
<div class="scroll"><div class="keys" role="img" aria-label="鍵盤指法圖，同色的鍵用同一根手指">${board}</div></div>
<div class="scroll"><table><thead><tr><th>手指</th><th>左手負責</th><th>右手負責</th></tr></thead><tbody>
<tr><td>食指</td><td>4 5 R T F G V B</td><td>6 7 Y U H J N M</td></tr>
<tr><td>中指</td><td>3 E D C</td><td>8 I K ,</td></tr>
<tr><td>無名指</td><td>2 W S X</td><td>9 O L .</td></tr>
<tr><td>小指</td><td>1 Q A Z</td><td>0 P ; /</td></tr>
<tr><td>大拇指</td><td colspan="2">空白鍵</td></tr></tbody></table></div>
<h2>五關的練習順序</h2>
<p>一關練熟再往下。正確率到 92% 以上會拿到三顆星，可以把三顆星當成進下一關的標準。</p>
<div class="scroll"><table><thead><tr><th>關卡</th><th>練什麼</th><th>打得好的樣子</th></tr></thead><tbody>
<tr><td>1 晨光森林</td><td>手指放著不動就能按到的字母</td><td>不低頭看鍵盤</td></tr>
<tr><td>2 月影沼澤</td><td>26 個字母和三個字母的單字</td><td>手指按完會回到原位</td></tr>
<tr><td>3 冰晶洞窟</td><td>三到四個字母的單字</td><td>整個字一口氣打完</td></tr>
<tr><td>4 熔岩山脈</td><td>四到五個字母的單字</td><td>打錯時不慌張</td></tr>
<tr><td>5 暗影城堡</td><td>五到六個字母的單字</td><td>節奏平均，不會忽快忽慢</td></tr></tbody></table></div>
<h2>三個字母的單字</h2>${words(W.kids.w3)}
<h2>四個字母的單字</h2>${words(W.kids.w4)}
<h2>五個字母的單字</h2>${words(W.kids.w5)}
<h2>六個字母以上的單字</h2>${words(W.kids.w6)}`,
  faq: [
    ['一天要練多久？', '一次十分鐘左右就夠，每天練比週末一次練很久有效。一關大約幾分鐘，打兩三關剛好。'],
    ['先求快還是先求準？', '先求準。用對手指而且少打錯，速度會慢慢跟上。遊戲的怪物會配合孩子的速度，打得慢也不會被追著跑。'],
    ['平板可以練嗎？', '平板能玩，但是練不到指法。想學正確的手指位置，請接實體鍵盤。'],
    ['學校教的單字可以放進來嗎？', '可以。到<a href="../custom/">自訂單字</a>貼上課本的單字，就會變成一關。'],
  ],
});

// ---------- 國中 ----------
const teenCount = W.teen.t1.length + W.teen.t2.length + W.teen.t3.length;
page({
  slug: 'junior-high', h1: '國中英文單字，邊打邊背',
  title: '國中英文單字打字練習｜常用單字、片語與諺語免費背單字遊戲',
  desc: `用打字背國中英文單字。收錄 ${teenCount} 個常用單字、${W.teen.phrase.length} 個片語和英文諺語，全部附中文，打錯的字會自動收進錯字複習。`,
  lead: '把單字一個字母一個字母打出來，拼字會比只用看的記得牢。遊戲裡每隻怪物都帶著單字和中文，打錯的字會自動收起來讓你再練。',
  body: `<div class="row"><a class="btn main" href="../game/?track=teen">開始國中路線</a><a class="btn" href="../game/?daily=teen">玩今天的挑戰</a></div>
<h2>怎麼用來準備考試</h2>
<p>先從下面的表把不熟的字看一遍，再進遊戲打。打錯的字會收進首頁的「錯字複習」，下次完整打對才會移除。複習時可以到設定關掉中文字義，試試看還記不記得意思。</p>
<p>要考課本某一課的單字，就到<a href="../custom/">自訂單字</a>貼上那一課，做成自己的關卡。</p>
<h2>四到五個字母</h2>${words(W.teen.t1)}
<h2>六到八個字母</h2>${words(W.teen.t2)}
<h2>更長的單字</h2>${words(W.teen.t3)}
<h2>常用片語</h2>${words(W.teen.phrase)}
<h2>英文諺語</h2><p>這些是國中路線魔王會用的句子。</p>${words(W.teen.boss0.concat(W.teen.boss1))}`,
  faq: [
    ['這是官方的會考單字表嗎？', '不是。這份表是本站挑選的國中常用單字，不是教育部公布的字表，數量也比較少。準備考試請以學校教材為主。'],
    ['打字真的能幫助背單字嗎？', '打字會逼你拼出每一個字母，對拼字有幫助。單字的用法和語意還是要靠閱讀和造句。'],
    ['打錯的單字存在哪裡？', '存在你自己的瀏覽器裡，不會上傳。換電腦或清除瀏覽資料後就會不見。'],
  ],
});

// ---------- 自訂單字 ----------
page({
  slug: 'custom', h1: '把課本單字變成打怪遊戲', app: '字刃勇者自訂單字',
  title: '自訂單字打字遊戲｜貼上單字產生連結與 QR code，老師出題免註冊',
  desc: '老師和家長的免費出題工具。貼上課本單字，馬上產生連結和 QR code，學生打開就能用這份單字打怪，不需要帳號。',
  lead: '貼上單字，拿到一個連結和 QR code。學生打開就能玩，雙方都不用註冊。',
  body: `<form id="f" onsubmit="return false">
<label for="t">單字，一行一個</label>
<textarea id="t" spellcheck="false" placeholder="apple 蘋果&#10;ice cream 冰淇淋&#10;look forward to 期待"></textarea>
<p id="st" class="status" role="status">英文在前、中文在後，中文可以不填。從 Excel 或 Word 直接貼上也可以。</p>
<div class="two"><div><label for="n">名稱</label><input id="n" type="text" maxlength="24" placeholder="例如：七年級第三課"></div>
<div><label for="l">怪物速度</label><select id="l"><option value="kids">慢，國小或剛開始練</option><option value="teen" selected>中等，國中</option><option value="pro">快，而且大小寫和標點都要打對</option></select></div></div>
<div class="row"><button id="go" class="btn main" type="submit" disabled>產生連結</button><button id="ex" class="btn" type="button">先放範例看看</button></div>
</form>
<section id="out" class="out" hidden aria-label="分享連結">
<div id="qr" class="qr"></div>
<div><label for="u" style="margin-top:0">給學生的連結</label><input id="u" type="text" readonly>
<div class="row"><button id="cp" class="btn main" type="button">複製連結</button><a id="ln" class="btn" target="_blank" rel="noopener noreferrer">傳到 LINE</a><a id="pl" class="btn" target="_blank" rel="noopener">自己先玩</a></div>
<p id="qn" class="note">上課時可以把 QR code 投影出來給學生掃。</p></div>
</section>
<h2>上課可以怎麼用</h2>
<p>課前把這一課的單字做成連結，傳到班級群組當預習。學生開始前會先看到完整的單字表，看完再進關卡。</p>
<p>上課前五分鐘投影連結，讓大家打同一份單字，最後比正確率。結算畫面會列出每個人打錯的字，可以直接再練一次。</p>`,
  faq: [
    ['單字會存到你們的伺服器嗎？', '不會。單字全部寫在連結裡，打開連結的人才看得到。請不要放學生姓名這類個人資料。'],
    ['可以事後修改嗎？', '不能改已經發出去的連結。修改單字後重新產生一個就好，這一頁會記住你上次貼的內容。'],
    ['看得到學生的成績嗎？', '目前沒有成績回報。學生可以用結算畫面的「分享成績」把圖卡傳給老師。'],
    ['最多可以放幾個單字？', '一份最多 60 個。一堂課建議 10 到 20 個，學生大約幾分鐘可以打完。'],
  ],
  scripts: '<script src="../js/lists.js"></script>\n<script src="../js/qrcode.js"></script>\n<script src="../js/custom.js"></script>',
});

// ---------- 速度測試 ----------
page({
  slug: 'typing-test', h1: '英文打字速度測試', app: '英文打字速度測試',
  title: '英文打字速度測試｜1 分鐘測 WPM 與正確率，免費線上英打測驗',
  desc: '免費線上英文打字速度測試，可選 1、3、5 分鐘。即時顯示 WPM 和正確率，測完告訴你最常打錯的鍵，不用註冊。',
  lead: '點一下文章就能開始打，打下第一個字母才會計時。',
  body: `<div class="row"><div class="seg" id="mins" role="group" aria-label="測驗時間"><button type="button" data-m="1" aria-pressed="true">1 分鐘</button><button type="button" data-m="3" aria-pressed="false">3 分鐘</button><button type="button" data-m="5" aria-pressed="false">5 分鐘</button></div><button id="re" class="btn" type="button">換一篇重來</button></div>
<div class="stats"><div><b id="time">1:00</b><span>剩餘時間</span></div><div><b id="wpm">0</b><span>WPM</span></div><div><b id="acc">100%</b><span>正確率</span></div></div>
<div class="paper"><div id="text" class="text" aria-hidden="true"></div><input id="inp" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="en" aria-label="在這裡輸入文章"></div>
<p id="msg" class="status" role="status">打錯可以按 Backspace 修改。</p>
<section id="res" class="result" hidden tabindex="-1"><h2 id="rh"></h2><p id="rp"></p><p id="rk" class="note"></p><div class="row"><button id="ag" class="btn main" type="button">再測一次</button><a id="tr" class="btn"></a><button id="sh" class="btn" type="button">複製成績</button></div></section>
<h2>WPM 怎麼算</h2>
<p>WPM 是每分鐘打幾個英文字。英打測驗習慣把五個字元（包含空白）算成一個字，所以一分鐘正確打出 200 個字元就是 40 WPM。這裡只計算最後留在畫面上而且正確的字元。</p>
<p>正確率則是把每一次按鍵都算進去，打錯後就算改回來也會扣，這樣比較看得出手指穩不穩。</p>
<h2>測完要練什麼</h2>
<div class="scroll"><table><thead><tr><th>你的速度</th><th>建議</th></tr></thead><tbody>
<tr><td>25 WPM 以下</td><td>先練指法，從<a href="../elementary/">國小路線</a>的字母開始，大人也適用</td></tr>
<tr><td>25 到 45 WPM</td><td>練常用單字和片語，玩<a href="../junior-high/">國中路線</a></td></tr>
<tr><td>45 WPM 以上</td><td>加上大小寫和標點，挑戰<a href="../game/?track=pro">高手路線</a></td></tr></tbody></table></div>`,
  faq: [
    ['為什麼打不出字？', '多半是中文輸入法還開著。按 Shift 或切換輸入法，改成英文再打。'],
    ['手機測得準嗎？', '可以測，但手機是用拇指打字，成績不能和鍵盤比。'],
    ['這個成績可以當檢定證明嗎？', '不行，這是自我練習用的測試。需要證書請報考正式的英打檢定。'],
  ],
  scripts: '<script src="../js/typing-test.js"></script>',
});

// ---------- 鍵盤工坊 ----------
const rate = (id, n) => `<label class="rate" style="font-weight:700"><span>${n}</span><input id="r_${id}" type="range" min="1" max="10" value="7"><output id="o_${id}">7</output></label>`;
const meter = (a, id, b) => `<span>${a}</span><div><i id="${id}"></i></div><span>${b}</span>`;
page({
  slug: '', h1: '組一把鍵盤，敲給人聽', app: '鍵盤工坊', wrapFaq: true, image: 'og-keyboard.png', css: '\n<link rel="stylesheet" href="keyboard.css">',
  // 以前首頁是遊戲，舊的分享連結和 QR code 要轉到新位置
  head: `<script>if (/[?&](track|daily|review)\\b/.test(location.search) || location.hash.startsWith('#list=')) location.replace('game/' + location.search + location.hash);</script>\n`,
  title: '鍵盤模擬器｜線上組一把機械鍵盤，試聽軸體與敲擊聲，自動評分',
  desc: '免費線上機械鍵盤模擬器。自己選外殼、定位板、軸體、鍵帽和填充，用真的鍵盤敲就能聽到聲音變化，敲 20 秒由四種口味的評審打分，也能傳給朋友評分。',
  lead: '換零件，聲音就跟著變。直接敲你手邊的鍵盤試試。',
  body: `<div id="presets" class="presets" role="group" aria-label="現成的組合"></div>
<section id="stage" class="stage">
<div id="orderBar" class="orderbar" hidden><b id="obWho"></b><ul id="obNeed"></ul><button id="obGo" class="btn main" type="button">交貨</button><button id="obQuit" class="btn" type="button">放棄</button></div>
<div id="takeBar" class="takebar" hidden><output id="tkTime">20</output><div id="tkText" class="tk-text"></div><button id="tkStop" class="btn" type="button">取消</button></div>
<div class="fit"><div id="board" class="board" role="img" aria-label="你組的鍵盤"><div id="keys"></div></div></div>
<p id="tryHint" class="tryhint"><span class="for-kb">現在就敲敲看你的鍵盤</span><span class="for-touch">點鍵盤上的鍵聽聲音</span></p>
</section>
<p id="tkMsg" class="status" role="status"></p>
<div class="bench">
<div class="cut"><svg id="stack" viewBox="6 22 176 216" aria-hidden="true"></svg><div id="tabs" class="tabs" role="tablist" aria-label="零件分類" aria-orientation="vertical"></div></div>
<div class="pick"><div id="parts" class="parts" role="tabpanel"></div>
<div id="paintbox" class="part paintbox"><h3>單顆鍵帽換色</h3><p id="paintHint" class="note"></p><div id="paint" class="dots"></div><button id="unpaint" class="link" type="button" hidden>全部恢復原色</button></div></div>
<aside class="side" aria-label="現在的聲音"><h2 id="tone"></h2><canvas id="wave" width="600" height="110" aria-hidden="true"></canvas>
<div class="meter">${meter('低沉', 'mPitch', '清脆')}${meter('安靜', 'mLoud', '大聲')}${meter('乾淨', 'mClean', '雜')}</div>
<button id="go" class="btn main" type="button">敲 20 秒，送去評分</button>
<div class="two"><button id="hear" class="btn" type="button">敲幾下</button><button id="dice" class="btn" type="button">隨機組</button></div>
<div class="ab"><div role="group" aria-label="兩把鍵盤比較"><button id="slotA" type="button">A</button><button id="slotB" type="button">B</button></div><p id="slotHint"></p></div>
<label class="vol"><span>音量</span><input id="vol" type="range" min="0" max="100"></label></aside>
</div>
<section id="result" class="result" hidden aria-label="評分結果"><h2 id="rsTitle"></h2><p id="rsSub"></p><ol id="judges" class="judges"></ol>
<div class="row"><button id="replay" class="btn" type="button">重播我敲的</button><button id="again" class="btn" type="button">再敲一次</button><button id="card" class="btn" type="button">下載圖卡</button><button id="wav" class="btn" type="button">下載錄音</button></div>
<div class="ask"><h2>想聽真人怎麼說？</h2><p>連結裡有這把鍵盤和你剛剛敲的 20 秒。對方不用註冊，聽完打分數，再把回覆連結傳給你。</p><button id="ask" class="btn main" type="button">產生評分連結</button>
<div id="rvLink" hidden><label for="rvUrl">評分連結</label><input id="rvUrl" type="text" readonly><div class="row"><button id="rvCopy" class="btn main" type="button">複製連結</button><a id="rvLine" class="btn" target="_blank" rel="noopener noreferrer">傳到 LINE</a></div></div></div></section>
<section id="review" hidden><h2 id="rvHead">幫這把鍵盤打分數</h2><p id="rvDesc" class="note"></p><button id="rvPlay" class="btn main" type="button">播放</button>
<form id="rvForm">${rate('sound', '聲音')}${rate('look', '外觀')}${rate('hand', '敲打節奏')}
<label for="rvName">你的名字（可以不填）</label><input id="rvName" type="text" maxlength="16"><label for="rvText">想說的話</label><input id="rvText" type="text" maxlength="120" placeholder="例如：空白鍵很穩，但整體可以再低沉一點">
<div class="row"><button class="btn main" type="submit">產生回覆連結</button></div></form>
<div id="rpLink" hidden><label for="rpUrl">把這個連結傳回去</label><input id="rpUrl" type="text" readonly><div class="row"><button id="rpCopy" class="btn main" type="button">複製回覆連結</button><a id="rpLine" class="btn" target="_blank" rel="noopener noreferrer">傳到 LINE</a></div></div>
<div id="reply" hidden><ul id="rpScores" class="scores"></ul><p id="rpText" class="quote"></p></div>
<div class="row"><button id="mine" class="btn" type="button">我也要組一把</button></div></section>`,
  faq: [
    ['這些聲音是真的鍵盤錄音嗎？', '不是，是用程式依零件特性即時合成的。它能讓你聽出軟定位板比較低沉、鋁殼比較亮這類方向上的差別，但不等於某一款真實產品的聲音，買之前還是要聽實機。'],
    ['分數怎麼來的？', '低沉派、清脆派和圖書館管理員只看聲音，分數代表這把在所有零件組合裡的位置，0 分是最不合，100 分是最合。速記員看手感、你的節奏和正確率。四位的口味互相衝突，沒有一把能全部滿分。'],
    ['評審是真人嗎？', '四位評審是自動計算的角色。想要真人意見，敲完後可以產生評分連結，傳給朋友或貼到鍵盤社團。'],
    ['我敲的內容會上傳嗎？', '不會上傳。但評分連結和重播會包含你按了哪些鍵，試打時請不要輸入密碼。'],
  ],
  after: `<section class="offer about" aria-labelledby="ofHead"><div><h2 id="ofHead"></h2><p id="ofSay" class="quote"></p><p id="ofWho" class="who"></p></div>
<div><p><b>條件</b><br><span id="ofNeed"></span></p><button id="ofGo" class="btn main" type="button">接單</button><p id="ofLog" class="note"></p></div></section>
`,
  scripts: '<script src="js/keyboard.js"></script>',
});

// ---------- 舊網址 /keyboard/ ----------
fs.writeFileSync(path.join(root, 'keyboard/index.html'), `<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>鍵盤工坊</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}">
<script>location.replace('../' + location.hash);</script><noscript><meta http-equiv="refresh" content="0; url=../"></noscript></head>
<body><a href="../">鍵盤工坊搬到首頁了</a></body></html>
`);

// ---------- sitemap ----------
const date = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${NAV.map(([s]) => (s ? s + '/' : '')).map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${date}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log('ok');
