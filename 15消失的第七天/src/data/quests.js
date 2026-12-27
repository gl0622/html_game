/**
 * 任務資料庫（統一由 GameState 管理與 QuestSystem 自動同步進度）
 */

export const QUESTS = {
  q1_enter_lost_city: {
    questId: 'q1_enter_lost_city',
    title: '主線：踏入失落古城',
    category: '主線任務',
    description: '修復失靈的指南針並解開沙漠入口的古老石碑，找出進入失落沙漠城市的道路。',
    initialStatus: 'active',
    objectives: [
      { key: 'repair_compass', label: '集齊 3 件零件並修復古代指南針' },
      { key: 'decode_stele', label: '以指南針校準石碑方位與三符號序列' },
      { key: 'unlock_city_gate', label: '驅散峽谷迷障，開啟古城入口' }
    ]
  },

  q1_caravan_mystery: {
    questId: 'q1_caravan_mystery',
    title: '調查：失蹤商隊的遺留物',
    category: '探索調查',
    description: '調查商隊留下的馬車日誌、沙地腳印與乾枯水井中的異常物件，釐清旅人失蹤前發生了什麼事。',
    initialStatus: 'active',
    objectives: [
      { key: 'read_caravan_log', label: '閱讀半埋馬車上的商隊失蹤紀錄' },
      { key: 'inspect_footprints', label: '追蹤沙地中央神秘腳印的走向' },
      { key: 'salvage_well_gear', label: '利用帶鉤麻繩打撈枯井底的青銅齒輪' }
    ]
  },

  q2_lost_city_secrets: {
    questId: 'q2_lost_city_secrets',
    title: '古城調查：停滯在第六天的城市',
    category: '主線任務',
    description: '調查失落的沙漠城市，破解市集貨攤密碼、讓中央廣場噴泉重生並找出七日石製日曆的真相。',
    initialStatus: 'active',
    objectives: [
      { key: 'solve_market_code', label: '依商品擺放順序解開商人攤位密碼箱' },
      { key: 'repair_fountain', label: '用青銅齒輪修復中央廣場噴泉' },
      { key: 'decode_stone_calendar', label: '解讀七日石製日曆的停頓與消失日' }
    ]
  },

  q3_seven_day_inn_mystery: {
    questId: 'q3_seven_day_inn_mystery',
    title: '旅店謎團：七名房客與地下暗門',
    category: '主線任務',
    description: '深入七日旅館調查神秘日記、整理七日入住登記簿、修復掛鐘並尋出通往地下市場的隱藏通道。',
    initialStatus: 'active',
    objectives: [
      { key: 'read_inn_diary', label: '翻閱餐廳神秘日記並調查旅客行李' },
      { key: 'solve_inn_register', label: '排列前台旅客登記簿的七日入住順序' },
      { key: 'repair_wall_clock', label: '以萬能鑰匙修復牆上停擺的老掛鐘' },
      { key: 'open_hidden_passage', label: '使用四號房鑰匙點亮共鳴客房，打開地下通道' }
    ]
  },

  q4_oasis_water: {
    questId: 'q4_oasis_water',
    title: '綠洲探源：逆流時間之水',
    category: '主線任務',
    description: '修復沙漠綠洲的古代灌溉與植物循環，並開啟水下通往金字塔的神秘入口。',
    initialStatus: 'active',
    objectives: [
      { key: 'repair_irrigation', label: '旋轉灌溉水管修復木製水車並取得發光種子' },
      { key: 'grow_aqua_crystal', label: '依生長階段種植發光植物凝結水光結晶' },
      { key: 'open_oasis_sluice', label: '使用水閘扳手調整水位，露出水下金字塔入口' }
    ]
  },

  q5_underground_market: {
    questId: 'q5_underground_market',
    title: '地底密市：記憶與重量的交易',
    category: '主線任務',
    description: '在被埋藏的地下市場完成天秤秤重、解開交易密碼並喚醒黃金雕像祭壇。',
    initialStatus: 'active',
    objectives: [
      { key: 'balance_scale', label: '用古代天秤精準秤出十三兩並取得時間水晶碎片' },
      { key: 'crack_trade_cipher', label: '從交易帳冊破解四位密碼取得星圖與記憶水晶 V' },
      { key: 'awaken_golden_altar', label: '嵌入通行代幣排列祭壇雕像，開啟地下圖書館' }
    ]
  },

  q6_pyramid_machine: {
    questId: 'q6_pyramid_machine',
    title: '太陽機械：金字塔的真實面貌',
    category: '主線任務',
    description: '校準金字塔太陽盤光線、轉對旋轉石柱並喚醒四座守護動物雕像。',
    initialStatus: 'active',
    objectives: [
      { key: 'calibrate_sun_disc', label: '使用太陽聚光透鏡折射金光並取得聖甲蟲金鑰' },
      { key: 'align_pillars', label: '轉對旋轉象形石柱符號順序' },
      { key: 'awaken_statues', label: '依壁畫順序排列四座動物雕像並解鎖密門' }
    ]
  },

  q7_library_truth: {
    questId: 'q7_library_truth',
    title: '藏書真相：逃離循環的歷史座標',
    category: '主線任務',
    description: '協助圖書館員米拉重排七本日記、顯影破損星象圖並重組歷史符文牆。',
    initialStatus: 'active',
    objectives: [
      { key: 'sort_seven_diaries', label: '依時間順序排列旋轉書架上的七本古代日記' },
      { key: 'reveal_star_coords', label: '搭配幽藍古代油燈解讀破損星象圖座標' },
      { key: 'rebuild_history_wall', label: '以青銅印章重組歷史卷軸，取得古代時間鑰匙' }
    ]
  },

  q8_observatory_stars: {
    questId: 'q8_observatory_stars',
    title: '觀星追源：第七天的天體排列',
    category: '主線任務',
    description: '在沙漠中的失落天文台校準星盤、日晷月相與巨型望遠鏡，鎖定第七日異變星象。',
    initialStatus: 'active',
    objectives: [
      { key: 'align_star_astrolabe', label: '嵌入星盤黃銅指針並取得第七星辰水晶' },
      { key: 'calibrate_sundial_moon', label: '校準日晷黎明與日蝕月相機關' },
      { key: 'observe_seventh_star', label: '以巨型望遠鏡鎖定 77° 沙漏主星，開啟時間神殿' }
    ]
  },

  q9_time_temple_core: {
    questId: 'q9_time_temple_core',
    title: '核心神殿：喚醒時間裝置',
    category: '主線任務',
    description: '啟動七日機械環、取回最後的記憶水晶 VII 與亞歷克斯的考古日記，直抵第七天。',
    initialStatus: 'active',
    objectives: [
      { key: 'activate_seven_day_ring', label: '用時間核心鑰匙啟動七日機械環' },
      { key: 'resonate_crystal_slots', label: '完成記憶水晶槽共振，取得記憶水晶 VII' },
      { key: 'align_temple_gears', label: '控制巨型齒輪組推進至第七天，開啟時空光門' }
    ]
  },

  q10_final_seventh_day: {
    questId: 'q10_final_seventh_day',
    title: '終章：消失的第七天',
    category: '最終任務',
    description: '在恢復白晝的古代城市聆聽阿蒙揭示真相，集齊七日記憶並決定時間核心的命運。',
    initialStatus: 'active',
    objectives: [
      { key: 'talk_amon_final', label: '與古代領袖阿蒙對話揭露實驗真相' },
      { key: 'resolve_time_core', label: '於時間核心控制裝置做出最終歷史抉擇' }
    ]
  }
};

export function getQuestDefinition(questId) {
  return QUESTS[questId] || null;
}
