/**
 * 解謎定義資料庫（場景 1 全部 3 項解謎）
 * 每個謎題皆具備明確雙來源線索、前置條件、操作介面資料與完成獎勵。
 */

export const PUZZLES = {
  p1_compass_repair: {
    puzzleId: 'p1_compass_repair',
    sceneId: 'desert_entrance',
    name: '修復古代指南針',
    type: 'item_combination',
    initialStatus: 'available',
    requiredItems: ['broken_compass', 'magnetic_needle', 'brass_pivot'],
    consumedItems: ['broken_compass', 'magnetic_needle', 'brass_pivot'],
    rewardItemId: 'repaired_compass',
    hint: '將「破損的指南針」、「藍光磁針」與「黃銅中心軸」在底部背包欄開啟「組合模式」進行組裝。'
  },

  p2_stele_direction: {
    puzzleId: 'p2_stele_direction',
    sceneId: 'desert_entrance',
    name: '古老石碑：日出之途',
    type: 'stele_symbol_compass',
    initialStatus: 'available',
    requiredItems: ['repaired_compass'],
    targetObjectId: 'ancient_stele',
    unlockObjectId: 'city_gate_exit',
    unlocksScene: 'lost_city',
    rewardItemId: 'memory_crystal_1',
    solution: {
      direction: 'EAST',
      symbols: ['sun', 'hourglass', 'city']
    },
    directionOptions: [
      { id: 'NORTH', label: '北 (N)', angle: 0 },
      { id: 'NORTHEAST', label: '東北 (NE)', angle: 45 },
      { id: 'EAST', label: '東 (E · 日出)', angle: 90 },
      { id: 'SOUTHEAST', label: '東南 (SE)', angle: 135 },
      { id: 'SOUTH', label: '南 (S)', angle: 180 },
      { id: 'SOUTHWEST', label: '西南 (SW)', angle: 225 },
      { id: 'WEST', label: '西 (W)', angle: 270 },
      { id: 'NORTHWEST', label: '西北 (NW)', angle: 315 }
    ],
    symbolOptions: [
      { id: 'sun', label: '太陽昇起', glyph: '☀', desc: '黎明日出之光' },
      { id: 'crescent', label: '新月', glyph: '☾', desc: '黑夜之影' },
      { id: 'hourglass', label: '七日沙漏', glyph: '⏳', desc: '流動與輪迴之時' },
      { id: 'caravan', label: '商隊駝影', glyph: '🐪', desc: '旅人行跡' },
      { id: 'city', label: '失落古城', glyph: '🏛', desc: '沙漠彼端之城' }
    ],
    clueSources: ['clue_caravan_log', 'clue_footprints', 'clue_stele_symbols'],
    hint: '整合線索：1. 商隊日誌與神秘腳印皆指向「東（日出方向）」；2. 石碑古訓順序為「太陽昇起 → 七日沙漏 → 失落古城」。'
  },

  p3_well_salvage: {
    puzzleId: 'p3_well_salvage',
    sceneId: 'desert_entrance',
    name: '枯井青銅齒輪打撈',
    type: 'item_use',
    initialStatus: 'available',
    requiredItems: ['caravan_rope'],
    targetObjectId: 'dry_well',
    rewardItemId: 'fountain_gear',
    consumeRequiredItem: false,
    hint: '在馬車上找到「商隊麻繩與鐵鉤」後，選取它並點擊乾枯水井。'
  },

  // === 場景 2：失落的沙漠城市 ===
  p4_market_code: {
    puzzleId: 'p4_market_code',
    sceneId: 'lost_city',
    name: '市集攤位商品密碼箱',
    type: 'market_code',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'merchant_stall',
    rewardItems: ['inn_master_key', 'memory_crystal_2'],
    solution: ['pottery', 'fabric', 'fruit', 'lamp'],
    options: [
      { id: 'pottery', label: '彩繪陶罐', glyph: '🏺' },
      { id: 'fabric', label: '織錦布幔', glyph: '🧣' },
      { id: 'fruit', label: '鮮甜椰棗水果', glyph: '🍇' },
      { id: 'lamp', label: '青銅夜燈', glyph: '🪔' },
      { id: 'spice', label: '金色香料罐', glyph: '🧂' }
    ],
    hint: '向神秘商人哈桑詢問市集開張陳列順序：早晨先擺陶罐、午間懸織錦布幔、下午擺滿新鮮水果，傍晚才點起青銅夜燈。'
  },

  p5_fountain_repair: {
    puzzleId: 'p5_fountain_repair',
    sceneId: 'lost_city',
    name: '修復廣場噴泉',
    type: 'item_use',
    initialStatus: 'available',
    requiredItems: ['fountain_gear'],
    consumeRequiredItem: true,
    targetObjectId: 'plaza_fountain',
    rewardItemId: 'sluice_wrench',
    unlocksScene: 'oasis',
    hint: '選取在場景 1 乾枯水井打撈到的「噴泉青銅齒輪」，裝進中央廣場噴泉的機械槽。'
  },

  p6_stone_calendar: {
    puzzleId: 'p6_stone_calendar',
    sceneId: 'lost_city',
    name: '七日石製日曆的秘密',
    type: 'stone_calendar',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'stone_calendar',
    rewardItemId: 'city_emblem',
    solution: {
      stopDay: 6,
      vanishedDay: 7
    },
    hint: '以「古代太陽金幣」與哈桑交換情報，或修復廣場噴泉查閱石碑刻文，即可得知城市居民生活紀錄究竟停在第幾天、又於第幾天全部消失。'
  },

  // === 場景 3：七日旅館 ===
  p7_inn_register: {
    puzzleId: 'p7_inn_register',
    sceneId: 'seven_day_inn',
    name: '七日旅客入住登記排序',
    type: 'inn_register',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'inn_register',
    rewardItems: ['room4_key', 'memory_crystal_3'],
    solution: {
      day1: 'novice',
      day3: 'compass_lost',
      day5: 'blue_lamp',
      day7: 'letter_sender'
    },
    guests: [
      { id: 'novice', label: '剛抵達沙漠、背著全新行囊的探險者' },
      { id: 'compass_lost', label: '指南針遺失在商隊、沿古城尋路者' },
      { id: 'blue_lamp', label: '提著幽藍冷焰古燈尋找暗道者' },
      { id: 'letter_sender', label: '在沙暴中把警告信寄回過去的失蹤者' }
    ],
    hint: '先在左側餐廳閱讀「神秘日記」與「旅客行李」，就能理清第 1、3、5、7 日登記房客的順序。'
  },

  p8_wall_clock: {
    puzzleId: 'p8_wall_clock',
    sceneId: 'seven_day_inn',
    name: '修復七日旅館牆上老掛鐘',
    type: 'item_use',
    initialStatus: 'available',
    requiredItems: ['inn_master_key'],
    consumeRequiredItem: false,
    targetObjectId: 'wall_clock',
    rewardItemId: 'ancient_lamp',
    hint: '取得「七日旅館萬能鑰匙」後，選取它並點擊大廳牆上的老掛鐘。'
  },

  p9_hidden_passage: {
    puzzleId: 'p9_hidden_passage',
    sceneId: 'seven_day_inn',
    name: '客房共鳴：地下隱藏通道',
    type: 'hidden_passage',
    initialStatus: 'available',
    requiredItems: ['room4_key'],
    targetObjectId: 'basement_secret_wall',
    rewardItemId: 'market_token',
    unlocksScene: 'underground_market',
    solution: [1, 4, 7],
    hint: '修復牆上老掛鐘後可得明確暗號：依循「初日（1）、中樞（4）、終循環（7）」的順序或同時點亮這三號房門！'
  },

  // === 場景 4：沙漠綠洲 ===
  p10_irrigation_pipes: {
    puzzleId: 'p10_irrigation_pipes',
    sceneId: 'oasis',
    name: '修復古代灌溉水管與水車',
    type: 'irrigation_pipes',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'water_wheel',
    rewardItemId: 'glowing_seeds',
    solution: [0, 90, 180, 90],
    hint: '將四段水渠閥門依序旋轉至與上游瀑布接軌的角度：0° → 90° → 180° → 90°。'
  },
  p11_glowing_seeds: {
    puzzleId: 'p11_glowing_seeds',
    sceneId: 'oasis',
    name: '依生長順序排列發光植物',
    type: 'glowing_seeds',
    initialStatus: 'available',
    requiredItems: ['glowing_seeds'],
    consumeRequiredItem: true,
    targetObjectId: 'glowing_plants',
    rewardItemId: 'aqua_crystal',
    solution: ['sprout', 'leaf', 'bloom', 'crystal'],
    options: [
      { id: 'sprout', label: '初生嫩芽', glyph: '🌱' },
      { id: 'leaf', label: '舒展葉脈', glyph: '🌿' },
      { id: 'bloom', label: '螢光綻放', glyph: '🌺' },
      { id: 'crystal', label: '凝結水光晶', glyph: '💠' },
      { id: 'wither', label: '枯萎落葉', glyph: '🍂' }
    ],
    hint: '查看石拱橋石刻：植物依「初芽 → 展葉 → 綻花 → 凝晶」的順序綻放。'
  },
  p12_sluice_gate: {
    puzzleId: 'p12_sluice_gate',
    sceneId: 'oasis',
    name: '石製水閘水位平衡調節',
    type: 'sluice_gate',
    initialStatus: 'available',
    requiredItems: ['sluice_wrench'],
    targetObjectId: 'sluice_gate',
    rewardItemId: 'sun_lens',
    unlocksScene: 'pyramid',
    solution: { left: 2, center: 3, right: 1 },
    hint: '使用石製水閘扳手，參照石拱橋石刻將三道水位調為「左 2 · 中 3 · 右 1」。'
  },

  // === 場景 5：被埋藏的地下市場 ===
  p13_ancient_scale: {
    puzzleId: 'p13_ancient_scale',
    sceneId: 'underground_market',
    name: '古代天秤：精準十三兩配重',
    type: 'ancient_scale',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'ancient_scale',
    rewardItemId: 'time_crystal_shard',
    weightsPool: [1, 2, 4, 5, 7, 9],
    targetWeight: 13,
    requiredCount: 3,
    solution: [2, 4, 7],
    hint: '查看市集帳冊線索：在砝碼盤精準選出 3 枚加總等於 13 的偶中帶奇組合（2、4、7）。'
  },
  p14_trade_cipher: {
    puzzleId: 'p14_trade_cipher',
    sceneId: 'underground_market',
    name: '記憶交易密碼保險櫃',
    type: 'trade_cipher',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'trade_ledger_stall',
    rewardItems: ['memory_crystal_5', 'torn_map'],
    solution: '1673',
    hint: '閱讀交易帳冊的重點序號：第一（1）、第六（6）、第七（7）與第三（3）循環交易紀錄。'
  },
  p15_golden_statues: {
    puzzleId: 'p15_golden_statues',
    sceneId: 'underground_market',
    name: '黃金雕像神秘祭壇',
    type: 'golden_statues',
    initialStatus: 'available',
    requiredItems: ['market_token'],
    targetObjectId: 'golden_altar',
    rewardItemId: 'library_seal',
    unlocksScene: 'ancient_library',
    solution: ['owl', 'falcon', 'jackal'],
    options: [
      { id: 'owl', label: '智慧貓頭鷹', glyph: '🦉' },
      { id: 'falcon', label: '銳眼獵鷹', glyph: '🦅' },
      { id: 'jackal', label: '守門胡狼', glyph: '🐺' },
      { id: 'serpent', label: '砂岩巨蛇', glyph: '🐍' }
    ],
    hint: '向地下市場的哈桑詢問祭壇雕像順序：「智慧貓頭鷹居首、銳眼獵鷹在側、亡靈胡狼墊後」。'
  },

  // === 場景 6：沙漠金字塔 ===
  p16_sun_disc_light: {
    puzzleId: 'p16_sun_disc_light',
    sceneId: 'pyramid',
    name: '太陽盤日光角度反射機關',
    type: 'sun_disc_light',
    initialStatus: 'available',
    requiredItems: ['sun_lens'],
    targetObjectId: 'sun_disc_altar',
    rewardItemId: 'scarab_key',
    solution: { leftAngle: 45, rightAngle: 135 },
    hint: '嵌裝太陽聚光透鏡後，參照壁畫將左反射鏡調至 45°、右反射鏡調至 135°。'
  },
  p17_rotating_pillars: {
    puzzleId: 'p17_rotating_pillars',
    sceneId: 'pyramid',
    name: '旋轉象形石柱對齊',
    type: 'rotating_pillars',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'rotating_pillars',
    solution: ['sun', 'scale', 'hourglass'],
    options: [
      { id: 'sun', label: '太陽', glyph: '☀' },
      { id: 'scale', label: '天秤', glyph: '⚖' },
      { id: 'hourglass', label: '沙漏', glyph: '⏳' },
      { id: 'moon', label: '彎月', glyph: '☾' }
    ],
    hint: '依照太陽盤顯現的石柱古訓，將三根石柱依序轉至「☀ 太陽 → ⚖ 天秤 → ⏳ 沙漏」。'
  },
  p18_animal_statues: {
    puzzleId: 'p18_animal_statues',
    sceneId: 'pyramid',
    name: '四座守護動物雕像排序',
    type: 'animal_statues',
    initialStatus: 'available',
    requiredItems: ['scarab_key'],
    requiresPuzzleId: 'p17_rotating_pillars',
    targetObjectId: 'animal_statues',
    rewardItemId: 'memory_crystal_6',
    unlocksScene: 'observatory',
    solution: ['falcon', 'lion', 'jackal', 'scarab'],
    options: [
      { id: 'falcon', label: '高天獵鷹', glyph: '🦅' },
      { id: 'lion', label: '烈陽獅子', glyph: '🦁' },
      { id: 'jackal', label: '守門胡狼', glyph: '🐺' },
      { id: 'scarab', label: '重生聖甲蟲', glyph: '🪲' }
    ],
    hint: '先轉對旋轉石柱並以聖甲蟲金鑰開啟基座，再依壁畫順序「獵鷹 → 獅子 → 胡狼 → 聖甲蟲」擺放。'
  },

  // === 場景 7：失落的地下圖書館 ===
  p19_seven_diaries: {
    puzzleId: 'p19_seven_diaries',
    sceneId: 'ancient_library',
    name: '七本古代日記時間序排列',
    type: 'seven_diaries',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'seven_diaries_shelf',
    rewardItemId: 'astrolabe_needle',
    solution: ['day1_arrival', 'day3_awakening', 'day6_farewell', 'day7_escape'],
    options: [
      { id: 'day1_arrival', label: '第一日手記：初建時間沙漏' },
      { id: 'day3_awakening', label: '第三日手記：察覺記憶出現裂痕' },
      { id: 'day6_farewell', label: '第六日手記：封存住民記憶與警告' },
      { id: 'day7_escape', label: '第七日密錄：唯一一次成功逃離循環' }
    ],
    hint: '依「第一日初建 → 第三日裂痕 → 第六日封存 → 第七日成功逃離」由早到晚排列日記。'
  },
  p20_star_map_coords: {
    puzzleId: 'p20_star_map_coords',
    sceneId: 'ancient_library',
    name: '幽藍油燈顯影：破損星象座標',
    type: 'star_map_coords',
    initialStatus: 'available',
    requiredItems: ['torn_map', 'ancient_lamp'],
    targetObjectId: 'secret_archive_desk',
    unlocksScene: 'observatory',
    solution: { constellation: 'HOURGLASS', degree: 77 },
    constellations: [
      { id: 'HOURGLASS', label: '沙漏星象 (HOURGLASS)' },
      { id: 'SCARAB', label: '聖甲蟲星象 (SCARAB)' },
      { id: 'CROWN', label: '王冠星象 (CROWN)' },
      { id: 'OASIS', label: '泉水星象 (OASIS)' }
    ],
    hint: '同時持有「破損的星象地圖」與「幽藍古代油燈」照亮長桌，選定「沙漏星象 (HOURGLASS)」與刻度「77°」。'
  },
  p21_history_scrolls: {
    puzzleId: 'p21_history_scrolls',
    sceneId: 'ancient_library',
    name: '符文牆歷史卷軸重組',
    type: 'history_scrolls',
    initialStatus: 'available',
    requiredItems: ['library_seal'],
    targetObjectId: 'glowing_rune_wall',
    rewardItemId: 'ancient_time_key',
    unlocksScene: 'observatory',
    solution: ['golden_age', 'cataclysm_warning', 'seven_day_seal', 'first_escape'],
    options: [
      { id: 'golden_age', label: 'I. 黃金沙漠王朝全盛期' },
      { id: 'cataclysm_warning', label: 'II. 大災變將臨的星象警告' },
      { id: 'seven_day_seal', label: 'III. 阿蒙啟動七日時間封印' },
      { id: 'first_escape', label: 'IV. 先賢留下的逃離循環方案' }
    ],
    hint: '持圖書館青銅印章，依米拉口述的歷史脈絡「王朝全盛 → 星象警告 → 七日封印 → 逃離方案」排列。'
  },

  // === 場景 8：沙漠中的失落天文台 ===
  p22_seven_star_crystals: {
    puzzleId: 'p22_seven_star_crystals',
    sceneId: 'observatory',
    name: '七星水晶星盤排列',
    type: 'seven_star_crystals',
    initialStatus: 'available',
    requiredItems: ['astrolabe_needle'],
    targetObjectId: 'star_astrolabe',
    rewardItemId: 'star_crystal',
    solution: ['north_star', 'sun_crown', 'hourglass_core', 'seventh_dawn'],
    options: [
      { id: 'north_star', label: '天極北星', glyph: '⭐' },
      { id: 'sun_crown', label: '太陽王冠', glyph: '☀' },
      { id: 'hourglass_core', label: '沙漏星心', glyph: '⏳' },
      { id: 'seventh_dawn', label: '第七黎明', glyph: '🌅' },
      { id: 'shadow_void', label: '永夜虛無', glyph: '🌑' }
    ],
    hint: '持星盤黃銅指針依天象演化順序「天極北星 → 太陽王冠 → 沙漏星心 → 第七黎明」排列星座。'
  },
  p23_sundial_moon: {
    puzzleId: 'p23_sundial_moon',
    sceneId: 'observatory',
    name: '日晷與月相天體機關',
    type: 'sundial_moon',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'sundial_moon_dial',
    solution: { timeOfDay: 'DAWN', moonPhase: 'ECLIPSE' },
    times: [
      { id: 'DAWN', label: '拂曉黎明 (DAWN)' },
      { id: 'NOON', label: '正午烈日 (NOON)' },
      { id: 'DUSK', label: '黃昏暮色 (DUSK)' },
      { id: 'MIDNIGHT', label: '午夜子時 (MIDNIGHT)' }
    ],
    moons: [
      { id: 'NEW', label: '朔月' },
      { id: 'CRESCENT', label: '眉月' },
      { id: 'FULL', label: '滿月' },
      { id: 'ECLIPSE', label: '日蝕暗月 (ECLIPSE)' }
    ],
    hint: '星盤揭示的循環交替瞬間為「拂曉黎明 (DAWN)」遇上「日蝕暗月 (ECLIPSE)」。'
  },
  p24_seventh_day_star: {
    puzzleId: 'p24_seventh_day_star',
    sceneId: 'observatory',
    name: '巨型望遠鏡：鎖定第七日星象',
    type: 'seventh_day_star',
    initialStatus: 'available',
    requiredItems: [],
    requiresPuzzleId: 'p23_sundial_moon',
    targetObjectId: 'giant_telescope',
    unlocksScene: 'time_temple',
    solution: { degree: 77, starId: 'SEVENTH_STAR' },
    stars: [
      { id: 'SEVENTH_STAR', label: '第七日奇點：沙漏主星' },
      { id: 'DESERT_MIRAGE', label: '沙漠幻影星' },
      { id: 'ANCIENT_MOON', label: '古月伴星' }
    ],
    hint: '先解開左側日晷與月相，再參照地下圖書館星象座標將望遠鏡對準「77°」與「第七日奇點：沙漏主星」。'
  },

  // === 場景 9：時間核心神殿 ===
  p25_seven_day_ring: {
    puzzleId: 'p25_seven_day_ring',
    sceneId: 'time_temple',
    name: '啟動七日機械環控制台',
    type: 'seven_day_ring',
    initialStatus: 'available',
    requiredItems: ['time_core_key'],
    targetObjectId: 'seven_day_ring',
    solution: { ringCount: 7, direction: 'FORWARD' },
    hint: '將時間核心鑰匙嵌入祭壇，調整為完整「7 重圓環」且轉向設為「正向恢復 (FORWARD)」。'
  },
  p26_crystal_slots: {
    puzzleId: 'p26_crystal_slots',
    sceneId: 'time_temple',
    name: '七日記憶水晶底座共振',
    type: 'crystal_slots',
    initialStatus: 'available',
    requiredItems: [],
    requiresPuzzleId: 'p25_seven_day_ring',
    targetObjectId: 'memory_crystal_slots',
    rewardItemId: 'memory_crystal_7',
    solution: ['origin', 'loop', 'memory', 'truth'],
    options: [
      { id: 'origin', label: '初起：實驗啟封', glyph: '🌅' },
      { id: 'loop', label: '輪迴：七日凍結', glyph: '⏳' },
      { id: 'memory', label: '記憶：碎片覺醒', glyph: '💎' },
      { id: 'truth', label: '真相：抉擇之刻', glyph: '👑' },
      { id: 'oblivion', label: '遺忘：湮滅歸零', glyph: '🌫' }
    ],
    hint: '啟動機械環後，依文明時間實驗的演化順序「初起 → 輪迴 → 記憶 → 真相」點亮底座。'
  },
  p27_temple_gears: {
    puzzleId: 'p27_temple_gears',
    sceneId: 'time_temple',
    name: '控制神殿巨型齒輪組',
    type: 'temple_gears',
    initialStatus: 'available',
    requiredItems: [],
    requiresPuzzleId: 'p25_seven_day_ring',
    targetObjectId: 'giant_gears',
    rewardItemId: 'archeologist_diary',
    unlocksScene: 'final_day',
    solution: ['CW', 'CCW', 'CW'],
    hint: '互咬的三組巨型齒輪必須相間逆轉：順時針 (CW) → 逆時針 (CCW) → 順時針 (CW)。'
  },

  // === 場景 10：第七天 — 消失的真相 ===
  p28_final_memory_core: {
    puzzleId: 'p28_final_memory_core',
    sceneId: 'final_day',
    name: '時間核心控制裝置：最終抉擇',
    type: 'final_memory_core',
    initialStatus: 'available',
    requiredItems: [],
    targetObjectId: 'time_core_device',
    hint: '集齊全部七日記憶碎片（memory_1～memory_7）與亞歷克斯的考古日記，即可選擇最終真結局「C：真正的第七天」。'
  }
};

export function getPuzzleDefinition(puzzleId) {
  return PUZZLES[puzzleId] || null;
}
