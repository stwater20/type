// Word Blade 單字庫：w = 英文，m = 中文字義
// 依學習階段分成三條路線：kids（國小）、teen（國中）、pro（高手）
(function () {
  // 格式：英文:中文, 英文:中文 ...（高手路線的句子含逗號，改用「|」分隔）
  const parse = (s, sep = ',') =>
    s.trim().split(sep === ',' ? /\s*,\s*/ : /\s*\|\s*/).filter(Boolean).map((pair) => {
      const i = pair.lastIndexOf('::');
      const j = i >= 0 ? i : pair.indexOf(':');
      const w = pair.slice(0, j).trim();
      const m = pair.slice(j + (i >= 0 ? 2 : 1)).trim();
      return { w, m };
    });
  const lower = (list) => list.map((e) => ({ w: e.w.toLowerCase(), m: e.m }));

  // ---------------- 國小 ----------------
  const kids = {
    letters: lower(parse(`
      a:apple 蘋果, b:ball 球, c:cat 貓, d:dog 狗, e:egg 蛋, f:fish 魚, g:girl 女孩, h:hat 帽子, i:ice 冰,
      j:jam 果醬, k:kite 風箏, l:lion 獅子, m:moon 月亮, n:nose 鼻子, o:orange 柳橙, p:pig 豬, q:queen 女王,
      r:rabbit 兔子, s:sun 太陽, t:tiger 老虎, u:umbrella 雨傘, v:van 廂型車, w:water 水, x:box 盒子（字尾是 x）,
      y:yoyo 溜溜球, z:zebra 斑馬
    `)),
    home: lower(parse(`a:apple 蘋果, s:sun 太陽, d:dog 狗, f:fish 魚, j:jam 果醬, k:kite 風箏, l:lion 獅子, g:girl 女孩, h:hat 帽子`)),
    w3: lower(parse(`
      cat:貓, dog:狗, pig:豬, cow:牛, sun:太陽, red:紅色, bed:床, box:盒子, cup:杯子, egg:蛋, hat:帽子, bag:書包,
      pen:筆, bus:公車, car:汽車, fan:電風扇, map:地圖, toy:玩具, boy:男孩, man:男人, arm:手臂, leg:腿, eye:眼睛,
      ear:耳朵, one:一, two:二, six:六, ten:十, yes:是, run:跑, sit:坐, eat:吃, big:大的, hot:熱的, sad:難過的,
      mom:媽媽, dad:爸爸, zoo:動物園, ant:螞蟻, bee:蜜蜂, owl:貓頭鷹, fox:狐狸, jet:噴射機, kid:小孩
    `)),
    w4: lower(parse(`
      fish:魚, bird:鳥, duck:鴨子, frog:青蛙, lion:獅子, bear:熊, book:書, desk:書桌, door:門, milk:牛奶, cake:蛋糕,
      ball:球, kite:風箏, tree:樹, rain:雨, snow:雪, star:星星, moon:月亮, blue:藍色, pink:粉紅色, five:五, four:四,
      nine:九, hand:手, foot:腳, nose:鼻子, face:臉, home:家, play:玩, jump:跳, swim:游泳, sing:唱歌, read:讀,
      cold:冷的, warm:溫暖的, baby:嬰兒, girl:女孩, ship:船, game:遊戲, rice:米飯, king:國王, gift:禮物
    `)),
    w5: lower(parse(`
      apple:蘋果, happy:快樂的, water:水, tiger:老虎, zebra:斑馬, horse:馬, sheep:綿羊, mouse:老鼠, panda:熊貓,
      juice:果汁, bread:麵包, candy:糖果, pizza:披薩, house:房子, chair:椅子, table:桌子, clock:時鐘, green:綠色,
      brown:咖啡色, white:白色, black:黑色, seven:七, eight:八, three:三, angry:生氣的, tired:累的, sunny:晴朗的,
      rainy:下雨的, cloud:雲, night:晚上, train:火車, plane:飛機, uncle:叔叔, watch:手錶, dress:洋裝, shirt:襯衫,
      shoes:鞋子, smile:微笑, teeth:牙齒, lemon:檸檬, puppy:小狗, robot:機器人
    `)),
    w6: lower(parse(`
      orange:柳橙, banana:香蕉, monkey:猴子, rabbit:兔子, turtle:烏龜, flower:花, school:學校, friend:朋友,
      sister:姊妹, mother:母親, father:父親, family:家人, yellow:黃色, purple:紫色, winter:冬天, summer:夏天,
      spring:春天, pencil:鉛筆, ruler:尺, eraser:橡皮擦, window:窗戶, garden:花園, doctor:醫生, dinner:晚餐,
      cookie:餅乾, tomato:番茄, potato:馬鈴薯, rocket:火箭, dragon:龍, parent:父母, teacher:老師, kitten:小貓
    `)),
    boss: lower(parse(`
      i like cats:我喜歡貓, good morning:早安, thank you:謝謝你, i love my mom:我愛我的媽媽, see you:再見,
      happy birthday:生日快樂, how are you:你好嗎, nice to meet you:很高興認識你, i am happy:我很快樂,
      open the door:打開門, sit down please:請坐下, i can swim:我會游泳, it is sunny:今天是晴天,
      we are friends:我們是朋友, let us play:我們來玩吧
    `)),
  };

  // ---------------- 國中 ----------------
  const teen = {
    t1: lower(parse(`
      ready:準備好的, about:關於, after:在…之後, again:再一次, early:早的, every:每個, front:前面, great:很棒的,
      group:團體, heavy:重的, large:大的, learn:學習, maybe:也許, money:錢, music:音樂, never:從不, often:常常,
      other:其他的, place:地方, quiet:安靜的, right:正確的, river:河流, sound:聲音, sport:運動, story:故事,
      today:今天, under:在…之下, until:直到, visit:拜訪, voice:嗓音, world:世界, write:寫, wrong:錯的,
      young:年輕的, enjoy:享受, guess:猜, laugh:笑, spend:花費, catch:抓住, alone:獨自, brave:勇敢的,
      smart:聰明的, sweet:甜的, thank:感謝, worry:擔心, build:建造, carry:攜帶, plant:植物, enter:進入
    `)),
    t2: lower(parse(`
      already:已經, between:在…之間, believe:相信, careful:小心的, country:國家, culture:文化, decide:決定,
      dollar:元, during:在…期間, enough:足夠的, example:例子, finally:最後, foreign:外國的, forget:忘記,
      future:未來, history:歷史, holiday:假日, however:然而, improve:改善, inside:在裡面, invite:邀請,
      kitchen:廚房, library:圖書館, machine:機器, message:訊息, minute:分鐘, natural:自然的, nothing:沒有東西,
      outside:在外面, perhaps:或許, popular:受歡迎的, prepare:準備, problem:問題, protect:保護, quickly:快速地,
      receive:收到, science:科學, several:幾個, special:特別的, station:車站, student:學生, subject:科目,
      success:成功, through:穿過, traffic:交通, usually:通常, village:村莊, weather:天氣, without:沒有, worried:擔心的
    `)),
    t3: lower(parse(`
      adventure:冒險, beautiful:美麗的, community:社區, condition:情況, celebrate:慶祝, chocolate:巧克力,
      classmate:同學, convenient:方便的, dangerous:危險的, delicious:美味的, difference:差異, education:教育,
      encourage:鼓勵, environment:環境, everything:每件事, experience:經驗, important:重要的, interesting:有趣的,
      invention:發明, knowledge:知識, necessary:必要的, newspaper:報紙, opportunity:機會, population:人口,
      possible:可能的, president:總統, recently:最近, restaurant:餐廳, scientist:科學家, situation:情況,
      temperature:溫度, tradition:傳統, understand:了解, vacation:假期, vegetable:蔬菜, volunteer:志工,
      wonderful:極好的, yesterday:昨天, competition:比賽, information:資訊, exercise:運動, suddenly:突然地
    `)),
    phrase: lower(parse(`
      look for:尋找, get up:起床, take care:保重, give up:放棄, pick up:撿起, turn on:打開, turn off:關掉,
      be good at:擅長, look forward to:期待, as soon as:一…就…, in front of:在…前面, a lot of:很多,
      because of:因為, instead of:而不是, at least:至少, on time:準時, find out:發現, take a walk:散步,
      come true:實現, make friends:交朋友, of course:當然, right now:現在立刻, all day:整天, wake up:醒來
    `)),
    boss0: lower(parse(`
      never give up:永不放棄, practice makes perfect:熟能生巧, time is money:時間就是金錢, you can do it:你做得到,
      every day counts:每一天都重要, dream big:勇敢做大夢, slow and steady:穩扎穩打, keep going:繼續前進,
      no pain no gain:一分耕耘一分收穫, just do it:做就對了, better late than never:遲做總比不做好
    `)),
    boss1: lower(parse(`
      knowledge is power:知識就是力量, the early bird catches the worm:早起的鳥兒有蟲吃,
      actions speak louder than words:行動勝於言語, where there is a will there is a way:有志者事竟成,
      fortune favors the bold:天佑勇者, the pen is mightier than the sword:筆比劍更有力,
      honesty is the best policy:誠實為上策, all roads lead to rome:條條大路通羅馬,
      a friend in need is a friend indeed:患難見真情, rome was not built in a day:羅馬不是一天造成的
    `)),
  };

  // ---------------- 高手 ----------------
  const pro = {
    adv: lower(parse(`
      ambiguous:模稜兩可的, benevolent:仁慈的, catastrophe:大災難, deliberate:故意的, eloquent:有說服力的,
      ephemeral:短暫的, exquisite:精緻的, formidable:令人敬畏的, gregarious:愛社交的, hypothesis:假說,
      inevitable:不可避免的, juxtapose:並列, labyrinth:迷宮, meticulous:一絲不苟的, nostalgia:懷舊,
      oblivious:渾然不覺的, paradigm:典範, resilience:韌性, serendipity:意外的驚喜, spontaneous:自發的,
      tenacious:堅韌的, ubiquitous:無所不在的, vulnerable:脆弱的, whimsical:異想天開的, zealous:熱心的,
      quintessential:典型的, magnificent:壯麗的, phenomenon:現象, sophisticated:精密的, conscientious:認真負責的
    `)),
    tech: lower(parse(`
      algorithm:演算法, encryption:加密, firewall:防火牆, asynchronous:非同步的, bandwidth:頻寬, compiler:編譯器,
      database:資料庫, framework:框架, protocol:協定, recursion:遞迴, variable:變數, function:函式,
      interface:介面, iteration:迭代, polymorphism:多型, vulnerability:漏洞, authentication:身分驗證,
      repository:儲存庫, middleware:中介軟體, latency:延遲, kernel:核心, cryptography:密碼學, debugger:除錯器
    `)),
    caps: parse(`
      Taiwan:台灣 | Taipei:台北 | Tokyo:東京 | London:倫敦 | Python:Python 語言 | JavaScript:JavaScript 語言 |
      GitHub:GitHub | iPhone:iPhone | Einstein:愛因斯坦 | Shakespeare:莎士比亞 | New York:紐約 |
      don't:不要 | can't:不能 | won't:不會 | it's:它是 | I'm:我是 | you're:你是 | e-mail:電子郵件 |
      Wi-Fi:無線網路 | Hello!:哈囉！ | Why?:為什麼？ | Mr. Smith:史密斯先生 | Dr. Who:神秘博士 |
      U.S.A.:美國 | 9:30 a.m.::早上九點半 | 100%:百分之百 | 3.14:圓周率 | x = 42:x 等於 42
    `, '|'),
    boss: parse(`
      Stay hungry, stay foolish.:求知若飢，虛心若愚。 | To be, or not to be.:生存還是毀滅。 |
      I think, therefore I am.:我思故我在。 | Talk is cheap. Show me the code.:空談無益，給我看程式碼。 |
      Simplicity is the ultimate sophistication.:簡單是終極的複雜。 |
      Imagination is more important than knowledge.:想像力比知識更重要。 |
      The only way to do great work is to love what you do.:做出偉大工作的唯一方法，是熱愛你做的事。 |
      Life is like riding a bicycle.:人生就像騎腳踏車。 | Hello, World!:哈囉，世界！ |
      Done is better than perfect.:完成比完美更重要。 | Fortune favors the bold.:天佑勇者。 |
      Be the change you wish to see in the world.:成為你想在世界上看到的改變。
    `, '|'),
  };

  window.WORDS = { kids, teen, pro };
})();
