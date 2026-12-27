/**
 * 道具註冊表（唯一 itemId 定義與合成配方）
 * 涵蓋場景 1 至場景 8 共 27 件道具
 */

export const ITEM_DEFINITIONS = {
  // ====== 場景 1 ======
  item_mysterious_ticket: {
    itemId: "item_mysterious_ticket",
    name: "神秘車票",
    description: "一封沒有寄件人的厚卡紙車票，邊緣印著模糊暗紋，在微弱暖光下或許能看清隱藏日期。",
    icon: "🎫",
    consumable: true,
    collectible: false,
    sceneId: "scene_01_station"
  },
  item_brass_fuse: {
    itemId: "item_brass_fuse",
    name: "黃銅齒輪保險絲",
    description: "老式售票機專用的精密黃銅保險絲，齒輪與銅絲仍閃著金屬光澤。",
    icon: "⚙️",
    consumable: true,
    collectible: false,
    sceneId: "scene_01_station"
  },
  item_stamped_ticket: {
    itemId: "item_stamped_ticket",
    name: "已驗證的幽靈車票",
    description: "經售票機壓印「11-13・23:59」鋼印的正式乘車票，憑此可向列車長登車。",
    icon: "🎟️",
    consumable: false,
    collectible: false,
    sceneId: "scene_01_station"
  },

  // ====== 場景 2 ======
  item_old_photo: {
    itemId: "item_old_photo",
    name: "泛黃舊照片",
    description: "第一節車廂座位上發現的舊照片，暗角處隱約可見戴著懷錶的列車長與一名老婦（標註 07:15）。",
    icon: "🖼️",
    consumable: false,
    collectible: true,
    sceneId: "scene_02_passenger"
  },
  item_broken_watch: {
    itemId: "item_broken_watch",
    name: "停擺的懷錶",
    description: "指針凍結在 23:59 的精緻黃銅懷錶，背面發條孔空缺，需要專用發條鑰匙修復。",
    icon: "⏱️",
    consumable: true,
    collectible: false,
    sceneId: "scene_02_passenger"
  },
  item_winding_key: {
    itemId: "item_winding_key",
    name: "黃銅發條鑰匙",
    description: "小巧的梅花頭黃銅發條鑰匙，可與停擺的懷錶組合成完整計時器。",
    icon: "🗝️",
    consumable: true,
    collectible: false,
    sceneId: "scene_02_passenger"
  },
  item_repaired_watch: {
    itemId: "item_repaired_watch",
    name: "已修復的懷錶",
    description: "重新上緊發條的黃銅懷錶，清脆的滴答聲正穩定跳動，可用於校準車廂壁鐘。",
    icon: "🕰️",
    consumable: false,
    collectible: false,
    sceneId: "scene_02_passenger"
  },
  item_dining_car_key: {
    itemId: "item_dining_car_key",
    name: "餐車黃銅鑰匙",
    description: "小女孩交給你的雕花黃銅鑰匙，刻著「DINING CAR · II」，可開啟通往第二節餐車的門。",
    icon: "🔑",
    consumable: false,
    collectible: false,
    sceneId: "scene_02_passenger"
  },

  // ====== 場景 3 ======
  item_silver_clapper: {
    itemId: "item_silver_clapper",
    name: "銀質鈴錘",
    description: "從餐車破碎酒瓶旁尋獲的銀製小鈴錘，剛好能裝回缺乏鈴錘的服務鈴內部。",
    icon: "🔔",
    consumable: true,
    collectible: false,
    sceneId: "scene_03_dining"
  },
  item_wine_cloth: {
    itemId: "item_wine_cloth",
    name: "沾酒餐巾",
    description: "吸飽陳年紅酒液的深紅絲絨餐巾，酒液中的微酸成分或許能讓空白菜單上的隱形墨水顯影。",
    icon: "🍷",
    consumable: true,
    collectible: false,
    sceneId: "scene_03_dining"
  },
  item_locket_pendant: {
    itemId: "item_locket_pendant",
    name: "母女黃銅項墜",
    description: "刻有老婦與小女孩合照的精緻黃銅墜飾，鎖在古老餐車中多年，散發著淡淡暖意。",
    icon: "🏅",
    consumable: false,
    collectible: true,
    sceneId: "scene_03_dining"
  },
  item_luggage_car_pass: {
    itemId: "item_luggage_car_pass",
    name: "第三節行李室通行證",
    description: "老婦恢復記憶後託付的黃銅徽章通行證，可解鎖通往第三節遺失行李室的大門。",
    icon: "🪪",
    consumable: false,
    collectible: false,
    sceneId: "scene_03_dining"
  },

  // ====== 場景 4：第三節車廂－遺失的行李室 ======
  item_luggage_keyring: {
    itemId: "item_luggage_keyring",
    name: "行李室黃銅鑰匙串",
    description: "掛在貨架上的沈重鑰匙串，附著各編號行李箱專用鑰匙。",
    icon: "🗝️",
    consumable: false,
    collectible: false,
    sceneId: "scene_04_luggage"
  },
  item_map_piece_a: {
    itemId: "item_map_piece_a",
    name: "破舊地圖左半",
    description: "在破損地板縫隙拾獲的地圖左半邊，印著幽靈列車前半段路線與符號。",
    icon: "🗺️",
    consumable: true,
    collectible: false,
    sceneId: "scene_04_luggage"
  },
  item_map_piece_b: {
    itemId: "item_map_piece_b",
    name: "破舊地圖右半",
    description: "從 B-07 行李箱取出的地圖右半邊，背面寫著「C - E - G - B」。",
    icon: "📜",
    consumable: true,
    collectible: false,
    sceneId: "scene_04_luggage"
  },
  item_complete_map: {
    itemId: "item_complete_map",
    name: "完整的幽靈列車地圖",
    description: "拼湊完成的神秘路線圖，清楚標示音樂盒旋律【C-E-G-B】與終點站座標。",
    icon: "🧭",
    consumable: false,
    collectible: false,
    sceneId: "scene_04_luggage"
  },
  item_musicbox_cylinder: {
    itemId: "item_musicbox_cylinder",
    name: "音樂盒黃銅滾軸",
    description: "從 B-07 行李箱找到的精密音梳滾軸，裝入音樂盒即可奏出旋律。",
    icon: "🎵",
    consumable: true,
    collectible: false,
    sceneId: "scene_04_luggage"
  },
  item_control_room_key: {
    itemId: "item_control_room_key",
    name: "控制室黃銅鑰匙",
    description: "藏於音樂盒暗格內的厚重黃銅鑰匙，刻著「LOCOMOTIVE CONTROL · IV」。",
    icon: "🔑",
    consumable: false,
    collectible: false,
    sceneId: "scene_04_luggage"
  },

  // ====== 場景 5：第四節車廂－列車長控制室 ======
  item_conductor_log: {
    itemId: "item_conductor_log",
    name: "列車長的秘密記錄",
    description: "暗屜中泛黃的航行日誌，寫著 1994 年 11 月 13 日夜班列車與「記憶承載者」的真相。",
    icon: "📔",
    consumable: false,
    collectible: true,
    sceneId: "scene_05_control"
  },
  item_memory_car_badge: {
    itemId: "item_memory_car_badge",
    name: "記憶車廂通行徽章",
    description: "列車長懷錶暗屜內的銀金雙色徽章，可解除通往第五節記憶車廂的門鎖。",
    icon: "🛡️",
    consumable: false,
    collectible: false,
    sceneId: "scene_05_control"
  },

  // ====== 場景 6：第五節車廂－被遺忘的記憶車廂 ======
  item_memory_crystal_blue: {
    itemId: "item_memory_crystal_blue",
    name: "蔚藍記憶水晶",
    description: "散發清澈海藍微光的稜鏡水晶，封存著小女孩與老婦在月台相望的記憶。",
    icon: "💎",
    consumable: true,
    collectible: false,
    sceneId: "scene_06_memory"
  },
  item_mirror_shard: {
    itemId: "item_mirror_shard",
    name: "銀框破鏡片",
    description: "重組漂浮照片時顯現的菱形銀鏡碎片，正好能補回車廂內的破碎鏡面。",
    icon: "🪞",
    consumable: true,
    collectible: false,
    sceneId: "scene_06_memory"
  },
  item_vinyl_record: {
    itemId: "item_vinyl_record",
    name: "午夜搖籃曲黑膠唱片",
    description: "隱藏房間中尋獲的古老黑膠，標籤寫著「No.3 午夜搖籃曲」。",
    icon: "💿",
    consumable: false,
    collectible: false,
    sceneId: "scene_06_memory"
  },
  item_memory_crystal_gold: {
    itemId: "item_memory_crystal_gold",
    name: "鎏金記憶水晶",
    description: "由留聲機共鳴凝結而成的暖金水晶，承載著神秘男子與列車的過往誓約。",
    icon: "🌟",
    consumable: true,
    collectible: false,
    sceneId: "scene_06_memory"
  },

  // ====== 場景 7：第六節車廂－不存在的車廂 ======
  item_ancient_ticket: {
    itemId: "item_ancient_ticket",
    name: "1924 年古老車票",
    description: "車廂夾縫中發現的百年車票，印著「ZERO STATION · 00:00」。",
    icon: "🎫",
    consumable: false,
    collectible: true,
    sceneId: "scene_07_impossible"
  },
  item_chrono_gear: {
    itemId: "item_chrono_gear",
    name: "時間齒輪",
    description: "刻有精密羅馬數字的黃金時間齒輪，為重啟第六節時鐘齒輪陣的關鍵零件。",
    icon: "⚙️",
    consumable: true,
    collectible: false,
    sceneId: "scene_07_impossible"
  },

  // ====== 場景 8：最後一節車廂－終點站的真相 ======
  item_final_ticket: {
    itemId: "item_final_ticket",
    name: "最後一張車票",
    description: "背面清楚印著你自己的名字與「11-13」乘車紀錄——決定最終命運的最後一張車票。",
    icon: "🎫",
    consumable: false,
    collectible: true,
    sceneId: "scene_08_final"
  }
};

/**
 * 背包道具合成配方（對稱查詢）
 */
export const COMBINE_RECIPES = [
  {
    recipeId: "recipe_repair_watch",
    inputs: ["item_broken_watch", "item_winding_key"],
    output: "item_repaired_watch",
    message: "你將黃銅發條鑰匙插入停擺的懷錶並上緊發條，清脆的滴答聲再度響起！獲得【已修復的懷錶】。"
  },
  {
    recipeId: "recipe_complete_map",
    inputs: ["item_map_piece_a", "item_map_piece_b"],
    output: "item_complete_map",
    message: "你將兩半破舊地圖完美拼接，路線與旋律【C-E-G-B】隨即浮現！獲得【完整的幽靈列車地圖】。"
  }
];
