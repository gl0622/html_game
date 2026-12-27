/**
 * 場景 1《沙漠入口 — 被遺忘的旅人》可互動物件定義
 * 熱區座標嚴格對齊 assets/backgrounds/desert_entrance.png（邏輯畫布 1600×900）。
 * 所有動態描述皆由 GameState 的最新物件狀態即時計算產生。
 */

export const OBJECTS = {
  ancient_stele: {
    objectId: 'ancient_stele',
    sceneId: 'desert_entrance',
    name: '古老石碑',
    iconKey: 'obj_ancient_stele',
    linkedPuzzleId: 'p2_stele_direction',
    hotspot: { x: 75, y: 315, w: 215, h: 355 },
    initialState: {
      examined: false,
      compassCalibrated: false,
      solved: false,
      interactable: true
    },
    getActionHint(objState, selectedItemId) {
      if (objState.solved) {
        return '檢視已啟動的古老石碑';
      }
      if (selectedItemId === 'repaired_compass') {
        return '使用【修復的古代指南針】校準石碑';
      }
      return '調查 古老石碑';
    },
    getDescription(objState, gameState) {
      if (objState.solved) {
        return '古老石碑的太陽、沙漏與古城浮雕正散發穩定青金色光芒，指引著朝東通往失落古城的道路。';
      }
      const hasCompass =
        Boolean(gameState?.inventory?.repaired_compass?.collected) &&
        !gameState?.inventory?.repaired_compass?.consumed;
      if (hasCompass) {
        return '沙岩雙碑上刻著太陽、沙漏與古城的循環浮雕，下方留有一個圓形羅盤凹槽——你的「修復的古代指南針」正好能放上去校準方位！';
      }
      return '風化的沙岩雙碑上刻滿太陽與沙漏圖騰，底部設有一處圓形羅盤校準槽，但目前缺乏能穩定指北定位的完整指南針。';
    }
  },

  dry_well: {
    objectId: 'dry_well',
    sceneId: 'desert_entrance',
    name: '乾枯水井',
    linkedPuzzleId: 'p3_well_salvage',
    hotspot: { x: 205, y: 600, w: 280, h: 200 },
    initialState: {
      examined: false,
      salvaged: false,
      emptied: false,
      lootTaken: {
        fountain_gear: false
      },
      interactable: true
    },
    getActionHint(objState, selectedItemId) {
      if (objState.salvaged || objState.emptied) {
        return '查看 乾枯水井';
      }
      if (selectedItemId === 'caravan_rope') {
        return '使用【商隊麻繩與鐵鉤】打撈井底物件';
      }
      return '探查 乾枯水井';
    },
    getDescription(objState) {
      if (objState.salvaged && objState.lootTaken?.fountain_gear) {
        return '這口古老石砌水井已經徹底乾涸，先前閃著微光的噴泉青銅齒輪已經被你安全打撈上來，井底只剩下厚厚的細沙。';
      }
      return '石塊砌成的古老水井早已乾枯見底，但在斜射陽光下，井底深處似乎卡著一枚反射青銅光澤的機械齒輪——徒手絕對夠不到。';
    }
  },

  mysterious_footprints: {
    objectId: 'mysterious_footprints',
    sceneId: 'desert_entrance',
    name: '神秘腳印',
    hotspot: { x: 505, y: 655, w: 265, h: 155 },
    initialState: {
      examined: false,
      clueFound: false,
      interactable: true
    },
    getActionHint(objState) {
      return objState.clueFound ? '再次檢視 神秘腳印' : '追蹤 神秘腳印';
    },
    getDescription(objState) {
      if (objState.clueFound) {
        return '這排沙地腳印從馬車處出發，穩穩朝著東方遠方的古城延伸，卻在半途憑空消失——更令人毛骨悚然的是，靴印尺寸竟與你自己的探險靴一模一樣。';
      }
      return '鬆軟沙地上留下一串奇異的新鮮靴印，一路指向某個特定方向卻突然中斷，彷彿行走者在第七天瞬間蒸發。';
    }
  },

  buried_wagon: {
    objectId: 'buried_wagon',
    sceneId: 'desert_entrance',
    name: '半埋沙中的木製馬車',
    hotspot: { x: 880, y: 390, w: 415, h: 335 },
    lootOrder: ['brass_pivot', 'caravan_rope'],
    initialState: {
      examined: false,
      logRead: false,
      emptied: false,
      lootTaken: {
        brass_pivot: false,
        caravan_rope: false
      },
      interactable: true
    },
    getActionHint(objState) {
      if (!objState.logRead) {
        return '搜查馬車並翻閱商隊日誌';
      }
      if (!objState.emptied) {
        return '搜取馬車殘留物資';
      }
      return '查看 已搜查的木製馬車';
    },
    getDescription(objState) {
      const tookPivot = Boolean(objState.lootTaken?.brass_pivot);
      const tookRope = Boolean(objState.lootTaken?.caravan_rope);

      if (!objState.logRead) {
        return '這輛破舊的商隊木製馬車斜斜陷在沙丘中，篷布已被風沙撕裂，車斗內露出一本商隊紀錄與散落的金屬工具盒、粗麻繩。';
      }
      if (!tookPivot && !tookRope) {
        return '你已讀過商隊殘頁（「第七日黎明，全隊隨日出啟程入城⋯⋯後無音訊」），車斗裡還留著一顆精巧的黃銅中心軸與一捆帶鉤麻繩。';
      }
      if (tookPivot && !tookRope) {
        return '黃銅中心軸已經收進背包，馬車車轅旁還掛著一捆結實的「商隊麻繩與鐵鉤」。';
      }
      if (!tookPivot && tookRope) {
        return '麻繩已經拿走了，工具箱小格裡還躺著一枚細小的「黃銅中心軸」。';
      }
      return '馬車的商隊紀錄、黃銅中心軸與帶鉤麻繩都已經調查與收齊完畢，只剩空蕩的木架在熱風中作響。';
    }
  },

  caravan_luggage: {
    objectId: 'caravan_luggage',
    sceneId: 'desert_entrance',
    name: '商隊行李箱',
    iconKey: 'obj_caravan_luggage',
    spriteOverlay: {
      key: 'obj_caravan_luggage',
      x: 1125,
      y: 705,
      w: 92,
      h: 92
    },
    hotspot: { x: 1080, y: 685, w: 270, h: 145 },
    lootOrder: ['broken_compass', 'magnetic_needle'],
    initialState: {
      opened: false,
      emptied: false,
      lootTaken: {
        broken_compass: false,
        magnetic_needle: false
      },
      interactable: true
    },
    getActionHint(objState) {
      if (objState.emptied) {
        return '檢查 空的商隊行李箱';
      }
      return objState.opened ? '翻找 商隊行李箱' : '打開 商隊行李箱';
    },
    getDescription(objState) {
      const tookCompass = Boolean(objState.lootTaken?.broken_compass);
      const tookNeedle = Boolean(objState.lootTaken?.magnetic_needle);

      if (!tookCompass && !tookNeedle) {
        return '商隊遺落的行李箱半埋在沙堆裡，黃銅鎖扣已經鬆開，裡面放著一個破損的黃銅指南針外殼，襯墊下還閃著淡淡藍光。';
      }
      if (tookCompass && !tookNeedle) {
        return '破損的指南針外殼已經取走，行李箱天鵝絨內襯夾層裡還藏著一根散發微光的「藍光磁針」。';
      }
      if (!tookCompass && tookNeedle) {
        return '藍光磁針已經取走，行李箱內還剩下「破損的指南針」外殼。';
      }
      return '商隊行李箱已經空了，破損的指南針外殼與藍光磁針都已收入你的探險背包。';
    }
  },

  city_gate_exit: {
    objectId: 'city_gate_exit',
    sceneId: 'desert_entrance',
    name: '遠方失落古城入口',
    isExit: true,
    targetScene: 'lost_city',
    hotspot: { x: 930, y: 120, w: 420, h: 275 },
    initialState: {
      unlocked: false,
      entered: false,
      interactable: true
    },
    getActionHint(objState) {
      return objState.unlocked ? '前往：場景 2《失落的沙漠城市》➔' : '遠眺 失落古城方向';
    },
    getDescription(objState) {
      if (objState.unlocked) {
        return '石碑啟動的青金色光路已經驅散山谷間的迷障沙霧，遠方失落的沙漠城市正清晰地敞開大門，隨時可以出發前往！';
      }
      return '遠處峽谷盡頭隱約可見高聳的古代砂岩城牆與塔樓，但眼前捲起的強風與幻象沙霧讓人迷失方向——必須先修復指南針並解開古老石碑的方位指引。';
    }
  },

  // === 場景 2：失落的沙漠城市 ===
  merchant_stall: {
    objectId: 'merchant_stall',
    sceneId: 'lost_city',
    name: '商人攤位密碼箱',
    iconKey: 'obj_merchant_stall',
    linkedPuzzleId: 'p4_market_code',
    hotspot: { x: 10, y: 505, w: 270, h: 280 },
    initialState: {
      examined: false,
      solved: false,
      interactable: true
    },
    getActionHint(objState) {
      return objState.solved ? '查看 已開啟的商人密碼箱' : '檢查 商人攤位密碼箱';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '市集貨攤下的青銅密碼箱已經開啟，裡面的「七日旅館萬能鑰匙」與「記憶水晶 II」都已安全收好。';
      }
      return '擺滿陶罐、織布與新鮮蔬果的紅黃條紋攤位底下鎖著一個青銅密碼箱，鎖面刻著四種市集商品圖騰——似乎需要依廣場各商店陳列順序列出正確順序。';
    }
  },

  broken_pots: {
    objectId: 'broken_pots',
    sceneId: 'lost_city',
    name: '破碎陶罐',
    hotspot: { x: 1300, y: 615, w: 230, h: 170 },
    lootOrder: ['ancient_coin'],
    initialState: {
      examined: false,
      emptied: false,
      lootTaken: { ancient_coin: false },
      interactable: true
    },
    getActionHint(objState) {
      return objState.emptied ? '查看 空的破碎陶罐' : '翻找 破碎陶罐';
    },
    getDescription(objState) {
      if (objState.emptied || objState.lootTaken?.ancient_coin) {
        return '碎裂的彩繪陶片散落在石階旁，原本藏在罐底閃閃發光的古代太陽金幣已經被你取走了。';
      }
      return '巷口角落堆著幾只破裂的古代彩陶罐，縫隙中隱約透出一道耀眼的金色反光！';
    }
  },

  plaza_fountain: {
    objectId: 'plaza_fountain',
    sceneId: 'lost_city',
    name: '中央廣場噴泉',
    linkedPuzzleId: 'p5_fountain_repair',
    hotspot: { x: 596, y: 510, w: 484, h: 275 },
    initialState: {
      examined: false,
      repaired: false,
      emptied: false,
      lootTaken: { sluice_wrench: false },
      interactable: true
    },
    getActionHint(objState, selectedItemId) {
      if (objState.repaired) {
        return '欣賞 湧泉流動的廣場噴泉';
      }
      if (selectedItemId === 'fountain_gear') {
        return '裝入【噴泉青銅齒輪】修復廣場噴泉';
      }
      return '檢視 乾涸的中央廣場噴泉';
    },
    getDescription(objState) {
      if (objState.repaired) {
        return '清澈泉水正從雙層石雕噴泉歡快湧出，水波倒映出青藍天空；原本卡在排水閥中的「石製水閘扳手」也已取得，通往沙漠綠洲的石門同時開啟。';
      }
      return '廣場中央的宏偉石造噴泉目前乾涸無水，底座機械槽裡少了一枚吻合咬合的「噴泉青銅齒輪」。';
    }
  },

  stone_calendar: {
    objectId: 'stone_calendar',
    sceneId: 'lost_city',
    name: '七日石製日曆',
    iconKey: 'obj_stone_calendar',
    linkedPuzzleId: 'p6_stone_calendar',
    spriteOverlay: {
      key: 'obj_stone_calendar',
      x: 382,
      y: 412,
      w: 88,
      h: 88
    },
    hotspot: { x: 350, y: 390, w: 150, h: 150 },
    initialState: {
      examined: false,
      solved: false,
      interactable: true
    },
    getActionHint(objState) {
      return objState.solved ? '檢視 已解開的七日石製日曆' : '解讀 七日石製日曆';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '石製日曆盤清晰標記出「第六日停頓、第七日失蹤歸零」的循環規律，「失落城市徽章」已自盤心機關彈出並被你收入囊中。';
      }
      return '廣場石台上鑲嵌著一面刻有第一至第七日刻度區段的圓形石製日曆，似乎需要指認居民生活紀錄究竟停在哪一天、又在哪一天全體消失。';
    }
  },

  npc_hassan: {
    objectId: 'npc_hassan',
    sceneId: 'lost_city',
    name: '神秘商人 哈桑',
    hotspot: { x: 1085, y: 515, w: 125, h: 205 },
    initialState: {
      met: false,
      tradedCoin: false,
      interactable: true
    },
    getActionHint(objState, selectedItemId) {
      if (selectedItemId === 'ancient_coin' && !objState.tradedCoin) {
        return '以【古代太陽金幣】與 哈桑 交換情報';
      }
      return '與 神秘商人 哈桑 對話';
    },
    getDescription(objState) {
      if (objState.tradedCoin) {
        return '哈桑眯著眼把玩剛收下的古代太陽金幣，嘴角掛著神祕微笑——他竟然清楚記得你在市集的每一筆交易，並透露全城生活紀錄全停在第六天！';
      }
      return '在空無一人的市集裡，唯有戴著條紋頭巾、蓄著濃密捲曲鬍鬚的商人哈桑依然守在攤位前，態度熱情又透著古怪。';
    }
  },

  exit_city_to_desert: {
    objectId: 'exit_city_to_desert',
    sceneId: 'lost_city',
    name: '返回：沙漠入口',
    isExit: true,
    targetScene: 'desert_entrance',
    hotspot: { x: 710, y: 350, w: 185, h: 150 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 1《沙漠入口》 ◀';
    },
    getDescription() {
      return '沿著石碑光路折返，即可回到沙漠邊緣的商隊馬車與水井所在處。';
    }
  },

  exit_city_to_inn: {
    objectId: 'exit_city_to_inn',
    sceneId: 'lost_city',
    name: '前往：七日旅館',
    isExit: true,
    targetScene: 'seven_day_inn',
    hotspot: { x: 165, y: 215, w: 195, h: 325 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '前往：場景 3《七日旅館》 ➔';
    },
    getDescription() {
      return '左側階梯上方的砂岩大拱門掛著溫暖燈籠，門額刻著七日沙漏徽記，裡面正是「七日旅館」。';
    }
  },

  exit_city_to_oasis: {
    objectId: 'exit_city_to_oasis',
    sceneId: 'lost_city',
    name: '前往：沙漠綠洲',
    isExit: true,
    targetScene: 'oasis',
    hotspot: { x: 1240, y: 315, w: 185, h: 265 },
    initialState: { unlocked: false, interactable: true },
    getActionHint(objState) {
      return objState.unlocked ? '檢視已開啟：場景 4《沙漠綠洲》道路 ➔' : '遠眺 東側水門（尚未開啟）';
    },
    getDescription(objState) {
      if (objState.unlocked) {
        return '廣場噴泉水流重新貫通地下暗渠，東側通往「沙漠綠洲」的石門已經開啟！';
      }
      return '東側拱門的水文閘門緊閉著，似乎需要先讓中央廣場的噴泉重新運作起來。';
    }
  },

  // === 場景 3：七日旅館 ===
  inn_dining_diary: {
    objectId: 'inn_dining_diary',
    sceneId: 'seven_day_inn',
    name: '餐廳神秘日記與旅客行李',
    hotspot: { x: 110, y: 505, w: 390, h: 270 },
    initialState: {
      examined: false,
      diaryRead: false,
      luggageChecked: false,
      interactable: true
    },
    getActionHint(objState) {
      if (!objState.diaryRead) return '翻開餐廳木桌上的 神秘日記';
      if (!objState.luggageChecked) return '檢查地毯旁的 旅客行李';
      return '重讀 神秘日記與行李筆記';
    },
    getDescription(objState) {
      if (!objState.diaryRead) {
        return '溫暖燭光照著鋪滿地毯的旅館餐廳，矮桌上攤開著一本寫到「我又回到了第一天」的旅行者日記，旁邊堆著幾件遺留行李。';
      }
      if (!objState.luggageChecked) {
        return '日記中寫著：「今天是第一天……第七天到了，所有人都不見了。我又回到了第一天。」旁邊的旅客皮箱標籤似乎記著四位房客入住的次序！';
      }
      return '日記與旅客行李的線索皆已記錄在探險日誌中——不同天入住的四種旅人特徵，竟似乎都在指同一個循環。';
    }
  },

  inn_register: {
    objectId: 'inn_register',
    sceneId: 'seven_day_inn',
    name: '前台旅客登記簿',
    iconKey: 'obj_inn_register',
    linkedPuzzleId: 'p7_inn_register',
    hotspot: { x: 1085, y: 600, w: 465, h: 215 },
    initialState: {
      examined: false,
      solved: false,
      interactable: true
    },
    getActionHint(objState) {
      return objState.solved ? '檢視 已核對的旅客登記簿' : '查閱與排列 前台旅客登記簿';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '登記簿已經核對無誤——七名房客全都是不同循環日裡的同一批人！你已從櫃檯暗格取得「四號房黃銅鑰匙」與「記憶水晶 III」。';
      }
      return '弧形木質前台桌上攤開著厚重的皮革旅客登記簿，有幾頁入住名單順序被打亂了，必須根據餐廳日記與行李標籤重排正確的入住順序。';
    }
  },

  wall_clock: {
    objectId: 'wall_clock',
    sceneId: 'seven_day_inn',
    name: '牆上老掛鐘',
    iconKey: 'obj_wall_clock',
    linkedPuzzleId: 'p8_wall_clock',
    spriteOverlay: {
      key: 'obj_wall_clock',
      x: 625,
      y: 245,
      w: 104,
      h: 150
    },
    hotspot: { x: 615, y: 235, w: 125, h: 175 },
    initialState: {
      examined: false,
      repaired: false,
      working: false,
      interactable: true
    },
    getActionHint(objState, selectedItemId) {
      if (objState.repaired) {
        return '聆聽 正常運轉的牆上老掛鐘';
      }
      if (selectedItemId === 'inn_master_key') {
        return '使用【七日旅館萬能鑰匙】上發條修復掛鐘';
      }
      return '檢視 停擺的牆上老掛鐘';
    },
    getDescription(objState) {
      if (objState.repaired) {
        return '牆上老掛鐘的黃銅鐘擺正平穩地左右擺動，發出清脆滴答聲；鐘箱底部彈出的「幽藍古代油燈」與暗道線索已經歸你保管。';
      }
      return '懸在石壁上的木框老爺掛鐘指針完全停在第七天的邊界，發條鎖孔需要一把刻有羅馬數字的旅館萬能鑰匙才能開啟修復。';
    }
  },

  basement_secret_wall: {
    objectId: 'basement_secret_wall',
    sceneId: 'seven_day_inn',
    name: '七間客房與隱藏通道',
    linkedPuzzleId: 'p9_hidden_passage',
    hotspot: { x: 825, y: 195, w: 410, h: 365 },
    initialState: {
      examined: false,
      opened: false,
      interactable: true
    },
    getActionHint(objState, selectedItemId) {
      if (objState.opened) {
        return '檢視 已開啟的客房隱藏通道機關';
      }
      if (selectedItemId === 'room4_key') {
        return '使用【四號房黃銅鑰匙】啟動客房共鳴機關';
      }
      return '調查 一至七號客房走廊';
    },
    getDescription(objState) {
      if (objState.opened) {
        return '第 1、4、7 號客房門鎖產生共振後，走廊深處的地窖石牆應聲滑開，你取得「地下市場通行代幣」並揭露了通往被埋藏地下市場的入口！';
      }
      return '沿著石階上下分布著七扇厚重的編號木門，四號房鑰匙孔與牆面的掛鐘共振圖騰暗示著：若能找齊關鍵客房順序並以鑰匙引動，就能打開隱藏地下通道。';
    }
  },

  npc_amon_echo: {
    objectId: 'npc_amon_echo',
    sceneId: 'seven_day_inn',
    name: '阿蒙的時間殘影',
    hotspot: { x: 725, y: 410, w: 120, h: 215 },
    initialState: {
      revealed: false,
      talked: false,
      interactable: true
    },
    getActionHint(objState) {
      if (!objState.revealed) return '感應 走廊中央的微弱空氣扭曲';
      return '與 阿蒙的時間殘影 對話';
    },
    getDescription(objState) {
      if (!objState.revealed) {
        return '大廳中央走廊偶爾閃過金色沙塵殘光，似乎需要先在登記簿找回七名旅客的記憶才能令這位幻影清晰浮現。';
      }
      if (objState.talked) {
        return '戴著華麗王室金冠的領袖阿蒙殘影凝視著你：「當你見到真正的我時，請決定是否要打破這七日之環⋯⋯」';
      }
      return '一位身穿青綠與黃金王室長袍的半透明領袖幻影正靜靜立於旅館走廊中央，雙眼深邃地望向你手中的記憶水晶！';
    }
  },

  exit_inn_to_city: {
    objectId: 'exit_inn_to_city',
    sceneId: 'seven_day_inn',
    name: '返回：失落的沙漠城市',
    isExit: true,
    targetScene: 'lost_city',
    hotspot: { x: 700, y: 165, w: 165, h: 255 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 2《失落的沙漠城市》 ◀';
    },
    getDescription() {
      return '穿過高大的拱門大廳，就能回到沐浴在沙漠陽光下的失落古城廣場與露天市集。';
    }
  },

  exit_inn_to_underground: {
    objectId: 'exit_inn_to_underground',
    sceneId: 'seven_day_inn',
    name: '前往：被埋藏的地下市場',
    isExit: true,
    targetScene: 'underground_market',
    hotspot: { x: 875, y: 495, w: 155, h: 155 },
    initialState: { unlocked: false, entered: false, interactable: true },
    getActionHint(objState) {
      return objState.unlocked ? '進入：場景 5《被埋藏的地下市場》 ➔' : '檢視 封閉的地窖暗門';
    },
    getDescription(objState) {
      if (objState.unlocked) {
        return '隱藏石門已徹底開啟，階梯下方透出神祕的深藍與暖橘火光，通往「被埋藏的地下市場」！';
      }
      return '石階旁似乎隱藏著通往地底的暗道入口，必須先解開七間客房的共鳴機關才能開啟。';
    }
  },

  // === 場景 4：沙漠綠洲 ===
  water_wheel: {
    objectId: 'water_wheel',
    sceneId: 'oasis',
    name: '木製水車與灌溉水管',
    iconKey: 'obj_water_wheel',
    linkedPuzzleId: 'p10_irrigation_pipes',
    hotspot: { x: 1110, y: 450, w: 280, h: 310 },
    initialState: { examined: false, repaired: false, interactable: true },
    getActionHint(objState) {
      return objState.repaired ? '觀察 運轉中的木製水車' : '修復 古代灌溉水管與水車';
    },
    getDescription(objState) {
      if (objState.repaired) {
        return '導水石槽已連通，清泉激起飛濺水花推動木製水車不斷轉動，你亦從水輪軸心取得「發光綠洲種子」並察覺水流竟然在逆時間流動！';
      }
      return '高大的木製水車目前停擺不動，上方石槽的導水閥門與四段古代水管方向錯位，使泉水無法順利引灌岸邊植物。';
    }
  },

  glowing_plants: {
    objectId: 'glowing_plants',
    sceneId: 'oasis',
    name: '發光奇異植物叢',
    linkedPuzzleId: 'p11_glowing_seeds',
    hotspot: { x: 10, y: 610, w: 360, h: 280 },
    initialState: { examined: false, bloomed: false, interactable: true },
    getActionHint(objState, selectedItemId) {
      if (objState.bloomed) return '欣賞 晶瑩盛開的發光植物';
      if (selectedItemId === 'glowing_seeds') return '種下【發光綠洲種子】依生長順序排列';
      return '檢查 發光奇異植物';
    },
    getDescription(objState) {
      if (objState.bloomed) {
        return '螢光植物已依完美生命週期綻放，並凝結出蘊含時光水波的「水光結晶」！';
      }
      return '岸邊搖曳著散發青綠微光的古代奇異植栽與螢光菌菇，花槽裡留著空培育格，需要取回「發光綠洲種子」依生長階段培育。';
    }
  },

  sluice_gate: {
    objectId: 'sluice_gate',
    sceneId: 'oasis',
    name: '石製水閘',
    iconKey: 'obj_sluice_gate',
    linkedPuzzleId: 'p12_sluice_gate',
    hotspot: { x: 1140, y: 220, w: 180, h: 235 },
    initialState: { examined: false, opened: false, interactable: true },
    getActionHint(objState, selectedItemId) {
      if (objState.opened) return '檢視 已開啟的石製水閘';
      if (selectedItemId === 'sluice_wrench') return '使用【石製水閘扳手】調整三道水閘水位';
      return '調查 石製水閘';
    },
    getDescription(objState) {
      if (objState.opened) {
        return '三道石製水閘已精準調至平衡水位（左 2 · 中 3 · 右 1），水下神秘入口隨之浮出，「太陽聚光透鏡」亦已被你收起。';
      }
      return '高處圓拱出水口安裝著三段沉重的水位閘門，控制軸需要「石製水閘扳手」才能搬動調節。';
    }
  },

  oasis_bridge_clue: {
    objectId: 'oasis_bridge_clue',
    sceneId: 'oasis',
    name: '古代石拱橋刻文',
    hotspot: { x: 525, y: 345, w: 495, h: 165 },
    initialState: { examined: false, clueRead: false, interactable: true },
    getActionHint(objState) {
      return objState.clueRead ? '重溫 石拱橋刻文提示' : '調查 古代石拱橋石刻';
    },
    getDescription(objState) {
      if (objState.clueRead) {
        return '橋身石刻記錄著：植物的時光循環「初芽 → 展葉 → 綻花 → 凝晶」，以及水閘平衡水位「左二、中三、右一（2-3-1）」。';
      }
      return '橫跨青綠泉池中央的古老石拱橋欄杆上刻著細密的水文數字與植物生長圖騰，似乎藏著解開綠洲機關的關鍵指示。';
    }
  },

  exit_oasis_to_city: {
    objectId: 'exit_oasis_to_city',
    sceneId: 'oasis',
    name: '返回：失落的沙漠城市',
    isExit: true,
    targetScene: 'lost_city',
    hotspot: { x: 245, y: 420, w: 225, h: 255 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 2《失落的沙漠城市》 ◀';
    },
    getDescription() {
      return '沿著左側雙段石階上行穿過洞窟石廊，就能折返失落沙漠城市中央廣場。';
    }
  },

  exit_oasis_to_pyramid: {
    objectId: 'exit_oasis_to_pyramid',
    sceneId: 'oasis',
    name: '水下神秘入口（前往：沙漠金字塔）',
    isExit: true,
    targetScene: 'pyramid',
    hotspot: { x: 555, y: 730, w: 235, h: 165 },
    initialState: { unlocked: false, entered: false, interactable: true },
    getActionHint(objState) {
      return objState.unlocked ? '潛入秘密通道：前往場景 6《沙漠金字塔》 ➔' : '觀察 淹沒在水下的古代石拱門';
    },
    getDescription(objState) {
      if (objState.unlocked) {
        return '調整水閘排出多餘積水後，橋下沉沒的古代石拱門密道已現出乾燥石階，直通「沙漠金字塔」內部大廳！';
      }
      return '清澈水底隱約可見一座沉沒的古代石拱門遺跡，必須利用上方石製水閘調整水位才能開啟通路。';
    }
  },

  // === 場景 5：被埋藏的地下市場 ===
  ancient_scale: {
    objectId: 'ancient_scale',
    sceneId: 'underground_market',
    name: '古代天秤',
    iconKey: 'obj_ancient_scale',
    linkedPuzzleId: 'p13_ancient_scale',
    spriteOverlay: { key: 'obj_ancient_scale', x: 455, y: 575, w: 96, h: 96 },
    hotspot: { x: 425, y: 565, w: 160, h: 120 },
    initialState: { examined: false, balanced: false, interactable: true },
    getActionHint(objState) {
      return objState.balanced ? '檢視 達成平衡的古代天秤' : '使用 古代天秤秤量記憶結晶';
    },
    getDescription(objState) {
      if (objState.balanced) {
        return '黃金雙盤天秤穩穩停在十三兩的水平線上，原本封在暗槽的「時間水晶碎片」已經歸你保管。';
      }
      return '地下交易攤台中央擺著華麗的黃金雙盤平衡天秤，左盤固定放置「十三單位時間重石」，右盤需湊足三枚相稱砝碼方能彈開暗槽。';
    }
  },

  trade_ledger_stall: {
    objectId: 'trade_ledger_stall',
    sceneId: 'underground_market',
    name: '地下市集交易帳冊與密碼櫃',
    linkedPuzzleId: 'p14_trade_cipher',
    hotspot: { x: 5, y: 520, w: 280, h: 300 },
    initialState: { examined: false, ledgerRead: false, solved: false, interactable: true },
    getActionHint(objState) {
      if (!objState.ledgerRead) return '翻閱 古代時間交易帳冊';
      return objState.solved ? '檢視 已開啟的記憶密碼櫃' : '輸入交易帳冊 4 位數字密碼';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '交易密碼櫃已解鎖開啟，櫃中的「記憶水晶 V（記憶交易）」與「破損的星象地圖」都已妥善收好。';
      }
      if (!objState.ledgerRead) {
        return '紅黃條紋帳篷的木桌上擺著厚厚的地下交易帳冊與一只帶四位轉輪的古代密碼保險櫃。';
      }
      return '帳冊記載天秤基準重為「13 兩（2+4+7）」，四位保險櫃密碼正是記錄的「第一（1）、第六（6）、第七（7）與第三（3）循環交易序號」！';
    }
  },

  golden_altar: {
    objectId: 'golden_altar',
    sceneId: 'underground_market',
    name: '黃金雕像神秘祭壇',
    iconKey: 'obj_golden_altar',
    linkedPuzzleId: 'p15_golden_statues',
    spriteOverlay: { key: 'obj_golden_altar', x: 1012, y: 360, w: 96, h: 96 },
    hotspot: { x: 920, y: 300, w: 280, h: 315 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState, selectedItemId) {
      if (objState.solved) return '瞻仰 已啟動的黃金雕像祭壇';
      if (selectedItemId === 'market_token') return '嵌入【地下市場通行代幣】並排列祭壇雕像';
      return '調查 黃金雕像神秘祭壇';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '黃金祭壇已嵌入代幣並排對「貓頭鷹 → 獵鷹 → 胡狼」三尊守衛像，「圖書館青銅印章」已取走，右方通往地下圖書館的暗門大開！';
      }
      return '石階高台上的祭壇供奉著黃金古代神像底座，中央刻有天秤形代幣凹槽，需要「地下市場通行代幣」與三神獸正確朝拜順序。';
    }
  },

  npc_hassan_underground: {
    objectId: 'npc_hassan_underground',
    sceneId: 'underground_market',
    name: '地下市場商人 哈桑',
    hotspot: { x: 270, y: 520, w: 140, h: 220 },
    initialState: { talked: false, interactable: true },
    getActionHint() {
      return '向 哈桑 打聽地下交易與祭壇秘密';
    },
    getDescription(objState) {
      if (objState.talked) {
        return '哈桑提醒你祭壇擺放順序：「智慧貓頭鷹居首、銳眼獵鷹在側、亡靈胡狼墊後」，圖書館的館長米拉就在深處等候。';
      }
      return '沒想到哈桑連被埋在城市地底的秘密市場也有攤位！在火把映照下，他正擦拭著一枚紫色記憶水晶。';
    }
  },

  exit_market_to_inn: {
    objectId: 'exit_market_to_inn',
    sceneId: 'underground_market',
    name: '返回：七日旅館',
    isExit: true,
    targetScene: 'seven_day_inn',
    hotspot: { x: 15, y: 760, w: 220, h: 135 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 3《七日旅館》 ◀';
    },
    getDescription() {
      return '順著地底通道折返石階，就能回到七日旅館大廳。';
    }
  },

  exit_market_to_library: {
    objectId: 'exit_market_to_library',
    sceneId: 'underground_market',
    name: '前往：失落的地下圖書館',
    isExit: true,
    targetScene: 'ancient_library',
    hotspot: { x: 1225, y: 325, w: 155, h: 205 },
    initialState: { unlocked: false, interactable: true },
    getActionHint(objState) {
      return objState.unlocked ? '進入：場景 7《失落的地下圖書館》 ➔' : '遠望 封鎖的深邃洞窟拱門';
    },
    getDescription(objState) {
      if (objState.unlocked) {
        return '黃金祭壇釋放出的青光解開了深處石拱門封印，幽藍微光正自前方的「失落的地下圖書館」透出！';
      }
      return '祭壇右側的洞窟拱門被古老符文鎖封住，必須先解決黃金雕像神秘祭壇的機關。';
    }
  },

  // === 場景 6：沙漠金字塔 ===
  sun_disc_altar: {
    objectId: 'sun_disc_altar',
    sceneId: 'pyramid',
    name: '石製太陽盤',
    iconKey: 'obj_sun_disc_altar',
    linkedPuzzleId: 'p16_sun_disc_light',
    hotspot: { x: 695, y: 380, w: 210, h: 280 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState, selectedItemId) {
      if (objState.solved) return '檢視 折射耀眼金光的石製太陽盤';
      if (selectedItemId === 'sun_lens') return '嵌裝【太陽聚光透鏡】折射日光至太陽盤';
      return '調查 石製太陽盤';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '太陽聚光透鏡將穹頂天光精準折入左右兩側反光鏡（45°／135°），太陽盤散發熾熱金芒，降下「聖甲蟲金鑰」並顯現石柱符文順序！';
      }
      return '大廳正中央的石製太陽盤正對著天花板投下的光柱，但盤心缺少聚光用的「太陽聚光透鏡」，兩側折射鏡角度也偏離了。';
    }
  },

  rotating_pillars: {
    objectId: 'rotating_pillars',
    sceneId: 'pyramid',
    name: '旋轉象形石柱',
    linkedPuzzleId: 'p17_rotating_pillars',
    hotspot: { x: 375, y: 185, w: 120, h: 370 },
    initialState: { examined: false, aligned: false, interactable: true },
    getActionHint(objState) {
      return objState.aligned ? '檢視 對齊完成的旋轉象形石柱' : '轉動 旋轉象形石柱符號';
    },
    getDescription(objState) {
      if (objState.aligned) {
        return '三組象形石柱已牢牢鎖定「太陽 → 天秤 → 沙漏」序列，解除四座動物雕像底座的暗鎖保護！';
      }
      return '大廳左右矗立著可分層轉動的巨大象形石柱，柱身刻著太陽、天秤與沙漏等古代符號——似乎控制著四座動物雕像基座的機械連桿。';
    }
  },

  animal_statues: {
    objectId: 'animal_statues',
    sceneId: 'pyramid',
    name: '四座動物雕像',
    iconKey: 'obj_animal_statues',
    linkedPuzzleId: 'p18_animal_statues',
    spriteOverlay: { key: 'obj_animal_statues', x: 1192, y: 572, w: 96, h: 96 },
    hotspot: { x: 1125, y: 550, w: 230, h: 255 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState, selectedItemId) {
      if (objState.solved) return '檢視 已歸位的四座守護動物雕像';
      if (selectedItemId === 'scarab_key') return '以【聖甲蟲金鑰】啟動並排列四座動物雕像';
      return '檢查 四座動物雕像基座';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '四座動物雕像（獵鷹、獅子、胡狼、聖甲蟲）已完成喚醒排序，深紅色的「記憶水晶 VI（時間實驗）」與正後方聖殿密門都已開啟！';
      }
      return '對稱分立於大廳四角的動物雕像基座設有甲蟲鑰匙孔，需先解開石柱機關並取得「聖甲蟲金鑰」，才能依壁畫順序啟動金字塔核心裝置。';
    }
  },

  pyramid_mural_wall: {
    objectId: 'pyramid_mural_wall',
    sceneId: 'pyramid',
    name: '金字塔古代符號壁畫',
    hotspot: { x: 485, y: 220, w: 245, h: 175 },
    initialState: { examined: false, muralRead: false, interactable: true },
    getActionHint(objState) {
      return objState.muralRead ? '重讀 金字塔象形壁畫' : '解讀 金字塔古代符號壁畫';
    },
    getDescription(objState) {
      if (objState.muralRead) {
        return '壁畫明載：金字塔實為古代時間調節裝置！左鏡 45°、右鏡 135° 引導天光，四尊守護獸按「高天獵鷹 → 烈陽獅子 → 守門胡狼 → 重生聖甲蟲」排列。';
      }
      return '石階上方石牆刻滿精美的象形文字與日晷折射圖樣，記載著這座金字塔並非王室陵墓的驚人秘密。';
    }
  },

  exit_pyramid_to_oasis: {
    objectId: 'exit_pyramid_to_oasis',
    sceneId: 'pyramid',
    name: '返回：沙漠綠洲',
    isExit: true,
    targetScene: 'oasis',
    hotspot: { x: 130, y: 395, w: 110, h: 215 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 4《沙漠綠洲》 ◀';
    },
    getDescription() {
      return '穿過左側暗門石階向上，就能回到清涼的沙漠綠洲水池邊。';
    }
  },

  exit_pyramid_to_observatory: {
    objectId: 'exit_pyramid_to_observatory',
    sceneId: 'pyramid',
    name: '前往：失落天文台（金字塔密門）',
    isExit: true,
    targetScene: 'observatory',
    hotspot: { x: 730, y: 230, w: 160, h: 170 },
    initialState: { unlocked: false, entered: false, interactable: true },
    getActionHint(objState) {
      return objState.unlocked ? '通往：場景 8《失落天文台》道路已開 ➔' : '查看 正後方高台密門';
    },
    getDescription(objState) {
      if (objState.unlocked) {
        return '動物雕像共鳴開啟了太陽盤正後方的高台聖殿密門，通往沙漠頂端的「失落天文台」！';
      }
      return '正後方高台上的矩形石門緊密無縫，必須先喚醒中央太陽盤與四座動物雕像機關。';
    }
  },

  // === 場景 7：失落的地下圖書館 ===
  npc_mira: {
    objectId: 'npc_mira',
    sceneId: 'ancient_library',
    name: '圖書館管理員 米拉',
    hotspot: { x: 545, y: 665, w: 125, h: 205 },
    initialState: { met: false, interactable: true },
    getActionHint() {
      return '與 圖書館管理員 米拉 對話';
    },
    getDescription(objState) {
      if (objState.met) {
        return '戴著大圓眼鏡的學者米拉抱著發光羊皮卷軸微笑提醒：先排序旋轉書架的七本日記、用藍焰油燈檢視破損星象圖，最後以圖書館印章喚醒符文牆歷史。';
      }
      return '靜謐的地下圖書館中央桌旁站著一名戴圓框眼鏡、抱著發光羊皮卷軸的女子——她是擁有時間循環記憶的守護者「米拉」。';
    }
  },

  seven_diaries_shelf: {
    objectId: 'seven_diaries_shelf',
    sceneId: 'ancient_library',
    name: '七本古代日記旋轉書架',
    iconKey: 'obj_seven_diaries_shelf',
    linkedPuzzleId: 'p19_seven_diaries',
    spriteOverlay: { key: 'obj_seven_diaries_shelf', x: 420, y: 475, w: 92, h: 92 },
    hotspot: { x: 375, y: 415, w: 185, h: 235 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState) {
      return objState.solved ? '檢視 已歸序的七本日記書架' : '依七日順序排列 古代日記';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '四卷關鍵時期的古代日記已按七天循環順序歸位，書架暗格交給你的「星盤黃銅指針」正閃著微光。';
      }
      return '高大的雙層木質旋轉書架上散落著記錄七天實驗與逃離線索的皮革日記，順序完全混亂了。';
    }
  },

  secret_archive_desk: {
    objectId: 'secret_archive_desk',
    sceneId: 'ancient_library',
    name: '中央秘密檔案桌（星象地圖）',
    linkedPuzzleId: 'p20_star_map_coords',
    hotspot: { x: 715, y: 660, w: 475, h: 155 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState) {
      return objState.solved ? '查看 顯影後的完整星象座標檔案' : '以油燈顯影並解讀 破損的星象地圖';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '在幽藍油燈冷焰照射下，破損星象圖浮現出隱藏座標：「沙漏星象（HOURGLASS）· 77 度」，通往失落天文台的通道資訊已經完全掌握！';
      }
      return '點著蠟燭的秘密檔案長桌最適合攤開「破損的星象地圖」進行比對，但還必須藉助燃燒冷焰的「幽藍古代油燈」照出隱形字跡。';
    }
  },

  glowing_rune_wall: {
    objectId: 'glowing_rune_wall',
    sceneId: 'ancient_library',
    name: '發光古代符文文字牆',
    linkedPuzzleId: 'p21_history_scrolls',
    hotspot: { x: 955, y: 150, w: 140, h: 295 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState, selectedItemId) {
      if (objState.solved) return '仰望 重組完成並敞開密門的符文牆';
      if (selectedItemId === 'library_seal') return '蓋下【圖書館青銅印章】重組歷史卷軸';
      return '調查 發光古代符文文字牆';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '四段文明歷史石板按「繁榮王朝 → 災變預警 → 七日封印 → 首次逃離」重組完成！你獲得「古代時間鑰匙」，中央星象拱門也敞開了！';
      }
      return '散發青藍微光的巨大古代符文石牆記述著失落文明如何一度逃離時間循環的歷史，中央印章槽需要「圖書館青銅印章」方能激活重排。';
    }
  },

  exit_library_to_market: {
    objectId: 'exit_library_to_market',
    sceneId: 'ancient_library',
    name: '返回：被埋藏的地下市場',
    isExit: true,
    targetScene: 'underground_market',
    hotspot: { x: 785, y: 230, w: 155, h: 245 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 5《被埋藏的地下市場》 ◀';
    },
    getDescription() {
      return '沿著左上方的洞窟階梯上行，就能回到火炬通明的被埋藏地下市場。';
    }
  },

  exit_library_to_observatory: {
    objectId: 'exit_library_to_observatory',
    sceneId: 'ancient_library',
    name: '星象秘密拱門（前往：失落天文台）',
    isExit: true,
    targetScene: 'observatory',
    hotspot: { x: 1095, y: 235, w: 110, h: 210 },
    initialState: { unlocked: false, entered: false, interactable: true },
    getActionHint(objState) {
      return objState.unlocked ? '完成場景 4～7 探索：開啟最終天文台之門 ➔' : '查看 符文牆中央星象門扉';
    },
    getDescription(objState) {
      if (objState.unlocked) {
        return '歷史符文牆重組後開啟了中央的星象發光拱門，準備前往場景 8《沙漠中的失落天文台》迎接最後三章！';
      }
      return '鑲嵌在青藍符文牆正中央的星象拱門目前緊閉，必須先重組牆面的文明歷史卷軸並找出天文座標。';
    }
  },

  // === 場景 8：沙漠中的失落天文台 ===
  star_astrolabe: {
    objectId: 'star_astrolabe',
    sceneId: 'observatory',
    name: '七星水晶星盤與渾天儀',
    iconKey: 'obj_star_astrolabe',
    linkedPuzzleId: 'p22_seven_star_crystals',
    spriteOverlay: { key: 'obj_star_astrolabe', x: 350, y: 545, w: 96, h: 96 },
    hotspot: { x: 325, y: 490, w: 145, h: 200 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState, selectedItemId) {
      if (objState.solved) return '檢視 共鳴運轉的七星水晶星盤';
      if (selectedItemId === 'astrolabe_needle') return '嵌入【星盤黃銅指針】排列星座序列';
      return '調查 七星水晶星盤與渾天儀';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '星盤黃銅指針穩穩指向北斗與沙漏星象，降下的「第七星辰水晶」已收入背包，記得在背包將它與「水光結晶」合成記憶水晶 IV！';
      }
      return '圓形藍紋星盤平台中央架設著青銅渾天儀，指針槽空缺——需要從失落地下圖書館找回「星盤黃銅指針」。';
    }
  },

  sundial_moon_dial: {
    objectId: 'sundial_moon_dial',
    sceneId: 'observatory',
    name: '古代日晷與月相機關',
    linkedPuzzleId: 'p23_sundial_moon',
    hotspot: { x: 55, y: 510, w: 140, h: 165 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState) {
      return objState.solved ? '檢視 校準完成的日晷與月相盤' : '調整 古代日晷與月相機關';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '日晷停在「拂曉黎明」、月相定格「日蝕新月」，巨型天文望遠鏡隨即解除角度鎖定！';
      }
      return '天文台左側牆邊鑲嵌著青銅日晷與月相輪盤，必須將時間調回第七日異變瞬間方能釋放望遠鏡制動鎖。';
    }
  },

  giant_telescope: {
    objectId: 'giant_telescope',
    sceneId: 'observatory',
    name: '巨型古銅天文望遠鏡',
    linkedPuzzleId: 'p24_seventh_day_star',
    hotspot: { x: 825, y: 120, w: 440, h: 460 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState) {
      return objState.solved ? '觀測 第七天的特殊天體星象' : '操作 巨型古銅天文望遠鏡';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '鏡筒精準對準 77° 沙漏星象，揭示七天循環與天體排列的連結！右側通往「時間核心神殿」的星河階梯已經開通。';
      }
      return '指向深藍星空的巨型斜置青銅望遠鏡目前仍被底座製動閥卡住，需先完成左側的「日晷與月相機關」。';
    }
  },

  exit_observatory_to_library: {
    objectId: 'exit_observatory_to_library',
    sceneId: 'observatory',
    name: '返回：失落的地下圖書館',
    isExit: true,
    targetScene: 'ancient_library',
    hotspot: { x: 175, y: 245, w: 155, h: 335 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 7《失落的地下圖書館》 ◀';
    },
    getDescription() {
      return '穿過左側大型古遺址拱門向下，就能折返地下圖書館藏書室。';
    }
  },

  exit_observatory_to_pyramid: {
    objectId: 'exit_observatory_to_pyramid',
    sceneId: 'observatory',
    name: '返回：沙漠金字塔',
    isExit: true,
    targetScene: 'pyramid',
    hotspot: { x: 1475, y: 510, w: 125, h: 280 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 6《沙漠金字塔》 ◀';
    },
    getDescription() {
      return '從右下暗影石門沿秘密通道向下，即可回到沙漠金字塔核心大廳。';
    }
  },

  exit_observatory_to_temple: {
    objectId: 'exit_observatory_to_temple',
    sceneId: 'observatory',
    name: '前往：時間核心神殿',
    isExit: true,
    targetScene: 'time_temple',
    hotspot: { x: 1245, y: 345, w: 175, h: 300 },
    initialState: { unlocked: false, entered: false, interactable: true },
    getActionHint(objState) {
      return objState.unlocked ? '前往：場景 9《時間核心神殿》 ➔' : '查看 右後方封閉石階拱門';
    },
    getDescription(objState) {
      if (objState.unlocked) {
        return '星河光柱匯聚於右側階梯拱門，直接連通深埋時空裂縫中的「時間核心神殿」！';
      }
      return '望遠鏡右後方的石階拱門被星象結界封鎖著，必須透過天文望遠鏡鎖定第七天星象方可通行。';
    }
  },

  // === 場景 9：時間核心神殿 ===
  seven_day_ring: {
    objectId: 'seven_day_ring',
    sceneId: 'time_temple',
    name: '中央控制祭壇與七日機械環',
    linkedPuzzleId: 'p25_seven_day_ring',
    hotspot: { x: 625, y: 525, w: 350, h: 295 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState, selectedItemId) {
      if (objState.solved) return '檢視 運轉中的七日機械環控制台';
      if (selectedItemId === 'time_core_key') return '插入【時間核心鑰匙】啟動七日機械環';
      return '調查 中央時間控制祭壇';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '「時間核心鑰匙」已嵌入祭壇中心，七重青銅圓環開始正轉，左右兩側的記憶水晶槽與上方巨型齒輪組也解除封印了！';
      }
      return '神殿中央發光的時間控制祭壇中央設有核心鑰匙插孔，需將「古代時間鑰匙」與「時間水晶碎片」合成為「時間核心鑰匙」才能啟動。';
    }
  },

  memory_crystal_slots: {
    objectId: 'memory_crystal_slots',
    sceneId: 'time_temple',
    name: '七日記憶水晶共振底座槽',
    linkedPuzzleId: 'p26_crystal_slots',
    hotspot: { x: 470, y: 740, w: 155, h: 120 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState) {
      return objState.solved ? '檢視 閃耀金色光柱的記憶底座槽' : '校準 記憶水晶共振槽';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '時間記憶節點完成共振共鳴，第七塊且最神聖的「記憶水晶 VII（最後的承諾）」已交入你手中！';
      }
      return '祭壇底座環繞著七處晶體共振槽，必須先啟動中央七日機械環，再依序填入核心時間階段喚醒最後的記憶水晶。';
    }
  },

  giant_gears: {
    objectId: 'giant_gears',
    sceneId: 'time_temple',
    name: '神殿巨型齒輪組',
    iconKey: 'obj_giant_gears',
    linkedPuzzleId: 'p27_temple_gears',
    spriteOverlay: { key: 'obj_giant_gears', x: 730, y: 120, w: 108, h: 108 },
    hotspot: { x: 540, y: 15, w: 480, h: 335 },
    initialState: { examined: false, solved: false, interactable: true },
    getActionHint(objState) {
      return objState.solved ? '觀察 咬合運轉的巨型時間齒輪' : '控制 巨型青銅齒輪旋轉順序';
    },
    getDescription(objState) {
      if (objState.solved) {
        return '三組巨型齒輪已按「順時針 → 逆時針 → 順時針」精準咬合！時鐘被推進至第七天，「亞歷克斯的考古日記」浮現而出，中央時空光門也開啟了！';
      }
      return '神殿穹頂懸浮著巨大咬合的青銅齒輪群，目前卡死在循環斷點，需先啟動七日機械環並調整正確齒輪旋向。';
    }
  },

  exit_temple_to_observatory: {
    objectId: 'exit_temple_to_observatory',
    sceneId: 'time_temple',
    name: '返回：沙漠中的失落天文台',
    isExit: true,
    targetScene: 'observatory',
    hotspot: { x: 175, y: 245, w: 205, h: 365 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 8《失落天文台》 ◀';
    },
    getDescription() {
      return '沿著左側懸空石階穿過拱門，即可折返星空下的失落天文台。';
    }
  },

  exit_temple_to_final: {
    objectId: 'exit_temple_to_final',
    sceneId: 'time_temple',
    name: '中央時空光門（前往：第七天）',
    isExit: true,
    targetScene: 'final_day',
    hotspot: { x: 660, y: 340, w: 280, h: 185 },
    initialState: { unlocked: false, entered: false, interactable: true },
    getActionHint(objState) {
      return objState.unlocked ? '踏入光門：前往終章《第七天 — 消失的真相》 ➔' : '凝視 中央雙環時空裂縫';
    },
    getDescription(objState) {
      if (objState.unlocked) {
        return '金青交織的時空光門已完全穩定展開，穿過即可直面「第七天」的最終真相與阿蒙！';
      }
      return '雙層巨環正中扭曲著不穩定的裂縫，必須修復七日機械環與頂部巨型齒輪組方能開啟通路。';
    }
  },

  // === 場景 10：第七天 — 消失的真相 ===
  npc_amon_final: {
    objectId: 'npc_amon_final',
    sceneId: 'final_day',
    name: '失落文明的最後領袖 阿蒙',
    hotspot: { x: 1085, y: 520, w: 140, h: 230 },
    initialState: { met: false, interactable: true },
    getActionHint() {
      return '與 古代領袖 阿蒙 對話';
    },
    getDescription(objState) {
      if (objState.met) {
        return '阿蒙莊嚴地望著高空沙漏：「你其實正是當年參與實驗卻屢次自願忘記身分的學者。如今真相在你心中，去仰望高空的時間核心裝置做決定吧。」';
      }
      return '穿戴金色王室頭飾的失落文明最後統治者「阿蒙」正站在金光灑落的廣場上，微笑著等待你的到來。';
    }
  },

  final_diary_pedestal: {
    objectId: 'final_diary_pedestal',
    sceneId: 'final_day',
    name: '記憶噴泉石台與考古日記核驗',
    hotspot: { x: 625, y: 515, w: 365, h: 260 },
    initialState: { examined: false, interactable: true },
    getActionHint() {
      return '檢視 七日記憶集齊進度與考古日記';
    },
    getDescription(objState, gameState) {
      const count = Object.keys(gameState?.memories || {}).length;
      if (count >= 7 && gameState?.inventory?.archeologist_diary?.collected) {
        return '七天的記憶碎片（memory_1～memory_7）與你自己的「亞歷克斯考古日記」已全數共鳴集齊！可以前往高空時間核心開啟真結局！';
      }
      return `目前共鳴了 ${count} / 7 塊記憶碎片。請確認背包是否已將水光結晶與星辰水晶合成為「記憶水晶 IV」，再前往高空時間核心抉擇。`;
    }
  },

  time_core_device: {
    objectId: 'time_core_device',
    sceneId: 'final_day',
    name: '時間核心控制裝置（七日巨型沙漏）',
    iconKey: 'obj_time_core_device',
    linkedPuzzleId: 'p28_final_memory_core',
    spriteOverlay: { key: 'obj_time_core_device', x: 752, y: 105, w: 128, h: 128 },
    hotspot: { x: 672, y: 10, w: 288, h: 315 },
    initialState: { examined: false, resolved: false, interactable: true },
    getActionHint(objState) {
      return objState.resolved ? '重新審視 時間核心的最終抉擇' : '啟動 時間核心控制裝置（決定命運）';
    },
    getDescription(objState) {
      if (objState.resolved) {
        return '閃耀金青雙色光芒的時間核心已經回應你的最終選擇，你可以隨時透過這裡重溫不同結局或開啟下一個時間循環。';
      }
      return '懸浮於廣場天空中的巨型七日時間沙漏核心正逆重力灑落金沙——摧毀它、保留它，還是以全數記憶改寫歷史？';
    }
  },

  exit_final_to_temple: {
    objectId: 'exit_final_to_temple',
    sceneId: 'final_day',
    name: '返回：時間核心神殿',
    isExit: true,
    targetScene: 'time_temple',
    hotspot: { x: 175, y: 245, w: 165, h: 355 },
    initialState: { unlocked: true, interactable: true },
    getActionHint() {
      return '返回：場景 9《時間核心神殿》 ◀';
    },
    getDescription() {
      return '若還有記憶結晶或謎題遺漏，可沿左側黃金石門折返時間核心神殿與前序所有場景。';
    }
  }
};

export function getObjectDefinition(objectId) {
  return OBJECTS[objectId] || null;
}

export function getObjectsForScene(sceneId) {
  return Object.values(OBJECTS).filter((obj) => obj.sceneId === sceneId);
}
