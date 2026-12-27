/**
 * 道具資料庫與合理組合配方（場景 1 核心道具）
 * 所有圖示路徑皆對應 assets/objects/inventory/ 內的 PixelLab PNG 正式素材。
 */

export const ITEMS = {
  broken_compass: {
    itemId: 'broken_compass',
    name: '破損的指南針',
    iconKey: 'item_broken_compass',
    iconPath: 'assets/objects/inventory/broken_compass.png',
    category: '任務道具',
    description: '圓形舊黃銅指南針外殼，玻璃略有裂痕，內部缺少發光磁針與中心軸釘，無法辨認失落古城的方位。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: false
  },
  magnetic_needle: {
    itemId: 'magnetic_needle',
    name: '藍光磁針',
    iconKey: 'item_magnetic_needle',
    iconPath: 'assets/objects/inventory/magnetic_needle.png',
    category: '任務道具',
    description: '細長菱形的古代磁石指針，尖端散發微弱的冰藍色能量光輝，似乎會受古代時間磁場牽引。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: false
  },
  brass_pivot: {
    itemId: 'brass_pivot',
    name: '黃銅中心軸',
    iconKey: 'item_brass_pivot',
    iconPath: 'assets/objects/inventory/brass_pivot.png',
    category: '任務道具',
    description: '做工精巧的小型黃銅齒軸與中心固定軸釘，規格正好能嵌入指南針羅盤底盤。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: false
  },
  repaired_compass: {
    itemId: 'repaired_compass',
    name: '修復的古代指南針',
    iconKey: 'item_repaired_compass',
    iconPath: 'assets/objects/inventory/repaired_compass.png',
    category: '關鍵羅盤',
    description: '結合外殼、藍光磁針與黃銅中心軸後的完整古代羅盤，指針正發出穩定的藍金光芒，足以校準石碑上的古代方位。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  caravan_rope: {
    itemId: 'caravan_rope',
    name: '商隊麻繩與鐵鉤',
    iconKey: 'item_caravan_rope',
    iconPath: 'assets/objects/inventory/caravan_rope.png',
    category: '探索工具',
    description: '結實的沙漠商隊麻繩，前端繫著沉重的彎曲鐵抓鉤，可用來打撈深井或高處遺失的物品。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: false
  },
  fountain_gear: {
    itemId: 'fountain_gear',
    name: '噴泉青銅齒輪',
    iconKey: 'item_fountain_gear',
    iconPath: 'assets/objects/inventory/fountain_gear.png',
    category: '古代機械零件',
    description: '從乾枯水井底打撈上來的青銅齒輪，上面刻有古城中央廣場的太陽水文標記（將於場景 2 派上用場）。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: true
  },
  memory_crystal_1: {
    itemId: 'memory_crystal_1',
    name: '記憶水晶 I（旅人的選擇）',
    iconKey: 'item_memory_crystal_1',
    iconPath: 'assets/objects/inventory/memory_crystal_1.png',
    category: '記憶水晶',
    description: '閃耀暖琥珀橘金色光芒的多稜結晶，封存著第一批踏入古城的旅人在第七日消失前的殘響記憶。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true,
    unlocksMemory: 'memory_1'
  },

  // === 場景 2：失落的沙漠城市 ===
  ancient_coin: {
    itemId: 'ancient_coin',
    name: '古代太陽金幣',
    iconKey: 'item_ancient_coin',
    iconPath: 'assets/objects/inventory/ancient_coin.png',
    category: '古代貨幣',
    description: '沉甸甸的純金古幣，正面浮雕著七道光芒太陽圖騰，似乎是古代市集交易甚至跨循環交換記憶的信物。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: true
  },
  inn_master_key: {
    itemId: 'inn_master_key',
    name: '七日旅館萬能鑰匙',
    iconKey: 'item_inn_master_key',
    iconPath: 'assets/objects/inventory/inn_master_key.png',
    category: '關鍵鑰匙',
    description: '雕花復古黃銅大鑰匙，鑰柄刻有羅馬數字 I–VII 環紋，能打開七日旅館內上鎖的機械鐘盒。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  sluice_wrench: {
    itemId: 'sluice_wrench',
    name: '石製水閘扳手',
    iconKey: 'item_sluice_wrench',
    iconPath: 'assets/objects/inventory/sluice_wrench.png',
    category: '古代工具',
    description: '刻有水波紋飾的厚重青銅雙頭工業扳手，修復廣場噴泉後自蓄水池底升起，可用來轉動沙漠綠洲的石製水閘。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  city_emblem: {
    itemId: 'city_emblem',
    name: '失落城市徽章',
    iconKey: 'item_city_emblem',
    iconPath: 'assets/objects/inventory/city_emblem.png',
    category: '文明信物',
    description: '鑲嵌青綠松石與黃金太陽邊框的圓形獎牌，證明你已洞悉「生活紀錄全部停在第六天」的曆法秘密。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  memory_crystal_2: {
    itemId: 'memory_crystal_2',
    name: '記憶水晶 II（市集的誓言）',
    iconKey: 'item_memory_crystal_2',
    iconPath: 'assets/objects/inventory/memory_crystal_2.png',
    category: '記憶水晶',
    description: '散發溫潤琥珀金光的雙尖記憶結晶，映照出古城居民在消失前夜於市集互相道別、約定隔日再見的聲音。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true,
    unlocksMemory: 'memory_2'
  },

  // === 場景 3：七日旅館 ===
  room4_key: {
    itemId: 'room4_key',
    name: '四號房黃銅鑰匙',
    iconKey: 'item_room4_key',
    iconPath: 'assets/objects/inventory/room4_key.png',
    category: '關鍵鑰匙',
    description: '繫著紅繩編號吊牌的黃銅客房鑰匙，正對應旅館二樓中央最安靜的那扇四號房門。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  ancient_lamp: {
    itemId: 'ancient_lamp',
    name: '幽藍古代油燈',
    iconKey: 'item_ancient_lamp',
    iconPath: 'assets/objects/inventory/ancient_lamp.png',
    category: '特殊照明',
    description: '黃銅雕花提燈，燈芯燃燒著不燙手的幽藍色冷火焰，據說能照出羊皮紙或地下暗道上肉眼不見的隱形墨水。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  market_token: {
    itemId: 'market_token',
    name: '地下市場通行代幣',
    iconKey: 'item_market_token',
    iconPath: 'assets/objects/inventory/market_token.png',
    category: '通行信物',
    description: '深紫色石雕方圓形代幣，中央刻有天秤凹紋，持有者方能踏入七日旅館地窖深處的被埋藏地下市場。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  memory_crystal_3: {
    itemId: 'memory_crystal_3',
    name: '記憶水晶 III（七號房的房客）',
    iconKey: 'item_memory_crystal_3',
    iconPath: 'assets/objects/inventory/memory_crystal_3.png',
    category: '記憶水晶',
    description: '冰青藍色通透稜柱形記憶結晶，封存著一個驚人的真相——登記簿上七名旅客其實全都是同一批被困在循環裡的人。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true,
    unlocksMemory: 'memory_3'
  },

  // === 場景 4：沙漠綠洲 ===
  glowing_seeds: {
    itemId: 'glowing_seeds',
    name: '發光綠洲種子',
    iconKey: 'item_glowing_seeds',
    iconPath: 'assets/objects/inventory/glowing_seeds.png',
    category: '生態線索道具',
    description: '敞開小麻布袋裡躺著幾顆散發螢光青綠色的種子，在逆流時間泉水的滋養下會呈現發芽到結晶的完整演化順序。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: false
  },
  aqua_crystal: {
    itemId: 'aqua_crystal',
    name: '水光結晶',
    iconKey: 'item_aqua_crystal',
    iconPath: 'assets/objects/inventory/aqua_crystal.png',
    category: '時間能量結晶',
    description: '淚滴造型透明水藍晶體，內部流動著逆時光波紋（未來在時間核心可與第七星辰水晶合為記憶水晶 IV）。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: true
  },
  sun_lens: {
    itemId: 'sun_lens',
    name: '太陽聚光透鏡',
    iconKey: 'item_sun_lens',
    iconPath: 'assets/objects/inventory/sun_lens.png',
    category: '古代光學鏡片',
    description: '金色雕花圓框嵌著琥珀金凸透鏡，於綠洲石閘開啟後獲得，可將沙漠金字塔頂端日光聚焦至太陽盤祭壇。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },

  // === 場景 5：被埋藏的地下市場 ===
  time_crystal_shard: {
    itemId: 'time_crystal_shard',
    name: '時間水晶碎片',
    iconKey: 'item_time_crystal_shard',
    iconPath: 'assets/objects/inventory/time_crystal_shard.png',
    category: '時間核心材料',
    description: '多面體的發光紫色水晶碎塊，邊緣帶有電紫高光，是與古代時間鑰匙鍛造時間核心鑰匙的兩大材料之一。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: true
  },
  torn_map: {
    itemId: 'torn_map',
    name: '破損的星象地圖',
    iconKey: 'item_torn_map',
    iconPath: 'assets/objects/inventory/torn_map.png',
    category: '關鍵星圖',
    description: '邊緣撕裂殘缺的古黃羊皮星圖卷軸，普通光線下什麼都看不見，必須在地下圖書館搭配幽藍古代油燈顯影。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  memory_crystal_5: {
    itemId: 'memory_crystal_5',
    name: '記憶水晶 V（記憶交易）',
    iconKey: 'item_memory_crystal_5',
    iconPath: 'assets/objects/inventory/memory_crystal_5.png',
    category: '記憶水晶',
    description: '夢幻紫羅蘭色透亮記憶結晶，記錄著地下市場的商人與居民曾以「記憶碎片」換取永恆時間的交易契約。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true,
    unlocksMemory: 'memory_5'
  },
  library_seal: {
    itemId: 'library_seal',
    name: '圖書館青銅印章',
    iconKey: 'item_library_seal',
    iconPath: 'assets/objects/inventory/library_seal.png',
    category: '權限印信',
    description: '青綠色玉石印面搭配青銅握柄的古代學者印章，能啟動失落地下圖書館發光符文牆內的秘密檔案鎖。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },

  // === 場景 6：沙漠金字塔 ===
  scarab_key: {
    itemId: 'scarab_key',
    name: '聖甲蟲金鑰',
    iconKey: 'item_scarab_key',
    iconPath: 'assets/objects/inventory/scarab_key.png',
    category: '關鍵鑰匙',
    description: '黃金打造且背甲鑲藍寶石的聖甲蟲造型鑰匙，由石製太陽盤聚光機關啟動後降下，可解鎖金字塔四座守護神雕像。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  memory_crystal_6: {
    itemId: 'memory_crystal_6',
    name: '記憶水晶 VI（時間實驗）',
    iconKey: 'item_memory_crystal_6',
    iconPath: 'assets/objects/inventory/memory_crystal_6.png',
    category: '記憶水晶',
    description: '深緋紅色熾熱微光結晶，揭示了金字塔並非古代王陵，而是統治者阿蒙用來調控城市時間流速的巨型反應裝置！',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true,
    unlocksMemory: 'memory_6'
  },

  // === 場景 7：失落的地下圖書館 ===
  astrolabe_needle: {
    itemId: 'astrolabe_needle',
    name: '星盤黃銅指針',
    iconKey: 'item_astrolabe_needle',
    iconPath: 'assets/objects/inventory/astrolabe_needle.png',
    category: '觀星儀零件',
    description: '雙端尖銳並刻有細密角度刻度的華麗黃銅觀星指針，是啟動失落天文台七星水晶星盤的核心零件。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },
  ancient_time_key: {
    itemId: 'ancient_time_key',
    name: '古代時間鑰匙',
    iconKey: 'item_ancient_time_key',
    iconPath: 'assets/objects/inventory/ancient_time_key.png',
    category: '時間核心材料',
    description: '鑰匙頭雕作微型青銅沙漏的古代神殿鑰匙，可與來自地下市場的「時間水晶碎片」組合成完全體的時間核心鑰匙。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: true
  },
  time_core_key: {
    itemId: 'time_core_key',
    name: '時間核心鑰匙',
    iconKey: 'item_time_core_key',
    iconPath: 'assets/objects/inventory/time_core_key.png',
    category: '神聖核心鑰匙',
    description: '融合古代時間鑰匙與時間水晶碎片而成的藍金能量光環鑰匙，散發穩定的神聖脈衝，足以解開時間神殿的核心裝置。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  },

  // === 場景 8：沙漠中的失落天文台 ===
  star_crystal: {
    itemId: 'star_crystal',
    name: '第七星辰水晶',
    iconKey: 'item_star_crystal',
    iconPath: 'assets/objects/inventory/star_crystal.png',
    category: '星象材料',
    description: '七角星形的亮青色魔法結晶，在星盤共鳴後降臨，可與來自綠洲的「水光結晶」合為完整的記憶水晶 IV。',
    isKeyItem: true,
    consumable: true,
    keepAcrossLoop: true
  },
  memory_crystal_4: {
    itemId: 'memory_crystal_4',
    name: '記憶水晶 IV（逆流之泉）',
    iconKey: 'item_memory_crystal_4',
    iconPath: 'assets/objects/inventory/memory_crystal_4.png',
    category: '記憶水晶',
    description: '翠綠寶石色調發光結晶，由水光結晶與第七星辰水晶融合而成，記錄著時間泉水倒流與天文台對齊的那夜。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true,
    unlocksMemory: 'memory_4'
  },

  // === 場景 9：時間核心神殿 ===
  memory_crystal_7: {
    itemId: 'memory_crystal_7',
    name: '記憶水晶 VII（最後的承諾）',
    iconKey: 'item_memory_crystal_7',
    iconPath: 'assets/objects/inventory/memory_crystal_7.png',
    category: '記憶水晶',
    description: '耀眼純金且帶神聖光暈的第七核心記憶結晶，喚醒了亞歷克斯在失落文明啟動循環前夕親手立下的承諾。',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true,
    unlocksMemory: 'memory_7'
  },
  archeologist_diary: {
    itemId: 'archeologist_diary',
    name: '亞歷克斯的考古日記',
    iconKey: 'item_archeologist_diary',
    iconPath: 'assets/objects/inventory/archeologist_diary.png',
    category: '核心遺物',
    description: '棕色皮革精裝田野筆記本，扉頁竟然用你自己的筆跡寫著時間實驗參數，證明你曾是參與七日實驗的原始學者之一！',
    isKeyItem: true,
    consumable: false,
    keepAcrossLoop: true
  }
};

/**
 * 物品組合配方定義表（支援 3 件部件自動聚合校驗）
 */
export const ITEM_COMBINATIONS = [
  {
    id: 'p1_compass_repair',
    puzzleId: 'p1_compass_repair',
    ingredients: ['broken_compass', 'magnetic_needle', 'brass_pivot'],
    resultItemId: 'repaired_compass',
    title: '修復古代指南針',
    successMessage: '你將黃銅中心軸固定於指南針外殼中央，再輕輕裝上藍光磁針——羅盤隨即發出清澈鳴響，指針穩定亮起！',
    missingHintMap: {
      broken_compass: '還缺少「破損的指南針」外殼，檢查看看馬車旁的商隊行李箱吧。',
      magnetic_needle: '還缺少「藍光磁針」，商隊行李箱夾層可能還留著磁針。',
      brass_pivot: '還缺少「黃銅中心軸」，試著搜查半埋在沙中的木製馬車零件盒。'
    }
  },
  {
    id: 'combine_time_core_key',
    puzzleId: 'combine_time_core_key',
    ingredients: ['ancient_time_key', 'time_crystal_shard'],
    resultItemId: 'time_core_key',
    title: '鍛造時間核心鑰匙',
    successMessage: '時間水晶碎片發出炫目電紫微光，融入古代時間鑰匙的沙漏核心中——耀眼的「時間核心鑰匙」正式完成！',
    missingHintMap: {
      ancient_time_key: '還缺少「古代時間鑰匙」，需前往失落地下圖書館解開歷史卷軸牆。',
      time_crystal_shard: '還缺少「時間水晶碎片」，可使用地下市場的古代天秤秤量取得。'
    }
  },
  {
    id: 'combine_memory_crystal_4',
    puzzleId: 'combine_memory_crystal_4',
    ingredients: ['aqua_crystal', 'star_crystal'],
    resultItemId: 'memory_crystal_4',
    title: '凝聚記憶水晶 IV（逆流之泉）',
    successMessage: '水光結晶與第七星辰水晶交相輝映，瞬間化作翠綠閃耀的「記憶水晶 IV（逆流之泉）」！',
    missingHintMap: {
      aqua_crystal: '還缺少「水光結晶」，可在沙漠綠洲培育發光植物取得。',
      star_crystal: '還缺少「第七星辰水晶」，可使用失落天文台的七星水晶星盤取得。'
    }
  }
];

export function getItemDefinition(itemId) {
  return ITEMS[itemId] || null;
}

export function findCombinationForPair(itemIdA, itemIdB) {
  if (!itemIdA || !itemIdB || itemIdA === itemIdB) {
    return null;
  }
  return (
    ITEM_COMBINATIONS.find(
      (recipe) =>
        recipe.ingredients.includes(itemIdA) && recipe.ingredients.includes(itemIdB)
    ) || null
  );
}
