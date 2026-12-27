/**
 * 劇情事件、線索條目、七日循環設定與記憶水晶資料
 */

export const DAILY_EVENTS = {
  1: {
    day: 1,
    title: '第 1 天 · 踏入沙漠的黎明',
    summary: '依照神秘來信的座標抵達未知沙漠邊緣，空氣熾熱卻靜得反常。',
    tint: 'rgba(255, 198, 92, 0.06)'
  },
  2: {
    day: 2,
    title: '第 2 天 · 記憶殘影與變動',
    summary: '商隊留下的微弱回音開始在風沙中迴盪。',
    tint: 'rgba(232, 168, 56, 0.1)'
  },
  3: {
    day: 3,
    title: '第 3 天 · 開啟古城深門',
    summary: '沙漠空氣逐漸帶著古代青銅與地下泉水的冷意。',
    tint: 'rgba(42, 157, 143, 0.12)'
  },
  4: {
    day: 4,
    title: '第 4 天 · 地下秘室甦醒',
    summary: '石碑上的古符文於黃昏長影下更顯清晰。',
    tint: 'rgba(217, 107, 39, 0.16)'
  },
  5: {
    day: 5,
    title: '第 5 天 · 星象偏移',
    summary: '白晝天色略顯深沉，地平線閃現微弱星芒。',
    tint: 'rgba(29, 45, 80, 0.22)'
  },
  6: {
    day: 6,
    title: '第 6 天 · 時間裂痕前兆',
    summary: '沙漠細沙偶爾違反重力漂浮，時間循環即將進入臨界點。',
    tint: 'rgba(74, 44, 109, 0.24)'
  },
  7: {
    day: 7,
    title: '第 7 天 · 消失的終焉與循環起點',
    summary: '「如果你收到這封信，請不要相信第七天。」',
    tint: 'rgba(245, 158, 11, 0.18)'
  }
};

export const CLUES = {
  clue_caravan_log: {
    clueId: 'clue_caravan_log',
    title: '商隊殘留日誌（來源：半埋馬車）',
    source: '半埋沙中的木製馬車',
    text: '殘頁紀錄：「第一日至第六日皆無異樣，然第七日拂曉之時，全體旅人遵石碑古訓——隨『☀ 日出』面向東方，經『⏳ 沙漏』之門進入『🏛 古城』，隨後再無音訊⋯⋯」'
  },
  clue_footprints: {
    clueId: 'clue_footprints',
    title: '沙地延伸腳印（來源：神秘腳印）',
    source: '沙漠入口中央沙地',
    text: '一排極新的探險靴印朝著「東（日出方位）」直行而去並憑空消失，靴底花紋竟然與你腳上的鞋一模一樣，彷彿你早就走過這條路。'
  },
  clue_stele_symbols: {
    clueId: 'clue_stele_symbols',
    title: '石碑銘文殘片（來源：古老石碑）',
    source: '古老石碑',
    text: '碑文刻著三段序次圖騰：「當晨光初升（太陽昇起），沙漏開始計時（七日沙漏），門扉為追尋者開啟（失落古城）。」底部羅盤槽需嵌入修復後的古代指南針。'
  },
  clue_dry_well: {
    clueId: 'clue_dry_well',
    title: '乾枯水井的反光（來源：乾枯水井）',
    source: '乾枯水井',
    text: '井底卡著一枚精緻的古代青銅齒輪，徒手無法取回，必須利用商隊遺留的帶鉤麻繩打撈。'
  },
  clue_hassan_hint: {
    clueId: 'clue_hassan_hint',
    title: '哈桑的市集陳列歌訣（來源：商人哈桑）',
    source: '失落的沙漠城市 · 哈桑',
    text: '哈桑唸起古城開市的古諺：「晨擺『🏺 彩繪陶罐』承露，午懸『🧣 織錦布幔』遮陽，午後陳『🍇 鮮甜椰棗水果』待客，暮燃『🪔 青銅夜燈』迎夜。」'
  },
  clue_sixth_day_records: {
    clueId: 'clue_sixth_day_records',
    title: '全城停擺在第六天的交易帳（來源：哈桑金幣交易）',
    source: '失落的沙漠城市 · 哈桑',
    text: '哈桑收下古代太陽金幣後低聲坦言：「每一輪市集的帳本都在『第 6 天』寫完最後一行；一旦來到『第 7 天』，所有住民都會連人帶記憶被清零消失。」'
  },
  clue_fountain_calendar: {
    clueId: 'clue_fountain_calendar',
    title: '噴泉池底的曆法刻文（來源：修復廣場噴泉）',
    source: '中央廣場噴泉',
    text: '泉水流淌沖淨池底石刻：「前六日水聲不絕，生活止於第六日（6）；第七日（7）天未明，城空無影。」'
  },
  clue_inn_diary: {
    clueId: 'clue_inn_diary',
    title: '七日旅館殘留日記（來源：旅館餐廳）',
    source: '七日旅館 · 餐廳木桌',
    text: '泛黃日記寫道：「今天是第一天。明天我們就能離開這裡。第七天到了。所有人都不見了。我又回到了第一天。」'
  },
  clue_guest_luggage: {
    clueId: 'clue_guest_luggage',
    title: '旅客行李與入住特徵錄（來源：旅館行李）',
    source: '七日旅館 · 行李牌',
    text: '行李牌記載四位代表日房客：第 1 日（背著全新行囊初抵沙漠的探險者）、第 3 日（指南針遺失在商隊者）、第 5 日（提幽藍古燈尋暗道者）、第 7 日（在沙暴把警告信寄回過去者）。'
  },
  clue_clock_passage: {
    clueId: 'clue_clock_passage',
    title: '掛鐘擺錘暗號（來源：修復牆上老掛鐘）',
    source: '七日旅館 · 老掛鐘',
    text: '掛鐘啟動後鐘箱內壁顯現刻字：「開啟地下市場的共鳴之門，須點亮『第 1 號、第 4 號、第 7 號』三扇客房（[1, 4, 7]）。」'
  },
  clue_amon_echo: {
    clueId: 'clue_amon_echo',
    title: '阿蒙的時間殘影警告（來源：七日旅館走廊）',
    source: '七日旅館 · 阿蒙殘影',
    text: '古代領袖阿蒙的殘影告知：「這座城市為了躲避毀滅而被封入七日輪迴，唯有在地下市場集齊交易代幣與記憶水晶，才能走向時間核心。」'
  },
  clue_oasis_water_origin: {
    clueId: 'clue_oasis_water_origin',
    title: '逆流時間之泉（來源：沙漠綠洲水車）',
    source: '沙漠綠洲 · 木質水車',
    text: '修通水車後水色透出時間波紋——這座綠洲的水源並非來自地下岩層，而是由「另一個時間點」倒流匯聚而來。'
  },
  clue_bridge_levels: {
    clueId: 'clue_bridge_levels',
    title: '石拱橋平衡水位刻字（來源：沙漠綠洲石拱橋）',
    source: '沙漠綠洲 · 石拱橋',
    text: '橋身欄杆明刻著排開水下石門的水位平衡法：「左閘二格（2）、中閘三格（3）、右閘一格（1）」。'
  },
  clue_plant_cycle: {
    clueId: 'clue_plant_cycle',
    title: '綠洲螢光植栽週期（來源：沙漠綠洲石拱橋）',
    source: '沙漠綠洲 · 石拱橋',
    text: '植物生長浮雕繪出完整循環：「初生嫩芽（sprout）→ 舒展葉脈（leaf）→ 螢光綻放（bloom）→ 凝結水光晶（crystal）」。'
  },
  clue_scale_weight: {
    clueId: 'clue_scale_weight',
    title: '時間交易砝碼帳（來源：地下市場交易帳冊）',
    source: '被埋藏的地下市場 · 帳冊',
    text: '帳頁註記：「欲取時間結晶碎片，須取三枚砝碼精準平分十三兩（2 + 4 + 7 = 13），少一分或多一厘皆無法開啟天秤暗格。」'
  },
  clue_market_cipher: {
    clueId: 'clue_market_cipher',
    title: '記憶保險櫃四位序號（來源：地下市場交易帳冊）',
    source: '被埋藏的地下市場 · 帳冊',
    text: '頁底蓋有交易印記：「第一（1）、第六（6）、第七（7）與第三（3）循環的交易總編碼（1673），鎖著無法抹除的星圖與記憶。」'
  },
  clue_altar_order: {
    clueId: 'clue_altar_order',
    title: '祭壇黃金雕像順序（來源：地下市場哈桑）',
    source: '被埋藏的地下市場 · 哈桑',
    text: '哈桑悄悄透露祭壇排位古訓：「智慧貓頭鷹（owl）居首，銳眼獵鷹（falcon）在側，守門胡狼（jackal）殿後。」'
  },
  clue_sun_angles: {
    clueId: 'clue_sun_angles',
    title: '太陽鏡面折射角度（來源：金字塔象形壁畫）',
    source: '沙漠金字塔 · 象形壁畫',
    text: '壁畫繪出光柱自天花板射入太陽盤後的理想折射：「左反射鏡 45°、右反射鏡 135°」，能同時映亮兩側能量槽。'
  },
  clue_four_statues: {
    clueId: 'clue_four_statues',
    title: '四守護獸與陵墓真相（來源：金字塔壁畫與石柱）',
    source: '沙漠金字塔 · 象形壁畫',
    text: '這座金字塔並非王室陵墓，而是調控時間流向的古代時間裝置！四座動物雕像須按「高天獵鷹 → 烈陽獅子 → 守門胡狼 → 重生聖甲蟲」排序喚醒。'
  },
  clue_pyramid_pillars: {
    clueId: 'clue_pyramid_pillars',
    title: '石柱三符號古訓（來源：太陽盤金光刻文）',
    source: '沙漠金字塔 · 石製太陽盤',
    text: '聚光之後石盤浮現三符文順序：「☀ 太陽 → ⚖ 天秤 → ⏳ 沙漏」，對應三組旋轉石柱的正確對齊。'
  },
  clue_mira_diaries: {
    clueId: 'clue_mira_diaries',
    title: '米拉的七本日記導讀（來源：圖書館管理員 米拉）',
    source: '失落的地下圖書館 · 米拉',
    text: '米拉說明：「書架上的日記須依第 1 日（初建時間沙漏）→ 第 3 日（記憶出現裂痕）→ 第 6 日（封存記憶與警告）→ 第 7 日（唯一一次逃離循環）順序整理。」'
  },
  clue_history_order: {
    clueId: 'clue_history_order',
    title: '失落文明編年史序（來源：圖書館管理員 米拉）',
    source: '失落的地下圖書館 · 米拉',
    text: '米拉告訴你：「我們文明早已察覺循環並成功逃離過一次！符文牆四段歷史正按『黃金沙漠王朝 → 大災變警告 → 七日時間封印 → 先賢逃離方案』排列。」'
  },
  clue_seventh_star_coords: {
    clueId: 'clue_seventh_star_coords',
    title: '第七天特殊星象座標（來源：檔案桌幽藍油燈顯影）',
    source: '失落的地下圖書館 · 檔案桌',
    text: '幽藍冷焰照出破損星象圖的隱形座標：「唯有在第七天現身的沙漏星象（HOURGLASS），方位刻度 77°。」'
  },
  clue_celestial_alignment: {
    clueId: 'clue_celestial_alignment',
    title: '天體循環交蝕刻文（來源：七星水晶星盤）',
    source: '失落天文台 · 水晶星盤',
    text: '星盤共鳴後顯示日晷與月相交會之時：「當『拂曉黎明 (DAWN)』遇見『日蝕暗月 (ECLIPSE)』，七日之星將不再隱匿。」'
  },
  clue_telescope_target: {
    clueId: 'clue_telescope_target',
    title: '天文望遠鏡鎖定指標（來源：日晷與月相機關）',
    source: '失落天文台 · 日晷月相盤',
    text: '機械制動鎖彈開，望遠鏡刻板註明目標：「仰角 77°，鎖定第七日奇點沙漏主星（SEVENTH_STAR）。」'
  },
  clue_final_truth: {
    clueId: 'clue_final_truth',
    title: '第七天的最終真相（來源：古代領袖 阿蒙）',
    source: '第七天 · 阿蒙',
    text: '阿蒙道出實情：「為躲避沙海災變，你與我共同啟動了七日時間核心。但每次重置都會消去部分人的記憶，連你也不斷忘記自己是原始研究者之一。」'
  }
};

export const MEMORIES = {
  memory_1: {
    memoryId: 'memory_1',
    title: '記憶碎片 I：旅人的選擇',
    dayNumber: 1,
    summary: '「我踏入沙塵那一天，其實早已來過這座沙漠無數次。」——石碑共鳴中浮現出一名與你背影相似的考古學家，在第七日的沙風裡把這封信寄往過去。'
  },
  memory_2: {
    memoryId: 'memory_2',
    title: '記憶碎片 II：市集的誓言',
    dayNumber: 2,
    summary: '第六天傍晚的市集曾充滿笑聲與香料氣息，旅人與商販們擊掌約定隔天黎明再聚，誰也沒有察覺天空邊緣正裂開金色沙渦。'
  },
  memory_3: {
    memoryId: 'memory_3',
    title: '記憶碎片 III：七號房的房客',
    dayNumber: 3,
    summary: '登記簿上七名截然不同的旅客筆跡其實出自同一批循環者之手——他們在每一次失去記憶後重新入住，卻又在筆記角落重複寫下相同的恐懼。'
  },
  memory_4: {
    memoryId: 'memory_4',
    title: '記憶碎片 IV：逆流之泉',
    dayNumber: 4,
    summary: '綠洲並非湧自地下，而是將失落時刻的清泉借由星辰牽引倒流至此，讓城市即便停擺於第六天依然得以延續生機。'
  },
  memory_5: {
    memoryId: 'memory_5',
    title: '記憶碎片 V：記憶交易',
    dayNumber: 5,
    summary: '地下市場曾經以發光時間水晶作為貨幣，居民們甚至把「痛苦的明日記憶」典當給時間商人，只為換取再重複度過六日安穩生活。'
  },
  memory_6: {
    memoryId: 'memory_6',
    title: '記憶碎片 VI：時間實驗',
    dayNumber: 6,
    summary: '金字塔核心的太陽盤與四尊守護像記錄著阿蒙最初的實驗日誌——這座建築不是為了安葬死者，而是為了把太陽與七日時間鎖死在週期之中。'
  },
  memory_7: {
    memoryId: 'memory_7',
    title: '記憶碎片 VII：最後的承諾',
    dayNumber: 7,
    summary: '在循環啟動前的最後一刻，亞歷克斯親手將那封警告信與七日考古日記封入時空縫隙——約定在未來的某一輪裡親手拯救所有居民並帶回完整記憶。'
  }
};

export const INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '終於抵達信件座標標示的地點了⋯⋯這片沙漠從未出現在任何現代地圖上。'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '遠方山谷裡真的有一座保存完好的古代城市！可是前面半埋著一輛廢棄商隊馬車，還立著神秘的石碑與枯井。'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'idle',
    text: '「如果你收到這封信，請不要相信第七天。」——先仔細調查這裡的馬車、行李箱、石碑與水井，找出通往古城的線索吧！'
  }
];

export const LOST_CITY_INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '不可思議⋯⋯市集的攤位擺滿新鮮水果與陶罐，廣場的石柱也完好如初，卻幾乎看不到半個居民。'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '等等，右前方那個戴著彩色大頭巾的商人怎麼還在那裡？先去跟他說說話，再檢查廣場噴泉與七日石製日曆吧！'
  }
];

export const SEVEN_DAY_INN_INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '這座就是「七日旅館」了。大廳裡的燈籠還亮著，左側餐廳桌面擺著茶與筆記本，右側前台也放著旅客登記簿⋯⋯'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '牆上的大掛鐘已經停擺了，走廊上排列著七扇帶著編號的客房木門。一定藏著通往更深處的線索！'
  }
];

export const OASIS_INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '沙漠地底竟然藏著這麼清澈的綠洲與地下泉池！岸邊的植物發著青綠螢光，右側還有一座大型木製水車與石製水閘。'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '等一下——橋下水面隱約看得到一座沉沒的古代石拱門。先去查看石拱橋上的刻文與水車吧！'
  }
];

export const UNDERGROUND_MARKET_INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '穿過旅館地窖居然是一個火把通明的龐大地下市場！左邊的交易攤位與黃金天秤看起來剛剛還有人使用過。'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '連哈桑都在這裡擺攤嗎？！趕快打探一下記憶水晶交易與高台上黃金祭壇的機關。'
  }
];

export const PYRAMID_INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '從綠洲水下通道一路上來，居然直通金字塔最核心的大廳！一束天光正照在中央的石製太陽盤上。'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '這裡沒有任何陪葬棺槨，反而滿是象形旋轉石柱與四座守護獸基座——先仔細閱讀牆上的壁畫銘文吧。'
  }
];

export const ANCIENT_LIBRARY_INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '好壯觀的地下圖書館！整面牆的青藍符文正散發著光芒，檔案桌旁還站著一位戴圓框眼鏡的學者⋯⋯'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '她應該就是這座失落知識殿堂的守護者了，先過去和她打聲招呼吧！'
  }
];

export const OBSERVATORY_INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '我們站上沙漠之巔的露天觀星台了！左邊發光的圓台上立著旋轉青銅渾天儀，右側則是對著深藍星空的巨型望遠鏡。'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '把星盤黃銅指針裝上去，再校準日晷與月相，一定能找出在第七天出現的特殊星象！'
  }
];

export const TIME_TEMPLE_INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '這就是「時間核心神殿」⋯⋯巨大的青銅齒輪與懸空石階在半空緩慢旋轉，四周處處閃動著紫色與青色的時空裂縫！'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '正前方的中央祭壇正等著「時間核心鑰匙」。啟動七日機械環與齒輪組，就能跨入最後的第七天了。'
  }
];

export const FINAL_DAY_INTRO_MONOLOGUE = [
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'surprised',
    text: '整座古代城市在金色朝陽下恢復了昔日的繁榮⋯⋯金沙逆重力飄升，高空中懸浮著龐大的七日時間沙漏！'
  },
  {
    speaker: '亞歷克斯',
    charId: 'alex',
    emotion: 'talking',
    text: '廣場右側那位身穿金色王室長袍的統治者——正是「阿蒙」本人。去聽聽他怎麼說，再為這段跨越無數次輪迴的故事劃下句點吧。'
  }
];

export const ENDINGS = {
  ending_a: {
    endingId: 'ending_a',
    code: 'A',
    title: '結局 A：時間終結',
    subtitle: 'END OF THE CYCLE · 以一人消失換回眾人明日',
    summary:
      '你舉起核心鑰匙狠狠擊碎高空的七日時間沙漏！刺眼的白金光芒席捲全城，時間洪流轟然恢復正常流動，所有失蹤的考古隊員與古城居民終於重新甦醒。然而，身為時間核心起點與終結者的亞歷克斯，自己的存在與痕跡卻在第八日的朝陽裡從歷史中徹底抹去⋯⋯'
  },
  ending_b: {
    endingId: 'ending_b',
    code: 'B',
    title: '結局 B：永恆循環',
    subtitle: 'THE NEW GUARDIAN · 第七天仍將一次次重來',
    summary:
      '你不願看到文明面臨當年的災變，選擇保留時間核心的七日沙漏。古代城市表面恢復繁榮，阿蒙卸下千年重擔化作沙塵消散，而亞歷克斯穿起守護者的印記——第七天仍將無止境地重複上演，只待下一個不知情的旅人再次收到那封警告信。'
  },
  ending_c: {
    endingId: 'ending_c',
    code: 'C',
    title: '結局 C：真正的第七天（完整真結局）',
    subtitle: 'TRUE ENDING · THE DAWN OF THE EIGHTH DAY',
    summary:
      '七塊記憶水晶與亞歷克斯的考古日記同時升空並融入沙漏核心！你終於想起自己正是古代實驗的最後一位守護者——以完整的記憶替代「抹除與重置」，時間核心平穩化解了古代星象災變。時間循環徹底解除，哈桑、米拉、阿蒙與全城居民保留著所有記憶迎向真正的第八天黎明，而亞歷克斯也帶著無憾的答案安全回到現代世界！'
  }
};
